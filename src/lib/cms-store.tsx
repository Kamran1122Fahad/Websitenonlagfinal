import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/* ============================================================================
   CMS TYPES
   ============================================================================ */

export type Profile = {
  name: string;
  role: string;
  shortBio: string;
  longBio: string;
  instagramHandle: string;
  instagramLink: string;
  email: string;
  location: string;
  profileImage: string; // data URL or remote URL
  skillTags: string[];
};

export type Hero = {
  badgeText: string;
  headline: string;
  subheadline: string;
  primaryBtnText: string;
  primaryBtnLink: string;
  secondaryBtnText: string;
  secondaryBtnLink: string;
  previewTitle: string;
  previewThumb: string;
  previewLink: string;
};

export type Reel = {
  id: string;
  title: string;
  category: string;
  description: string;
  thumbnail: string;
  videoLink: string;
  instagramLink: string;
  clientName: string;
  projectDate: string;
  featured: boolean;
  visible: boolean;
};

export type YouTubeProject = {
  id: string;
  title: string;
  category: string;
  description: string;
  thumbnail: string;
  videoLink: string;
  clientName: string;
  duration: string;
  projectDate: string;
  featured: boolean;
  visible: boolean;
};

export type Client = {
  id: string;
  name: string;
  logo: string; // image URL or empty (text fallback)
  type: string;
  link: string;
  description: string;
  featured: boolean;
  visible: boolean;
};

export type Service = {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  btnText: string;
  btnLink: string;
  visible: boolean;
};

export type AboutContent = {
  sectionTitle: string;
  paragraph1: string;
  paragraph2: string;
  profileImage: string;
  experienceText: string;
  workedWithText: string;
  skillChips: string[];
};

export type ContactContent = {
  headline: string;
  description: string;
  primaryBtnText: string;
  primaryBtnLink: string;
  secondaryBtnText: string;
  secondaryBtnLink: string;
  instagramHandle: string;
  email: string;
};

export type WebsiteSettings = {
  primaryColor: string;
  whiteColor: string;
  greyColor: string;
  btnRadius: number;
  cardRadius: number;
  glassBlur: number;
  websiteTitle: string;
  metaDescription: string;
  seoImage: string;
  showAnimations: boolean;
  showLiquidGlass: boolean;
};

export type CMSData = {
  profile: Profile;
  hero: Hero;
  reels: Reel[];
  youtube: YouTubeProject[];
  clients: Client[];
  services: Service[];
  about: AboutContent;
  contact: ContactContent;
  settings: WebsiteSettings;
  lastUpdated: string;
};

/* ============================================================================
   DEFAULT SEED
   ============================================================================ */

export const REEL_CATEGORIES = ["Instagram", "Hooks", "Promos", "Motion Graphics ✨", "Product Edits", "AI Edits"];
export const YT_CATEGORIES = ["Long Form", "Review Video", "Business Video", "Talking Head", "Documentary Style", "Motion Graphics ✨"];

const uid = () => Math.random().toString(36).slice(2, 10);

export const DEFAULT_CMS: CMSData = {
  profile: {
    name: "Kamran",
    role: "High End Video Editor & Motion Designer 🎬",
    shortBio: "Professional editing for YouTube, reels, TikTok, commercials, product videos, and AI enhanced content ✨",
    longBio:
      "I create high end video edits for creators and brands who care about story, pacing, clarity, and retention. My work covers YouTube videos, short form content, reels, TikTok videos, motion graphics, commercial editing, product videos, sound design, color, and AI enhanced content.",
    instagramHandle: "realll_kamran",
    instagramLink: "https://instagram.com/realll_kamran",
    email: "kamrannouman6@gmail.com",
    location: "Pakistan",
    profileImage: "/images/kamran-profile.jpg",
    skillTags: ["YouTube Editing", "Short Form Content", "Motion Design", "Product Videos 🛒", "AI Enhanced Content 🤖"],
  },
  hero: {
    badgeText: "🎬 High end video editing · Motion design · Content creation",
    headline: "Professional video editing for creators and brands 🎥",
    subheadline:
      "I craft YouTube videos, short form content, reels, TikTok videos, motion graphics, commercial edits, product videos, and AI enhanced content with clean storytelling and high retention pacing.",
    primaryBtnText: "View My Work 🎬",
    primaryBtnLink: "#youtube",
    secondaryBtnText: "Work With Me ✨",
    secondaryBtnLink: "https://instagram.com/realll_kamran",
    previewTitle: "High end editing. Clean motion. Better watch time ✨",
    previewThumb: "/images/kamran-intro.jpg",
    previewLink: "https://instagram.com/realll_kamran",
  },
  reels: [
    {
      id: uid(),
      title: "Premium Instagram Reel Edit ✨",
      category: "Instagram Reels",
      description: "A clean short form edit with hook based pacing, motion text, and a strong platform first layout.",
      thumbnail: "",
      videoLink: "https://www.instagram.com/reel/DV0oEkBCnbC/?utm_source=ig_web_copy_link&igsh=NTc4MTIwNjQ2YQ==",
      instagramLink: "https://www.instagram.com/reel/DV0oEkBCnbC/?utm_source=ig_web_copy_link&igsh=NTc4MTIwNjQ2YQ==",
      clientName: "Client Project",
      projectDate: "2026-06",
      featured: true,
      visible: true,
    },
    {
      id: uid(),
      title: "Fast Paced Reel System ⚡",
      category: "Instagram Reels",
      description: "Short form editing designed around captions, rhythm, clean cuts, and viewer retention.",
      thumbnail: "",
      videoLink: "https://www.instagram.com/reel/DZwq9xCD3vP/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
      instagramLink: "https://www.instagram.com/reel/DZwq9xCD3vP/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
      clientName: "Client Project",
      projectDate: "2026-06",
      featured: false,
      visible: true,
    },
    {
      id: uid(),
      title: "Retention Focused Reel 📱",
      category: "Instagram Reels",
      description: "A social edit with controlled motion, clear structure, and a polished creator style.",
      thumbnail: "",
      videoLink: "https://www.instagram.com/reel/DQxABNeiH1Z/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
      instagramLink: "https://www.instagram.com/reel/DQxABNeiH1Z/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
      clientName: "Client Project",
      projectDate: "2026-06",
      featured: false,
      visible: true,
    },
  ],
  youtube: [
    {
      id: uid(),
      title: "Student Money Online Edit 🎬",
      category: "YouTube Video",
      description: "A long form YouTube edit with clean structure, strong pacing, captions, B roll, motion graphics, and retention focused flow.",
      thumbnail: "",
      videoLink: "https://youtu.be/OuJGN5ZfxCQ?si=XLCUbiJnSZ2IuUXR",
      clientName: "Talha Reviews",
      duration: "",
      projectDate: "2026-06",
      featured: true,
      visible: true,
    },
    {
      id: uid(),
      title: "Ecommerce Product Sourcing Edit 🛒",
      category: "YouTube Video",
      description: "A business focused video edit with simple pacing, clear sections, clean overlays, and a smooth educational structure.",
      thumbnail: "",
      videoLink: "https://youtu.be/5HoJM_Jdrjg?si=0ACoXHpjNLnIRvmu",
      clientName: "Talha Reviews",
      duration: "",
      projectDate: "2026-06",
      featured: false,
      visible: true,
    },
    {
      id: uid(),
      title: "Business Storytelling Edit 🎞️",
      category: "YouTube Video",
      description: "A polished long form edit with strong story rhythm, clean talking head pacing, motion support, and premium sound flow.",
      thumbnail: "",
      videoLink: "https://youtu.be/Gd1_UkDNw30?si=9RthVCsw1R-oMwsz",
      clientName: "Jesse Lane",
      duration: "",
      projectDate: "2026-06",
      featured: false,
      visible: true,
    },
  ],
  clients: [
    { id: uid(), name: "Talha Reviews", logo: "", type: "Main Client", link: "", description: "Long form YouTube edits, TikTok videos, reels, and thumbnail direction for creator content.", featured: true, visible: true },
    { id: uid(), name: "Mr Felax", logo: "", type: "Creator", link: "", description: "Short form edits with fast pacing, motion text, captions, and retention focused structure.", featured: true, visible: true },
    { id: uid(), name: "Fahad Films", logo: "", type: "Filmmaker", link: "", description: "Clean visual edits, smooth pacing, sound design, and polished storytelling.", featured: true, visible: true },
    { id: uid(), name: "Jesse Lane", logo: "", type: "Business Creator", link: "", description: "Business focused YouTube editing with clear structure, premium pacing, and direct storytelling.", featured: true, visible: true },
  ],
  services: [
    { id: uid(), title: "Long Form YouTube Editing 🎬", description: "Structured edits with story flow, B roll, pacing, captions, sound design, and clean retention moments.", icon: "Youtube", btnText: "Start A YouTube Edit 🎬", btnLink: "#contact", visible: true },
    { id: uid(), title: "Short Form Video Editing 📱", description: "Fast, clear edits for creators and brands built around hooks, timing, subtitles, and platform rhythm.", icon: "Clapperboard", btnText: "Create Short Form 📱", btnLink: "#contact", visible: true },
    { id: uid(), title: "Motion Graphics ✨", description: "Animated titles, callouts, overlays, transitions, and graphic details that support the story.", icon: "Wand2", btnText: "Add Motion ✨", btnLink: "#contact", visible: true },
    { id: uid(), title: "Reels Editing 📲", description: "Premium Instagram reels with sharp hooks, clean captions, sound accents, and scroll ready pacing.", icon: "Instagram", btnText: "Edit Reels 📲", btnLink: "#contact", visible: true },
    { id: uid(), title: "TikTok Editing ⚡", description: "TikTok videos shaped for speed, clarity, visual retention, and strong first seconds.", icon: "Zap", btnText: "Edit TikToks ⚡", btnLink: "#contact", visible: true },
    { id: uid(), title: "YouTube Shorts 🎞️", description: "Short vertical edits made from raw clips, podcasts, long videos, or new creator content.", icon: "PlaySquare", btnText: "Make Shorts 🎞️", btnLink: "#contact", visible: true },
    { id: uid(), title: "Commercial Ads 🚀", description: "Clean brand edits for offers, launches, promos, and paid social campaigns.", icon: "BadgeCheck", btnText: "Create An Ad 🚀", btnLink: "#contact", visible: true },
    { id: uid(), title: "Product Videos 🛒", description: "Product focused edits with smooth pacing, clear benefits, polished visuals, and premium presentation.", icon: "ShoppingBag", btnText: "Edit Product Video 🛒", btnLink: "#contact", visible: true },
    { id: uid(), title: "AI Video Editing 🤖", description: "AI enhanced content with generated visuals, smart cleanup, creative B roll, and faster content systems.", icon: "Sparkles", btnText: "Use AI Editing 🤖", btnLink: "#contact", visible: true },
    { id: uid(), title: "Color Grading 🎨", description: "Balanced color, clean skin tones, mood matching, contrast control, and final visual polish.", icon: "Palette", btnText: "Grade Footage 🎨", btnLink: "#contact", visible: true },
    { id: uid(), title: "Sound Design 🔊", description: "Music, sound effects, pauses, hits, ambience, and mix polish that make the edit feel finished.", icon: "Volume2", btnText: "Polish Sound 🔊", btnLink: "#contact", visible: true },
    { id: uid(), title: "Thumbnail Direction 🖼️", description: "Visual direction for strong first impressions, cleaner concepts, better hooks, and stronger click intent.", icon: "Image", btnText: "Plan Thumbnails 🖼️", btnLink: "#contact", visible: true },
  ],
  about: {
    sectionTitle: "About Kamran ✨",
    paragraph1:
      "I am a video editor, motion designer, and content creator focused on high end editing for modern creators and brands. My work is built around story, pacing, clean transitions, motion graphics, sound design, and high retention structure.",
    paragraph2:
      "I have worked with creators like Talha Reviews, Mr Felax, and Fahad Films, creating YouTube edits, reels, TikTok videos, motion graphics, commercial style edits, product videos, and polished social content. Every edit is made to feel clear, premium, and easy to watch.",
    profileImage: "/images/kamran-profile.jpg",
    experienceText: "Worked with 50+ clients · 50M+ views generated · 4.5 star rated work",
    workedWithText: "Creator editing, brand content, and motion design",
    skillChips: ["Storytelling 🎬", "Pacing ⚡", "Clean Transitions ✨", "Motion Graphics ✨", "Sound Design 🔊", "High Retention 📈", "Commercial Editing 🚀", "AI Enhanced Content 🤖"],
  },
  contact: {
    headline: "Ready To Build Content That Looks Premium ✨",
    description: "For YouTube videos, reels, TikTok edits, motion graphics, product videos, or commercial content, message me on Instagram or email me directly.",
    primaryBtnText: "DM @realll_kamran 📩",
    primaryBtnLink: "https://instagram.com/realll_kamran",
    secondaryBtnText: "View My Work 🎬",
    secondaryBtnLink: "#youtube",
    instagramHandle: "realll_kamran",
    email: "kamrannouman6@gmail.com",
  },
  settings: {
    primaryColor: "#1d4ed8",
    whiteColor: "#FFFFFF",
    greyColor: "#E5E7EB",
    btnRadius: 12,
    cardRadius: 16,
    glassBlur: 20,
    websiteTitle: "Kamran — High End Video Editor & Motion Designer 🎬",
    metaDescription: "High end video editing, motion design, YouTube edits, short form content, commercial editing, product videos, and AI enhanced content by Kamran.",
    seoImage: "",
    showAnimations: true,
    showLiquidGlass: true,
  },
  lastUpdated: new Date().toISOString(),
};

/* ============================================================================
   CONTEXT
   ============================================================================ */

const STORAGE_KEY = "kamran_cms_v15_background_fix";

type CMSContextValue = {
  data: CMSData;
  hydrated: boolean;
  setProfile: (p: Profile) => void;
  setHero: (h: Hero) => void;
  setAbout: (a: AboutContent) => void;
  setContact: (c: ContactContent) => void;
  setSettings: (s: WebsiteSettings) => void;
  // Reels
  addReel: (r: Omit<Reel, "id">) => void;
  updateReel: (id: string, r: Partial<Reel>) => void;
  deleteReel: (id: string) => void;
  reorderReels: (ids: string[]) => void;
  // YouTube
  addYouTube: (y: Omit<YouTubeProject, "id">) => void;
  updateYouTube: (id: string, y: Partial<YouTubeProject>) => void;
  deleteYouTube: (id: string) => void;
  reorderYouTube: (ids: string[]) => void;
  // Clients
  addClient: (c: Omit<Client, "id">) => void;
  updateClient: (id: string, c: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  reorderClients: (ids: string[]) => void;
  // Services
  addService: (s: Omit<Service, "id">) => void;
  updateService: (id: string, s: Partial<Service>) => void;
  deleteService: (id: string) => void;
  reorderServices: (ids: string[]) => void;
  resetAll: () => void;
};

const CMSContext = createContext<CMSContextValue | null>(null);

export function CMSProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CMSData>(DEFAULT_CMS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Shallow merge with defaults to gracefully handle new fields
        setData({ ...DEFAULT_CMS, ...parsed });
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  // Persist
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore quota */
    }
  }, [data, hydrated]);

  const touch = (patch: Partial<CMSData>) =>
    setData((d) => ({ ...d, ...patch, lastUpdated: new Date().toISOString() }));

  const value: CMSContextValue = {
    data,
    hydrated,
    setProfile: (profile) => touch({ profile }),
    setHero: (hero) => touch({ hero }),
    setAbout: (about) => touch({ about }),
    setContact: (contact) => touch({ contact }),
    setSettings: (settings) => touch({ settings }),

    addReel: (r) => touch({ reels: [...data.reels, { ...r, id: uid() }] }),
    updateReel: (id, r) => touch({ reels: data.reels.map((x) => (x.id === id ? { ...x, ...r } : x)) }),
    deleteReel: (id) => touch({ reels: data.reels.filter((x) => x.id !== id) }),
    reorderReels: (ids) => touch({ reels: ids.map((id) => data.reels.find((x) => x.id === id)!).filter(Boolean) }),

    addYouTube: (y) => touch({ youtube: [...data.youtube, { ...y, id: uid() }] }),
    updateYouTube: (id, y) => touch({ youtube: data.youtube.map((x) => (x.id === id ? { ...x, ...y } : x)) }),
    deleteYouTube: (id) => touch({ youtube: data.youtube.filter((x) => x.id !== id) }),
    reorderYouTube: (ids) => touch({ youtube: ids.map((id) => data.youtube.find((x) => x.id === id)!).filter(Boolean) }),

    addClient: (c) => touch({ clients: [...data.clients, { ...c, id: uid() }] }),
    updateClient: (id, c) => touch({ clients: data.clients.map((x) => (x.id === id ? { ...x, ...c } : x)) }),
    deleteClient: (id) => touch({ clients: data.clients.filter((x) => x.id !== id) }),
    reorderClients: (ids) => touch({ clients: ids.map((id) => data.clients.find((x) => x.id === id)!).filter(Boolean) }),

    addService: (s) => touch({ services: [...data.services, { ...s, id: uid() }] }),
    updateService: (id, s) => touch({ services: data.services.map((x) => (x.id === id ? { ...x, ...s } : x)) }),
    deleteService: (id) => touch({ services: data.services.filter((x) => x.id !== id) }),
    reorderServices: (ids) => touch({ services: ids.map((id) => data.services.find((x) => x.id === id)!).filter(Boolean) }),

    resetAll: () => setData({ ...DEFAULT_CMS, lastUpdated: new Date().toISOString() }),
  };

  return <CMSContext.Provider value={value}>{children}</CMSContext.Provider>;
}

export function useCMS() {
  const ctx = useContext(CMSContext);
  if (!ctx) throw new Error("useCMS must be used within CMSProvider");
  return ctx;
}
