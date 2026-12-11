import { cardProps, contactRowProps } from "../../../lib/filters";
import CircleAlert from "../../parts/icon/alert";
import ArrowUpRightIcon from "../../parts/icon/arrowUpRight";
import Link from "../../parts/link";

export { Card, ProjectCard, ContactRow };



function Card({ title, body }: cardProps) {
    return (
        <div className="inline-flex justify-start items-start gap-4 flex-wrap content-start">
            <div className="w-6 h-6">
                <CircleAlert />
            </div>
            <div className="flex-1 inline-flex flex-col">
                <div className="self-stretch flex flex-col justify-start items-start gap-2">
                    <div className="text-2xl font-semibold">{title}</div>
                    <div>{body}</div>
                </div>
            </div>
        </div>
    );
}

function ProjectCard ({ title, body }: cardProps) {
    return (
        <div className="inline-flex justify-start items-start gap-4 flex-wrap content-start">
            <div className="w-6 h-6">
                <CircleAlert />
            </div>
            <div className="flex-1 inline-flex flex-col">
                <div className="self-stretch flex flex-col justify-start items-start gap-2">
                    <div className="text-2xl font-semibold">{title}</div>
                    <div>{body}</div>
                </div>
            </div>
        </div>
    );
}

/** One ruled row in a contact list: mono label, value, arrow. Put it in an <li>. */
function ContactRow({ label, value, href }: contactRowProps) {
    return (
        <Link
            href={href}
            className="group flex min-h-14 items-center gap-4 transition-colors hover:text-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"
        >
            <span className="w-24 shrink-0 font-mono text-xs uppercase tracking-widest text-foreground/70">{label}</span>
            <span className="min-w-0 flex-1 truncate">{value}</span>
            <span className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                <ArrowUpRightIcon />
            </span>
        </Link>
    );
}