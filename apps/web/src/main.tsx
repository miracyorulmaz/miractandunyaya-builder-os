import "@fontsource/onest/latin-ext-400.css";
import "@fontsource/onest/latin-ext-500.css";
import "@fontsource/onest/latin-ext-700.css";
import "@fontsource/ibm-plex-mono/latin-ext-400.css";
import "@fontsource/ibm-plex-mono/latin-ext-500.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { NavigationProvider } from "./app/navigation";
import { AppRouter } from "./app/router";
import "./styles/base.css";
import "./styles/portfolio.css";
import "./styles/studio.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <NavigationProvider>
      <AppRouter />
    </NavigationProvider>
  </StrictMode>,
);
