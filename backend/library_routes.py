"""Content library API routes — SharePoint-backed documents & resources."""

from __future__ import annotations

import logging
from urllib.parse import quote

import requests
from flask import Blueprint, Response, jsonify, request, stream_with_context

from sharepoint_service import (
    LIBRARY_FOLDERS,
    SharePointNotConfigured,
    find_item,
    library_item_to_dict,
    list_folder,
)

# Only these types may be served with Content-Disposition: inline. Anything
# else is forced to download: serving e.g. an .html or .svg file inline from
# our own origin would let whoever uploads to the library run script on the
# site.
_INLINE_MIME_TYPES = {
    "pdf": "application/pdf",
}

_STREAM_CHUNK_BYTES = 64 * 1024

library_blueprint = Blueprint("library", __name__)
logger = logging.getLogger(__name__)


@library_blueprint.get("/api/library/<key>")
def get_library(key: str):
    if key not in LIBRARY_FOLDERS:
        return jsonify({"error": f"Unknown library '{key}'."}), 404

    try:
        items = list_folder(key)
    except SharePointNotConfigured as e:
        return jsonify({"error": "SharePoint integration is not configured."}), 503
    except Exception:  # Graph outage, network failure, bad response, etc.
        logger.exception("Failed to reach SharePoint for library key '%s'.", key)
        return jsonify({"error": "Failed to reach SharePoint."}), 502

    # Optional ?featured=true to pull only the flagged subset (used by the
    # Projects folder's SharePoint column). No-op for libraries without the
    # column, since every item's `featured` is just False there.
    if request.args.get("featured", "").lower() == "true":
        items = [item for item in items if item.featured]

    return jsonify({"items": [library_item_to_dict(item) for item in items]}), 200


def _content_disposition(disposition: str, filename: str) -> str:
    # ASCII fallback for old clients plus the RFC 5987 form for the real
    # name, so "Æøå.pdf" survives the round trip.
    ascii_name = filename.encode("ascii", "replace").decode("ascii").replace('"', "")
    return f"{disposition}; filename=\"{ascii_name}\"; filename*=UTF-8''{quote(filename)}"


def _open_upstream(key: str, item_id: str):
    """Find the item and open a streaming GET on its Graph download URL.

    Returns (item, upstream response), or (None, None) if the item isn't in
    that library. The download URL comes from the briefly cached listing, so
    if it has expired upstream we refresh the listing once and retry.
    """
    for attempt in range(2):
        item = find_item(key, item_id, refresh=attempt > 0)
        if item is None or not item.download_url:
            return None, None
        upstream = requests.get(item.download_url, stream=True, timeout=(5, 30))
        if upstream.ok:
            return item, upstream
        upstream.close()
        if upstream.status_code not in (401, 403, 404):
            break
    raise RuntimeError(f"Upstream download failed ({upstream.status_code}).")


@library_blueprint.get("/api/library/<key>/items/<item_id>/content")
def get_library_item_content(key: str, item_id: str):
    """Stream one library file from our own origin.

    Graph's pre-authenticated download URLs are served as attachments and
    expire after about an hour, so the site can't embed them directly (that
    was issue #62: the PDF preview downloaded the file instead). This proxies
    the bytes with headers we control. ?disposition=inline is honoured only
    for types in _INLINE_MIME_TYPES; everything else downloads.
    """
    if key not in LIBRARY_FOLDERS:
        return jsonify({"error": f"Unknown library '{key}'."}), 404

    try:
        item, upstream = _open_upstream(key, item_id)
    except SharePointNotConfigured:
        return jsonify({"error": "SharePoint integration is not configured."}), 503
    except Exception:
        logger.exception("Failed to fetch item '%s' from library '%s'.", item_id, key)
        return jsonify({"error": "Failed to reach SharePoint."}), 502

    if item is None:
        return jsonify({"error": "Item not found."}), 404

    inline_type = _INLINE_MIME_TYPES.get(item.extension)
    wants_inline = request.args.get("disposition", "").lower() == "inline"
    disposition = "inline" if wants_inline and inline_type else "attachment"
    content_type = inline_type or "application/octet-stream"

    headers = {
        "Content-Disposition": _content_disposition(disposition, item.name),
        "X-Content-Type-Options": "nosniff",
        # Short and private: the file can change in SharePoint at any time,
        # and there's no reason for a shared cache to hold it.
        "Cache-Control": "private, max-age=300",
    }
    length = upstream.headers.get("Content-Length")
    if length:
        headers["Content-Length"] = length

    def generate():
        try:
            yield from upstream.iter_content(chunk_size=_STREAM_CHUNK_BYTES)
        finally:
            upstream.close()

    return Response(stream_with_context(generate()), content_type=content_type, headers=headers)
