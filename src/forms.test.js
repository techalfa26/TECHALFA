import assert from "node:assert/strict";
import { test } from "node:test";
import { submitForm } from "./forms.js";

test("turns an aborted email request into a visible timeout error", async () => {
  const originalFetch = globalThis.fetch;
  const abortError = new Error("Request timed out");
  abortError.name = "AbortError";
  globalThis.fetch = async () => {
    throw abortError;
  };

  try {
    await assert.rejects(
      submitForm("Join Community Registration", { Email: "noreply@example.com" }, ""),
      /email service did not respond in time/i,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
