import { useCallback, useEffect, useRef, useState } from "react";
import { AdminToastContext } from "./AdminToastContext";

export function AdminToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [pendingOperations, setPendingOperations] = useState(new Map());
  const timeout = useRef(null);
  const toastRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastRef.current?.type === "error" && message === "Data loaded successfully.") return;
    if (timeout.current) window.clearTimeout(timeout.current);
    const nextToast = toastRef.current?.message === message && toastRef.current.type === type
      ? toastRef.current
      : { message, type };
    toastRef.current = nextToast;
    setToast(nextToast);
    timeout.current = window.setTimeout(() => {
      toastRef.current = null;
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => {
    function handleFeedback(event) {
      const { phase, operationId, label, message, type } = event.detail || {};
      if (phase === "start") {
        setPendingOperations((current) => new Map(current).set(operationId, label));
      } else if (phase === "finish") {
        setPendingOperations((current) => {
          const next = new Map(current);
          next.delete(operationId);
          return next;
        });
      } else if (message) {
        showToast(message, type);
      }
    }

    window.addEventListener("techalfa:admin-feedback", handleFeedback);
    return () => {
      window.removeEventListener("techalfa:admin-feedback", handleFeedback);
      if (timeout.current) window.clearTimeout(timeout.current);
      toastRef.current = null;
    };
  }, [showToast]);

  const busyLabel = pendingOperations.size === 1
    ? [...pendingOperations.values()][0]
    : pendingOperations.size > 1 ? `${pendingOperations.size} operations in progress…` : "";

  return (
    <AdminToastContext.Provider value={{ showToast }}>
      {children}
      <div className="admin-toast-region" aria-live="polite" aria-atomic="true">
        {busyLabel && <div className="admin-toast is-loading"><span className="admin-spinner" aria-hidden="true" />{busyLabel}</div>}
        {toast && <div className={`admin-toast is-${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>{toast.message}</div>}
      </div>
    </AdminToastContext.Provider>
  );
}
