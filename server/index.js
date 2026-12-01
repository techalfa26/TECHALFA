import { createServer } from "node:http";
import { createPublicKey, randomBytes, verify as verifySignature } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import nodemailer from "nodemailer";
import { hasAdminAccess } from "../src/adminAuthorization.js";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_REQUESTS = 5;
let firebaseSigningKeys;
let firebaseSigningKeysExpireAt = 0;

class RequestError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function createAppServer({ env = process.env, deliverEmail = sendEmail, now = Date.now, verifyFirebaseToken = verifyFirebaseIdToken } = {}) {
  const attempts = new Map();
  const sessions = new Map();
  const adminStore = {
    submissions: [],
    reviews: [],
    contacts: [],
    teams: [],
  };

  return createServer(async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "no-referrer");

    const url = new URL(request.url ?? "/", "http://localhost");

    if (url.pathname === "/api/admin/session" && request.method === "POST") {
      const projectId = env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID;
      if (!projectId) {
        sendJson(response, 503, { error: "Firebase project configuration is missing on the server." });
        return;
      }
      const authorization = request.headers.authorization ?? "";
      const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
      if (!token) {
        sendJson(response, 401, { error: "A Firebase ID token is required." });
        return;
      }
      try {
        const claims = await verifyFirebaseToken(token, projectId, now());
        if (!hasAdminAccess({
          email: claims.email,
          emailVerified: claims.email_verified,
          adminClaim: claims.admin === true,
        })) {
          sendJson(response, 403, { error: "This account is not authorized for the TechAlfa admin panel." });
          return;
        }
        const sessionId = randomBytes(32).toString("hex");
        sessions.set(sessionId, { expiresAt: now() + 24 * 60 * 60 * 1000 });
        const isSecure = request.socket.encrypted || request.headers["x-forwarded-proto"] === "https";
        response.setHeader("Set-Cookie", `techalfa_admin_session=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400${isSecure ? "; Secure" : ""}`);
        sendJson(response, 200, { authenticated: true });
      } catch {
        sendJson(response, 401, { error: "Firebase could not verify this sign-in. Please sign in again." });
      }
      return;
    }

    if (url.pathname === "/api/admin/session") {
      if (request.method !== "GET") {
        response.setHeader("Allow", "GET, POST");
        sendJson(response, 405, { error: "Method not allowed." });
        return;
      }
      const session = getAdminSession(request, sessions, now());
      sendJson(response, session ? 200 : 401, session ? { authenticated: true } : { authenticated: false, error: "Not authenticated." });
      return;
    }

    if (url.pathname === "/api/admin/login") {
      if (request.method !== "POST") {
        response.setHeader("Allow", "POST");
        sendJson(response, 405, { error: "Method not allowed." });
        return;
      }
      sendJson(response, 410, { error: "Use Firebase Authentication to sign in." });
      return;
    }

    if (url.pathname === "/api/admin/logout") {
      if (request.method !== "POST") {
        response.setHeader("Allow", "POST");
        sendJson(response, 405, { error: "Method not allowed." });
        return;
      }
      const sessionId = getSessionCookie(request);
      if (sessionId) sessions.delete(sessionId);
      response.setHeader("Set-Cookie", "techalfa_admin_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
      sendJson(response, 200, { message: "Logged out." });
      return;
    }

    if (url.pathname.startsWith("/api/admin/")) {
      const session = getAdminSession(request, sessions);
      if (!session) {
        sendJson(response, 401, { error: "Admin access is required." });
        return;
      }
      if (url.pathname === "/api/admin/overview") {
        sendJson(response, 200, createAdminOverview(adminStore));
        return;
      }
      if (url.pathname === "/api/admin/submissions") {
        sendJson(response, 200, { submissions: adminStore.submissions });
        return;
      }
      if (url.pathname === "/api/admin/reviews") {
        sendJson(response, 200, { reviews: adminStore.reviews });
        return;
      }
      if (url.pathname === "/api/admin/contacts") {
        sendJson(response, 200, { contacts: adminStore.contacts });
        return;
      }
      if (url.pathname === "/api/admin/teams") {
        sendJson(response, 200, { teams: adminStore.teams });
        return;
      }
      if (url.pathname.startsWith("/api/admin/submissions/")) {
        const id = url.pathname.split("/").at(-1);
        if (request.method === "PATCH") {
          const payload = await readJsonBody(request).catch(() => ({}));
          const target = adminStore.submissions.find((entry) => entry.id === id);
          if (!target) {
            sendJson(response, 404, { error: "Submission not found." });
            return;
          }
          target.status = payload.status ?? target.status;
          sendJson(response, 200, { submission: target });
          return;
        }
        if (request.method === "DELETE") {
          adminStore.submissions = adminStore.submissions.filter((entry) => entry.id !== id);
          sendJson(response, 200, { deleted: true });
          return;
        }
      }
      if (url.pathname.startsWith("/api/admin/reviews/")) {
        const id = url.pathname.split("/").at(-1);
        if (request.method === "PATCH") {
          const payload = await readJsonBody(request).catch(() => ({}));
          const target = adminStore.reviews.find((entry) => entry.id === id);
          if (!target) {
            sendJson(response, 404, { error: "Review not found." });
            return;
          }
          target.status = payload.status ?? target.status;
          sendJson(response, 200, { review: target });
          return;
        }
      }
      if (url.pathname.startsWith("/api/admin/contacts/")) {
        const id = url.pathname.split("/").at(-1);
        if (request.method === "PATCH") {
          const payload = await readJsonBody(request).catch(() => ({}));
          const target = adminStore.contacts.find((entry) => entry.id === id);
          if (!target) {
            sendJson(response, 404, { error: "Message not found." });
            return;
          }
          target.status = payload.status ?? target.status;
          sendJson(response, 200, { contact: target });
          return;
        }
        if (request.method === "DELETE") {
          adminStore.contacts = adminStore.contacts.filter((entry) => entry.id !== id);
          sendJson(response, 200, { deleted: true });
          return;
        }
      }
      sendJson(response, 404, { error: "Admin resource not found." });
      return;
    }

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

function getSessionCookie(request) {
  const cookieHeader = request.headers.cookie ?? "";
  for (const entry of cookieHeader.split(";")) {
    const [name, ...rest] = entry.trim().split("=");
    if (name === "techalfa_admin_session") return rest.join("=");
  }
  return null;
}

function getAdminSession(request, sessions, currentTime = Date.now()) {
  const sessionId = getSessionCookie(request);
  if (!sessionId) return null;
  const session = sessions.get(sessionId);
  if (!session || session.expiresAt <= currentTime) {
    sessions.delete(sessionId);
    return null;
  }
  return session;
}

async function verifyFirebaseIdToken(token, projectId, currentTime = Date.now()) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed Firebase ID token.");
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("Unsupported Firebase ID token.");

  const keys = await getFirebaseSigningKeys(currentTime);
  const certificate = keys[header.kid];
  if (!certificate || !verifySignature("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), createPublicKey(certificate), Buffer.from(parts[2], "base64url"))) {
    throw new Error("Invalid Firebase ID token signature.");
  }

  const currentSeconds = Math.floor(currentTime / 1000);
  if (
    claims.aud !== projectId ||
    claims.iss !== `https://securetoken.google.com/${projectId}` ||
    typeof claims.sub !== "string" || !claims.sub ||
    !Number.isFinite(claims.exp) || claims.exp <= currentSeconds ||
    !Number.isFinite(claims.iat) || claims.iat > currentSeconds + 300 ||
    !Number.isFinite(claims.auth_time) || claims.auth_time > currentSeconds + 300
  ) {
    throw new Error("Firebase ID token claims are invalid.");
  }
  return claims;
}

async function getFirebaseSigningKeys(currentTime) {
  if (firebaseSigningKeys && firebaseSigningKeysExpireAt > currentTime) return firebaseSigningKeys;
  const response = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com");
  if (!response.ok) throw new Error("Could not load Firebase signing keys.");
  const keys = await response.json();
  const maxAge = Number(response.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1] ?? 3600);
  firebaseSigningKeys = keys;
  firebaseSigningKeysExpireAt = currentTime + maxAge * 1000;
  return keys;
}

function createAdminOverview(store) {
  return {
    stats: {
      totalApplications: store.submissions.length,
      pendingApprovals: store.submissions.filter((item) => item.status === "new" || item.status === "reviewed").length,
      totalContactMessages: store.contacts.length,
      totalTeams: store.teams.length,
      totalTeamMembers: store.teams.reduce((sum, team) => sum + (Array.isArray(team.members) ? team.members.length : 0), 0),
    },
    recentSubmissions: store.submissions.slice(0, 5),
    recentContacts: store.contacts.slice(0, 5),
  };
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
