import { fetchEmailSignature } from "./lib/email-signature-sanity.js";

export default async (_request, context) => {
  try {
    const doc = await fetchEmailSignature();
    if (!doc?.imageUrl) return context.next();

    const image = await fetch(doc.imageUrl);
    if (!image.ok || !image.body) return context.next();

    return new Response(image.body, {
      headers: {
        "content-type": image.headers.get("content-type") || "image/png",
        "cache-control": "public, max-age=300",
      },
    });
  } catch {
    return context.next();
  }
};

export const config = {
  path: "/images/unlisted/email-signature-banner.png",
};
