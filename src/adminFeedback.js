const firebaseErrors = {
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/wrong-password": "The email or password is incorrect.",
  "auth/user-not-found": "The email or password is incorrect.",
  "auth/user-disabled": "This administrator account is disabled.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/network-request-failed": "Authentication could not be reached. Check your connection and try again.",
  "permission-denied": "You do not have permission to make this change.",
  "firestore/permission-denied": "You do not have permission to make this change.",
  "unavailable": "Firebase is temporarily unavailable. Please try again.",
  "storage/unauthorized": "You do not have permission to upload this image.",
  "storage/bucket-not-found": "Firebase Storage bucket was not found. Check the project's Storage configuration.",
};
const activeAdminOperations = new Set();
let operationId = 0;

export function getAdminErrorMessage(error) {
  if (typeof error?.code === "string" && firebaseErrors[error.code]) return firebaseErrors[error.code];
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Something went wrong. Please try again.";
}

export function dispatchAdminFeedback(detail) {
  if (typeof window === "undefined") return;
  const isAdminRoute = window.location.pathname.startsWith("/admin");
  if (detail.phase === "start") {
    if (!isAdminRoute) return;
    activeAdminOperations.add(detail.operationId);
  } else if (activeAdminOperations.has(detail.operationId)) {
    if (detail.phase === "finish") activeAdminOperations.delete(detail.operationId);
    else if (!isAdminRoute) return;
  } else if (!isAdminRoute) {
    return;
  }
  window.dispatchEvent(new CustomEvent("techalfa:admin-feedback", { detail }));
}

export async function runAdminOperation(label, action, successMessage = "") {
  const id = ++operationId;
  dispatchAdminFeedback({ phase: "start", operationId: id, label });
  try {
    const result = await action();
    if (successMessage) {
      dispatchAdminFeedback({ phase: "result", operationId: id, message: successMessage, type: "success" });
    }
    return result;
  } catch (error) {
    const neutralResetMessage = label === "Sending password reset…" && error?.code === "auth/user-not-found";
    dispatchAdminFeedback({
      phase: "result",
      operationId: id,
      message: neutralResetMessage
        ? "If an account exists for that address, a password reset link will be sent."
        : getAdminErrorMessage(error),
      type: neutralResetMessage ? "success" : "error",
    });
    throw error;
  } finally {
    dispatchAdminFeedback({ phase: "finish", operationId: id });
  }
}
