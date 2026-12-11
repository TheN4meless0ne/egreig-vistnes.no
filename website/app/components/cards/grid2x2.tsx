import { cardGrid2x2Props } from "../../lib/filters";
import { ProjectCard } from "./parts/cards";
import Link from "../parts/link";

const eyebrow = "text-xs uppercase tracking-widest font-mono";

export function CardGrid2x2({ heading, subheading, items }: cardGrid2x2Props) {
    return (
        <div className="w-full px-6 md:px-10 lg:px-16 py-4">
            <div className="inline-flex flex-col justify-start items-start gap-2">
                <div className="flex min-w-0 flex-col gap-5 md:col-start-1 md:row-start-1">
                    <p className={eyebrow}>{heading}</p>
                    <h1 className="text-2xl font-light leading-[1.05] tracking-tight">
                        {subheading}
                    </h1>
                </div>
            </div>
            <div className="py-8 grid md:grid-cols-2 gap-8 md:gap-16">
                {items.length === 0 && (
                    <p className="text-neutral-500">Nothing featured yet.</p>
                )}
                {items.map((item, index) => {
                    const card = <ProjectCard title={item.title} body={item.body} />;
                    const key = `${item.title}-${index}`;
                    return item.href ? (
                        <Link key={key} href={item.href} className="block -m-3 rounded-lg p-3 transition-colors hover:bg-foreground/10 active:bg-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40">
                            {card}
                        </Link>
                    ) : (
                        <div key={key}>{card}</div>
                    );
                })}
            </div>
        </div>
    );
}
