// Sends the photo to our back end. The browser never sees the Gemini key.
export async function translateMenu(photo, language) {
  const form = new FormData();
  form.append("photo", photo, "menu.jpg");
  form.append("language", language.name);

  let response;
  try {
    response = await fetch("/api/translate", { method: "POST", body: form });
  } catch {
    throw new Error("Could not reach the server. Check your connection.");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    const message = typeof body?.detail === "string" ? body.detail : null;
    throw new Error(message ?? "Something went wrong. Please try again.");
  }
  return body.dishes;
}
