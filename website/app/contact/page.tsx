import { ContactRow } from "../components/cards/parts/cards";
import ContactForm from "../components/contactForm";
import { CONTACT_EMAIL } from "../lib/config";
import { SOCIAL_LINKS } from "../lib/social";

export const metadata = {
    title: "Contact",
    description: "Send me a message, or reach me by email or on social media.",
};

const DIRECT_LINKS = [
    { label: "Email", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    ...SOCIAL_LINKS.map((link) => ({
        label: link.label,
        value: new URL(link.destination).host,
        href: link.destination,
    })),
];

const eyebrow = "text-xs uppercase tracking-widest font-mono";

export default function ContactPage() {
    return (
        <main className="flex flex-1 items-center">
            {/* Source order is intro → form → direct links, so phones and keyboard users reach the form first.
                From md up the form moves to the right column and spans both rows. */}
            <div className="mx-auto grid w-full max-w-5xl items-start gap-x-24 gap-y-14 py-12 px-8 md:grid-cols-2 md:py-16">

                <div className="flex min-w-0 flex-col gap-5 md:col-start-1 md:row-start-1">
                    <p className={eyebrow}>Contact</p>
                    <h1 className="text-[2.75rem] font-light leading-[1.05] tracking-tight md:text-[3.5rem]">
                        Let&apos;s talk.
                    </h1>
                    <p className="max-w-md leading-relaxed text-foreground/80">
                        Have a question or want to work together? Drop me a message and I&apos;ll get back to you soon.
                    </p>
                </div>

                <section aria-labelledby="form-title"
                    className="flex min-w-0 flex-col gap-7 md:col-start-2 md:row-span-2 md:row-start-1 md:pt-2">
                    <h2 id="form-title" className={`${eyebrow} text-foreground/70`}>Send a message</h2>
                    <ContactForm />
                </section>

                <section aria-labelledby="direct-title" className="flex min-w-0 flex-col md:col-start-1 md:row-start-2">
                    <h2 id="direct-title" className={`${eyebrow} mb-3 text-foreground/70`}>Or reach me directly</h2>
                    <ul className="border-y border-foreground">
                        {DIRECT_LINKS.map((item) => (
                            <li key={item.label} className="border-t border-foreground/20 first:border-t-0">
                                <ContactRow label={item.label} value={item.value} href={item.href} />
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </main>
    );
}
