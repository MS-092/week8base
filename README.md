# Welcome to your Expo app 👋

This is a Firebase based with Expo App

Firebase Features:
   Authentication - email/password
   Firestore - collection

Login/logout.

# Important note on Firebase authentication

1. firebase.js is inside .gitignore
2. .then()/.catch() for async function calls
3. Guard deleteUser with currentUser null check
4. Install firebase via npm before importing
5. Keep firebase.js in root, outside of .app folder


# Important note on Firestore database

1. Test mode chosen for initial development
2. Timestamp added in the firestore
3. Wrap addDoc in try/catch
4. Use await addDoc(...) inside an async function
5. Keep n++ inside debug() to track doc write