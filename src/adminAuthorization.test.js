import assert from "node:assert/strict";
import test from "node:test";
import { hasAdminAccess, isAdminEmail } from "./adminAuthorization.js";

test("allows configured admin emails with or without email verification", () => {
  assert.equal(hasAdminAccess({ email: "techalfaadmin@gmail.com", emailVerified: true }), true);
  assert.equal(hasAdminAccess({ email: "lekh@gmail.com", emailVerified: true }), true);
  assert.equal(hasAdminAccess({ email: "TECHALFAADMIN@gmail.com", emailVerified: true }), true);
  assert.equal(hasAdminAccess({ email: " techalfaadmin@gmail.com ", emailVerified: false }), true);
  assert.equal(hasAdminAccess({ email: " LEKH@gmail.com ", emailVerified: false }), true);
});

test("keeps unauthorized accounts blocked unless they have the existing admin claim", () => {
  assert.equal(hasAdminAccess({ email: "other@example.com", emailVerified: true }), false);
  assert.equal(hasAdminAccess({ email: "other@example.com", emailVerified: false, adminClaim: true }), false);
  assert.equal(hasAdminAccess({ email: "other@example.com", emailVerified: true, adminClaim: true }), true);
  assert.equal(hasAdminAccess({ email: "other@example.com", emailVerified: false }), false);
  assert.equal(hasAdminAccess({ email: "lekh+other@gmail.com", emailVerified: true }), false);
});

test("identifies allowlisted addresses for UI redaction", () => {
  assert.equal(isAdminEmail(" techalfaadmin@gmail.com "), true);
  assert.equal(isAdminEmail("LEKH@gmail.com"), true);
  assert.equal(isAdminEmail("other@example.com"), false);
  assert.equal(isAdminEmail(null), false);
});
