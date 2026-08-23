import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AnchorHTMLAttributes, MouseEvent, PropsWithChildren } from "react";

interface NavigateOptions {
  replace?: boolean;
}

interface NavigationContextValue {
  pathname: string;
  navigate: (to: string, options?: NavigateOptions) => void;
  navigationRevision: number;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

function currentPathname() {
  return window.location.pathname || "/";
}

export function NavigationProvider({ children }: PropsWithChildren) {
  const [pathname, setPathname] = useState(currentPathname);
  const [navigationRevision, setNavigationRevision] = useState(0);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(currentPathname());
      setNavigationRevision((current) => current + 1);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname]);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    if (options?.replace) {
      window.history.replaceState({}, "", to);
    } else {
      window.history.pushState({}, "", to);
    }
    setPathname(currentPathname());
    setNavigationRevision((current) => current + 1);
  }, []);

  const value = useMemo(
    () => ({ pathname, navigate, navigationRevision }),
    [navigate, navigationRevision, pathname],
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function usePathname() {
  const context = useContext(NavigationContext);
  if (!context) throw new Error("usePathname must be used inside NavigationProvider");
  return context.pathname;
}

export function useNavigate() {
  const context = useContext(NavigationContext);
  if (!context) throw new Error("useNavigate must be used inside NavigationProvider");
  return context.navigate;
}

// Navigation revision is consumed by the route-title hook, not rendered as a component.
// eslint-disable-next-line react-refresh/only-export-components
export function useNavigationRevision() {
  const context = useContext(NavigationContext);
  if (!context) throw new Error("useNavigationRevision must be used inside NavigationProvider");
  return context.navigationRevision;
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
}

export function Link({ to, onClick, target, ...props }: LinkProps) {
  const navigate = useNavigate();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target === "_blank"
    ) {
      return;
    }

    event.preventDefault();
    navigate(to);
  };

  return <a {...props} href={to} target={target} onClick={handleClick} />;
}
