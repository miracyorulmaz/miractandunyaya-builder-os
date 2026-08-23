import { useEffect, type PropsWithChildren } from "react";
import { usePathname } from "../app/navigation";
import { PublicShell } from "./PublicShell";

export function AppShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const isPrivatePath = pathname === "/giris" || pathname.startsWith("/yonetim");

  useEffect(() => {
    if (!isPrivatePath) return;

    const robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]') ?? document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    if (!robots.isConnected) document.head.append(robots);
    document.head.querySelector('link[rel="canonical"]')?.remove();
    document.head.querySelector("#public-structured-data")?.remove();
  }, [isPrivatePath]);

  if (isPrivatePath) return children;

  return <PublicShell>{children}</PublicShell>;
}
