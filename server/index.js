import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import nodemailer from "nodemailer";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_REQUESTS = 5;
class RequestError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function createAppServer({ env = process.env, deliverEmail = sendEmail, now = Date.now } = {}) {
  const attempts = new Map();

  return createServer(async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "no-referrer");

    const url = new URL(request.url ?? "/", "http://localhost");

    if (url.pathname !== "/api/register") {
      sendJson(response, 404, { error: "Not found." });
      return;
    }
    if (request.method !== "POST") {
      response.setHeader("Allow", "POST");
      sendJson(response, 405, { error: "Method not allowed." });
      return;
    }

    const address = clientAddress(request, env);
    const current = now();
    const recentAttempts = (attempts.get(address) ?? []).filter((time) => current - time < RATE_LIMIT_WINDOW_MS);
    if (recentAttempts.length >= RATE_LIMIT_REQUESTS) {
      sendJson(response, 429, { error: "Too many registration attempts. Please try again later." });
      return;
    }
    recentAttempts.push(current);
    attempts.set(address, recentAttempts);
    if (attempts.size > 1000) {
      for (const [key, times] of attempts) {
        if (times.every((time) => current - time >= RATE_LIMIT_WINDOW_MS)) attempts.delete(key);
      }
    }

    try {
      const payload = await readJsonBody(request);
      if (typeof payload.website === "string" && payload.website.trim()) {
        sendJson(response, 400, { error: "Registration could not be accepted." });
        return;
      }
      const result = validateRegistration(payload);
      if (result.fields) {
        sendJson(response, 400, { error: "Please review the highlighted registration fields.", fields: result.fields });
        return;
      }

      if (!hasMailConfiguration(env)) {
        sendJson(response, 503, { error: "Registration is unavailable until email delivery is configured." });
        return;
      }

      await deliverEmail(env, createRegistrationEmail(result.value, env));
      sendJson(response, 200, { message: "Registration delivered." });
    } catch (error) {
      if (error instanceof RequestError) {
        sendJson(response, error.status, {
          error: error.message,
          ...(error.fields ? { fields: error.fields } : {}),
        });
        return;
      }
      console.error("Registration email delivery failed.", error?.code ?? "SMTP_ERROR");
      sendJson(response, 502, { error: "Your registration could not be delivered. Please try again later." });
    }
  });
}

async function readJsonBody(request) {
  const contentType = request.headers["content-type"] ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new RequestError(415, "Registration must be submitted as JSON.");
  }

  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      request.resume();
      throw new RequestError(413, "The registration request is too large.");
    }
    chunks.push(chunk);
  }

  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected a JSON object.");
    }
    return parsed;
  } catch {
    throw new RequestError(400, "The registration request contains invalid JSON.");
  }
}

function validateRegistration(input) {
  const fields = {};
  const value = {
    fullName: cleanText(input.fullName, 100),
    email: cleanText(input.email, 254),
    phone: cleanText(input.phone, 20),
    college: cleanText(input.college, 150),
    courseYear: cleanText(input.courseYear, 100),
    interests: cleanText(input.interests, 300),
  };

  if (!value.fullName) fields.fullName = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.email)) fields.email = "Enter a valid email address.";
  if (!/^\+?[\d\s().-]{7,20}$/.test(value.phone) || value.phone.replace(/\D/g, "").length < 7) {
    fields.phone = "Enter a valid phone number.";
  }
  if (!value.college) fields.college = "Enter your college or university.";
  if (!value.courseYear) fields.courseYear = "Enter your course and year.";
  return Object.keys(fields).length ? { fields } : { value };
}

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/\p{Cc}/gu, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function hasMailConfiguration(env) {
  return Boolean(env.SMTP_HOST?.trim() && env.SMTP_USER?.trim() && env.SMTP_PASS && env.HR_EMAIL?.trim());
}

async function sendEmail(env, message) {
  const port = Number(env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: env.SMTP_SECURE === "true" || (env.SMTP_SECURE !== "false" && port === 465),
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  await transporter.sendMail(message);
}

function createRegistrationEmail(registration, env) {
  const rows = [
    ["Full name", registration.fullName],
    ["Email", registration.email],
    ["Phone", registration.phone],
    ["College / university", registration.college],
    ["Course and year", registration.courseYear],
    ["Areas of interest", registration.interests || "Not provided"],
  ];
  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const html = rows.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join("");

  return {
    from: env.MAIL_FROM?.trim() || env.SMTP_USER,
    to: env.HR_EMAIL.trim(),
    replyTo: registration.email,
    subject: "New TechAlfa community registration",
    text,
    html,
  };
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function clientAddress(request, env) {
  if (env.TRUST_PROXY === "true") {
    const forwarded = request.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.trim()) return forwarded.split(",")[0].trim();
  }
  return request.socket.remoteAddress ?? "unknown";
}

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 3001);
  const server = createAppServer();
  server.listen(port, "0.0.0.0", () => {
    console.log(`TechAlfa registration API listening on port ${port}.`);
  });
}
