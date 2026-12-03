"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from "pdfjs-dist";
import DownloadIcon from "../parts/icon/download";
import MinusIcon from "../parts/icon/minus";
import PlusIcon from "../parts/icon/plus";

type PdfViewerProps = {
    /** Same-origin URL serving the PDF inline (see lib/content/fileUrl.ts). */
    src: string;
    /** Same URL with disposition=attachment, for the Download button. */
    downloadHref: string;
    fileName: string;
};

type Size = { width: number; height: number };
type Status =
    | { kind: "loading" }
    | { kind: "ready"; doc: PDFDocumentProxy; firstPage: Size }
    | { kind: "error"; message: string };

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
// Horizontal padding inside the scroll area (p-4 on each side).
const SCROLL_PADDING_PX = 32;
// Browsers refuse (or silently blank) very large canvases; iOS Safari is the
// strictest at roughly 16.7 megapixels.
const MAX_CANVAS_PIXELS = 16_777_216;
// Pages within this distance of the viewport get rendered; further ones are
// cleared again so long documents don't hold a canvas per page in memory.
const RENDER_MARGIN = "800px 0px";

/**
 * pdf.js is imported on demand so it only ever loads on a page that actually
 * shows a PDF. The worker is created once and shared by every viewer for
 * the lifetime of the tab.
 */
async function loadPdfjs() {
    const pdfjs = await import("pdfjs-dist");
    if (!pdfjs.GlobalWorkerOptions.workerPort) {
        pdfjs.GlobalWorkerOptions.workerPort = new Worker(
            new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
            { type: "module" }
        );
    }
    return pdfjs;
}

function errorMessage(err: unknown): string {
    const name = (err as { name?: string } | null)?.name;
    if (name === "PasswordException") return "This PDF is password protected and can't be previewed.";
    if (name === "InvalidPDFException") return "This file doesn't look like a valid PDF.";
    return "The preview couldn't be loaded.";
}

export default function PdfViewer({ src, downloadHref, fileName }: PdfViewerProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState<Status>({ kind: "loading" });
    const [zoom, setZoom] = useState(1);
    const [availableWidth, setAvailableWidth] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const visibility = useRef(new Map<number, number>());

    // Load the document. destroy() on cleanup cancels an in-flight download
    // and frees the worker-side copy when navigating away. The parent keys
    // this component on src, so a new file always starts from fresh state.
    useEffect(() => {
        let cancelled = false;
        let task: { destroy(): Promise<void> } | null = null;

        (async () => {
            try {
                const pdfjs = await loadPdfjs();
                if (cancelled) return;
                const loadingTask = pdfjs.getDocument({ url: src });
                task = loadingTask;
                const doc = await loadingTask.promise;
                const first = await doc.getPage(1);
                const { width, height } = first.getViewport({ scale: 1 });
                if (!cancelled) setStatus({ kind: "ready", doc, firstPage: { width, height } });
            } catch (err) {
                if (!cancelled) setStatus({ kind: "error", message: errorMessage(err) });
            }
        })();

        return () => {
            cancelled = true;
            task?.destroy();
        };
    }, [src]);

    // Track the scroll area's width so "100%" always means fit-to-width.
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) => {
            const width = Math.floor(entry.contentRect.width);
            setAvailableWidth((prev) => (Math.abs(prev - width) > 1 ? width : prev));
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const reportVisibility = useCallback((pageNumber: number, ratio: number) => {
        const map = visibility.current;
        if (ratio > 0) map.set(pageNumber, ratio);
        else map.delete(pageNumber);
        let best = 0;
        let bestRatio = 0;
        for (const [page, r] of map) {
            if (r > bestRatio || (r === bestRatio && page < best)) {
                best = page;
                bestRatio = r;
            }
        }
        if (best) setCurrentPage(best);
    }, []);

    const ready = status.kind === "ready" ? status : null;
    const fitScale =
        ready && availableWidth > 0
            ? Math.max(availableWidth - SCROLL_PADDING_PX, 100) / ready.firstPage.width
            : 0;
    const scale = fitScale * zoom;

    const zoomBy = (delta: number) =>
        setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((z + delta) * 100) / 100)));

    const toolbarButton =
        "p-2 rounded-lg transition-colors hover:bg-foreground/10 active:bg-foreground/20 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40";

    return (
        <div className="flex flex-col w-full rounded-lg border border-foreground/20 overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-2 py-1 border-b border-foreground/20 text-sm">
                <span className="px-2 tabular-nums text-neutral-500" aria-live="polite">
                    {ready ? `Page ${currentPage} of ${ready.doc.numPages}` : " "}
                </span>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        className={toolbarButton}
                        onClick={() => zoomBy(-ZOOM_STEP)}
                        disabled={!ready || zoom <= MIN_ZOOM}
                        aria-label="Zoom out"
                    >
                        <MinusIcon />
                    </button>
                    <button
                        type="button"
                        className={`${toolbarButton} w-14 tabular-nums`}
                        onClick={() => setZoom(1)}
                        disabled={!ready}
                        aria-label="Reset zoom to fit width"
                    >
                        {Math.round(zoom * 100)}%
                    </button>
                    <button
                        type="button"
                        className={toolbarButton}
                        onClick={() => zoomBy(ZOOM_STEP)}
                        disabled={!ready || zoom >= MAX_ZOOM}
                        aria-label="Zoom in"
                    >
                        <PlusIcon />
                    </button>
                    <a href={downloadHref} className={toolbarButton} aria-label={`Download ${fileName}`}>
                        <DownloadIcon />
                    </a>
                </div>
            </div>

            <div ref={scrollRef} className="max-h-[80vh] overflow-auto bg-foreground/5 p-4">
                {status.kind === "loading" && (
                    <div className="mx-auto w-full max-w-full aspect-[1/1.414] rounded bg-foreground/10 animate-pulse" />
                )}

                {status.kind === "error" && (
                    <div className="flex flex-col items-center justify-center gap-2 h-full text-center text-neutral-500">
                        <p>{status.message}</p>
                        <a href={downloadHref} className="underline">
                            Download {fileName} instead
                        </a>
                    </div>
                )}

                {ready && scale > 0 && (
                    <div className="flex flex-col items-center gap-4 w-max min-w-full">
                        {Array.from({ length: ready.doc.numPages }, (_, i) => (
                            <PdfPage
                                key={i + 1}
                                doc={ready.doc}
                                pageNumber={i + 1}
                                scale={scale}
                                placeholder={ready.firstPage}
                                rootRef={scrollRef}
                                fileName={fileName}
                                onVisibility={reportVisibility}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

type PdfPageProps = {
    doc: PDFDocumentProxy;
    pageNumber: number;
    scale: number;
    /** Page 1's size at scale 1, used until this page's own size is known. */
    placeholder: Size;
    rootRef: React.RefObject<HTMLDivElement | null>;
    fileName: string;
    onVisibility: (pageNumber: number, ratio: number) => void;
};

function PdfPage({ doc, pageNumber, scale, placeholder, rootRef, fileName, onVisibility }: PdfPageProps) {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [near, setNear] = useState(false);
    const [page, setPage] = useState<PDFPageProxy | null>(null);
    // The scale the canvas currently holds a finished render for.
    const [renderedScale, setRenderedScale] = useState<number | null>(null);

    // Two observers: a wide one deciding whether to render at all, and a
    // tight one (against the visible area) feeding the "Page x of y" counter.
    useEffect(() => {
        const el = wrapperRef.current;
        const root = rootRef.current;
        if (!el || !root) return;

        const nearObserver = new IntersectionObserver(
            ([entry]) => {
                setNear(entry.isIntersecting);
                // Leaving the render zone clears the canvas (see below), so
                // show the placeholder pulse again until it's re-rendered.
                if (!entry.isIntersecting) setRenderedScale(null);
            },
            { root, rootMargin: RENDER_MARGIN }
        );
        const visibleObserver = new IntersectionObserver(
            ([entry]) => onVisibility(pageNumber, entry.isIntersecting ? entry.intersectionRatio : 0),
            { root, threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
        );
        nearObserver.observe(el);
        visibleObserver.observe(el);
        return () => {
            nearObserver.disconnect();
            visibleObserver.disconnect();
            onVisibility(pageNumber, 0);
        };
    }, [rootRef, pageNumber, onVisibility]);

    useEffect(() => {
        if (!near || page) return;
        let cancelled = false;
        doc.getPage(pageNumber).then(
            (p) => !cancelled && setPage(p),
            () => {}
        );
        return () => {
            cancelled = true;
        };
    }, [near, page, doc, pageNumber]);

    const base = page ? page.getViewport({ scale: 1 }) : placeholder;
    const cssWidth = Math.floor(base.width * scale);
    const cssHeight = Math.floor(base.height * scale);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        if (!near || !page) {
            // Off-screen: release the bitmap memory.
            canvas.width = 0;
            canvas.height = 0;
            return;
        }

        let outputScale = window.devicePixelRatio || 1;
        const pixels = cssWidth * cssHeight * outputScale * outputScale;
        if (pixels > MAX_CANVAS_PIXELS) outputScale *= Math.sqrt(MAX_CANVAS_PIXELS / pixels);

        const viewport = page.getViewport({ scale: scale * outputScale });
        // Render into an offscreen canvas and swap it in when done, so zooming
        // doesn't flash a blank page while the new resolution renders.
        const scratch = document.createElement("canvas");
        scratch.width = Math.floor(viewport.width);
        scratch.height = Math.floor(viewport.height);

        let task: RenderTask | null = page.render({ canvas: scratch, viewport });
        task.promise.then(
            () => {
                task = null;
                canvas.width = scratch.width;
                canvas.height = scratch.height;
                canvas.getContext("2d")?.drawImage(scratch, 0, 0);
                scratch.width = 0;
                setRenderedScale(scale);
            },
            () => {
                // RenderingCancelledException on zoom/scroll-away; nothing to do.
            }
        );

        return () => {
            task?.cancel();
        };
    }, [near, page, scale, cssWidth, cssHeight]);

    const rendered = near && page !== null && renderedScale !== null;

    return (
        <div
            ref={wrapperRef}
            role="img"
            aria-label={`Page ${pageNumber} of ${fileName}`}
            className={`relative shrink-0 bg-white shadow-sm ${rendered ? "" : "animate-pulse"}`}
            style={{ width: cssWidth, height: cssHeight }}
        >
            <canvas ref={canvasRef} className="block" style={{ width: cssWidth, height: cssHeight }} />
        </div>
    );
}
