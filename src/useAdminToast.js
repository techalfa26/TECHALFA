import { useContext } from "react";
import { AdminToastContext } from "./AdminToastContext";

export default function useAdminToast() {
  const context = useContext(AdminToastContext);
  if (!context) throw new Error("useAdminToast must be used within AdminToastProvider.");
  return context;
}
