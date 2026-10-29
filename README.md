# TechAlfa Community

TechAlfa Community is a React 19 and Vite website with responsive Home, About, Events, event details, Team, Gallery, Contact, Opportunities, and community registration pages.

## Local development

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```powershell
npm install
npm run dev
```

The Vite development server proxies `/api` requests to the registration API on port 3001. In a second terminal, start it with:

```powershell
npm run api
```

The API can start without email settings, but registration returns an explicit service-unavailable error until email delivery is configured.

## Registration email configuration

Copy `.env.example` to `.env`. It already sets `HR_EMAIL=lekhtembhare258@gmail.com`; add the SMTP credentials supplied by your email provider. `.env` is ignored by Git.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SMTP_HOST` | Yes | SMTP server hostname |
| `SMTP_PORT` | No | SMTP port; defaults to 587 |
| `SMTP_SECURE` | No | Set `true` for implicit TLS, `false` for STARTTLS; defaults based on port 465 |
| `SMTP_USER` | Yes | SMTP authentication user and default sender |
| `SMTP_PASS` | Yes | SMTP authentication password |
| `HR_EMAIL` | Yes | Designated recipient for registration details |
| `MAIL_FROM` | No | Verified sender address; defaults to `SMTP_USER` |
| `PORT` | No | API listen port; defaults to 3001 |
| `TRUST_PROXY` | No | Set `true` only when a trusted proxy overwrites `X-Forwarded-For` |

The API validates submitted fields, rejects oversized and malformed requests, escapes email HTML, uses a hidden honeypot and an in-memory per-IP limit (5 submissions per 15 minutes), and sends registration details only to `HR_EMAIL`. Applicant details are not stored or exposed through a public endpoint. A success response is returned only after the SMTP provider accepts the email; configuration and delivery failures produce non-success responses.

For local email testing, use an authorized SMTP test account and a controlled HR recipient. Do not commit `.env` or put SMTP credentials in frontend/Vite variables.

## Build, tests, and deployment

```powershell
npm run build
npm run lint
npm run test:api
```

Deploy the Vite `dist` directory as the static frontend and run `server/index.js` as a Node service with the production environment variables above. Configure the hosting platform or a trusted reverse proxy to send same-origin `/api/*` requests to that Node service and all other website routes to the Vite SPA. Use HTTPS, restrict the API to the intended website origin at the proxy/platform layer, and configure trusted proxy headers before setting `TRUST_PROXY=true`. For multiple API instances, replace the in-memory request limiter with a shared rate-limit store.

Production email delivery cannot be verified until working SMTP credentials and a verified sender are configured and tested. Registrations are addressed to the HR email above.

## Brand assets and introduction

The existing `public/favicon.svg` is the available TechAlfa logo mark and is reused in the navigation, Home hero, footer, and short first-visit animation. No separate uploaded wordmark image was present in the project assets. The animation plays once per browser session, can be skipped, and is omitted when reduced motion is preferred.

The Contact page uses the supplied registration enquiry email address, `lekhtembhare258@gmail.com`. The Home page displays the requested community statistics and distinguishes upcoming events from the existing event archive.

## Content notes

The project currently contains three event images and existing event descriptions, but no verified team roster, social media profile URLs, or event recordings. The Team page and footer do not invent these details; the gallery and event details show the available project media and clearly labeled placeholder artwork when event photos are unavailable. Public reference pages informed the Team and Gallery layouts only; no third-party assets or branding are included.
