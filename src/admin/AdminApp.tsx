import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { usePortfolio } from "../lib/PortfolioContext";
import { apiChangePassword, apiClearMessages, apiDeleteMessage, apiLogin, downloadJson, loadAdmin } from "../lib/adminStorage";
import { resolveGithubPdfUrl } from "../lib/utils";
import { DEFAULT_DATA } from "../lib/defaultData";
import type { MessageItem, PortfolioData } from "../types/admin";

const sections = ["Site & SEO","Profile","Hero","Navigation","UI & Layout","Headings","Stats","About Details","Skills","Projects","Education","Services","Tech Stack","Contact","Social Links","Theme","Messages","Backup","Settings"] as const;
type Section = typeof sections[number];
const MAX_RESUME_SIZE = 300 * 1024;
const MAX_SOCIAL_ICON_SIZE = 10 * 1024;

const SAFE_SVG_ELEMENTS = new Set(["svg","g","path","circle","rect","line","polyline","polygon","ellipse"]);
const SAFE_SVG_ATTRIBUTES = new Set([
  "viewBox","width","height","d","fill","fill-opacity","fill-rule","stroke","stroke-width","stroke-linecap",
  "stroke-linejoin","stroke-miterlimit","stroke-dasharray","stroke-dashoffset","opacity","clip-rule","cx","cy",
  "r","rx","ry","x","y","x1","y1","x2","y2","points","transform","preserveAspectRatio",
]);

function sanitizeSocialIconSvg(source: string): string | null {
  const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
  const root = parsed.documentElement;
  if (root.localName !== "svg" || parsed.querySelector("parsererror")) return null;

  const sanitizeElement = (element: Element): Element | null => {
    if (!SAFE_SVG_ELEMENTS.has(element.localName)) return null;
    const safeElement = parsed.createElementNS("http://www.w3.org/2000/svg", element.localName);
    for (const attribute of Array.from(element.attributes)) {
      if (SAFE_SVG_ATTRIBUTES.has(attribute.name) && !/url\s*\(|javascript:/i.test(attribute.value)) {
        safeElement.setAttribute(attribute.name, attribute.value);
      }
    }
    for (const child of Array.from(element.children)) {
      const safeChild = sanitizeElement(child);
      if (safeChild) safeElement.append(safeChild);
    }
    return safeElement;
  };

  const safeRoot = sanitizeElement(root);
  if (!safeRoot) return null;
  safeRoot.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  return new XMLSerializer().serializeToString(safeRoot);
}

const THEME_PRESETS: { name: string; theme: PortfolioData["theme"] }[] = [
  { name: "Crimson", theme: { accent: "#FF1F3D", accentHot: "#FF4D5E", bg: "#07060A", bg2: "#0E0A12" } },
  { name: "Ocean", theme: { accent: "#06B6D4", accentHot: "#38BDF8", bg: "#06131A", bg2: "#0A1D27" } },
  { name: "Emerald", theme: { accent: "#10B981", accentHot: "#34D399", bg: "#07130F", bg2: "#0D2119" } },
  { name: "Violet", theme: { accent: "#8B5CF6", accentHot: "#C084FC", bg: "#0D0816", bg2: "#171026" } },
  { name: "Amber", theme: { accent: "#F59E0B", accentHot: "#FBBF24", bg: "#161006", bg2: "#25190A" } },
];

function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block"><div className="text-xs font-bold tracking-widest text-white/55 uppercase mb-2">{label}</div>{children}</label>; }
function Input(props: React.InputHTMLAttributes<HTMLInputElement>) { return <input {...props} className={`w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-red/60 ${props.className||""}`} />; }
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [textValue, setTextValue] = useState(value);
  useEffect(() => setTextValue(value), [value]);
  const shortHex = /^#([0-9a-f]{3})$/i.exec(value);
  const pickerValue = /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : shortHex
      ? `#${shortHex[1].split("").map((digit) => digit + digit).join("")}`
      : "#000000";

  return <Field label={label}>
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label={`${label} color picker`}
        value={pickerValue}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-white/10 bg-white/5 p-1"
      />
      <Input
        aria-label={`${label} hex value`}
        value={textValue}
        onChange={(event) => {
          const next = event.target.value;
          setTextValue(next);
          if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(next)) onChange(next);
        }}
        onBlur={() => setTextValue(value)}
      />
    </div>
  </Field>;
}
function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...props} className={`w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-red/60 ${props.className||""}`} />; }
function Btn({ children, onClick, kind="default", type="button", disabled }: any) { const cls = kind==="primary"?"bg-red text-white red-glow":kind==="danger"?"bg-red-500/15 text-red-300 border border-red-500/30":"bg-white/5 text-white border border-white/10"; return <button type={type} disabled={disabled} onClick={onClick} className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase hover:brightness-110 disabled:opacity-50 ${cls}`}>{children}</button>; }
function Card({ title, children, actions }: any) { return <div className="glass rounded-2xl p-5 border border-white/10"><div className="flex items-center justify-between gap-3 mb-4"><h3 className="text-sm font-extrabold tracking-wider uppercase text-white">{title}</h3><div className="flex gap-2">{actions}</div></div>{children}</div>; }
function listToText(arr: string[]) { return arr.join("\n"); }
function textToList(v: string) { return v.split(/\r?\n|,/).map(s=>s.trim()).filter(Boolean); }

function Login() {
  const { setAdminSession } = usePortfolio();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e: FormEvent) => { e.preventDefault(); setLoading(true); setErr(""); try { const s = await apiLogin(username, password); setAdminSession(s); window.location.hash = "#admin"; } catch (e: any) { setErr(e.message || "Login failed"); } finally { setLoading(false); } };
  return <div className="min-h-screen bg-bg text-white flex items-center justify-center p-4"><form onSubmit={submit} className="glass rounded-3xl p-8 w-full max-w-md space-y-4 border border-white/10"><div><div className="text-red text-xs font-bold tracking-[0.25em] uppercase mb-2">Admin Panel</div><h1 className="font-display text-4xl">Sign In</h1></div><Field label="Username"><Input value={username} onChange={e=>setUsername(e.target.value)} /></Field><Field label="Password"><Input type="password" value={password} onChange={e=>setPassword(e.target.value)} /></Field>{err && <div className="text-red-300 text-sm">{err}</div>}<Btn type="submit" kind="primary" disabled={loading}>{loading?"Signing in...":"Sign In"}</Btn><button type="button" className="text-white/50 text-xs underline" onClick={()=>window.location.hash=""}>Back to site</button></form></div>;
}

export default function AdminApp() {
  const { data, setData, admin, setAdminSession, saveState, saveError, messages, refreshMessages, setMessages, resetData, importData } = usePortfolio();
  const [section, setSection] = useState<Section>("Site & SEO");
  const authed = (!!admin?.token && Date.now() < admin.expiresAt) || !!loadAdmin()?.token;

  useEffect(() => { if (authed) refreshMessages(); }, [authed]);
  useEffect(() => {
    if (!admin?.token) return;

    const expiresAt = admin.expiresAt;
    const expireSession = () => {
      if (Date.now() >= expiresAt) setAdminSession(null);
    };
    const onVisibilityChange = () => {
      if (!document.hidden) expireSession();
    };
    const onSessionExpired = () => setAdminSession(null);
    const timeout = window.setTimeout(expireSession, Math.max(0, expiresAt - Date.now()));

    window.addEventListener("focus", expireSession);
    window.addEventListener("admin-session-expired", onSessionExpired);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("focus", expireSession);
      window.removeEventListener("admin-session-expired", onSessionExpired);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [admin?.token, admin?.expiresAt, setAdminSession]);

  if (!authed) return <Login />;

  const patch = (fn: (d: PortfolioData) => void) => setData((prev) => { const next = structuredClone(prev); fn(next); return next; });

  return <div className="min-h-screen bg-bg text-white"><div className="flex min-h-screen">
    <aside className="w-64 shrink-0 border-r border-white/10 p-4 sticky top-0 h-screen overflow-y-auto bg-black/20">
      <div className="mb-5"><div className="text-red text-[10px] font-bold tracking-[0.25em] uppercase">Portfolio Admin</div><div className="font-display text-2xl mt-1">Dashboard</div><div className="text-xs text-white/45 mt-2">{saveState==="saving"?"Saving...":saveState==="saved"?"Saved - live everywhere":saveState==="error"?saveError||"Save failed":"Ready"}</div></div>
      <nav className="space-y-1">{sections.map(s => <button key={s} onClick={()=>setSection(s)} className={`w-full text-left px-3 py-2 rounded-lg text-sm ${section===s?"bg-red/15 text-white border border-red/25":"text-white/65 hover:bg-white/5"}`}>{s}</button>)}</nav>
      <div className="mt-6 space-y-2"><Btn onClick={()=>{window.location.hash="";}}>View Site</Btn><Btn kind="danger" onClick={()=>{setAdminSession(null); window.location.hash="#admin";}}>Logout</Btn></div>
    </aside>
    <main className="flex-1 p-6 md:p-8 space-y-5 overflow-x-hidden">
      <div className="flex items-center justify-between gap-4"><h2 className="font-display text-4xl">{section}</h2><div className="text-xs text-white/40">Signed in as {admin?.username || "admin"}</div></div>
      {section==="Site & SEO" && <SiteSEO data={data} patch={patch} />}
      {section==="Profile" && <Profile data={data} patch={patch} />}
      {section==="Hero" && <HeroEditor data={data} patch={patch} />}
      {section==="Navigation" && <NavigationEditor data={data} patch={patch} />}
      {section==="UI & Layout" && <UILayoutEditor data={data} patch={patch} />}
      {section==="Headings" && <Headings data={data} patch={patch} />}
      {section==="Stats" && <StatsEditor data={data} patch={patch} />}
      {section==="About Details" && <AboutDetailsEditor data={data} patch={patch} />}
      {section==="Skills" && <SkillsEditor data={data} patch={patch} />}
      {section==="Projects" && <ProjectsEditor data={data} patch={patch} />}
      {section==="Education" && <EducationEditor data={data} patch={patch} />}
      {section==="Services" && <ServicesEditor data={data} patch={patch} />}
      {section==="Tech Stack" && <TechEditor data={data} patch={patch} />}
      {section==="Contact" && <ContactEditor data={data} patch={patch} />}
      {section==="Social Links" && <SocialEditor data={data} patch={patch} />}
      {section==="Theme" && <ThemeEditor data={data} patch={patch} />}
      {section==="Messages" && <MessagesEditor messages={messages} refresh={refreshMessages} setMessages={setMessages} />}
      {section==="Backup" && <BackupEditor data={data} importData={importData} resetData={resetData} />}
      {section==="Settings" && <SettingsEditor data={data} patch={patch} />}
    </main>
  </div></div>;
}
function SiteSEO({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Site & SEO"><div className="grid md:grid-cols-2 gap-4">
    <Field label="Site Name"><Input value={data.site.name} onChange={e=>patch(d=>{d.site.name=e.target.value;})} /></Field>
    <Field label="Short Name"><Input value={data.site.shortName} onChange={e=>patch(d=>{d.site.shortName=e.target.value;})} /></Field>
    <Field label="SEO Title"><Input value={data.seo.title} onChange={e=>patch(d=>{d.seo.title=e.target.value;})} /></Field>
    <Field label="OG Title"><Input value={data.seo.ogTitle} onChange={e=>patch(d=>{d.seo.ogTitle=e.target.value;})} /></Field>
    <Field label="SEO Description" ><Textarea rows={3} value={data.seo.description} onChange={e=>patch(d=>{d.seo.description=e.target.value;})} /></Field>
    <Field label="OG Description"><Textarea rows={3} value={data.seo.ogDescription} onChange={e=>patch(d=>{d.seo.ogDescription=e.target.value;})} /></Field>
  </div></Card>;
}
function Profile({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  const [uploadError,setUploadError] = useState("");
  const [resumeUrl,setResumeUrl] = useState(data.resume?.data.startsWith("https:") ? data.resume.data : "");
  const resumeInput = useRef<HTMLInputElement>(null);
  const socialProfileLabels = ["GitHub", "LinkedIn", "Instagram"];
  const updateSocialProfile = (label: string, url: string) => patch(d => {
    const social = d.socialLinks.find(link => link.label.toLowerCase() === label.toLowerCase());
    if (social) social.url = url;
    else if (url.trim()) d.socialLinks.push({ label, url });
  });
  const uploadResume = (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      setUploadError("Please choose a PDF file.");
      return;
    }
    if (file.size > MAX_RESUME_SIZE) {
      setUploadError("The PDF must be 300 KB or smaller.");
      return;
    }
    setUploadError("");
    const reader = new FileReader();
    reader.onerror = () => setUploadError("Could not read the selected PDF.");
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        setUploadError("Could not read the selected PDF.");
        return;
      }
      setResumeUrl("");
      patch(d=>{d.resume={fileName:file.name,data:result};});
    };
    reader.readAsDataURL(file);
  };
  const saveResumeUrl = () => {
    const url = resolveGithubPdfUrl(resumeUrl);
    if (!url) {
      setUploadError("Enter a valid GitHub PDF link (blob or raw URL).");
      return;
    }
    const pathFileName = new URL(url).pathname.split("/").pop() || "resume.pdf";
    let fileName = pathFileName;
    try { fileName = decodeURIComponent(pathFileName); } catch { /* retain the URL-encoded name */ }
    setUploadError("");
    patch(d=>{d.resume={fileName,data:url};});
    setResumeUrl(url);
  };
  return <div className="space-y-4">
    <Card title="Profile"><div className="grid md:grid-cols-2 gap-4">
      <Field label="First Letter"><Input value={data.site.firstLetter} onChange={e=>patch(d=>{d.site.firstLetter=e.target.value;})} /></Field>
      <Field label="Rest Name"><Input value={data.site.restName} onChange={e=>patch(d=>{d.site.restName=e.target.value;})} /></Field>
      <Field label="Portrait URL"><Input value={data.site.portrait} onChange={e=>patch(d=>{d.site.portrait=e.target.value;})} /></Field>
      <Field label="Portrait Alt"><Input value={data.site.portraitAlt||""} onChange={e=>patch(d=>{d.site.portraitAlt=e.target.value;})} /></Field>
      <Field label="Location"><Input value={data.site.location||""} onChange={e=>patch(d=>{d.site.location=e.target.value;})} /></Field>
    </div></Card>
    <Card title="Social Profiles">
      <div className="grid md:grid-cols-3 gap-3">
        {socialProfileLabels.map(label => {
          const social = data.socialLinks.find(link => link.label.toLowerCase() === label.toLowerCase());
          return <div key={label} className="space-y-3 rounded-xl border border-white/10 p-3">
            <Field label={label}>
              <Input value={social?.url || ""} placeholder={`https://${label.toLowerCase()}.com/...`} onChange={e=>updateSocialProfile(label,e.target.value)} />
            </Field>
            {social?.url
              ? <a href={social.url} target="_blank" rel="noreferrer" className="inline-flex px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase bg-white/5 text-white border border-white/10 hover:brightness-110">Open {label}</a>
              : <Btn disabled>Open {label}</Btn>}
          </div>;
        })}
      </div>
    </Card>
    <Card title="Resume PDF">
      <div className="space-y-3">
        <input ref={resumeInput} type="file" accept=".pdf,application/pdf" aria-label="Upload resume PDF" className="hidden" onChange={e=>{uploadResume(e.target.files?.[0]);e.target.value="";}} />
        <p className="text-xs text-white/45">Add, replace, or delete the PDF downloaded from the Resume button in the hero section.</p>
        {data.resume && <div className="flex items-center justify-between gap-3 text-sm text-white/70">
          <span className="truncate">Current file: {data.resume.fileName}</span>
        </div>}
        <div className="flex flex-wrap gap-2">
          {!data.resume && <Btn kind="primary" onClick={()=>resumeInput.current?.click()}>Add Resume</Btn>}
          {data.resume && <Btn onClick={()=>resumeInput.current?.click()}>Edit / Replace Resume</Btn>}
          {data.resume && <Btn kind="danger" onClick={()=>{setResumeUrl("");patch(d=>{d.resume=null;});}}>Delete Resume</Btn>}
        </div>
        <div className="space-y-2 border-t border-white/10 pt-3">
          <Field label="GitHub PDF URL">
            <Input value={resumeUrl} placeholder="https://github.com/owner/repo/blob/main/public/resume/resume.pdf" onChange={e=>setResumeUrl(e.target.value)} />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Btn kind="primary" onClick={saveResumeUrl}>Use GitHub PDF</Btn>
            <span className="text-xs text-white/45">Accepts GitHub blob or raw.githubusercontent.com URLs. Store project PDFs in public/resume.</span>
          </div>
        </div>
        {uploadError && <p role="alert" className="text-sm text-red-300">{uploadError}</p>}
      </div>
    </Card>
  </div>;
}
function AboutDetailsEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <div className="space-y-4">
    <Card title="Labels"><div className="grid md:grid-cols-2 gap-4"><Field label="Tech Label"><Input value={data.ui.aboutTechLabel} onChange={e=>patch(d=>{d.ui.aboutTechLabel=e.target.value;})} /></Field><Field label="Focus Label"><Input value={data.ui.aboutFocusLabel} onChange={e=>patch(d=>{d.ui.aboutFocusLabel=e.target.value;})} /></Field></div></Card>
    <Card title="About Paragraphs"><Textarea rows={8} value={data.about.join("\n\n")} onChange={e=>patch(d=>{d.about=e.target.value.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);})} /></Card>
    <Card title="About Tech"><Textarea rows={4} value={listToText(data.aboutTech)} onChange={e=>patch(d=>{d.aboutTech=textToList(e.target.value);})} /></Card>
    <Card title="About Focus"><Textarea rows={4} value={listToText(data.aboutFocus)} onChange={e=>patch(d=>{d.aboutFocus=textToList(e.target.value);})} /></Card>
  </div>;
}
function HeroEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Hero"><div className="grid md:grid-cols-2 gap-4">
      <Field label="Roles (one per line)"><Textarea rows={4} value={listToText(data.site.roles)} onChange={e=>patch(d=>{d.site.roles=textToList(e.target.value);})} /></Field>
      <Field label="Hero Subtitle"><Input value={data.site.heroSubtitle} onChange={e=>patch(d=>{d.site.heroSubtitle=e.target.value;})} /></Field>
      <Field label="Tagline"><Textarea rows={3} value={data.site.tagline} onChange={e=>patch(d=>{d.site.tagline=e.target.value;})} /></Field>
      <Field label="Primary CTA"><Input value={data.ui.heroPrimaryCta} onChange={e=>patch(d=>{d.ui.heroPrimaryCta=e.target.value;})} /></Field>
      <Field label="Resume Button"><Input value={data.ui.heroResumeCta} onChange={e=>patch(d=>{d.ui.heroResumeCta=e.target.value;})} /></Field>
      <Field label="Secondary CTA"><Input value={data.ui.heroSecondaryCta} onChange={e=>patch(d=>{d.ui.heroSecondaryCta=e.target.value;})} /></Field>
  </div></Card>;
}
function NavigationEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Navigation" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.ui.navLinks.push({label:"New",href:"#"});})}>Add Link</Btn>}>
    <Field label="Navbar CTA"><Input value={data.ui.navCta} onChange={e=>patch(d=>{d.ui.navCta=e.target.value;})} /></Field>
    <div className="space-y-2 mt-4">{data.ui.navLinks.map((l,i)=><div key={i} className="grid md:grid-cols-[1fr_1fr_auto] gap-2"><Input value={l.label} placeholder="Label" onChange={e=>patch(d=>{d.ui.navLinks[i].label=e.target.value;})} /><Input value={l.href} placeholder="#section" onChange={e=>patch(d=>{d.ui.navLinks[i].href=e.target.value;})} /><Btn kind="danger" onClick={()=>patch(d=>{d.ui.navLinks=d.ui.navLinks.filter((_,idx)=>idx!==i);})}>Remove</Btn></div>)}</div>
  </Card>;
}
function UILayoutEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  const keys = data.ui.sectionOrder;
  const move = (i:number,dir:number)=>patch(d=>{const a=d.ui.sectionOrder; const j=i+dir; if(j<0||j>=a.length) return; [a[i],a[j]]=[a[j],a[i]];});
  return <div className="space-y-4"><Card title="Section Order & Visibility"><div className="space-y-2">{keys.map((k,i)=><div key={k} className="flex items-center gap-3 border border-white/10 rounded-xl p-3"><label className="flex items-center gap-2 flex-1 text-sm"><input type="checkbox" checked={data.ui.sectionVisibility[k]!==false} onChange={e=>patch(d=>{d.ui.sectionVisibility[k]=e.target.checked;})} /> {k}</label><Btn onClick={()=>move(i,-1)}>Up</Btn><Btn onClick={()=>move(i,1)}>Down</Btn></div>)}</div></Card><Card title="Footer Links" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.ui.footerLinks.push({label:"New",href:"#"});})}>Add</Btn>}><div className="space-y-2">{data.ui.footerLinks.map((l,i)=><div key={i} className="grid md:grid-cols-[1fr_1fr_auto] gap-2"><Input value={l.label} onChange={e=>patch(d=>{d.ui.footerLinks[i].label=e.target.value;})} /><Input value={l.href} onChange={e=>patch(d=>{d.ui.footerLinks[i].href=e.target.value;})} /><Btn kind="danger" onClick={()=>patch(d=>{d.ui.footerLinks=d.ui.footerLinks.filter((_,idx)=>idx!==i);})}>Remove</Btn></div>)}</div></Card></div>;
}
function Headings({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <div className="space-y-4">{Object.entries(data.headings).map(([key,val]) => <Card key={key} title={key}><div className="grid md:grid-cols-2 gap-4">
    <Field label="Eyebrow"><Input value={val.eyebrow} onChange={e=>patch(d=>{d.headings[key].eyebrow=e.target.value;})} /></Field>
    <Field label="Title"><Input value={val.title} onChange={e=>patch(d=>{d.headings[key].title=e.target.value;})} /></Field>
  </div></Card>)}</div>;
}
function SimpleList({title,items,onChange}:{title:string;items:string[];onChange:(i:string[])=>void}) {
  return <Card title={title} actions={<Btn kind="primary" onClick={()=>onChange([...items,""])}>Add</Btn>}>
    <div className="space-y-2">{items.map((it,i)=><div key={i} className="flex gap-2"><Input value={it} onChange={e=>{const n=[...items]; n[i]=e.target.value; onChange(n);}} /><Btn kind="danger" onClick={()=>onChange(items.filter((_,idx)=>idx!==i))}>X</Btn></div>)}</div>
  </Card>;
}
function StatsEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Stats" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.stats.push({value:1,suffix:"+",label:"NEW STAT"});})}>Add</Btn>}>
    <div className="space-y-3">{data.stats.map((s,i)=><div key={i} className="grid md:grid-cols-4 gap-2 items-end border border-white/10 rounded-xl p-3">
      <Field label="Value"><Input type="number" value={s.value} onChange={e=>patch(d=>{d.stats[i].value=Number(e.target.value);})} /></Field>
      <Field label="Suffix"><Input value={s.suffix} onChange={e=>patch(d=>{d.stats[i].suffix=e.target.value;})} /></Field>
      <Field label="Label"><Input value={s.label} onChange={e=>patch(d=>{d.stats[i].label=e.target.value;})} /></Field>
      <Btn kind="danger" onClick={()=>patch(d=>{d.stats=d.stats.filter((_,idx)=>idx!==i);})}>Remove</Btn>
    </div>)}</div>
  </Card>;
}
function SkillsEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Skill Categories" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.skillCategories.push({title:"New Skill",items:"ITEMS",badge:"PROFICIENT"});})}>Add</Btn>}>
    <div className="space-y-3">{data.skillCategories.map((s,i)=><div key={i} className="grid md:grid-cols-4 gap-2 items-end border border-white/10 rounded-xl p-3">
      <Field label="Title"><Input value={s.title} onChange={e=>patch(d=>{d.skillCategories[i].title=e.target.value;})} /></Field>
      <Field label="Items"><Input value={s.items} onChange={e=>patch(d=>{d.skillCategories[i].items=e.target.value;})} /></Field>
      <Field label="Badge"><Input value={s.badge} onChange={e=>patch(d=>{d.skillCategories[i].badge=e.target.value;})} /></Field>
      <Btn kind="danger" onClick={()=>patch(d=>{d.skillCategories=d.skillCategories.filter((_,idx)=>idx!==i);})}>Remove</Btn>
    </div>)}</div>
  </Card>;
}
function ProjectsEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Projects" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.projects.push({id:String(d.projects.length+1).padStart(2,"0"),title:"New Project",type:"Type",tags:[],desc:"",impact:"",image:"",live:"#",github:"#"});})}>Add</Btn>}>
    <div className="space-y-4">{data.projects.map((p,i)=><div key={i} className="border border-white/10 rounded-xl p-4 space-y-3">
      <div className="grid md:grid-cols-4 gap-2"><Field label="ID"><Input value={p.id} onChange={e=>patch(d=>{d.projects[i].id=e.target.value;})} /></Field><Field label="Title"><Input value={p.title} onChange={e=>patch(d=>{d.projects[i].title=e.target.value;})} /></Field><Field label="Type"><Input value={p.type} onChange={e=>patch(d=>{d.projects[i].type=e.target.value;})} /></Field><Field label="Status"><Input value={p.status||""} onChange={e=>patch(d=>{d.projects[i].status=e.target.value;})} /></Field></div>
      <div className="grid md:grid-cols-2 gap-2"><Field label="Image"><Input value={p.image} onChange={e=>patch(d=>{d.projects[i].image=e.target.value;})} /></Field><Field label="Tags (comma/newline)"><Input value={p.tags.join(", ")} onChange={e=>patch(d=>{d.projects[i].tags=textToList(e.target.value);})} /></Field></div>
      <Field label="Description"><Textarea rows={3} value={p.desc} onChange={e=>patch(d=>{d.projects[i].desc=e.target.value;})} /></Field>
      <Field label="Impact"><Textarea rows={2} value={p.impact} onChange={e=>patch(d=>{d.projects[i].impact=e.target.value;})} /></Field>
      <div className="grid md:grid-cols-3 gap-2"><Field label="Live URL"><Input value={p.live} onChange={e=>patch(d=>{d.projects[i].live=e.target.value;})} /></Field><Field label="GitHub URL"><Input value={p.github} onChange={e=>patch(d=>{d.projects[i].github=e.target.value;})} /></Field><div className="flex items-end"><Btn kind="danger" onClick={()=>patch(d=>{d.projects=d.projects.filter((_,idx)=>idx!==i);})}>Remove</Btn></div></div>
    </div>)}</div>
  </Card>;
}
function EducationEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Education" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.education.push({period:"",title:"New Education",institution:"",desc:"",highlights:[]});})}>Add</Btn>}>
    <div className="space-y-4">{data.education.map((e,i)=><div key={i} className="border border-white/10 rounded-xl p-4 space-y-3">
      <div className="grid md:grid-cols-3 gap-2"><Field label="Period"><Input value={e.period} onChange={ev=>patch(d=>{d.education[i].period=ev.target.value;})} /></Field><Field label="Title"><Input value={e.title} onChange={ev=>patch(d=>{d.education[i].title=ev.target.value;})} /></Field><Field label="Institution"><Input value={e.institution} onChange={ev=>patch(d=>{d.education[i].institution=ev.target.value;})} /></Field></div>
      <Field label="Description"><Textarea rows={3} value={e.desc} onChange={ev=>patch(d=>{d.education[i].desc=ev.target.value;})} /></Field>
      <Field label="Highlights (comma/newline)"><Input value={e.highlights.join(", ")} onChange={ev=>patch(d=>{d.education[i].highlights=textToList(ev.target.value);})} /></Field>
      <Btn kind="danger" onClick={()=>patch(d=>{d.education=d.education.filter((_,idx)=>idx!==i);})}>Remove</Btn>
    </div>)}</div>
  </Card>;
}
function ServicesEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <div className="space-y-4"><Card title="Service Labels"><div className="grid md:grid-cols-3 gap-4"><Field label="Price Label"><Input value={data.ui.servicesPriceLabel} onChange={e=>patch(d=>{d.ui.servicesPriceLabel=e.target.value;})} /></Field><Field label="Specialty Label"><Input value={data.ui.servicesSpecialtyLabel} onChange={e=>patch(d=>{d.ui.servicesSpecialtyLabel=e.target.value;})} /></Field><Field label="Book Button"><Input value={data.ui.servicesBookLabel} onChange={e=>patch(d=>{d.ui.servicesBookLabel=e.target.value;})} /></Field></div></Card><Card title="Services" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.services.push({id:String(d.services.length+1).padStart(2,"0"),title:"New Service",specialty:false,price:"",desc:"",deliverables:[]});})}>Add</Btn>}>
    <div className="space-y-4">{data.services.map((s,i)=><div key={i} className="border border-white/10 rounded-xl p-4 space-y-3">
      <div className="grid md:grid-cols-4 gap-2"><Field label="ID"><Input value={s.id} onChange={e=>patch(d=>{d.services[i].id=e.target.value;})} /></Field><Field label="Title"><Input value={s.title} onChange={e=>patch(d=>{d.services[i].title=e.target.value;})} /></Field><Field label="Price"><Input value={s.price} onChange={e=>patch(d=>{d.services[i].price=e.target.value;})} /></Field><label className="flex items-center gap-2 text-sm text-white/70 pt-6"><input type="checkbox" checked={!!s.specialty} onChange={e=>patch(d=>{d.services[i].specialty=e.target.checked;})} /> Specialty</label></div>
      <Field label="Description"><Textarea rows={2} value={s.desc} onChange={e=>patch(d=>{d.services[i].desc=e.target.value;})} /></Field>
      <Field label="Deliverables (comma/newline)"><Input value={s.deliverables.join(", ")} onChange={e=>patch(d=>{d.services[i].deliverables=textToList(e.target.value);})} /></Field>
      <Btn kind="danger" onClick={()=>patch(d=>{d.services=d.services.filter((_,idx)=>idx!==i);})}>Remove</Btn>
    </div>)}</div>
  </Card></div>;
}
function TechEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Tech Stack" actions={<Btn kind="primary" onClick={()=>patch(d=>{d.techStack.push({name:"New",icon:"react",color:"#ffffff"});})}>Add</Btn>}>
    <div className="space-y-3">{data.techStack.map((t,i)=><div key={i} className="grid md:grid-cols-4 gap-2 items-end border border-white/10 rounded-xl p-3">
      <Field label="Name"><Input value={t.name} onChange={e=>patch(d=>{d.techStack[i].name=e.target.value;})} /></Field>
      <Field label="Icon key"><Input value={t.icon} onChange={e=>patch(d=>{d.techStack[i].icon=e.target.value;})} /></Field>
      <Field label="Color"><Input value={t.color} onChange={e=>patch(d=>{d.techStack[i].color=e.target.value;})} /></Field>
      <Btn kind="danger" onClick={()=>patch(d=>{d.techStack=d.techStack.filter((_,idx)=>idx!==i);})}>Remove</Btn>
    </div>)}</div>
  </Card>;
}
function ContactEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  return <Card title="Contact"><div className="grid md:grid-cols-2 gap-4">
    <Field label="Email"><Input value={data.contact.email} onChange={e=>patch(d=>{d.contact.email=e.target.value;})} /></Field>
    <Field label="Phone"><Input value={data.contact.phone} onChange={e=>patch(d=>{d.contact.phone=e.target.value;})} /></Field>
    <Field label="WhatsApp URL"><Input value={data.contact.whatsapp} onChange={e=>patch(d=>{d.contact.whatsapp=e.target.value;})} /></Field>
    <Field label="Status Badge"><Input value={data.ui.contactStatus} onChange={e=>patch(d=>{d.ui.contactStatus=e.target.value;})} /></Field>
    <Field label="Name Label"><Input value={data.ui.contactNameLabel} onChange={e=>patch(d=>{d.ui.contactNameLabel=e.target.value;})} /></Field>
    <Field label="Email Label"><Input value={data.ui.contactEmailLabel} onChange={e=>patch(d=>{d.ui.contactEmailLabel=e.target.value;})} /></Field>
    <Field label="Message Label"><Input value={data.ui.contactMessageLabel} onChange={e=>patch(d=>{d.ui.contactMessageLabel=e.target.value;})} /></Field>
    <Field label="Message Placeholder"><Input value={data.ui.contactMessagePlaceholder} onChange={e=>patch(d=>{d.ui.contactMessagePlaceholder=e.target.value;})} /></Field>
    <Field label="Submit Button"><Input value={data.ui.contactSubmit} onChange={e=>patch(d=>{d.ui.contactSubmit=e.target.value;})} /></Field>
    <Field label="Success Message"><Input value={data.ui.contactSuccess} onChange={e=>patch(d=>{d.ui.contactSuccess=e.target.value;})} /></Field>
    <Field label="Error Message"><Input value={data.ui.contactError} onChange={e=>patch(d=>{d.ui.contactError=e.target.value;})} /></Field>
  </div></Card>;
}
function SocialEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  const [editingIndex,setEditingIndex] = useState<number|null>(null);
  const [iconError,setIconError] = useState("");
  const uploadIcon = (index:number,file:File|undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".svg") && file.type !== "image/svg+xml") {
      setIconError("Please choose an SVG file.");
      return;
    }
    if (file.size > MAX_SOCIAL_ICON_SIZE) {
      setIconError("The SVG icon must be 10 KB or smaller.");
      return;
    }
    setIconError("");
    const reader = new FileReader();
    reader.onerror = () => setIconError("Could not read the SVG icon.");
    reader.onload = () => {
      const source = reader.result;
      if (typeof source !== "string") {
        setIconError("Could not read the SVG icon.");
        return;
      }
      const safeSvg = sanitizeSocialIconSvg(source);
      if (!safeSvg) {
        setIconError("The SVG is invalid or does not contain a supported icon.");
        return;
      }
      patch(d=>{d.socialLinks[index].iconSvg=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(safeSvg)}`;});
    };
    reader.readAsText(file);
  };
  return <Card title="Social Links" actions={<Btn kind="primary" onClick={()=>{const index=data.socialLinks.length;patch(d=>{d.socialLinks.push({label:"",url:""});});setEditingIndex(index);}}>Add Another Social Link</Btn>}>
    <div className="space-y-3">
      {data.socialLinks.map((link,i)=><div key={i} className="flex flex-col md:flex-row md:items-center gap-2 border border-white/10 rounded-xl p-3">
        {editingIndex===i ? <>
          <Input aria-label="Social link name" placeholder="Name (e.g. GitHub)" value={link.label} onChange={e=>patch(d=>{d.socialLinks[i].label=e.target.value;})} />
          <Input aria-label="Social link URL" placeholder="https://..." value={link.url} onChange={e=>patch(d=>{d.socialLinks[i].url=e.target.value;})} />
          <Field label="Upload or replace SVG icon (max 10 KB)">
            <Input type="file" accept=".svg,image/svg+xml" onChange={e=>{uploadIcon(i,e.target.files?.[0]);e.target.value="";}} />
          </Field>
          {link.iconSvg && <div className="flex items-center gap-2">
            <img src={link.iconSvg} alt="" className="h-6 w-6 object-contain" />
            <Btn onClick={()=>patch(d=>{delete d.socialLinks[i].iconSvg;})}>Remove Icon</Btn>
          </div>}
          <Btn onClick={()=>setEditingIndex(null)}>Done</Btn>
        </> : <>
          <div className="flex-1 min-w-0 flex items-center gap-3">
            {link.iconSvg && <img src={link.iconSvg} alt="" className="h-6 w-6 shrink-0 object-contain" />}
            <div className="min-w-0"><div className="text-sm font-bold text-white">{link.label || "Unnamed link"}</div><div className="text-xs text-white/45 truncate">{link.url}</div></div>
          </div>
          <Btn onClick={()=>setEditingIndex(i)}>Edit</Btn>
        </>}
        <Btn kind="danger" onClick={()=>{patch(d=>{d.socialLinks=d.socialLinks.filter((_,index)=>index!==i);});setEditingIndex(current=>current===i?null:current!==null&&current>i?current-1:current);}}>Remove</Btn>
      </div>)}
      {!data.socialLinks.length && <p className="text-sm text-white/45">No social links added.</p>}
      {iconError && <p role="alert" className="text-sm text-red-300">{iconError}</p>}
    </div>
  </Card>;
}
function ThemeEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  const applyTheme = (theme: PortfolioData["theme"]) => patch(d=>{d.theme={...theme};});
  return <Card title="Theme" actions={<Btn onClick={()=>applyTheme(DEFAULT_DATA.theme)}>Reset Colors</Btn>}>
    <div className="space-y-5">
      <div>
        <div className="text-xs font-bold tracking-widest text-white/55 uppercase mb-2">Matching Presets</div>
        <div className="flex flex-wrap gap-2">
          {THEME_PRESETS.map(({name,theme}) => {
            const selected = data.theme.accent===theme.accent && data.theme.accentHot===theme.accentHot && data.theme.bg===theme.bg && data.theme.bg2===theme.bg2;
            return <button
              key={name}
              type="button"
              aria-label={`Apply ${name} theme`}
              aria-pressed={selected}
              onClick={()=>applyTheme(theme)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${selected?"border-red/50 bg-red/10 text-white":"border-white/10 bg-white/5 text-white/70 hover:bg-white/10"}`}
            >
              <span aria-hidden="true" className="h-3 w-6 rounded-full" style={{background:`linear-gradient(90deg, ${theme.accent}, ${theme.accentHot})`}} />
              {name}
            </button>;
          })}
        </div>
        <p className="mt-2 text-xs text-white/45">Choose a coordinated palette, then adjust individual colors below.</p>
      </div>
      <div className="grid md:grid-cols-4 gap-4">
        <ColorField label="Accent" value={data.theme.accent} onChange={value=>patch(d=>{d.theme.accent=value;})} />
        <ColorField label="Accent Hot" value={data.theme.accentHot} onChange={value=>patch(d=>{d.theme.accentHot=value;})} />
        <ColorField label="Background" value={data.theme.bg} onChange={value=>patch(d=>{d.theme.bg=value;})} />
        <ColorField label="Background 2" value={data.theme.bg2} onChange={value=>patch(d=>{d.theme.bg2=value;})} />
      </div>
    </div>
  </Card>;
}
function MessagesEditor({messages,refresh,setMessages}:{messages:MessageItem[];refresh:()=>Promise<void>;setMessages:(m:MessageItem[])=>void}) {
  const remove = async (id?: string) => { if (!id) return; await apiDeleteMessage(id); await refresh(); };
  const clear = async () => { await apiClearMessages(); setMessages([]); await refresh(); };
  return <Card title="Messages" actions={<><Btn onClick={refresh}>Refresh</Btn><Btn kind="danger" onClick={clear}>Clear All</Btn></>}>
    <div className="space-y-3">{messages.length===0 && <div className="text-white/50 text-sm">No messages.</div>}{messages.map((m,i)=><div key={m.id||i} className="border border-white/10 rounded-xl p-4"><div className="flex justify-between gap-3"><div><div className="font-semibold">{m.name} <span className="text-white/40 text-sm">&lt;{m.email}&gt;</span></div><div className="text-xs text-white/40">{m.subject||"Message"} {m.createdAt?`• ${new Date(m.createdAt).toLocaleString()}`:""}</div></div><Btn kind="danger" onClick={()=>remove(m.id)}>Delete</Btn></div><p className="text-white/75 text-sm mt-2 whitespace-pre-wrap">{m.message}</p></div>)}</div>
  </Card>;
}
function BackupEditor({data,importData,resetData}:{data:PortfolioData;importData:(obj:any)=>void;resetData:()=>void}) {
  return <Card title="Backup">
    <div className="flex flex-wrap gap-2 mb-4">
      <Btn kind="primary" onClick={()=>downloadJson("portfolio-data.json", data)}>Export JSON</Btn>
      <Btn onClick={()=>downloadJson("portfolio-defaults.json", DEFAULT_DATA)}>Export Defaults</Btn>
      <Btn kind="danger" onClick={()=>{ if(confirm("Reset to defaults?")) resetData(); }}>Reset to Defaults</Btn>
    </div>
    <Field label="Import JSON"><Textarea rows={10} placeholder="Paste JSON here and click Import" id="import-json" /></Field>
    <div className="mt-3"><Btn onClick={()=>{ const el=document.getElementById("import-json") as HTMLTextAreaElement|null; if(!el?.value) return; try{ importData(JSON.parse(el.value)); alert("Imported"); } catch(e:any){ alert(e.message||"Invalid JSON"); } }}>Import</Btn></div>
  </Card>;
}
function SettingsEditor({data,patch}:{data:PortfolioData;patch:(fn:(d:PortfolioData)=>void)=>void}) {
  const [cur,setCur]=useState(""); const [next,setNext]=useState(""); const [msg,setMsg]=useState(""); const [err,setErr]=useState("");
  const change = async () => { setMsg(""); setErr(""); try { const r = await apiChangePassword(cur,next); setMsg(r.message||"Password updated"); setCur(""); setNext(""); } catch(e:any){ setErr(e.message||"Failed"); } };
  return <div className="space-y-4">
    <Card title="Settings"><div className="grid md:grid-cols-2 gap-4">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.settings.showPreloader} onChange={e=>patch(d=>{d.settings.showPreloader=e.target.checked;})} /> Show preloader</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.settings.maintenanceMode} onChange={e=>patch(d=>{d.settings.maintenanceMode=e.target.checked;})} /> Maintenance mode (stored only)</label>
      <Field label="Preloader Line"><Input value={data.ui.preloaderLine} onChange={e=>patch(d=>{d.ui.preloaderLine=e.target.value;})} /></Field>
      <Field label="Footer Text"><Input value={data.ui.footerText} onChange={e=>patch(d=>{d.ui.footerText=e.target.value;})} /></Field>
    </div></Card>
    <Card title="Change Password"><div className="grid md:grid-cols-2 gap-4">
      <Field label="Current Password"><Input type="password" value={cur} onChange={e=>setCur(e.target.value)} /></Field>
      <Field label="New Password"><Input type="password" value={next} onChange={e=>setNext(e.target.value)} /></Field>
    </div>{err && <div className="text-red-300 text-sm mt-2">{err}</div>}{msg && <div className="text-green-300 text-sm mt-2">{msg}</div>}<div className="mt-3"><Btn kind="primary" onClick={change}>Update Password</Btn></div></Card>
  </div>;
}

