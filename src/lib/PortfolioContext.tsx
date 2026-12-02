import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { AdminSession, MessageItem, PortfolioData } from "../types/admin";
import { apiGetData, apiGetMessages, apiPutData, loadAdmin, loadData, loadMessages, normalizePortfolioData, saveAdmin, saveData, saveMessages } from "./adminStorage";
import { DEFAULT_DATA, STORAGE_KEY } from "./defaultData";
function ensureUiLinks(d: PortfolioData){const tech={label:"My Tech Stack",href:"#tech"}; if(!d.ui?.navLinks?.some((l:any)=>l.href==="#tech")){const i=d.ui.navLinks.findIndex((l:any)=>l.href==="#contact"); d.ui.navLinks.splice(i>=0?i:d.ui.navLinks.length,0,tech);} if(!d.ui?.footerLinks?.some((l:any)=>l.href==="#tech")){const i=d.ui.footerLinks.findIndex((l:any)=>l.href==="#contact"); d.ui.footerLinks.splice(i>=0?i:d.ui.footerLinks.length,0,{...tech});} if(!d.ui.sectionOrder.includes("tech")){const i=d.ui.sectionOrder.indexOf("contact"); d.ui.sectionOrder.splice(i>=0?i:d.ui.sectionOrder.length,0,"tech");} if(d.ui.sectionVisibility.tech===undefined) d.ui.sectionVisibility.tech=true; return d;}

type SaveState = "idle" | "saving" | "saved" | "error";
interface Ctx {
  data: PortfolioData;
  setData: (updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)) => void;
  resetData: () => void;
  importData: (obj: any) => void;
  exportData: () => PortfolioData;
  saveState: SaveState;
  saveError: string;
  refreshFromServer: () => Promise<void>;
  admin: AdminSession | null;
  setAdminSession: (s: AdminSession | null) => void;
  messages: MessageItem[];
  setMessages: (m: MessageItem[]) => void;
  refreshMessages: () => Promise<void>;
}

const PortfolioContext = createContext<Ctx | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<PortfolioData>(() => loadData());
  const [admin, setAdmin] = useState<AdminSession | null>(() => loadAdmin());
  const [messages, setMessagesState] = useState<MessageItem[]>(() => loadMessages());
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState("");
  const saveTimer = useRef<number | null>(null);
  const lastServerAt = useRef<string | null>(null);
  const hydrated = useRef(false);

  const setData: Ctx["setData"] = (updater) => {
    setDataState((prev) => {
      const next = ensureUiLinks(typeof updater === "function" ? (updater as any)(prev) : updater);
      saveData(next);
      return next;
    });
    if (admin?.token) {
      setSaveState("saving"); setSaveError("");
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(async () => {
        try {
          const res = await apiPutData(loadData());
          lastServerAt.current = res.updatedAt || lastServerAt.current;
          setSaveState("saved");
        } catch (e: any) {
          setSaveState("error"); setSaveError(e.message || "Save failed");
        }
      }, 700);
    }
  };

  const refreshFromServer = async () => {
    try {
      const res = await apiGetData();
      if (res?.data) {
        const merged = normalizePortfolioData(res.data);
        if (res.updatedAt !== lastServerAt.current || !hydrated.current) {
          lastServerAt.current = res.updatedAt || null;
          setDataState(merged); saveData(merged);
        }
      }
      hydrated.current = true;
    } catch { /* keep cache */ }
  };

  const refreshMessages = async () => {
    if (!loadAdmin()?.token) return;
    try { const res = await apiGetMessages(); const msgs = res.messages || []; setMessagesState(msgs); saveMessages(msgs); } catch {}
  };

  useEffect(() => { refreshFromServer(); const t = window.setInterval(refreshFromServer, 20000); const onFocus = () => refreshFromServer(); window.addEventListener("focus", onFocus); return () => { window.clearInterval(t); window.removeEventListener("focus", onFocus); }; }, []);
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        setDataState(normalizePortfolioData(JSON.parse(event.newValue)));
      } catch (error) {
        console.error("Could not sync portfolio changes from another tab.", error);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => { if (admin) refreshMessages(); }, [admin?.token]);

  const setAdminSession = (s: AdminSession | null) => { setAdmin(s); saveAdmin(s); if (!s) { setSaveState("idle"); setSaveError(""); } };
  const setMessages = (m: MessageItem[]) => { setMessagesState(m); saveMessages(m); };

  const value = useMemo<Ctx>(() => ({
    data, setData, saveState, saveError, refreshFromServer, admin, setAdminSession, messages, setMessages, refreshMessages,
    resetData: () => setData(structuredClone(DEFAULT_DATA)),
    importData: (obj: any) => setData(normalizePortfolioData(obj)),
    exportData: () => data,
  }), [data, saveState, saveError, admin, messages]);

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}

