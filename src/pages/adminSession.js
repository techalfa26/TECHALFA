import { firebaseEnabled, signOutAdmin } from "../firebase";
import { dispatchAdminFeedback, getAdminErrorMessage } from "../adminFeedback";

const adminSessionKey = "techalfa-admin-session";

export async function logoutAdminSession() {
  try {
    if (firebaseEnabled) await signOutAdmin();
  } catch (error) {
    dispatchAdminFeedback({ phase: "result", message: getAdminErrorMessage(error), type: "error" });
    return;
  }

  if (typeof window !== "undefined") {
    window.localStorage.removeItem(adminSessionKey);
    window.location.href = "/admin/login";
  }
}
