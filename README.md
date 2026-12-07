# Linkora starter website

## Already included
- Responsive Bengali/English interface
- Firebase Google sign-in
- Private-by-default profile editor
- Public profile publishing in a separate Firestore collection
- QR generation, PNG download, profile-link copy
- Premium feature preview
- Telegram support: https://t.me/LinkoraOfficialSupport

## Configure Firebase
1. Firebase Console → Project settings → General → Your apps → Web app.
2. Copy the Firebase config into `src/firebase.js`, replacing all `PASTE_...` values.
3. Authentication → Sign-in method → enable Google.
4. Authentication → Settings → Authorized domains: make sure your Firebase Hosting domain is listed.
5. Firestore Database → Create database.
6. Publish the included `firestore.rules`.

## Run
Install Node.js, then run:
`npm install`
`npm run dev`

## Deploy
`npm install -g firebase-tools`
`firebase login`
`firebase init hosting`
Select your existing Firebase project; public directory `dist`; configure as a single-page app; do not overwrite index.html.
Then run:
`npm run build`
`firebase deploy`

## Not production-complete yet
Secure QR share records, daily free quota enforcement, password-protected links, atomic one-time viewing, premium payment verification, photo uploads, account deletion, privacy/terms and security testing still need implementation. Do not advertise these features as active until implemented and tested with trusted server-side logic. The current Premium screen is a preview only; no payment is enabled.
