# TechAlfa India

TechAlfa India is a React 19 and Vite website with responsive Home, About, Events, event details, Team, Gallery, Contact, Opportunities, and community registration pages.

## Local development

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```powershell
npm install
npm run dev
```

## Firebase public content

The public website uses Firebase Firestore to read published events, opportunities, team profiles, gallery images, homepage content, and approved student reviews. Public Join, Contact, and review submissions are also archived in Firestore after the email service accepts them. No Firebase Authentication, Realtime Database, or Storage client is initialized by the website.

Copy `.env.example` to `.env.local` in the repository root and set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` from the existing project's Web App configuration in **Firebase Console → Project settings → Your apps → Web app**. Vite reads `.env.local` when the dev server starts and embeds `VITE_*` values into the frontend during `npm run build`; changing values requires restarting the dev server or rebuilding and redeploying `dist`. `.env.local` is ignored by Git. Firebase web app configuration is client configuration, not an admin credential; never put service-account keys or other private server credentials in `VITE_*` variables or browser code.

The checked-in Firestore rules allow public reads for the website's published content, approved-review reads, and limited public form submissions. They do not allow authenticated admin writes or public content-management writes. The Storage rules keep existing files publicly readable and deny client mutations. These files do not change the live Firebase project unless you explicitly deploy them; no Firebase project, collection, account, or stored file is deleted by this repository change. Deploy the updated rules only if you intend to apply these access changes to the existing project.

If the required public Firestore configuration is missing, live content is disabled and the site falls back to its bundled content. The public forms continue to use FormSubmit independently of Firestore.

The website's Join Community, Contact Us, and Add Review forms submit to FormSubmit's AJAX endpoint for `techalfa2026@gmail.com`. FormSubmit requires the recipient to verify the initial activation email before submissions can be delivered. Until that is done, submissions may fail and the site will show the service's response rather than claiming delivery.

Forms validate required fields, disable repeat submission while sending, include a honeypot, and only show success after FormSubmit confirms acceptance. Student reviews are emailed for moderation, displayed as pending, and saved in browser local storage; sample review drafts remain clearly labeled as unapproved and are not represented as genuine published testimonials.

## Email delivery

FormSubmit handles website forms; no email API key or SMTP credential is included in frontend code. FormSubmit is an external service, and its initial recipient-verification step must be completed manually. The app does not clear a form or display a success state when the service reports an error.

The repository also retains a standalone Node registration API at `server/index.js` with SMTP configuration in `.env.example`. The current website forms do not call that API. Its tests can be run with `npm run test:api`.

## Build, tests, and deployment

```powershell
npm run build
npm run lint
npm run test:api
```

Deploy the Vite `dist` directory as the static frontend. FormSubmit handles form email delivery from the browser. The optional registration API can be deployed separately if required; configure its SMTP credentials only in the server environment and never in frontend/Vite variables.

## Search engine indexing

The production build prerenders each canonical page with route-specific metadata from `src/seo.js`. The sitemap and crawl policy are published from `public/sitemap.xml` and `public/robots.txt`; keep the sitemap URLs and canonical host in sync if routes or the production domain change. The current canonical host is `https://techalfa.vercel.app/`.

To connect Google Search Console:

1. Add the deployed site as a URL-prefix property (`https://techalfa.vercel.app/`) and complete one of Google's offered ownership-verification methods. For a custom domain, use a Domain property and its DNS verification record.
2. After verification, open **Sitemaps** and submit `https://techalfa.vercel.app/sitemap.xml`.
3. Use **URL Inspection** to request a live test of the homepage and important pages, and review indexing or crawl issues reported by Search Console.

Verification, sitemap submission, and indexing have not been performed automatically.

## Supplied assets and content

The real TechAlfa logo, About imagery, event poster, leadership portraits, partner marks, and 12 numbered event-gallery photos are imported from `New folder/`. Image imports are bundled by Vite, and gallery images use lazy loading and async decoding.

`src/data.js` is the shared source for the TECHNOVA '26 event shown on the homepage, Events page, event details page, and gallery. The poster contains a registration QR code. The event date is shown as supplied ("1 October") without adding a year.

The theme toggle stores the selected theme in browser local storage. Pending review submissions are likewise stored locally in the submitting browser and are not a shared moderation database.
