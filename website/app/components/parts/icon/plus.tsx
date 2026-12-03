import { iconSizeProp } from "../../../lib/filters";

export default function PlusIcon({ size = 16 }: iconSizeProp) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="lucide lucide-plus-icon lucide-plus text-foreground"
        >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    );
}
