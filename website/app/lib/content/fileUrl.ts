import { resolveHref } from "../../components/parts/link";
import type { ContentFile } from "./types";

/**
 * Same-origin URL for a SharePoint file, served by the backend's
 * /api/library/<key>/items/<id>/content route (reached through the /api
 * rewrite in next.config.ts). Unlike Graph's download URL this never
 * expires, so it's safe in cached/prerendered HTML, and the backend sets
 * Content-Disposition for us: "inline" is honoured only for PDFs, anything
 * else always downloads.
 */
export function fileContentUrl(file: ContentFile, disposition: "inline" | "attachment"): string {
    const path = `/api/library/${encodeURIComponent(file.libraryKey)}/items/${encodeURIComponent(file.id)}/content`;
    return resolveHref(`${path}?disposition=${disposition}`);
}
