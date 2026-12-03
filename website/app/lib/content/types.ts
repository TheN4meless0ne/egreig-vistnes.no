/** Where a content item's data came from. */
export type ContentSourceKind = "local" | "sharepoint";

/**
 * How an item should be rendered on its detail page.
 * - "mdx"/"markdown": full text preview via MDXRemote (local files are always
 *   "mdx"; SharePoint .md files are "markdown", .mdx are "mdx" — both render
 *   through the same pipeline).
 * - "pdf": rendered client-side with pdf.js (see components/content/pdfViewer.tsx).
 * - "office": embedded via the Office Online viewer (Word/Excel/PowerPoint).
 * - "none": no inline preview — download/open link only.
 */
export type PreviewKind = "mdx" | "markdown" | "pdf" | "office" | "none";

/** SharePoint-only file metadata, present when source is "sharepoint". */
export type ContentFile = {
    /** SharePoint drive item ID, used to build same-origin file URLs (see fileUrl.ts). */
    id: string;
    name: string;
    extension: string;
    size: number;
    /** Graph's pre-authenticated link: served as an attachment and expires after
     * about an hour. Server-side use only (text previews, Office viewer); links
     * rendered for visitors should go through fileContentUrl() instead. */
    downloadUrl: string | null;
    webUrl: string;
    libraryKey: string;
};

export type ContentItem = {
    slug: string;
    title: string;
    summary?: string;
    source: ContentSourceKind;
    /** ISO date used for sorting/display — publishedAt for local docs, last-modified for SharePoint items. */
    date: string;
    previewKind: PreviewKind;
    /** Raw MDX/Markdown body. Populated for local docs up front; for SharePoint
     * items it's only loaded on demand (see sharepointSource.loadSharePointTextContent),
     * so list pages don't fetch every file's contents just to show a title. */
    content?: string;
    /** True when the SharePoint "Featured Project" column is set on this item.
     * Only meaningful for the Projects library — local docs and the other
     * SharePoint libraries (Documents, Resources) don't have this column, so
     * it's always undefined there. */
    featured?: boolean;
    file?: ContentFile;
};
