import { firebaseEnabled, signOutAdmin } from "../firebase";

const adminSessionKey = "techalfa-admin-session";

export async function logoutAdminSession() {
  try {
    if (firebaseEnabled) await signOutAdmin();
  } catch (error) {
    window.alert(error instanceof Error ? error.message : "Unable to sign out cleanly.");
  }

  if (typeof window !== "undefined") {
    window.localStorage.removeItem(adminSessionKey);
    window.location.href = "/admin/login";
  }
}
