import type { AdminSession, MessageItem, PortfolioData } from "../types/admin";
import { ADMIN_KEY, DEFAULT_DATA, MESSAGES_KEY, STORAGE_KEY } from "./defaultData";

const ADMIN_SESSION_TTL_MS = 10 * 60 * 1000;

export function deepMerge<T>(base: T, override: any): T {
  if (Array.isArray(base)) return (Array.isArray(override) ? override : base) as T;
  if (base && typeof base === "object") {
    const out: any = { ...(base as any) };
    if (override && typeof override === "object" && !Array.isArray(override)) {
      for (const k of Object.keys(override)) {
        out[k] = k in out ? deepMerge((base as any)[k], override[k]) : override[k];
      }
    }
    return out;
  }
  return (override === undefined ? base : override) as T;
}

export function normalizePortfolioData(input: Partial<PortfolioData>): PortfolioData {
  const data = deepMerge(structuredClone(DEFAULT_DATA), input);
  if (!Array.isArray(input?.socialLinks)) {
    data.socialLinks = [
      { label: "GitHub", url: data.contact.github },
      { label: "LinkedIn", url: data.contact.linkedin },
      { label: "Instagram", url: data.contact.instagram },
    ];
  }
  return data;
}

function ensureUiLinks(d: PortfolioData): PortfolioData {
  const tech = { label: "My Tech Stack", href: "#tech" };
  const hasNav = d.ui.navLinks.some(l => l.href === "#tech");
  const hasFooter = d.ui.footerLinks.some(l => l.href === "#tech");
  if (!hasNav) {
    const i = d.ui.navLinks.findIndex(l => l.href === "#contact");
    d.ui.navLinks.splice(i >= 0 ? i : d.ui.navLinks.length, 0, tech);
  }
  if (!hasFooter) {
    const i = d.ui.footerLinks.findIndex(l => l.href === "#contact");
    d.ui.footerLinks.splice(i >= 0 ? i : d.ui.footerLinks.length, 0, { ...tech });
  }
  if (!d.ui.sectionOrder.includes("tech")) {
    const i = d.ui.sectionOrder.indexOf("contact");
    d.ui.sectionOrder.splice(i >= 0 ? i : d.ui.sectionOrder.length, 0, "tech");
  }
  if (d.ui.sectionVisibility.tech === undefined) d.ui.sectionVisibility.tech = true;
  return d;
}

export function loadData(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return ensureUiLinks(structuredClone(DEFAULT_DATA));
    return ensureUiLinks(normalizePortfolioData(JSON.parse(raw)));
  } catch {
    return ensureUiLinks(structuredClone(DEFAULT_DATA));
  }
}

export function saveData(data: PortfolioData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadMessages(): MessageItem[] {
  try { return JSON.parse(localStorage.getItem(MESSAGES_KEY) || "[]"); } catch { return []; }
}
export function saveMessages(msgs: MessageItem[]) {
  localStorage.setItem(MESSAGES_KEY, JSON.stringify(msgs.slice(0, 200)));
}

export function loadAdmin(): AdminSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (
      !s?.token ||
      !Number.isFinite(s.issuedAt) ||
      !Number.isFinite(s.expiresAt) ||
      s.expiresAt <= s.issuedAt ||
      s.expiresAt - s.issuedAt > ADMIN_SESSION_TTL_MS ||
      Date.now() >= s.expiresAt
    ) {
      localStorage.removeItem(ADMIN_KEY);
      return null;
    }
    return s;
  } catch { return null; }
}
export function saveAdmin(s: AdminSession | null) {
  if (!s) localStorage.removeItem(ADMIN_KEY);
  else localStorage.setItem(ADMIN_KEY, JSON.stringify(s));
}

export function getToken() { return loadAdmin()?.token || ""; }

async function api(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers || {});
  headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(path, { ...init, headers });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    saveAdmin(null);
    window.dispatchEvent(new Event("admin-session-expired"));
  }
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

export async function apiLogin(username: string, password: string) {
  return api("/api/auth", { method: "POST", body: JSON.stringify({ action: "login", username, password }) });
}
export async function apiChangePassword(currentPassword: string, newPassword: string) {
  return api("/api/auth", { method: "POST", body: JSON.stringify({ action: "change-password", currentPassword, newPassword }) });
}
export async function apiGetData() { return api("/api/data"); }
export async function apiPutData(data: PortfolioData) { return api("/api/data", { method: "PUT", body: JSON.stringify({ data }) }); }
export async function apiGetMessages() { return api("/api/messages"); }
export async function apiPostMessage(msg: MessageItem) { return fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(msg) }).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Failed"); return j; }); }
export async function apiDeleteMessage(id: string) { return api("/api/messages", { method: "DELETE", body: JSON.stringify({ id }) }); }
export async function apiClearMessages() { return api("/api/messages", { method: "DELETE", body: JSON.stringify({ all: true }) }); }

export function downloadJson(filename: string, obj: unknown) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename; a.click(); URL.revokeObjectURL(a.href);
}
