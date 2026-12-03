import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { mdxComponents } from "./mdxComponents";
import type { ContentItem } from "../../lib/content/types";
import { fileContentUrl } from "../../lib/content/fileUrl";
import PdfViewer from "./pdfViewer";

/**
 * Renders a ContentItem's detail-page preview according to its previewKind.
 * Local docs and SharePoint .md/.mdx files render through the same MDX
 * pipeline. PDFs render client-side with pdf.js, fed from the backend's
 * same-origin file route (Graph's own download URL is served as an
 * attachment, which made the old <iframe> preview download the file — #62).
 * Office files (docx/xlsx/pptx/...) still go through the Office Online
 * viewer, which needs Graph's (time-limited) download URL; the pages that
 * use this fetch the item behind a <Suspense> boundary so that URL is never
 * baked into the prerendered static shell.
 */
export default function ContentPreview({ item }: { item: ContentItem }) {
    if ((item.previewKind === "mdx" || item.previewKind === "markdown") && item.content) {
        return (
            <MDXRemote
                source={item.content}
                components={mdxComponents}
                options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
            />
        );
    }

    if (item.previewKind === "pdf" && item.file) {
        const src = fileContentUrl(item.file, "inline");
        return (
            <PdfViewer
                key={src}
                src={src}
                downloadHref={fileContentUrl(item.file, "attachment")}
                fileName={item.file.name}
            />
        );
    }

    if (item.previewKind === "office" && item.file?.downloadUrl) {
        const viewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
            item.file.downloadUrl
        )}`;
        return (
            <iframe
                src={viewerUrl}
                title={item.title}
                className="w-full h-[80vh] rounded-lg border border-foreground/20"
            />
        );
    }

    return (
        <p className="text-neutral-500">
            No preview is available for this file
            {item.file ? ` (.${item.file.extension})` : ""}.
            {item.file ? " Use the download link above instead." : ""}
        </p>
    );
}
