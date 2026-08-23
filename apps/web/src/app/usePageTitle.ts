import { useEffect } from "react";
import { useNavigationRevision } from "./navigation";

const siteTitle = "Miraç'tan Dünyaya";

export function usePageTitle(pageTitle?: string) {
  const navigationRevision = useNavigationRevision();

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} · ${siteTitle}` : siteTitle;

    if (navigationRevision === 0) return;

    const heading = document.querySelector<HTMLElement>("#main-content h1");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }, [navigationRevision, pageTitle]);
}
