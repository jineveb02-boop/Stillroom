STILLROOM V10 — INDEPENDENT GOOGLE SYNC FOR GITHUB PAGES

This version is based on the latest saved V10 Living Garden build, including Adaptive Daily Planner, garden growth, animated iced hydration, existing themes, planning, library, journals, habits, money and backup features. No real personal entries are embedded in this public website package.

IMPORTANT — BACK UP BEFORE UPDATING
On your existing GitHub Pages Stillroom, open Settings > Export data (.json). Keep the downloaded backup somewhere private. Never upload this JSON backup, photos, notes, passwords, or service-account credentials to GitHub. The ZIP contains only app code and public Firebase web settings. The existing browser storage key is unchanged, so the same GitHub origin should retain its local records. If not, restore your private local JSON backup before connecting Google. This build does not transfer records automatically from a different origin, such as a ChatGPT-hosted site or a direct HTML file; use export/import for that migration.

PUBLISH TO YOUR EXISTING GITHUB PAGES SITE
1. Extract this ZIP on your tablet or phone.
2. Open the Stillroom repository on GitHub in Chrome: https://github.com/jineveb02-boop/Stillroom
3. In the branch and directory used by GitHub Pages, use Add file > Upload files. Upload all of the extracted website files directly into that same directory, including index.html, app.js, style.css, sync.js, sw.js, manifest.webmanifest and the icon/font files. Do not upload the ZIP itself. The optional Stillroom.html is a self-contained local fallback and does not have to be uploaded. README.txt and FONT-LICENSE.txt can be included. Commit the changes.
4. Wait for GitHub Pages to finish publishing. Open https://jineveb02-boop.github.io/Stillroom/ in Chrome. Refresh if you still see the old version. Avoid clearing site data, since that can delete local progress. If necessary, close/reopen the installed app after the newest page loads.

CONNECT YOUR FIRST DEVICE (the device with the progress you want to keep)
1. Visit your updated GitHub website while connected to the internet.
2. Check that your existing planner records are present; import the private backup if necessary BEFORE connecting Google.
3. Open Settings > Google sync > Continue with Google. Use the Gmail account you want to sync. Allow the Google popup if blocked; if using a standalone installed app, use normal Chrome to sign in initially.
4. The app will write existing local records if the cloud is empty. Wait until the status reads Synced and verify a few records. Keep the original backup.

CONNECT A SECOND DEVICE
1. Open the same GitHub Pages URL in Chrome, using the same Google account. Export this device's local progress if there is any.
2. Settings > Google sync > Continue with Google. A choice appears when cloud progress already exists. Choose Use existing cloud planner on a fresh/empty device. If you have different local records you want to retain, choose Merge local entries. This adds unique records, keeps established cloud preferences and same-name habit definitions, and offers manual conflict resolution for shared records that differ. Back up first; merging can retain duplicate records if they have different IDs.
3. Wait for Synced. Try adding a small test note on one device and checking that it appears on the other. Then delete it and confirm deletion syncs.
4. Install the website via Chrome menu > Add to Home Screen or Install app. Visit once online and let the site finish loading to cache the offline shell.

OFFLINE AND CONFLICTS
Progress saves in browser storage first. You can use the installed app offline after caching, and your edits synchronize when the app is open, online, and connected to Google. The cloud sync uses per-record revision checks. Simultaneous edits to different records merge; edits to the same record require choosing Keep this device or Use cloud in Settings. Signing out does not erase private local entries; use your own trusted devices. This build blocks cross-account uploading if a different Google account signs into an existing connected device. A device that never reached Synced should not be treated as a backup.

FIREBASE SETUP (already completed in your console)
- Project stillroom-646b3, default Firestore Standard database, Google sign-in enabled.
- Domain jineveb02-boop.github.io authorized in Authentication settings.
- Rules allow authenticated account owners to read/write only documents under /users/{userId}/stillroom/{documentId}. No public reads or writes.
- Spark plan: no scheduled cloud backups or paid storage; downloadable JSON backups remain available. Cloud updates are incremental and chunk larger records, but Firebase has free plan usage limits. Very large photos can exceed the device's storage quota. 

LIMITATIONS
- The app's existing ChatGPT-hosted API is not available on GitHub Pages. Saved link URLs, manual preview information, uploaded cover/poster images and past thumbnails continue to work; automatic link-preview and remote artwork fetching are unavailable on the static hosting build. No cloud proxy is added.
- The standalone Stillroom.html can be opened directly offline, but Google sign-in and synchronization require the https GitHub Pages website. Opening separate file copies may use separate storage. 
- Firebase configuration and JavaScript logic were checked locally, including simulated initial connect, second-device join, offline changes, different-record merge, conflict choice, deletion and large record chunking. Actual Google login, Firebase permissions and two real devices must be verified after publishing. The previous website was not overwritten by this delivery.
- This package preserves the verified V10 Living Garden source. A separate Study & Career Hub UI was not present in the current GitHub build; it can be integrated later. The sync system is ready for its data collections.

