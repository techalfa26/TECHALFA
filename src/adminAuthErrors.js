const firebaseSignInMessages = {
  "auth/invalid-credential": "The email or password is incorrect. Use the Firebase account password, not the Gmail password.",
  "auth/wrong-password": "The email or password is incorrect. Use the Firebase account password, not the Gmail password.",
  "auth/user-not-found": "The email or password is incorrect. Use the Firebase account password, not the Gmail password.",
  "auth/operation-not-allowed": "Email/password sign-in is not enabled for this Firebase project.",
  "auth/invalid-api-key": "Firebase rejected the configured Web API key. Check the project's web app configuration.",
  "auth/app-not-authorized": "This app or domain is not authorized for Firebase Authentication.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/user-disabled": "This Firebase account is disabled. Contact the account administrator.",
  "auth/too-many-requests": "Too many sign-in attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Firebase Authentication could not be reached. Check the connection and try again.",
};

export function getAdminSignInErrorMessage(error) {
  const code = typeof error?.code === "string" ? error.code : "";
  if (code.startsWith("auth/")) {
    const message = firebaseSignInMessages[code] ?? "Firebase sign-in failed.";
    return `${message} (${code})`;
  }
  return error instanceof Error ? error.message : "Unable to sign in.";
}
