import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./App.css";
import App from "./App";
import { AuthProvider } from "./context/auth-provider";
import { InstallmentsProvider } from "./context/installments-provider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <InstallmentsProvider>
          <App />
        </InstallmentsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
