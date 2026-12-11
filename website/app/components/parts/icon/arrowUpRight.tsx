import { iconSizeProp } from "../../../lib/filters";

export default function ArrowUpRightIcon({ size = 16 }: iconSizeProp) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="lucide lucide-arrow-up-right-icon lucide-arrow-up-right"
        >
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
        </svg>
    );
}
