const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
if (!contactEmail) throw new Error("NEXT_PUBLIC_CONTACT_EMAIL is not set");

/** Typed as string (not string | undefined), since the check above stops the build without it. */
export const CONTACT_EMAIL: string = contactEmail;
