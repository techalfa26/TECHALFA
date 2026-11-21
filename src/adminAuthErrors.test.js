import assert from "node:assert/strict";
import test from "node:test";
import { getAdminSignInErrorMessage } from "./adminAuthErrors.js";

test("reports Firebase credential failures instead of an admin authorization failure", () => {
  const message = getAdminSignInErrorMessage(Object.assign(new Error("Firebase error"), {
    code: "auth/invalid-credential",
  }));
  assert.match(message, /Firebase account password/);
  assert.match(message, /auth\/invalid-credential/);
  assert.doesNotMatch(message, /administrator access/i);
});

test("explains disabled email/password sign-in and preserves the Firebase error code", () => {
  const message = getAdminSignInErrorMessage({ code: "auth/operation-not-allowed" });
  assert.match(message, /not enabled/i);
  assert.match(message, /auth\/operation-not-allowed/);
});

test("preserves post-authentication authorization errors", () => {
  assert.equal(
    getAdminSignInErrorMessage(new Error("This account does not have administrator access.")),
    "This account does not have administrator access.",
  );
});
