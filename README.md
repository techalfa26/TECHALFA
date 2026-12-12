
<<<<<<< HEAD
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

The production build prerenders each canonical page with route-specific metadata from `src/seo.js`. The sitemap and crawl policy are published from `public/sitemap.xml` and `public/robots.txt`; keep the sitemap URLs and canonical host in sync if routes or the production domain change. The current canonical host is `https://techalfa.in/`.

To connect Google Search Console:

1. Add the deployed site as a URL-prefix property (`https://techalfa.in/`) and complete one of Google's offered ownership-verification methods. For a custom domain, use a Domain property and its DNS verification record.
2. After verification, open **Sitemaps** and submit `https://techalfa.in/sitemap.xml`.
3. Use **URL Inspection** to request a live test of the homepage and important pages, and review indexing or crawl issues reported by Search Console.

Verification, sitemap submission, and indexing have not been performed automatically. In Vercel, add `techalfa.in` to the project, configure its DNS records as provided by Vercel, and keep `techalfa.vercel.app` assigned so `vercel.json` can permanently redirect the old host. Add `techalfa.in` to Firebase Authentication's authorized domains to preserve sign-in on the custom domain.

## Supplied assets and content

The real TechAlfa logo, About imagery, event poster, leadership portraits, partner marks, and 12 numbered event-gallery photos are imported from `New folder/`. Image imports are bundled by Vite, and gallery images use lazy loading and async decoding.

`src/data.js` is the shared source for the TECHNOVA '26 event shown on the homepage, Events page, event details page, and gallery. The poster contains a registration QR code. The event date is shown as supplied ("1 October") without adding a year.

The theme toggle stores the selected theme in browser local storage. Pending review submissions are likewise stored locally in the submitting browser and are not a shared moderation database.
=======
>>>>>>> origin/main
=======
# 🚀 TechAlfa – Technology & Innovation Community

<p align="center">
  <strong>Learn. Build. Innovate. Grow.</strong>
</p>

<p align="center">
  A Community for Future Innovators, Developers & Technology Enthusiasts.
</p>

<p align="center">
  <a href="https://techalfa.in/">Official Website</a> •
  <a href="https://github.com/techalfa26/techalfa-website">GitHub</a>
</p>

---

## 🌐 About TechAlfa

**TechAlfa** is a Technology & Innovation Community built to bring together students, developers, innovators, and technology enthusiasts who believe in learning, creating, and growing together.

We aim to create an ecosystem where students can explore emerging technologies, enhance their technical skills, collaborate on innovative ideas, participate in hackathons, and gain practical experience beyond traditional classroom learning.

TechAlfa is more than just a community — it is a platform where curiosity meets creativity and ideas turn into innovation.

## 🎯 Our Mission

Our mission is to empower students with practical technical knowledge, industry-relevant skills, and opportunities to explore the evolving world of technology.

We focus on creating an environment where every student gets the opportunity to learn, experiment, collaborate, and grow.

## 🔭 Our Vision

To build a strong and collaborative technology ecosystem that encourages innovation, creativity, leadership, and problem-solving among students.

We envision a future where students don't just learn technology but use it to build meaningful solutions for real-world challenges.

## 💡 What We Do

### 💻 Technical Learning
Providing opportunities to explore programming, web development, software engineering, and emerging technologies.

### 🤖 Applied AI & Innovation
Exploring Artificial Intelligence, Machine Learning, Generative AI, and modern technology trends.

### 🏆 Hackathons & Competitions
Organizing and participating in hackathons, coding competitions, and innovation challenges.

### 🎤 Workshops & Technical Sessions
Conducting practical workshops, expert sessions, and knowledge-sharing activities.

### 🤝 Collaboration & Networking
Connecting students, developers, mentors, and technology enthusiasts to learn and build together.

### 🚀 Project Development
Encouraging members to transform their ideas into practical projects and real-world solutions.

## 🌟 Why Join TechAlfa?

- Learn new and emerging technologies.
- Work on real-world projects.
- Participate in hackathons and competitions.
- Attend technical workshops and sessions.
- Connect with like-minded students and developers.
- Improve communication and teamwork skills.
- Develop leadership and problem-solving abilities.
- Explore opportunities for personal and professional growth.

## 📊 TechAlfa Community at a Glance

| Community Highlights | Statistics |
|---|---:|
| Active Learners | 150+ |
| Events Conducted | 3+ |
| Student Leaders | 15+ |
| Community Approach | 100% Community-First |

## 🏆 Events & Activities

TechAlfa actively promotes technical learning through events, workshops, hackathons, and collaborative initiatives.

Our activities provide students with opportunities to demonstrate their skills, explore new technologies, and interact with the wider technical ecosystem.

Visit our official website to explore upcoming activities and past events.

## 👥 Our Community

TechAlfa believes that a strong community is built through teamwork, leadership, knowledge sharing, and collaboration.

Our community brings together passionate students who contribute through:

- Technical Development
- Educational Activities
- Marketing & Outreach
- Social Media & Content
- Documentation
- Event Management
- HR & Operations
- Community Engagement

Every contribution helps strengthen our shared vision.

## 🌱 Our Core Values

- **Innovation:** Encouraging creative thinking and new ideas.
- **Learning:** Promoting continuous learning and skill development.
- **Collaboration:** Growing together through teamwork.
- **Leadership:** Building confidence and responsibility.
- **Community:** Creating opportunities and supporting one another.
- **Excellence:** Striving for quality in everything we do.

## 🌍 Be a Part of TechAlfa

Whether you are a beginner, developer, student, or technology enthusiast, TechAlfa welcomes people who are passionate about learning and innovation.

Join our community, explore new opportunities, collaborate with others, and become part of a growing technology ecosystem.

**Your journey of innovation starts here!**

<p align="center">
  <a href="https://techalfa.in/">
    <strong>🌐 Explore TechAlfa</strong>
  </a>
</p>

---

## 🔗 Connect With Us

- 🌐 **Website:** https://techalfa.in/
- 💻 **GitHub:** https://github.com/techalfa26/techalfa-website
- 📧 **Email:** lekhtembhare@gmail.com

---

<p align="center">
  <strong>TECHALFA</strong>
  <br/>
  Technology & Innovation Community
  <br/><br/>
  <strong>Learn. Build. Innovate. Grow.</strong>
  <br/><br/>
  Made for Innovators. Built for the Future. ❤️
  <br/>
  © 2026 TechAlfa Community. All Rights Reserved.
</p>
>>>>>>> origin/main
