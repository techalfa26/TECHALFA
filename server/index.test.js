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

test("admin API paths are no longer available", async () => {
  for (const path of ["/api/admin/session", "/api/admin/overview"]) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 404);
  }
});
