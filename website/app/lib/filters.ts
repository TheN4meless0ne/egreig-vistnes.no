export type imageProps = {
    src: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
    loading?: "lazy" | "eager";
}

export type navButtonProps = {
    name: string;
    destination: string;
};

export type iconButtonProps = {
    destination: string;
    icon: string;
    label: string;
};

export type iconSizeProp = {
    size?: number;
};

export type panelImageProps = {
    image: string;
    alt: string;
    heading: string;
    subheading: string;
    bodies: React.ReactNode[];
};

export type cardProps = {
    title: string;
    body: string;
};

export type contactRowProps = {
    /** Short label in the left column, e.g. "Email". */
    label: string;
    /** What the visitor sees, e.g. the address or host name. */
    value: string;
    /** Where the row links to, e.g. `mailto:…` or a profile URL. */
    href: string;
};

export type cardGridItemProps = cardProps & {
    /** Internal path to link the card to, e.g. `/docs/Projects-abc123`. Omit for a non-clickable card. */
    href?: string;
};

export type cardGrid2x2Props = {
    heading: string;
    subheading: string;
    items: cardGridItemProps[];
};

export type tagProps = {
    label: string;
};
export type innerShadowFilterProps = {
    id: string;
    width: number;
    height: number;
};

export type searchItem = {
    title: string;
    description: string;
    href: string;
    /** What the result is, e.g. "Page", "Document", "Project" or "Resource". Shown next to the title. */
    kind?: string;
    keywords: string[];
};

export type searchBarProps = {
    placeholder?: string;
    onSubmit?: (query: string) => void;
    autoFocus?: boolean;
    /** Fired when a result is followed, so a containing panel can close itself. */
    onNavigate?: () => void;
};

export type linkProps = {
    href: string;
    className?: string;
    children: React.ReactNode;
    /** Set false on links that are unlikely to be followed, to skip prefetching. */
    prefetch?: boolean;
    onClick?: React.MouseEventHandler<HTMLAnchorElement>;
    /** Accessible name for links whose content is only an icon or image. */
    ariaLabel?: string;
};
