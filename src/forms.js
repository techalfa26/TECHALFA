const FORM_SUBMIT_URL = "https://formsubmit.co/ajax/ukeyanjali32@gmail.com";

export async function submitForm(formName, fields, honeypot) {
  if (honeypot.trim()) {
    throw new Error("This submission could not be accepted. Please reload the page and try again.");
  }

  const response = await fetch(FORM_SUBMIT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...fields,
      _subject: `TechAlfa ${formName}`,
      _honey: honeypot,
      _template: "table",
    }),
  });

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
