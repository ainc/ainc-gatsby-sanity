const FALLBACK = "https://awesomeinc.org/events/5across/";

function readEnv(name) {
  try {
    if (typeof Netlify !== "undefined" && Netlify.env?.get) {
      return Netlify.env.get(name);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function safeLink(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export default async () => {
  const projectId = readEnv("GATSBY_SANITY_PROJECT_ID") || "y716vocf";
  const dataset = readEnv("GATSBY_SANITY_DATASET") || "production";
  const query = encodeURIComponent('*[_id=="emailSignature"][0].link');
  let destination = FALLBACK;

  try {
    const response = await fetch(
      `https://${projectId}.api.sanity.io/v2021-06-07/data/query/${dataset}?query=${query}`,
    );
    if (response.ok) {
      const payload = await response.json();
      destination = safeLink(payload?.result) || FALLBACK;
    }
  } catch {
    destination = FALLBACK;
  }

  return Response.redirect(destination, 302);
};

export const config = {
  path: ["/email-signature", "/email-signature/"],
};
