import {
  fetchEmailSignature,
  signatureLink,
} from "./lib/email-signature-sanity.js";

export default async () => {
  let destination = signatureLink(null);
  try {
    destination = signatureLink(await fetchEmailSignature());
  } catch {
    destination = signatureLink(null);
  }
  return Response.redirect(destination, 302);
};

export const config = {
  path: ["/email-signature", "/email-signature/"],
};
