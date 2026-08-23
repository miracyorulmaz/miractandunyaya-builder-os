export type AppRole = "admin";

export interface SessionView {
  role: AppRole | null;
}

const roleStorageKey = "miractan-role";

export function getStoredRole(): AppRole | null {
  const role = window.sessionStorage.getItem(roleStorageKey);
  return role === "admin" ? role : null;
}

export function clearStoredRole() {
  window.sessionStorage.removeItem(roleStorageKey);
}

export async function loginWithPassword(password: string): Promise<SessionView> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  if (!response.ok) throw new Error("invalid_credentials");
  const payload = await response.json() as SessionView;
  if (payload.role !== "admin") throw new Error("invalid_response");

  window.sessionStorage.setItem(roleStorageKey, payload.role);
  return payload;
}

export async function getSession(): Promise<SessionView> {
  const response = await fetch("/api/auth/session", { cache: "no-store" });
  if (!response.ok) throw new Error("session_failed");
  return response.json() as Promise<SessionView>;
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST" });
  clearStoredRole();
}
