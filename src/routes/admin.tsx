import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode, type ChangeEvent } from "react";
import * as Icons from "lucide-react";
import {
  LayoutDashboard, User, Sparkles, Film, Youtube, Users, Wrench,
  Info, MessageCircle, Settings as SettingsIcon, LogOut, Eye, Save,
  Plus, Trash2, ArrowUp, ArrowDown, X, Menu, Upload, Star, EyeOff,
  CheckCircle2, AlertCircle, RefreshCw,
} from "lucide-react";
import {
  useCMS, REEL_CATEGORIES, YT_CATEGORIES,
  type Profile, type Hero, type AboutContent, type ContactContent,
  type WebsiteSettings, type Reel, type YouTubeProject, type Client, type Service,
} from "@/lib/cms-store";
import { useAdminAuth } from "@/lib/admin-auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Kamran" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

/* ---------- atoms ---------- */

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-primary uppercase tracking-wide">{label}</span>
      {hint && <span className="ml-2 text-xs text-muted-foreground font-normal normal-case">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full glass rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${props.className ?? ""}`}
    />
  );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full glass rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 min-h-[100px] ${props.className ?? ""}`}
    />
  );
}

function Select({ children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={`w-full glass rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${rest.className ?? ""}`}>
      {children}
    </select>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-sm font-medium text-primary">
      <span className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-primary" : "bg-muted"}`}>
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
      </span>
      {label}
    </button>
  );
}

function Btn({ children, variant = "primary", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  const cls = variant === "primary"
    ? "bg-primary text-primary-foreground btn-glow"
    : variant === "danger"
    ? "bg-destructive text-destructive-foreground hover:opacity-90"
    : "glass text-primary hover:scale-[1.02]";
  return (
    <button {...rest} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${cls} ${rest.className ?? ""}`}>
      {children}
    </button>
  );
}

function ImageInput({ value, onChange, label = "Image" }: { value: string; onChange: (v: string) => void; label?: string }) {
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      alert("Image too large (max 2 MB). Tip: paste a URL instead.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(f);
  };
  return (
    <Field label={label} hint="Upload (≤2MB) or paste a URL">
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="relative h-24 w-24 rounded-xl overflow-hidden glass-dark shrink-0 grid place-items-center">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <Icons.Image className="h-8 w-8 text-primary/40" />}
        </div>
        <div className="flex-1 w-full space-y-2">
          <TextInput placeholder="https://..." value={value} onChange={(e) => onChange(e.target.value)} />
          <label className="inline-flex items-center gap-2 glass rounded-xl px-3 py-2 text-xs font-semibold text-primary cursor-pointer hover:scale-[1.02] transition">
            <Upload className="h-3.5 w-3.5" /> Upload file
            <input type="file" accept="image/*" className="hidden" onChange={onFile} />
          </label>
          {value && <button type="button" onClick={() => onChange("")} className="text-xs text-destructive ml-3">Clear</button>}
        </div>
      </div>
    </Field>
  );
}

function Card({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="glass-dark rounded-2xl p-5 sm:p-6">
      {(title || action) && (
        <div className="flex items-center justify-between mb-5">
          {title && <h3 className="font-display font-bold text-lg">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

function Toast({ msg, kind, onClose }: { msg: string; kind: "ok" | "err"; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className={`fixed bottom-6 right-6 z-[100] glass rounded-2xl px-4 py-3 flex items-center gap-2 font-semibold text-sm shadow-[var(--shadow-glow)] ${kind === "ok" ? "text-primary" : "text-destructive"}`}>
      {kind === "ok" ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
      {msg}
    </div>
  );
}

/* ---------- LOGIN ---------- */

function LoginScreen() {
  const auth = useAdminAuth();
  const mode = auth.hasAccount ? "login" : "signup";
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = mode === "signup" ? await auth.signup(email, pass) : await auth.login(email, pass);
    setBusy(false);
    if (!res.ok) setError(res.error || "Something went wrong");
  };

  return (
    <div className="min-h-screen relative grid place-items-center px-4 bg-background overflow-hidden">
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob h-[480px] w-[480px] -top-32 -left-32 bg-primary/30" />
        <div className="blob h-[420px] w-[420px] bottom-0 right-0 bg-primary-glow/30" style={{ animationDelay: "-8s" }} />
      </div>
      <div className="relative glass-dark rounded-3xl p-8 sm:p-10 w-full max-w-md">
        <div className="flex items-center gap-3 mb-2">
          <span className="grid place-items-center h-11 w-11 rounded-2xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-glow)]">K</span>
          <div>
            <h1 className="font-display font-bold text-xl text-gradient-blue">Kamran Admin</h1>
            <p className="text-xs text-muted-foreground">{mode === "signup" ? "Create the admin account" : "Sign in to manage your site"}</p>
          </div>
        </div>
        {mode === "signup" && (
          <p className="mt-4 mb-4 text-xs text-primary glass rounded-xl p-3">
            First time setup — choose an email and password. Only one account can be created.
          </p>
        )}
        <form onSubmit={submit} className="mt-4 space-y-4">
          <Field label="Email">
            <TextInput type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </Field>
          <Field label="Password" hint="min 6 chars">
            <TextInput type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" />
          </Field>
          {error && <p className="text-sm text-destructive font-medium">{error}</p>}
          <Btn type="submit" disabled={busy} className="w-full justify-center">
            {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </Btn>
        </form>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Demo auth — data lives in your browser. Connect Lovable Cloud later for real auth & sync across devices.
        </p>
      </div>
    </div>
  );
}

/* ---------- SECTION RENDERERS ---------- */

type SectionKey =
  | "dashboard" | "profile" | "hero" | "reels" | "youtube"
  | "clients" | "services" | "about" | "contact" | "settings";

const SECTIONS: { key: SectionKey; label: string; icon: Icons.LucideIcon }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "profile", label: "Profile", icon: User },
  { key: "hero", label: "Hero Section", icon: Sparkles },
  { key: "reels", label: "Reels Portfolio", icon: Film },
  { key: "youtube", label: "YouTube Portfolio", icon: Youtube },
  { key: "clients", label: "Clients", icon: Users },
  { key: "services", label: "Services", icon: Wrench },
  { key: "about", label: "About Section", icon: Info },
  { key: "contact", label: "Contact Section", icon: MessageCircle },
  { key: "settings", label: "Website Settings", icon: SettingsIcon },
];

function useToast() {
  const [t, setT] = useState<{ msg: string; kind: "ok" | "err" } | null>(null);
  return {
    node: t ? <Toast msg={t.msg} kind={t.kind} onClose={() => setT(null)} /> : null,
    ok: (msg: string) => setT({ msg, kind: "ok" }),
    err: (msg: string) => setT({ msg, kind: "err" }),
  };
}

/* Dashboard */
function DashboardView({ go }: { go: (k: SectionKey) => void }) {
  const { data } = useCMS();
  const stats = [
    { label: "Reels", value: data.reels.length, icon: Film, color: "from-primary to-primary-glow" },
    { label: "YouTube videos", value: data.youtube.length, icon: Youtube, color: "from-[#1c4fa8] to-[#4d7fdc]" },
    { label: "Clients", value: data.clients.length, icon: Users, color: "from-primary-glow to-primary" },
    { label: "Services", value: data.services.length, icon: Wrench, color: "from-[#0B3D91] to-[#5a82d8]" },
  ];
  const last = new Date(data.lastUpdated);
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-dark rounded-2xl p-5">
            <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${s.color} text-white grid place-items-center mb-3`}>
              <s.icon className="h-5 w-5" />
            </div>
            <p className="text-3xl font-display font-bold text-primary">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      <Card title="Last updated">
        <p className="text-sm text-muted-foreground">
          {last.toLocaleString()} — content is saved locally in your browser.
        </p>
      </Card>
      <Card title="Quick actions">
        <div className="flex flex-wrap gap-3">
          <Btn onClick={() => go("reels")}><Plus className="h-4 w-4" /> Add reel</Btn>
          <Btn onClick={() => go("youtube")}><Plus className="h-4 w-4" /> Add YouTube video</Btn>
          <Btn variant="ghost" onClick={() => go("profile")}><User className="h-4 w-4" /> Edit profile</Btn>
          <Btn variant="ghost" onClick={() => go("hero")}><Sparkles className="h-4 w-4" /> Edit hero</Btn>
        </div>
      </Card>
    </div>
  );
}

/* Profile */
function ProfileView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, setProfile } = useCMS();
  const [p, setP] = useState<Profile>(data.profile);
  useEffect(() => setP(data.profile), [data.profile]);

  const save = () => { setProfile(p); toast.ok("Profile saved"); };

  return (
    <div className="space-y-6">
      <Card title="Profile" action={<Btn onClick={save}><Save className="h-4 w-4" /> Save</Btn>}>
        <div className="grid lg:grid-cols-2 gap-5">
          <ImageInput label="Profile picture" value={p.profileImage} onChange={(v) => setP({ ...p, profileImage: v })} />
          <div className="grid gap-4">
            <Field label="Name"><TextInput value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
            <Field label="Role"><TextInput value={p.role} onChange={(e) => setP({ ...p, role: e.target.value })} /></Field>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <Field label="Short bio"><TextInput value={p.shortBio} onChange={(e) => setP({ ...p, shortBio: e.target.value })} /></Field>
          <Field label="Location"><TextInput value={p.location} onChange={(e) => setP({ ...p, location: e.target.value })} /></Field>
        </div>
        <div className="mt-4">
          <Field label="Long bio"><TextArea value={p.longBio} onChange={(e) => setP({ ...p, longBio: e.target.value })} /></Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <Field label="Instagram handle"><TextInput value={p.instagramHandle} onChange={(e) => setP({ ...p, instagramHandle: e.target.value })} /></Field>
          <Field label="Instagram link"><TextInput value={p.instagramLink} onChange={(e) => setP({ ...p, instagramLink: e.target.value })} /></Field>
          <Field label="Email"><TextInput type="email" value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} /></Field>
        </div>
        <div className="mt-4">
          <Field label="Main skill tags" hint="comma separated">
            <TextInput value={p.skillTags.join(", ")} onChange={(e) => setP({ ...p, skillTags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
          </Field>
        </div>
      </Card>
    </div>
  );
}

/* Hero */
function HeroView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, setHero } = useCMS();
  const [h, setH] = useState<Hero>(data.hero);
  useEffect(() => setH(data.hero), [data.hero]);
  const save = () => { setHero(h); toast.ok("Hero saved"); };
  return (
    <Card title="Hero section" action={<Btn onClick={save}><Save className="h-4 w-4" /> Save</Btn>}>
      <div className="grid gap-4">
        <Field label="Badge text"><TextInput value={h.badgeText} onChange={(e) => setH({ ...h, badgeText: e.target.value })} /></Field>
        <Field label="Headline"><TextInput value={h.headline} onChange={(e) => setH({ ...h, headline: e.target.value })} /></Field>
        <Field label="Subheadline"><TextArea value={h.subheadline} onChange={(e) => setH({ ...h, subheadline: e.target.value })} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Primary button text"><TextInput value={h.primaryBtnText} onChange={(e) => setH({ ...h, primaryBtnText: e.target.value })} /></Field>
          <Field label="Primary button link"><TextInput value={h.primaryBtnLink} onChange={(e) => setH({ ...h, primaryBtnLink: e.target.value })} /></Field>
          <Field label="Secondary button text"><TextInput value={h.secondaryBtnText} onChange={(e) => setH({ ...h, secondaryBtnText: e.target.value })} /></Field>
          <Field label="Secondary button link"><TextInput value={h.secondaryBtnLink} onChange={(e) => setH({ ...h, secondaryBtnLink: e.target.value })} /></Field>
        </div>
        <div className="pt-3 border-t border-border/40">
          <p className="text-sm font-semibold text-primary mb-3">Hero video preview card</p>
          <div className="grid gap-4">
            <Field label="Preview title"><TextInput value={h.previewTitle} onChange={(e) => setH({ ...h, previewTitle: e.target.value })} /></Field>
            <ImageInput label="Preview thumbnail" value={h.previewThumb} onChange={(v) => setH({ ...h, previewThumb: v })} />
            <Field label="Preview link"><TextInput value={h.previewLink} onChange={(e) => setH({ ...h, previewLink: e.target.value })} /></Field>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* Reusable reorderable list manager */

type CrudItem = { id: string; visible: boolean; featured?: boolean };

function CrudHeader<T extends CrudItem>({ items, onAdd, onReorderUp, onReorderDown, count, label }: {
  items: T[]; onAdd: () => void; onReorderUp: (i: number) => void; onReorderDown: (i: number) => void;
  count: number; label: string;
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <p className="text-sm text-muted-foreground">{count} {label}</p>
      <Btn onClick={onAdd}><Plus className="h-4 w-4" /> Add</Btn>
    </div>
  );
}

/* Reels CRUD */
function ReelEditor({ reel, onChange, onDelete, onUp, onDown, isFirst, isLast }: {
  reel: Reel; onChange: (r: Reel) => void; onDelete: () => void;
  onUp: () => void; onDown: () => void; isFirst: boolean; isLast: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="h-14 w-14 rounded-lg overflow-hidden glass-dark grid place-items-center shrink-0">
          {reel.thumbnail ? <img src={reel.thumbnail} className="h-full w-full object-cover" /> : <Film className="h-6 w-6 text-primary/50" />}
        </div>
        <div className="flex-1 min-w-[160px]">
          <p className="font-semibold text-sm flex items-center gap-2">
            {reel.title || "Untitled reel"}
            {reel.featured && <Star className="h-3.5 w-3.5 fill-primary text-primary" />}
            {!reel.visible && <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}
          </p>
          <p className="text-xs text-muted-foreground">{reel.category} · {reel.clientName || "—"}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onUp} disabled={isFirst} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowUp className="h-4 w-4 text-primary" /></button>
          <button onClick={onDown} disabled={isLast} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowDown className="h-4 w-4 text-primary" /></button>
          <button onClick={() => setOpen(!open)} className="p-2 rounded-lg hover:bg-white/50 text-primary text-xs font-semibold">{open ? "Close" : "Edit"}</button>
          <button onClick={onDelete} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      {open && (
        <div className="mt-4 grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Title"><TextInput value={reel.title} onChange={(e) => onChange({ ...reel, title: e.target.value })} /></Field>
            <Field label="Category">
              <Select value={reel.category} onChange={(e) => onChange({ ...reel, category: e.target.value })}>
                {REEL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Description"><TextArea value={reel.description} onChange={(e) => onChange({ ...reel, description: e.target.value })} /></Field>
          <ImageInput label="Thumbnail" value={reel.thumbnail} onChange={(v) => onChange({ ...reel, thumbnail: v })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Video link"><TextInput value={reel.videoLink} onChange={(e) => onChange({ ...reel, videoLink: e.target.value })} /></Field>
            <Field label="Instagram link"><TextInput value={reel.instagramLink} onChange={(e) => onChange({ ...reel, instagramLink: e.target.value })} /></Field>
            <Field label="Client name"><TextInput value={reel.clientName} onChange={(e) => onChange({ ...reel, clientName: e.target.value })} /></Field>
            <Field label="Project date"><TextInput type="month" value={reel.projectDate} onChange={(e) => onChange({ ...reel, projectDate: e.target.value })} /></Field>
          </div>
          <div className="flex flex-wrap gap-6">
            <Toggle checked={reel.featured} onChange={(v) => onChange({ ...reel, featured: v })} label="Featured" />
            <Toggle checked={reel.visible} onChange={(v) => onChange({ ...reel, visible: v })} label="Visible on site" />
          </div>
        </div>
      )}
    </div>
  );
}

function ReelsView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, addReel, updateReel, deleteReel, reorderReels } = useCMS();
  const move = (i: number, dir: -1 | 1) => {
    const ids = data.reels.map((r) => r.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorderReels(ids);
  };
  return (
    <Card title="Reels portfolio">
      <CrudHeader items={data.reels} count={data.reels.length} label="reels" onReorderUp={() => {}} onReorderDown={() => {}} onAdd={() => {
        addReel({
          title: "New reel", category: REEL_CATEGORIES[0], description: "",
          thumbnail: "", videoLink: "", instagramLink: "",
          clientName: "", projectDate: "", featured: false, visible: true,
        });
        toast.ok("Reel added");
      }} />
      <div className="space-y-3">
        {data.reels.map((r, i) => (
          <ReelEditor key={r.id} reel={r}
            onChange={(next) => updateReel(r.id, next)}
            onDelete={() => { if (confirm("Delete this reel?")) { deleteReel(r.id); toast.ok("Reel deleted"); } }}
            onUp={() => move(i, -1)} onDown={() => move(i, 1)}
            isFirst={i === 0} isLast={i === data.reels.length - 1}
          />
        ))}
      </div>
    </Card>
  );
}

/* YouTube CRUD */
function YouTubeEditor({ y, onChange, onDelete, onUp, onDown, isFirst, isLast }: {
  y: YouTubeProject; onChange: (y: YouTubeProject) => void; onDelete: () => void;
  onUp: () => void; onDown: () => void; isFirst: boolean; isLast: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="h-14 w-20 rounded-lg overflow-hidden glass-dark grid place-items-center shrink-0">
          {y.thumbnail ? <img src={y.thumbnail} className="h-full w-full object-cover" /> : <Youtube className="h-6 w-6 text-primary/50" />}
        </div>
        <div className="flex-1 min-w-[160px]">
          <p className="font-semibold text-sm flex items-center gap-2">
            {y.title || "Untitled"}
            {y.featured && <Star className="h-3.5 w-3.5 fill-primary text-primary" />}
            {!y.visible && <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}
          </p>
          <p className="text-xs text-muted-foreground">{y.category} · {y.duration || "—"}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onUp} disabled={isFirst} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowUp className="h-4 w-4 text-primary" /></button>
          <button onClick={onDown} disabled={isLast} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowDown className="h-4 w-4 text-primary" /></button>
          <button onClick={() => setOpen(!open)} className="p-2 rounded-lg hover:bg-white/50 text-primary text-xs font-semibold">{open ? "Close" : "Edit"}</button>
          <button onClick={onDelete} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      {open && (
        <div className="mt-4 grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Title"><TextInput value={y.title} onChange={(e) => onChange({ ...y, title: e.target.value })} /></Field>
            <Field label="Category">
              <Select value={y.category} onChange={(e) => onChange({ ...y, category: e.target.value })}>
                {YT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Description"><TextArea value={y.description} onChange={(e) => onChange({ ...y, description: e.target.value })} /></Field>
          <ImageInput label="Thumbnail" value={y.thumbnail} onChange={(v) => onChange({ ...y, thumbnail: v })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="YouTube link"><TextInput value={y.videoLink} onChange={(e) => onChange({ ...y, videoLink: e.target.value })} /></Field>
            <Field label="Client name"><TextInput value={y.clientName} onChange={(e) => onChange({ ...y, clientName: e.target.value })} /></Field>
            <Field label="Duration" hint="e.g. 12:48"><TextInput value={y.duration} onChange={(e) => onChange({ ...y, duration: e.target.value })} /></Field>
            <Field label="Project date"><TextInput type="month" value={y.projectDate} onChange={(e) => onChange({ ...y, projectDate: e.target.value })} /></Field>
          </div>
          <div className="flex flex-wrap gap-6">
            <Toggle checked={y.featured} onChange={(v) => onChange({ ...y, featured: v })} label="Featured" />
            <Toggle checked={y.visible} onChange={(v) => onChange({ ...y, visible: v })} label="Visible on site" />
          </div>
        </div>
      )}
    </div>
  );
}

function YouTubeView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, addYouTube, updateYouTube, deleteYouTube, reorderYouTube } = useCMS();
  const move = (i: number, dir: -1 | 1) => {
    const ids = data.youtube.map((r) => r.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorderYouTube(ids);
  };
  return (
    <Card title="YouTube portfolio">
      <CrudHeader items={data.youtube} count={data.youtube.length} label="videos" onReorderUp={() => {}} onReorderDown={() => {}} onAdd={() => {
        addYouTube({
          title: "New project", category: YT_CATEGORIES[0], description: "",
          thumbnail: "", videoLink: "", clientName: "", duration: "",
          projectDate: "", featured: false, visible: true,
        });
        toast.ok("YouTube project added");
      }} />
      <div className="space-y-3">
        {data.youtube.map((y, i) => (
          <YouTubeEditor key={y.id} y={y}
            onChange={(next) => updateYouTube(y.id, next)}
            onDelete={() => { if (confirm("Delete this video?")) { deleteYouTube(y.id); toast.ok("Deleted"); } }}
            onUp={() => move(i, -1)} onDown={() => move(i, 1)}
            isFirst={i === 0} isLast={i === data.youtube.length - 1}
          />
        ))}
      </div>
    </Card>
  );
}

/* Clients CRUD */
function ClientsView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, addClient, updateClient, deleteClient, reorderClients } = useCMS();
  const move = (i: number, dir: -1 | 1) => {
    const ids = data.clients.map((r) => r.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorderClients(ids);
  };
  return (
    <Card title="Clients">
      <CrudHeader items={data.clients} count={data.clients.length} label="clients" onReorderUp={() => {}} onReorderDown={() => {}} onAdd={() => {
        addClient({ name: "New Client", logo: "", type: "Creator", link: "", description: "", featured: false, visible: true });
        toast.ok("Client added");
      }} />
      <div className="space-y-3">
        {data.clients.map((c, i) => <ClientEditor key={c.id} c={c}
          onChange={(next) => updateClient(c.id, next)}
          onDelete={() => { if (confirm("Delete this client?")) { deleteClient(c.id); toast.ok("Deleted"); } }}
          onUp={() => move(i, -1)} onDown={() => move(i, 1)}
          isFirst={i === 0} isLast={i === data.clients.length - 1}
        />)}
      </div>
    </Card>
  );
}

function ClientEditor({ c, onChange, onDelete, onUp, onDown, isFirst, isLast }: {
  c: Client; onChange: (c: Client) => void; onDelete: () => void;
  onUp: () => void; onDown: () => void; isFirst: boolean; isLast: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="h-12 w-12 rounded-lg overflow-hidden glass-dark grid place-items-center shrink-0">
          {c.logo ? <img src={c.logo} className="h-full w-full object-contain" /> : <span className="text-xs font-bold text-primary">{c.name.charAt(0)}</span>}
        </div>
        <div className="flex-1 min-w-[160px]">
          <p className="font-semibold text-sm flex items-center gap-2">
            {c.name}
            {c.featured && <Star className="h-3.5 w-3.5 fill-primary text-primary" />}
            {!c.visible && <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}
          </p>
          <p className="text-xs text-muted-foreground">{c.type}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onUp} disabled={isFirst} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowUp className="h-4 w-4 text-primary" /></button>
          <button onClick={onDown} disabled={isLast} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowDown className="h-4 w-4 text-primary" /></button>
          <button onClick={() => setOpen(!open)} className="p-2 rounded-lg hover:bg-white/50 text-primary text-xs font-semibold">{open ? "Close" : "Edit"}</button>
          <button onClick={onDelete} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      {open && (
        <div className="mt-4 grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Client name"><TextInput value={c.name} onChange={(e) => onChange({ ...c, name: e.target.value })} /></Field>
            <Field label="Client type"><TextInput value={c.type} onChange={(e) => onChange({ ...c, type: e.target.value })} /></Field>
          </div>
          <ImageInput label="Logo image" value={c.logo} onChange={(v) => onChange({ ...c, logo: v })} />
          <Field label="Website / social link"><TextInput value={c.link} onChange={(e) => onChange({ ...c, link: e.target.value })} /></Field>
          <Field label="Short description"><TextArea value={c.description} onChange={(e) => onChange({ ...c, description: e.target.value })} /></Field>
          <div className="flex flex-wrap gap-6">
            <Toggle checked={c.featured} onChange={(v) => onChange({ ...c, featured: v })} label="Featured" />
            <Toggle checked={c.visible} onChange={(v) => onChange({ ...c, visible: v })} label="Visible on site" />
          </div>
        </div>
      )}
    </div>
  );
}

/* Services CRUD */
function ServiceEditor({ s, onChange, onDelete, onUp, onDown, isFirst, isLast }: {
  s: Service; onChange: (s: Service) => void; onDelete: () => void;
  onUp: () => void; onDown: () => void; isFirst: boolean; isLast: boolean;
}) {
  const [open, setOpen] = useState(false);
  const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[s.icon] || Icons.Sparkles;
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-primary-glow grid place-items-center text-white shrink-0">
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-[160px]">
          <p className="font-semibold text-sm flex items-center gap-2">{s.title}{!s.visible && <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}</p>
          <p className="text-xs text-muted-foreground">{s.icon}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onUp} disabled={isFirst} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowUp className="h-4 w-4 text-primary" /></button>
          <button onClick={onDown} disabled={isLast} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowDown className="h-4 w-4 text-primary" /></button>
          <button onClick={() => setOpen(!open)} className="p-2 rounded-lg hover:bg-white/50 text-primary text-xs font-semibold">{open ? "Close" : "Edit"}</button>
          <button onClick={onDelete} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      {open && (
        <div className="mt-4 grid gap-4">
          <Field label="Service title"><TextInput value={s.title} onChange={(e) => onChange({ ...s, title: e.target.value })} /></Field>
          <Field label="Description"><TextArea value={s.description} onChange={(e) => onChange({ ...s, description: e.target.value })} /></Field>
          <Field label="Icon name" hint="lucide-react icon e.g. Zap, Youtube, Wand2, Palette, Film, Camera">
            <TextInput value={s.icon} onChange={(e) => onChange({ ...s, icon: e.target.value })} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Button text"><TextInput value={s.btnText} onChange={(e) => onChange({ ...s, btnText: e.target.value })} /></Field>
            <Field label="Button link"><TextInput value={s.btnLink} onChange={(e) => onChange({ ...s, btnLink: e.target.value })} /></Field>
          </div>
          <Toggle checked={s.visible} onChange={(v) => onChange({ ...s, visible: v })} label="Visible on site" />
        </div>
      )}
    </div>
  );
}

function ServicesView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, addService, updateService, deleteService, reorderServices } = useCMS();
  const move = (i: number, dir: -1 | 1) => {
    const ids = data.services.map((r) => r.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorderServices(ids);
  };
  return (
    <Card title="Services">
      <CrudHeader items={data.services} count={data.services.length} label="services" onReorderUp={() => {}} onReorderDown={() => {}} onAdd={() => {
        addService({ title: "New service", description: "", icon: "Sparkles", btnText: "Get started", btnLink: "#contact", visible: true });
        toast.ok("Service added");
      }} />
      <div className="space-y-3">
        {data.services.map((s, i) => <ServiceEditor key={s.id} s={s}
          onChange={(next) => updateService(s.id, next)}
          onDelete={() => { if (confirm("Delete this service?")) { deleteService(s.id); toast.ok("Deleted"); } }}
          onUp={() => move(i, -1)} onDown={() => move(i, 1)}
          isFirst={i === 0} isLast={i === data.services.length - 1}
        />)}
      </div>
    </Card>
  );
}

/* About */
function AboutView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, setAbout } = useCMS();
  const [a, setA] = useState<AboutContent>(data.about);
  useEffect(() => setA(data.about), [data.about]);
  const save = () => { setAbout(a); toast.ok("About saved"); };

  const editChip = (i: number, val: string) => {
    const next = [...a.skillChips]; next[i] = val; setA({ ...a, skillChips: next });
  };
  const moveChip = (i: number, dir: -1 | 1) => {
    const next = [...a.skillChips];
    const j = i + dir; if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setA({ ...a, skillChips: next });
  };

  return (
    <Card title="About section" action={<Btn onClick={save}><Save className="h-4 w-4" /> Save</Btn>}>
      <div className="grid gap-4">
        <Field label="Section title"><TextInput value={a.sectionTitle} onChange={(e) => setA({ ...a, sectionTitle: e.target.value })} /></Field>
        <Field label="Paragraph one"><TextArea value={a.paragraph1} onChange={(e) => setA({ ...a, paragraph1: e.target.value })} /></Field>
        <Field label="Paragraph two"><TextArea value={a.paragraph2} onChange={(e) => setA({ ...a, paragraph2: e.target.value })} /></Field>
        <ImageInput label="Profile image" value={a.profileImage} onChange={(v) => setA({ ...a, profileImage: v })} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Experience text"><TextInput value={a.experienceText} onChange={(e) => setA({ ...a, experienceText: e.target.value })} /></Field>
          <Field label="Worked with text"><TextInput value={a.workedWithText} onChange={(e) => setA({ ...a, workedWithText: e.target.value })} /></Field>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-primary uppercase tracking-wide">Skill chips</span>
            <Btn variant="ghost" onClick={() => setA({ ...a, skillChips: [...a.skillChips, "New skill"] })}>
              <Plus className="h-3.5 w-3.5" /> Add chip
            </Btn>
          </div>
          <div className="space-y-2">
            {a.skillChips.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <TextInput value={c} onChange={(e) => editChip(i, e.target.value)} />
                <button onClick={() => moveChip(i, -1)} disabled={i === 0} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowUp className="h-4 w-4 text-primary" /></button>
                <button onClick={() => moveChip(i, 1)} disabled={i === a.skillChips.length - 1} className="p-2 rounded-lg hover:bg-white/50 disabled:opacity-30"><ArrowDown className="h-4 w-4 text-primary" /></button>
                <button onClick={() => setA({ ...a, skillChips: a.skillChips.filter((_, j) => j !== i) })} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

/* Contact */
function ContactView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, setContact } = useCMS();
  const [c, setC] = useState<ContactContent>(data.contact);
  useEffect(() => setC(data.contact), [data.contact]);
  const save = () => { setContact(c); toast.ok("Contact saved"); };
  return (
    <Card title="Contact section" action={<Btn onClick={save}><Save className="h-4 w-4" /> Save</Btn>}>
      <div className="grid gap-4">
        <Field label="Headline"><TextInput value={c.headline} onChange={(e) => setC({ ...c, headline: e.target.value })} /></Field>
        <Field label="Description"><TextArea value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Primary button text"><TextInput value={c.primaryBtnText} onChange={(e) => setC({ ...c, primaryBtnText: e.target.value })} /></Field>
          <Field label="Primary button link"><TextInput value={c.primaryBtnLink} onChange={(e) => setC({ ...c, primaryBtnLink: e.target.value })} /></Field>
          <Field label="Secondary button text"><TextInput value={c.secondaryBtnText} onChange={(e) => setC({ ...c, secondaryBtnText: e.target.value })} /></Field>
          <Field label="Secondary button link"><TextInput value={c.secondaryBtnLink} onChange={(e) => setC({ ...c, secondaryBtnLink: e.target.value })} /></Field>
          <Field label="Instagram handle"><TextInput value={c.instagramHandle} onChange={(e) => setC({ ...c, instagramHandle: e.target.value })} /></Field>
          <Field label="Email"><TextInput type="email" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} /></Field>
        </div>
      </div>
    </Card>
  );
}

/* Settings */
function SettingsView({ toast }: { toast: ReturnType<typeof useToast> }) {
  const { data, setSettings, resetAll } = useCMS();
  const [s, setS] = useState<WebsiteSettings>(data.settings);
  useEffect(() => setS(data.settings), [data.settings]);
  const save = () => { setSettings(s); toast.ok("Settings saved"); };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `kamran-site-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card title="Website settings" action={<Btn onClick={save}><Save className="h-4 w-4" /> Save</Btn>}>
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Primary blue"><TextInput type="color" value={s.primaryColor} onChange={(e) => setS({ ...s, primaryColor: e.target.value })} /></Field>
            <Field label="White"><TextInput type="color" value={s.whiteColor} onChange={(e) => setS({ ...s, whiteColor: e.target.value })} /></Field>
            <Field label="Grey"><TextInput type="color" value={s.greyColor} onChange={(e) => setS({ ...s, greyColor: e.target.value })} /></Field>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Button radius (px)"><TextInput type="number" value={s.btnRadius} onChange={(e) => setS({ ...s, btnRadius: +e.target.value })} /></Field>
            <Field label="Card radius (px)"><TextInput type="number" value={s.cardRadius} onChange={(e) => setS({ ...s, cardRadius: +e.target.value })} /></Field>
            <Field label="Glass blur (px)"><TextInput type="number" value={s.glassBlur} onChange={(e) => setS({ ...s, glassBlur: +e.target.value })} /></Field>
          </div>
          <Field label="Website title"><TextInput value={s.websiteTitle} onChange={(e) => setS({ ...s, websiteTitle: e.target.value })} /></Field>
          <Field label="Meta description"><TextArea value={s.metaDescription} onChange={(e) => setS({ ...s, metaDescription: e.target.value })} /></Field>
          <ImageInput label="SEO image" value={s.seoImage} onChange={(v) => setS({ ...s, seoImage: v })} />
          <div className="flex flex-wrap gap-6">
            <Toggle checked={s.showAnimations} onChange={(v) => setS({ ...s, showAnimations: v })} label="Show animations" />
            <Toggle checked={s.showLiquidGlass} onChange={(v) => setS({ ...s, showLiquidGlass: v })} label="Show liquid glass background" />
          </div>
        </div>
      </Card>

      <Card title="Data">
        <p className="text-sm text-muted-foreground mb-4">
          Your content is stored in this browser's localStorage. Use export to back up, or reset to seed defaults.
        </p>
        <div className="flex flex-wrap gap-3">
          <Btn variant="ghost" onClick={exportJSON}><Upload className="h-4 w-4" /> Export JSON</Btn>
          <Btn variant="danger" onClick={() => { if (confirm("Reset ALL content to defaults? This cannot be undone.")) { resetAll(); toast.ok("Reset to defaults"); } }}>
            <RefreshCw className="h-4 w-4" /> Reset to defaults
          </Btn>
        </div>
        <p className="mt-5 text-xs text-muted-foreground">
          <strong>Connect Lovable Cloud later</strong> to sync content across devices, store images in cloud storage, and add real authentication.
        </p>
      </Card>
    </div>
  );
}

/* ---------- ADMIN SHELL ---------- */

function AdminShell() {
  const auth = useAdminAuth();
  const [section, setSection] = useState<SectionKey>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toast = useToast();

  const Active = useMemo(() => SECTIONS.find((s) => s.key === section)!, [section]);

  const go = (k: SectionKey) => { setSection(k); setSidebarOpen(false); };

  return (
    <div className="min-h-screen bg-background relative">
      <div aria-hidden className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="blob h-[400px] w-[400px] -top-32 -left-32 bg-primary/15" />
        <div className="blob h-[420px] w-[420px] bottom-0 right-0 bg-primary-glow/15" style={{ animationDelay: "-10s" }} />
      </div>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="h-full m-3 glass-dark rounded-3xl p-4 flex flex-col">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <span className="grid place-items-center h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-glow)]">K</span>
            <div>
              <p className="font-display font-bold text-gradient-blue">Kamran CMS</p>
              <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">{auth.email}</p>
            </div>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto">
            {SECTIONS.map((s) => (
              <button key={s.key} onClick={() => go(s.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  section === s.key ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]" : "text-foreground/80 hover:bg-white/50 hover:text-primary"
                }`}>
                <s.icon className="h-4 w-4 shrink-0" />
                {s.label}
              </button>
            ))}
          </nav>
          <div className="pt-3 border-t border-border/40 space-y-2">
            <a href="/" target="_blank" rel="noreferrer" className="w-full glass inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-primary hover:scale-[1.02] transition">
              <Eye className="h-4 w-4" /> Preview site
            </a>
            <button onClick={auth.logout} className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 px-4 sm:px-6 pt-4">
          <div className="glass rounded-2xl px-4 py-3 flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-lg hover:bg-white/50" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <Active.icon className="h-5 w-5 text-primary hidden sm:block" />
            <h1 className="font-display font-bold text-lg sm:text-xl">{Active.label}</h1>
            <div className="ml-auto flex items-center gap-2">
              <a href="/" target="_blank" rel="noreferrer" className="hidden sm:inline-flex glass items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-primary hover:scale-[1.02] transition">
                <Eye className="h-3.5 w-3.5" /> Preview
              </a>
              <button onClick={auth.logout} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 transition">
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 pb-24 max-w-5xl">
          {section === "dashboard" && <DashboardView go={go} />}
          {section === "profile" && <ProfileView toast={toast} />}
          {section === "hero" && <HeroView toast={toast} />}
          {section === "reels" && <ReelsView toast={toast} />}
          {section === "youtube" && <YouTubeView toast={toast} />}
          {section === "clients" && <ClientsView toast={toast} />}
          {section === "services" && <ServicesView toast={toast} />}
          {section === "about" && <AboutView toast={toast} />}
          {section === "contact" && <ContactView toast={toast} />}
          {section === "settings" && <SettingsView toast={toast} />}
        </main>
      </div>

      {toast.node}
    </div>
  );
}

function AdminPage() {
  const auth = useAdminAuth();
  if (!auth.ready) {
    return <div className="min-h-screen grid place-items-center bg-background text-sm text-muted-foreground">Loading…</div>;
  }
  if (!auth.isAuthed) return <LoginScreen />;
  return <AdminShell />;
}
