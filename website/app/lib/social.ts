/**
 * Social profiles. Used by the footer icons and the list on /contact, so a
 * profile only has to be added or changed here.
 */
export type SocialLink = {
    /** Key into IconButton's icon map in components/parts/button.tsx. */
    icon: string;
    label: string;
    destination: string;
};

export const SOCIAL_LINKS: SocialLink[] = [
    { icon: "LinkedIn", label: "LinkedIn", destination: "https://linkedin.egreig-vistnes.no" },
    { icon: "Github", label: "GitHub", destination: "https://github.egreig-vistnes.no" },
    { icon: "XLogo", label: "X", destination: "https://x.egreig-vistnes.no" },
    { icon: "YouTube", label: "YouTube", destination: "https://youtube.egreig-vistnes.no" },
];
