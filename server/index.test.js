import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createAppServer } from "./index.js";

const configuredEnv = {
  SMTP_HOST: "smtp.example.test",
  SMTP_PORT: "587",
  SMTP_USER: "sender@example.test",
  SMTP_PASS: "test-password",
  HR_EMAIL: "hr@example.test",
};
const validRegistration = {
  fullName: "Alex Builder",
  email: "alex@example.test",
  phone: "+1 555 555 0123",
  college: "Example University",
  courseYear: "BSc Computing, Year 2",
  interests: "Web development",
  website: "",
};
let server;
let baseUrl;

before(async () => {
  server = createAppServer({ env: configuredEnv, deliverEmail: async () => {} });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

async function postRegistration(payload = validRegistration) {
  return fetch(`${baseUrl}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

test("delivers a validated registration to the configured mailer", async () => {
  let delivered;
  const mailServer = createAppServer({
    env: configuredEnv,
    deliverEmail: async (_env, message) => { delivered = message; },
  });
  await new Promise((resolve) => mailServer.listen(0, "127.0.0.1", resolve));
  const response = await fetch(`http://127.0.0.1:${mailServer.address().port}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...validRegistration, fullName: "<Alex>" }),
  });
  await new Promise((resolve, reject) => mailServer.close((error) => error ? reject(error) : resolve()));

  assert.equal(response.status, 200);
  assert.equal(delivered.to, configuredEnv.HR_EMAIL);
  assert.equal(delivered.replyTo, validRegistration.email);
  assert.match(delivered.text, /<Alex>/);
  assert.match(delivered.html, /&lt;Alex&gt;/);
});

test("returns field validation errors without sending invalid data", async () => {
  const response = await postRegistration({ ...validRegistration, email: "not-an-email", phone: "x" });
  const result = await response.json();
  assert.equal(response.status, 400);
  assert.equal(result.fields.email, "Enter a valid email address.");
  assert.equal(result.fields.phone, "Enter a valid phone number.");
});

test("does not report success if email delivery fails", async () => {
  const mailServer = createAppServer({
    env: configuredEnv,
    deliverEmail: async () => { throw new Error("simulated SMTP failure"); },
  });
  await new Promise((resolve) => mailServer.listen(0, "127.0.0.1", resolve));
  const response = await fetch(`http://127.0.0.1:${mailServer.address().port}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validRegistration),
  });
  await new Promise((resolve, reject) => mailServer.close((error) => error ? reject(error) : resolve()));

  assert.equal(response.status, 502);
  assert.match((await response.json()).error, /could not be delivered/);
});

test("returns a setup error when email delivery is not configured", async () => {
  const unconfiguredServer = createAppServer({ env: {}, deliverEmail: async () => assert.fail("Mailer must not be called") });
  await new Promise((resolve) => unconfiguredServer.listen(0, "127.0.0.1", resolve));
  const response = await fetch(`http://127.0.0.1:${unconfiguredServer.address().port}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validRegistration),
  });
  await new Promise((resolve, reject) => unconfiguredServer.close((error) => error ? reject(error) : resolve()));

  assert.equal(response.status, 503);
});

test("rejects honeypot submissions and limits repeated requests", async () => {
  const honeypot = await postRegistration({ ...validRegistration, website: "https://spam.example" });
  assert.equal(honeypot.status, 400);
  for (let index = 0; index < 4; index += 1) await postRegistration();
  const limited = await postRegistration();
  assert.equal(limited.status, 429);
});

test("creates admin sessions for allowlisted accounts and verified custom-claim admins", async () => {
  const tokens = {
    firstAdmin: { admin: false, email_verified: true, email: "techalfaadmin@gmail.com" },
    secondAdmin: { admin: false, email_verified: true, email: "LEKH@gmail.com" },
    unverifiedSecondAdmin: { admin: false, email_verified: false, email: "LEKH@gmail.com" },
    claimedAdmin: { admin: true, email_verified: true, email: "claimed@example.com" },
    other: { admin: false, email_verified: true, email: "other@example.com" },
    unverifiedOther: { admin: false, email_verified: false, email: "other@example.com" },
  };
  const authServer = createAppServer({
    env: { FIREBASE_PROJECT_ID: "techalfa-test" },
    verifyFirebaseToken: async (token) => tokens[token],
  });
  await new Promise((resolve) => authServer.listen(0, "127.0.0.1", resolve));
  const authUrl = `http://127.0.0.1:${authServer.address().port}/api/admin/session`;

  try {
    const denied = await fetch(authUrl);
    assert.equal(denied.status, 401);

    for (const token of ["other", "unverifiedOther"]) {
      const unauthorized = await fetch(authUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(unauthorized.status, 403);
    }

    for (const token of ["firstAdmin", "secondAdmin", "unverifiedSecondAdmin", "claimedAdmin"]) {
      const signedIn = await fetch(authUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await signedIn.json();
      const cookie = signedIn.headers.get("set-cookie");
      assert.equal(signedIn.status, 200);
      assert.equal(payload.authenticated, true);
      assert.match(cookie, /HttpOnly/);
      assert.equal("email" in payload, false);

      const verifiedSession = await fetch(authUrl, { headers: { Cookie: cookie.split(";")[0] } });
      assert.equal(verifiedSession.status, 200);
      assert.equal((await verifiedSession.json()).authenticated, true);
    }
  } finally {
    await new Promise((resolve, reject) => authServer.close((error) => error ? reject(error) : resolve()));
  }
});

test("uses the migrated Firebase project by default for token verification", async () => {
  let verifiedProjectId;
  const authServer = createAppServer({
    env: {},
    verifyFirebaseToken: async (_token, projectId) => {
      verifiedProjectId = projectId;
      return { admin: true, email_verified: true, email: "claimed@example.com" };
    },
  });
  await new Promise((resolve) => authServer.listen(0, "127.0.0.1", resolve));

  try {
    const response = await fetch(`http://127.0.0.1:${authServer.address().port}/api/admin/session`, {
      method: "POST",
      headers: { Authorization: "Bearer valid-token" },
    });
    assert.equal(response.status, 200);
    assert.equal(verifiedProjectId, "techalfa-33d2c");
  } finally {
    await new Promise((resolve, reject) => authServer.close((error) => error ? reject(error) : resolve()));
  }
});
