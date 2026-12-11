"use client";
import { useState } from "react";
import Link from "./parts/link";
import ArrowRightIcon from "./parts/icon/arrowRight";
import { CONTACT_EMAIL } from "../lib/config";

const MAX_MESSAGE_LENGTH = 2000;

const focusRing =
    "outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const lineInput =
    `w-full border-0 border-b border-foreground bg-transparent px-0 py-2.5 text-base placeholder:text-foreground/45 ${focusRing}`;

export default function ContactForm() {
    const [form, setForm] = useState({ name: "", email: "", message: "" });
    const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [error, setError] = useState("");

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus("sending");
        setError("");
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (res.status === 429) {
                throw new Error(
                    `Too many messages in a short time. Please wait a few minutes and try again, or email me at ${CONTACT_EMAIL}.`
                );
            }
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || "Something went wrong.");
            setStatus("sent");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Something went wrong.";
            setError(message);
            setStatus("error");
        }
    }

    function handleReset() {
        setForm({ name: "", email: "", message: "" });
        setStatus("idle");
        setError("");
    }

    if (status === "sent") {
        return (
            <div role="status" className="flex flex-col items-start gap-3 border-y border-foreground py-10">
                <p className="text-2xl font-light">Message sent.</p>
                <p className="text-sm text-foreground/70">I&apos;ll get back to you soon.</p>
                <button type="button" onClick={handleReset}
                    className={`mt-2 min-h-11 text-sm underline underline-offset-4 hover:text-foreground/70 ${focusRing}`}>
                    Send another
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-7">
            <div className="grid gap-7 sm:grid-cols-2 sm:gap-x-6">
                <div className="flex flex-col gap-2">
                    <label htmlFor="name" className="text-[13px]">Name</label>
                    <input id="name" name="name" type="text" autoComplete="name" placeholder="Your name"
                        value={form.name} onChange={handleChange} required className={lineInput} />
                </div>
                <div className="flex flex-col gap-2">
                    <label htmlFor="email" className="text-[13px]">Email</label>
                    <input id="email" name="email" type="email" autoComplete="email" placeholder="you@email.com"
                        value={form.email} onChange={handleChange} required className={lineInput} />
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <label htmlFor="message" className="text-[13px]">Message</label>
                <textarea id="message" name="message" rows={7} placeholder="What's on your mind?"
                    value={form.message} onChange={handleChange} required
                    maxLength={MAX_MESSAGE_LENGTH}
                    className={`resize-y rounded-lg border border-foreground bg-transparent px-3.5 py-3 text-base placeholder:text-foreground/45 ${focusRing}`} />
            </div>

            <p aria-live="polite" className="text-sm text-red-600 dark:text-red-400 empty:hidden">
                {status === "error" ? error : ""}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="max-w-xs text-[13px] leading-normal text-foreground/70">
                    Your name and email are only used to reply.{" "}
                    <Link href="/privacy" prefetch={false} className="underline underline-offset-[3px] hover:text-foreground">
                        Privacy statement
                    </Link>
                </p>
                <button type="submit" disabled={status === "sending"}
                    className={`inline-flex min-h-12 items-center gap-2.5 rounded-full bg-foreground px-6 text-[15px] text-background transition-opacity hover:opacity-85 disabled:opacity-50 ${focusRing}`}>
                    {status === "sending" ? "Sending…" : "Send message"}
                    <ArrowRightIcon />
                </button>
            </div>
        </form>
    );
}
