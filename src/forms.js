const FORM_SUBMIT_URL = "https://formsubmit.co/ajax/techalfa2026@gmail.com";

export async function submitForm(formName, fields, honeypot) {
  if (honeypot.trim()) {
    throw new Error("This submission could not be accepted. Please reload the page and try again.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetch(FORM_SUBMIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ...fields,
        _subject: `TechAlfa ${formName}`,
        _honey: honeypot,
        _template: "table",
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("The email service did not respond in time. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The email service returned an invalid response. Please try again.");
  }
  if (!response.ok || (result.success !== true && result.success !== "true")) {
    throw new Error(result.message || "We couldn’t send your message. Please try again.");
  }
}
