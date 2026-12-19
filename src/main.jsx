import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

try {
  window.localStorage.removeItem("techalfa-theme");
  document.documentElement.dataset.theme = "light";
  document.documentElement.style.colorScheme = "light";
} catch {
  document.documentElement.dataset.theme = "light";
  document.documentElement.style.colorScheme = "light";
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);