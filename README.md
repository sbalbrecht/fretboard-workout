# Fretboard Workouts 

* `npm run build-bulma` to compile bulma sass into `index.css`
* `npm run dev` to start dev server
* `npm run dev --host 0.0.0.0` to expose to network for mobile testing
* CI is set up to deploy to firebase, set up via firebase cli (`npm i -g firebase-tools`)
  * `firebase init` used to create `firebase.json`, `.firebaserc`, `.github/workflows` with tweaks to set up as subdomain
