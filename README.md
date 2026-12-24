# CareSync web client

Next.js App Router, React JSX, TypeScript utilities, Lucide icons and Sonner notifications. The site includes specialist search, clinic browsing, patient, operator and admin dashboards, role registration, profile editing, assistant chat, support tickets, payment callbacks, receipts and saved doctors.

[CareSync on Vercel](https://caresync-client-tau.vercel.app) · [API source and hosting guide](https://github.com/diprorahman01/caresync-server)

The assistant accepts fictional questions and follow-ups. It links to verified specialists with upcoming slots and clearly labels directory-only results when AI is unavailable. Patients can resume an active checkout and refresh payment status before trying another method. Use test payments only.

## Using the demo

- Patients and doctors can register with a public HTTPS profile image URL (up to 500 characters) or upload a JPG, PNG or WebP file up to 2 MB. Uploads use ImgBB. Use fictional information only.
- Patients can compare fees, reserve a slot, pay in a sandbox, open a confirmed video visit and download receipts and consultation notes. Cancelled visits have no payment action.
- Doctors manage schedules, patient queues and monthly earnings. Admins review credentials, manage departments, read support tickets and see the recorded payment gateway.
- The assistant uses Gemini 3.5 Flash-Lite through the backend. A question and up to three previous questions may be sent to the configured provider. Directory-only results come from the local specialist search.
- The advisory team and partner centres are fictional. The Contact page shows a non-dialable demo number until a public support number is configured. Emergency contact information is separate.

## Local setup

For the disposable API started with `npm run demo`, set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in .env.local. For the persistent API started with `npm run dev`, set the URL to match the server PORT. The client development fallback is `http://127.0.0.1:5051/api`. Use Node.js 22 or 24. Run npm ci then npm run dev in this folder. For a production check run npm run build followed by npm run check and npm start.

The local demo accepts admin@caresync.com, doctor@caresync.com or patient@caresync.com with password Admin@1234. Use fictional data only. Hosted evaluator passwords must be shared separately.

## Deploy

Import this client repository into Vercel as Next.js. Set NEXT_PUBLIC_API_URL to the full Render API base ending in /api with no trailing slash. Leave `NEXT_PUBLIC_SUPPORT_PHONE` blank for the labelled demo number, or supply an authorized phone number in international format. Rebuild after changing it. Configure the exact Vercel origin as CLIENT_URL on the API. Rebuild after changing public variables. Never put provider secrets in this repository. Verify each dashboard by signing in and refreshing the page. Add the website origin to the Google web client. Test the three payment result routes with Stripe test mode and SSLCommerz sandbox, then confirm the server record and download a PDF receipt.

## Deployment check

Open [the directory](https://caresync-client-tau.vercel.app/doctors) and try a city, fee range and specialty together. Refresh a private dashboard after signing in. Check the provider on a sandbox transaction and make sure a cancelled video visit has no payment prompt. Send a fictional question in the assistant and check for the AI guidance label.

## Photos

Illustrative Unsplash photos below are unrelated to the fictional profiles. The assignment demo makes no claim of medical endorsement.

- https://images.unsplash.com/photo-1559839734-2b71ea197ec2
- https://images.unsplash.com/photo-1612349317150-e413f6a5b16d
- https://images.unsplash.com/photo-1622253692010-333f2da6031d
- https://images.unsplash.com/photo-1594824476967-48c8b964273f
- https://images.unsplash.com/photo-1537368910025-700350fe46c7
- https://images.unsplash.com/photo-1576091160399-112ba8d25d1d

Bangladesh emergency number reference https://www.police.gov.bd/en/hot_line_number
