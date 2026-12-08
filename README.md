# TechAlfa India

TechAlfa India is a React 19 and Vite website with responsive Home, About, Events, event details, Team, Gallery, Contact, Opportunities, and community registration pages.

## Local development

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```powershell
npm install
npm run dev
```

## Firebase and admin portal

The admin portal uses Firebase Authentication (Email/Password), Firestore, and Firebase Storage. The existing project's Realtime Database is also initialized and exported for shared use; current website data operations use Firestore. Copy `.env.example` to `.env.local` in the repository root, then replace the Firebase placeholders with the existing project's Web App configuration from **Firebase Console → Project settings → Your apps → Web app → SDK setup and configuration**. The app requires `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`.

Vite reads `.env.local` when the dev server starts and embeds `VITE_*` values into the frontend during `npm run build`; changing values requires restarting the dev server or rebuilding and redeploying `dist`. For production, configure the same variables in the deployment provider's environment settings for every environment that runs the build (for Vercel, **Project → Settings → Environment Variables**), then redeploy. `.env.local` is ignored by Git. Firebase web app configuration is client configuration, not an admin credential; never put service-account keys or other private server credentials in `VITE_*` variables or browser code. Enable Email/Password sign-in, create Firestore and Storage, and enable Firebase Authentication email-enumeration protection.

Admin access is granted to the configured administrator email addresses, or to other accounts with a verified email and the Firebase ID-token custom claim `admin: true`. Email comparisons are normalized in the application; Firebase Security Rules compare the Firebase email claim case-insensitively. No password is embedded in the site. Grant or remove the claim from a trusted environment using the Firebase Admin SDK and a Firebase Auth UID:

```js
await getAuth().setCustomUserClaims(uid, { admin: true });
```

After changing claims, the user must sign out and sign in again to refresh their ID token. Deploy both rulesets with the Firebase CLI (`firebase deploy --only firestore:rules,storage`). Firestore and Storage protected writes are limited to authenticated administrator accounts. The Gallery, Team, Events, Opportunities, Testimonials, and page-content settings write to Firestore; uploaded images are stored in Storage and their public URLs are referenced by the site.

The Admin Portal uses the configured Firebase Storage bucket for gallery, event, and website-content images. These uploads require bucket-level CORS in addition to the Storage Rules. Team profile images are compressed in the browser to a JPEG/WebP Base64 data URL under 250 KiB and saved directly in the existing Firestore team-member document; this workflow does not call Firebase Storage. The scoped development/production origins, methods, and SDK response headers for other uploads are listed in `storage.cors.json`. If Storage reports that the default bucket does not exist, create/enable it first in **Firebase Console → Storage** for the existing project; then apply the CORS policy from a trusted Google Cloud CLI session:

```powershell
gcloud storage buckets update gs://techalfa-9b77c.firebasestorage.app --cors-file=storage.cors.json --project=techalfa-9b77c
```

Deploy Storage Rules separately with `firebase deploy --only storage`. CORS only permits browser requests from the listed origins; the Storage Rules still require an authenticated admin for mutations.

The repository does not include the existing project's API key or App ID, and no local/deployment environment values are available here. The application reports the exact missing Firebase variables and leaves Firebase services disabled rather than initializing with placeholders. Live authentication, cloud CRUD, and uploads must be verified after setting the existing project's configuration and using an authorized Firebase account.

The website's Join Community and Contact Us forms submit to FormSubmit's AJAX endpoint for `techalfa2026@gmail.com`. FormSubmit requires the recipient to verify the initial activation email before submissions can be delivered. Until that is done, submissions may fail and the site will show the service's response rather than claiming delivery.

The Student Review form writes directly to the existing Firestore `studentReviews` collection with a server timestamp and `status: "pending"`. Firestore Rules allow public creation only with the approved review fields and pending status; only authorized admins can read the moderation queue or approve/reject a review. The public homepage subscribes to documents whose status is exactly `approved`.

## Email delivery

FormSubmit handles the Join Community and Contact Us forms; no email API key or SMTP credential is included in frontend code. FormSubmit is an external service, and its initial recipient-verification step must be completed manually. The app does not clear a form or display a success state when the service reports an error.

The repository also retains a standalone Node registration API at `server/index.js` with SMTP configuration in `.env.example`. The current website forms do not call that API. Its existing tests can be run with `npm run test:api`.

## Build, tests, and deployment

```powershell
npm run build
npm run lint
npm run test:api
```

Deploy the Vite `dist` directory as the static frontend. FormSubmit handles form email delivery from the browser. The retained optional API can be deployed separately if required; configure its SMTP credentials only in the server environment and never in frontend/Vite variables.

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
