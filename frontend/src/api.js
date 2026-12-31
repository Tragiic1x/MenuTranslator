// Problems that may go away on their own: free limit, bad reply, busy, too slow.
const WORTH_RETRYING = [429, 502, 503, 504];
const TIMEOUT_MS = 90_000; // longer than the back end's own limit

export class TranslateError extends Error {
  constructor(message, canRetry) {
    super(message);
    this.canRetry = canRetry;
  }
}

// Sends the photo to our back end. The browser never sees the Gemini key.
export async function translateMenu(photo, language) {
  const form = new FormData();
  form.append("photo", photo, "menu.jpg");
  form.append("language", language.name);

  let response;
  try {
    response = await fetch("/api/translate", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new TranslateError("Could not reach the server. Check your connection.", true);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    const message = typeof body?.detail === "string" ? body.detail : null;
    throw new TranslateError(
      message ?? "Something went wrong. Please try again.",
      !message || WORTH_RETRYING.includes(response.status),
    );
  }
  return body;
}
