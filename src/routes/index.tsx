import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import * as Icons from "lucide-react";
import {
  Instagram, ArrowRight, Sparkles, Film, Youtube,
  CheckCircle2, Menu, X, MessageCircle,
} from "lucide-react";
import { useCMS } from "@/lib/cms-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kamran — High End Video Editor & Motion Designer" },
      { name: "description", content: "High end video editing, motion design, short form content, YouTube edits, commercial editing, product videos, and AI enhanced content by Kamran." },
      { property: "og:title", content: "Kamran — High End Video Editor & Motion Designer" },
      { property: "og:description", content: "Premium editing for YouTube, reels, TikTok, commercials, product videos, and motion graphics." },
    ],
  }),
  component: Home,
});

const NAV = [
  { label: "Home", href: "#home" },
  { label: "About Me", href: "#about" },
  { label: "Clients", href: "#clients" },
  { label: "View My Work", href: "#youtube" },
  { label: "Services", href: "#services" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
];

const INTRO_STATS = [
  { value: "50+", label: "Worked with clients" },
  { value: "50M+", label: "Views" },
  { value: "4.5", label: "Stars rating" },
];

function useReveal() {
  useEffect(() => {
    const selector = [
      ".reveal",
      "main section h1",
      "main section h2",
      "main section h3",
      "main section p",
      "main section .btn-glow",
      "main section button",
      "main section article",
      "main section img",
      "main section iframe",
      "main section .video-embed-frame",
      "main section .glass-dark",
      "main section .clean-video-card",
      "main section .depth-card",
      "main section .talha-thumb-card"
    ].join(", ");

    const els = Array.from(document.querySelectorAll<HTMLElement>(selector))
      .filter((el) => !el.closest(".faded-scroll-layer") && !el.closest(".blob"));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          el.classList.add("scroll-blur-reveal");

          if (entry.isIntersecting) {
            el.classList.add("is-visible", "scroll-blur-visible");
          } else {
            el.classList.remove("is-visible", "scroll-blur-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    els.forEach((el, index) => {
      el.classList.add("scroll-blur-reveal");
      el.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
      io.observe(el);
    });

    return () => io.disconnect();
  }, []);
}

function useScrollY() {
  const [y, setY] = useState(0);

  useEffect(() => {
    let raf = 0;
    let lastY = -1;

    const update = () => {
      raf = 0;
      const nextY = window.scrollY;
      if (Math.abs(nextY - lastY) < 4) return;
      lastY = nextY;
      setY(nextY);
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return y;
}

function useNearViewport<T extends HTMLElement>(rootMargin = "1400px 0px") {
  const ref = useRef<T | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near) return;
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin, threshold: 0 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [near, rootMargin]);

  return [ref, near] as const;
}

function useMouseVars() {
  useEffect(() => {
    let raf = 0;

    const setVars = (x = 0, y = 0) => {
      document.documentElement.style.setProperty("--mouse-x", x.toFixed(4));
      document.documentElement.style.setProperty("--mouse-y", y.toFixed(4));
      document.documentElement.style.setProperty("--cursor-x", `${((x + 1) / 2) * 100}%`);
      document.documentElement.style.setProperty("--cursor-y", `${((y + 1) / 2) * 100}%`);
    };

    const onMove = (event: MouseEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = event.clientX / window.innerWidth - 0.5;
        const y = event.clientY / window.innerHeight - 0.5;
        setVars(x * 2, y * 2);
      });
    };

    setVars();
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);
}

function useSectionProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    let lastProgress = -1;

    const measureNow = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = (vh - rect.top) / (rect.height + vh);
      const nextProgress = Math.min(1, Math.max(0, raw));

      if (Math.abs(nextProgress - lastProgress) < 0.006) return;
      lastProgress = nextProgress;
      setProgress(nextProgress);
    };

    const scheduleMeasure = () => {
      if (raf) return;
      raf = requestAnimationFrame(measureNow);
    };

    measureNow();
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, []);

  return [ref, progress] as const;
}


function getYouTubeId(url: string) {
  if (!url) return "";

  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }

    if (parsed.pathname.includes("/shorts/")) {
      return parsed.pathname.split("/shorts/")[1]?.split("/")[0] || "";
    }

    if (parsed.pathname.includes("/embed/")) {
      return parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
    }

    return parsed.searchParams.get("v") || "";
  } catch {
    return "";
  }
}

function getYouTubeEmbedUrl(url: string) {
  const id = getYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}` : "";
}

function getYouTubeThumbnailUrl(url: string) {
  const id = getYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/maxresdefault.jpg` : "";
}

function getTikTokVideoId(url: string) {
  if (!url) return "";
  const match = url.match(/video\/(\d+)/);
  return match?.[1] || "";
}

function getTikTokEmbedUrl(url: string) {
  const id = getTikTokVideoId(url);
  return id ? `https://www.tiktok.com/embed/v2/${id}` : "";
}

function getInstagramEmbedUrl(url: string) {
  if (!url) return "";

  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split("/").filter(Boolean);
    const postType = parts.find((part) => part === "reel" || part === "p" || part === "tv") || "reel";
    const postIndex = parts.findIndex((part) => part === postType);
    const code = postIndex >= 0 ? parts[postIndex + 1] : "";
    return code ? `https://www.instagram.com/${postType}/${code}/embed/` : "";
  } catch {
    return "";
  }
}

function getReliableYouTubeThumbs(url: string) {
  const id = getYouTubeId(url);
  return id
    ? [
        `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
        `https://img.youtube.com/vi/${id}/sddefault.jpg`,
        `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
      ]
    : [];
}

function VideoEmbedFrame({
  src,
  title,
  link,
  platform,
  thumbnail,
}: {
  src: string;
  title: string;
  link: string;
  platform: "instagram" | "tiktok" | "youtube";
  thumbnail?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [embedLoaded, setEmbedLoaded] = useState(false);
  const [thumbIndex, setThumbIndex] = useState(0);
  const label =
    platform === "youtube" ? "YouTube video" :
    platform === "instagram" ? "Instagram reel 📱" :
    "TikTok video";
  const [shortPreviewRef, shouldLoadShortPreview] = useNearViewport<HTMLDivElement>("1800px 0px");
  const youtubeThumbs = platform === "youtube" ? (thumbnail ? [thumbnail, ...getReliableYouTubeThumbs(link).filter((item) => item !== thumbnail)] : getReliableYouTubeThumbs(link)) : [];
  const currentThumb = youtubeThumbs[thumbIndex] || thumbnail || "";

  if (platform === "youtube") {
    const embedUrl = getYouTubeEmbedUrl(link);
    const playerUrl = embedUrl ? `${embedUrl}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1` : "";

    if (playing && playerUrl) {
      return (
        <div className="video-embed-frame premium-preview-frame youtube-embed-frame youtube-official-thumbnail youtube-inline-player">
          {!embedLoaded && <div className="platform-loading-state"><Icons.Play className="h-7 w-7" /><span>Loading video preview</span></div>}
          <iframe
            src={playerUrl}
            title={title}
            className="youtube-inline-iframe"
            loading="lazy"
            onLoad={() => setEmbedLoaded(true)}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => { setEmbedLoaded(false); setPlaying(true); }}
        className="video-embed-frame premium-preview-frame youtube-embed-frame youtube-official-thumbnail youtube-thumb-play-button"
        aria-label={`Play ${title}`}
      >
        {currentThumb ? (
          <img
            src={currentThumb}
            alt={title}
            className="premium-preview-image"
            loading="lazy"
            decoding="async"
            onError={() => setThumbIndex((index) => Math.min(index + 1, Math.max(youtubeThumbs.length - 1, 0)))}
          />
        ) : (
          <span className="premium-preview-fallback"><Youtube className="h-8 w-8" /></span>
        )}
        <span className="premium-preview-shade" />
        <span className="premium-platform-pill">{label}</span>
        <span className="premium-play-button">
          <Icons.Play className="h-5 w-5" fill="currentColor" />
        </span>
        <span className="premium-preview-title">{title}</span>
      </button>
    );
  }

  const iframeSrc = shouldLoadShortPreview ? src : "";

  return (
    <div ref={shortPreviewRef} className={`video-embed-frame short-form-real-preview ${platform}-embed-frame`}>
      {iframeSrc ? (
        <>
          {!embedLoaded && (
            <div className="platform-loading-state">
              {platform === "instagram" ? <Instagram className="h-7 w-7" /> : <Icons.Play className="h-7 w-7" />}
              <span>Loading {label}</span>
            </div>
          )}
          <iframe
            src={iframeSrc}
            title={title}
            className="short-form-preview-iframe"
            loading="lazy"
            onLoad={() => setEmbedLoaded(true)}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write"
            allowFullScreen
          />
        </>
      ) : (
        <div className="short-form-preview-fallback">
          {platform === "instagram" ? <Instagram className="h-8 w-8" /> : <Icons.Play className="h-8 w-8" />}
          <span>Preparing {label}</span>
        </div>
      )}
    </div>
  );
}

function FloatingBackdrop() {
  const y = useScrollY();
  const move = Math.min(y * 0.12, 180);
  const spin = Math.min(y * 0.01, 10);
  const starMove = Math.min(y * 0.08, 120);
  return (
    <div aria-hidden className="floating-backdrop" style={{ transform: `translate3d(0, ${move}px, 0) rotate(${spin}deg)` }}>
      <span className="orb orb-one" />
      <span className="orb orb-two" />
      <span className="orb orb-three" />
      <span className="star-field" style={{ transform: `translate3d(0, ${starMove}px, 0)` }}>
        <span className="star star-one" />
        <span className="star star-two" />
        <span className="star star-three" />
        <span className="star star-four" />
        <span className="star star-five" />
        <span className="star star-six" />
        <span className="star star-seven" />
        <span className="star star-eight" />
      </span>
    </div>
  );
}

function Navbar() {
  const { data } = useCMS();
  const [open, setOpen] = useState(false);
  const y = useScrollY();
  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${y > 20 ? "py-2" : "py-4"}`}>
      <div className="mx-auto max-w-7xl px-4">
        <nav className="glass rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2 font-display font-bold text-lg">
            {data.profile.profileImage ? (
              <span className="h-9 w-9 rounded-xl overflow-hidden shadow-[var(--shadow-glow)] border border-white/40">
                <img src={data.profile.profileImage} alt={data.profile.name} className="h-full w-full object-cover" />
              </span>
            ) : (
              <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-glow)]">
                {data.profile.name.charAt(0)}
              </span>
            )}
            <span className="text-gradient-blue">{data.profile.name}</span>
          </a>
          <ul className="hidden md:flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="px-3 py-2 rounded-lg text-sm font-medium text-foreground/80 hover:text-primary hover:bg-white/60 transition-colors">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={data.profile.instagramLink} target="_blank" rel="noreferrer"
            className="hidden md:inline-flex items-center gap-2 btn-glow rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold">
            <Instagram className="h-4 w-4" /> DM Me
          </a>
          <button className="md:hidden p-2 rounded-lg hover:bg-white/60" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
        {open && (
          <div className="md:hidden glass mt-2 rounded-2xl p-3">
            <ul className="flex flex-col">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} onClick={() => setOpen(false)} className="block px-3 py-3 rounded-lg text-sm font-medium hover:bg-white/60">{n.label}</a>
                </li>
              ))}
              <li>
                <a href={data.profile.instagramLink} target="_blank" rel="noreferrer"
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-3 text-sm font-semibold">
                  <Instagram className="h-4 w-4" /> DM @{data.profile.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}

function Blobs() {
  const { data } = useCMS();
  if (!data.settings.showLiquidGlass) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="blob h-[420px] w-[420px] -top-32 -left-20 bg-[#0B3D91]/40" />
      <div className="blob h-[360px] w-[360px] top-1/3 -right-24 bg-[#3b6fd6]/35" style={{ animationDelay: "-6s" }} />
      <div className="blob h-[480px] w-[480px] bottom-0 left-1/3 bg-[#0B3D91]/25" style={{ animationDelay: "-12s" }} />
    </div>
  );
}

function ThumbBG({ src, fallback }: { src?: string; fallback: string }) {
  if (src) {
    return <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />;
  }
  return (
    <>
      <div className={`absolute inset-0 bg-gradient-to-br ${fallback}`} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.3),transparent_60%)]" />
    </>
  );
}

function Hero() {
  const { data } = useCMS();
  const h = data.hero;
  const y = useScrollY();
  return (
    <section id="home" className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
      <Blobs />
      <div className="relative mx-auto max-w-7xl px-4 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
        <div className="reveal">
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            {h.badgeText}
          </span>
          <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05]">
            <span className="text-gradient-blue">{data.profile.name}</span>
            <span className="block mt-2 text-foreground">{h.headline}</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl">{h.subheadline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={h.primaryBtnLink} className="btn-glow inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3.5 text-sm font-semibold">
              <Icons.Eye className="h-4 w-4" /> {h.primaryBtnText}
            </a>
            <a href={h.secondaryBtnLink} target="_blank" rel="noreferrer"
              className="btn-glow glass inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-primary">
              <Instagram className="h-4 w-4" /> {h.secondaryBtnText}
            </a>
          </div>
          <div className="hero-mini-nav">
            <a href="#about">About Me</a>
            <a href="#clients">Clients</a>
            <a href="#youtube">View My Work</a>
          </div>
          <div className="hero-proof-row">
            {INTRO_STATS.map((stat) => (
              <div key={stat.label} className="hero-proof-card">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="reveal relative hero-visual-scroll" style={{ transform: `translateY(${Math.min(y * 0.05, 30)}px) rotateZ(${Math.min(y * 0.018, 10)}deg) rotateY(${Math.min(y * 0.028, 16)}deg)` }}>
          <div className="absolute -inset-6 bg-gradient-to-br from-primary/30 to-primary-glow/20 blur-3xl rounded-[3rem]" />
          <a href={h.previewLink || "#reels"} target={h.previewLink?.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
            className="glass-dark relative block rounded-[2rem] p-5 sm:p-6 hero-visual-card">
            <div className="relative aspect-[4/5] max-w-[380px] mx-auto rounded-2xl overflow-hidden bg-gradient-to-br from-primary via-[#1c4fa8] to-primary-glow shadow-[var(--shadow-glass)]">
              <ThumbBG src={h.previewThumb} fallback="from-primary via-[#1c4fa8] to-primary-glow" />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/82 backdrop-blur-xl border border-white/70 p-4">
                <p className="text-primary text-xs font-bold uppercase tracking-wider">Motion graphics artist ✨</p>
                <p className="mt-1 text-foreground font-display font-bold text-xl leading-tight">{h.previewTitle}</p>
              </div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}


function StudioShowcase() {
  const [ref, progress] = useSectionProgress<HTMLElement>();
  const tiktok = TIKTOK_PROJECTS.slice(0, 6);
  const settle = Math.min(1, Math.max(0, (progress - 0.12) / 0.58));
  const drift = [
    { x: -120, y: 110, z: -90, r: -11 },
    { x: 85, y: -90, z: -70, r: 8 },
    { x: -80, y: -60, z: -60, r: -6 },
    { x: 120, y: 85, z: -80, r: 10 },
    { x: -40, y: 150, z: -50, r: 7 },
    { x: 70, y: 130, z: -95, r: -8 },
  ];

  return (
    <section ref={ref} className="relative py-24 sm:py-36 showcase-section clean-showcase tiktok-motion-showcase">
      <div className="mx-auto max-w-7xl px-4">
        <div className="reveal showcase-grid clean-showcase-grid">
          <div className="showcase-copy">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">Short form motion board 📱</p>
            <h2 className="mt-3 text-4xl sm:text-6xl font-bold leading-tight">
              Short form edits built for <span className="text-gradient-blue">clarity, pace, and retention.</span>
            </h2>
            <p className="mt-5 text-muted-foreground max-w-xl">
              TikTok and reel work is arranged in a calm 3D board, so the portfolio feels alive while the layout stays clean and easy to scan.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#tiktok" className="btn-glow rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold">View short form work ⚡</a>
              <a href="#youtube" className="btn-glow glass rounded-xl px-5 py-3 text-sm font-semibold text-primary">View YouTube edits 🎬</a>
            </div>
            <div className="trust-metrics"> 
              {INTRO_STATS.map((stat) => (
                <span key={stat.label}><strong>{stat.value}</strong>{stat.label}</span>
              ))}
            </div>
          </div>

          <div className="feature-board motion-board" style={{ transform: `rotateX(${(1 - settle) * 8}deg) rotateY(${(settle - 0.5) * 4}deg)` }}>
            <div className="feature-board-glow" />
            <div className="motion-card-grid">
              {tiktok.map((item, index) => {
                const motion = drift[index] || drift[0];
                const tx = motion.x * (1 - settle);
                const ty = motion.y * (1 - settle);
                const tz = motion.z * (1 - settle);
                const rr = motion.r * (1 - settle);
                const scale = 0.92 + settle * 0.08;
                return (
                  <a
                    key={item.id}
                    href={item.videoLink}
                    target="_blank"
                    rel="noreferrer"
                    className={`motion-tiktok-card motion-tiktok-card-${index + 1}`}
                    style={{
                      transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateZ(${rr}deg) scale(${scale})`,
                      opacity: 0.55 + settle * 0.45,
                    }}
                  >
                    <span className="motion-phone-dots"><i /><i /><i /></span>
                    <span className="motion-platform">TikTok edit ⚡</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <span className="motion-open">Open video</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


function SocialWorkNav() {
  return (
    <section className="relative pt-8 pb-4 sm:pt-10 sm:pb-6">
      <div className="mx-auto max-w-7xl px-4">
        <div className="reveal glass-dark rounded-[2rem] p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">Selected work ✨</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold">Explore the editing systems 🎥</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="#reels" className="btn-glow inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold">
              <Instagram className="h-4 w-4" /> Instagram
            </a>
            <a href="#tiktok" className="btn-glow glass inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-primary">
              TikTok <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const TONES = [
  "from-primary to-primary-glow",
  "from-[#1c4fa8] to-[#4d7fdc]",
  "from-primary-glow to-primary",
  "from-[#0B3D91] to-[#5a82d8]",
  "from-[#2a5cb8] to-primary-glow",
  "from-primary to-[#6a8fe0]",
];

const TALHA_THUMBNAILS = [
  {
    src: "/images/talha-dashboard-thumb.jpg",
    title: "Dashboard sales concept",
    tag: "Talha Reviews"
  },
  {
    src: "/images/talha-shopify-thumb.jpg",
    title: "Shopify business hook",
    tag: "Thumbnail direction"
  },
  {
    src: "/images/talha-gamechanger-thumb.jpg",
    title: "Game changer concept",
    tag: "Creator hook"
  },
  {
    src: "/images/talha-skills-thumb.jpg",
    title: "Student money concept",
    tag: "YouTube thumbnail"
  },
];

function FadedMediaStrip({ items, type = "text" }: { items: Array<{ title: string; image?: string }>; type?: "text" | "image" }) {
  const loop = [...items, ...items, ...items];
  return (
    <div className={`faded-scroll-layer faded-scroll-layer-${type}`} aria-hidden>
      <div className="faded-scroll-track">
        {loop.map((item, index) => (
          <div key={`${item.title}-${index}`} className="faded-scroll-card">
            {item.image ? <img src={item.image} alt="" loading="lazy" /> : <span>{item.title}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function TalhaThumbnailShowcase() {
  return (
    <section id="talha-work" className="relative py-16 sm:py-24 talha-thumbnail-section">
      <FadedMediaStrip items={TALHA_THUMBNAILS.map((item) => ({ title: item.title, image: item.src }))} type="image" />
      <div className="relative mx-auto max-w-7xl px-4">
        <div className="reveal talha-showcase-grid glass-dark rounded-[2.5rem] p-5 sm:p-8">
          <div className="talha-showcase-copy">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">Main client work 🎯</p>
            <h2 className="mt-3 text-4xl sm:text-6xl font-bold leading-tight">Talha Reviews work with <span className="text-gradient-blue">strong visual direction.</span></h2>
            <p className="mt-5 text-muted-foreground max-w-xl">High energy editing, sharp story structure, and thumbnail direction built around one goal: make the viewer stop, understand, and keep watching.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#youtube" className="btn-glow rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold">View video work 🎬</a>
              <a href="#clients" className="btn-glow glass rounded-xl px-5 py-3 text-sm font-semibold text-primary">See clients 🤝</a>
            </div>
          </div>
          <div className="talha-thumb-grid">
            {TALHA_THUMBNAILS.map((item, index) => (
              <article key={item.src} className={`talha-thumb-card talha-thumb-card-${index + 1}`}>
                <img src={item.src} alt={item.title} loading="lazy" />
                <div>
                  <span>{item.tag}</span>
                  <h3>{item.title}</h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Reels() {
  const { data } = useCMS();
  const visible = data.reels.filter((r) => r.visible).slice(0, 3);
  const [ref, progress] = useSectionProgress<HTMLElement>();

  return (
    <section ref={ref} id="reels" className="relative py-16 sm:py-24 interactive-section clean-media-section pro-tight-section">
      <FadedMediaStrip items={visible.map((item) => ({ title: item.title }))} />
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="blob h-96 w-96 left-0 top-20 bg-primary/30" />
        <div className="blob h-[520px] w-[520px] right-0 bottom-0 bg-primary-glow/18" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4">
        <div className="reveal flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">Instagram reel 📱s 📱</p>
            <h2 className="mt-3 text-4xl sm:text-6xl font-bold">Reels edited for attention ✨</h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">Premium reel cards with clean pacing, hook based structure, motion text, and simple links to the original public posts.</p>
          </div>
          <a href="#tiktok" className="glass btn-glow inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-primary w-fit">
            View TikTok work ⚡ <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-12 clean-media-grid">
          {visible.map((r, i) => {
            const link = r.videoLink || r.instagramLink || data.profile.instagramLink;
            const embedUrl = getInstagramEmbedUrl(link);
            const depth = (progress - 0.45) * (i + 1) * 10;
            return (
              <article key={r.id} className="reveal video-card clean-video-card depth-card" style={{ transform: `translate3d(0, ${depth}px, 0)`, transitionDelay: `${i * 90}ms` }}>
                <div className="phone-top-bar"><span /> <span /> <span /></div>
                <VideoEmbedFrame src={embedUrl} title={r.title} link={link} platform="instagram" />
                <div className="video-card-copy">
                  <p className="video-card-kicker">Instagram reel 📱</p>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}


const TIKTOK_PROJECTS = [
  {
    id: "tt-7654915962432523527",
    title: "Talha Reviews Short Form Edit",
    clientName: "Talha Reviews",
    category: "TikTok Editing",
    description: "Fast pacing, clean captions, visual emphasis, and a direct hook built for short form retention.",
    videoLink: "https://www.tiktok.com/@talha_reviews/video/7654915962432523527?is_from_webapp=1&sender_device=pc&web_id=7596043552485983751",
    thumbnail: "/images/talha-dashboard-thumb.jpg",
  },
  {
    id: "tt-7649397316499082504",
    title: "Ecommerce TikTok Edit",
    clientName: "Talha Reviews",
    category: "Product Content",
    description: "A clear ecommerce edit with quick visual rhythm, simple messaging, and platform focused pacing.",
    videoLink: "https://www.tiktok.com/@talha_reviews/video/7649397316499082504?is_from_webapp=1&sender_device=pc&web_id=7596043552485983751",
    thumbnail: "/images/talha-shopify-thumb.jpg",
  },
  {
    id: "tt-7629358146347109639",
    title: "Product Focus Video",
    clientName: "Talha Reviews",
    category: "Short Form",
    description: "Product based short form work with clean cuts, motion text, and a strong first frame.",
    videoLink: "https://www.tiktok.com/@talha_reviews/video/7629358146347109639?is_from_webapp=1&sender_device=pc&web_id=7596043552485983751",
    thumbnail: "/images/talha-gamechanger-thumb.jpg",
  },
  {
    id: "tt-7605612501224410375",
    title: "Business Hook Edit",
    clientName: "Talha Reviews",
    category: "Retention Edit",
    description: "Hook driven content shaped for clarity, speed, captions, and clean viewer flow.",
    videoLink: "https://www.tiktok.com/@talha_reviews/video/7605612501224410375?is_from_webapp=1&sender_device=pc&web_id=7596043552485983751",
    thumbnail: "/images/talha-skills-thumb.jpg",
  },
  {
    id: "tt-7559944752171470097",
    title: "Short Form Retention Cut",
    clientName: "Talha Reviews",
    category: "TikTok Editing",
    description: "A tight short form edit using jump cuts, subtitles, zooms, and controlled sound design.",
    videoLink: "https://www.tiktok.com/@talha_reviews/video/7559944752171470097?is_from_webapp=1&sender_device=pc&web_id=7596043552485983751",
    thumbnail: "/images/talha-dashboard-thumb.jpg",
  },
  {
    id: "tt-7548080467640192273",
    title: "Creator Style TikTok",
    clientName: "Talha Reviews",
    category: "Creator Content",
    description: "Creator focused short form editing built around clarity, pace, and a clean final delivery.",
    videoLink: "https://www.tiktok.com/@talha_reviews/video/7548080467640192273?is_from_webapp=1&sender_device=pc&web_id=7596043552485983751",
    thumbnail: "/images/talha-shopify-thumb.jpg",
  },
];

function TikTokSection() {
  const [ref, progress] = useSectionProgress<HTMLElement>();

  return (
    <section ref={ref} id="tiktok" className="relative py-16 sm:py-24 interactive-section clean-media-section section-blue-deep pro-tight-section">
      <FadedMediaStrip items={TIKTOK_PROJECTS.map((item) => ({ title: item.title }))} />
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="blob h-[520px] w-[520px] right-10 top-12 bg-primary-glow/24" />
        <div className="blob h-96 w-96 left-0 bottom-0 bg-primary/20" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4">
        <div className="reveal flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">TikTok videos ⚡</p>
            <h2 className="mt-3 text-4xl sm:text-6xl font-bold">Fast edits, clean delivery 🚀</h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">A responsive TikTok grid for short form work, designed with smooth hover states, soft depth, and platform first presentation.</p>
          </div>
          <a href="#youtube" className="glass btn-glow inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-primary w-fit">
            View YouTube edits 🎬 <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <div className="mt-12 clean-media-grid tiktok-clean-grid">
          {TIKTOK_PROJECTS.map((t, i) => {
            const embedUrl = getTikTokEmbedUrl(t.videoLink);
            const rowLift = (progress - 0.45) * ((i % 3) + 1) * 10;
            return (
              <article key={t.id} className="reveal video-card clean-video-card depth-card" style={{ transform: `translate3d(0, ${rowLift}px, 0)`, transitionDelay: `${i * 55}ms` }}>
                <div className="phone-top-bar"><span /> <span /> <span /></div>
                <VideoEmbedFrame src={embedUrl} title={t.title} link={t.videoLink} platform="tiktok" />
                <div className="video-card-copy">
                  <p className="video-card-kicker">TikTok edit ⚡</p>
                  <h3>{t.title}</h3>
                  <p>{t.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}


function YouTubeSection() {
  const { data } = useCMS();
  const list = data.youtube.filter((y) => y.visible);
  const backgroundItems = list.map((item) => ({
    title: item.title,
    image: getYouTubeThumbnailUrl(item.videoLink),
  }));

  return (
    <section id="youtube" className="relative py-16 sm:py-24 bg-secondary/40 pro-tight-section youtube-polished-section youtube-full-thumbnail-section">
      <FadedMediaStrip items={backgroundItems} type="image" />
      <div className="mx-auto max-w-7xl px-4">
        <div className="reveal max-w-2xl">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">YouTube videos 🎬</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold">Long form editing with structure 🎞️</h2>
          <p className="mt-4 text-muted-foreground">Preview cards use the official YouTube thumbnail, a clean play button, and direct links to the original public videos.</p>
        </div>
        {list.length === 0 ? (
          <p className="mt-12 text-center text-muted-foreground">No YouTube projects yet.</p>
        ) : (
          <div className="mt-12 youtube-full-grid">
            {list.map((y, index) => {
              const officialThumb = getYouTubeThumbnailUrl(y.videoLink);
              return (
                <article key={y.id}
                  className={`reveal group glass-shine glass-dark rounded-3xl p-4 block transition-all hover:shadow-[var(--shadow-glow)] depth-card youtube-full-card youtube-full-card-${index + 1}`}
                  style={{ transitionDelay: `${index * 110}ms` }}>
                  <div className="youtube-preview-frame youtube-preview-frame-full">
                    <VideoEmbedFrame src="" title={y.title} link={y.videoLink} platform="youtube" thumbnail={officialThumb} />
                  </div>
                  <div className="px-2 pt-4 pb-2 youtube-full-copy">
                    <p className="video-card-kicker">{y.clientName || "YouTube edit"}</p>
                    <h3 className="font-display font-bold text-xl">{y.title}</h3>
                    {y.description && <p className="mt-2 text-sm text-muted-foreground">{y.description}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function About() {
  const { data } = useCMS();
  const a = data.about;
  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="blob h-[420px] w-[420px] -right-32 top-10 bg-primary-glow/25" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 grid lg:grid-cols-[1fr_1.2fr] gap-12 items-center">
        <div className="reveal relative">
          <div className="absolute -inset-6 bg-gradient-to-br from-primary/25 to-primary-glow/20 blur-3xl rounded-[3rem]" />
          <div className="glass-dark relative rounded-[2rem] p-4">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-br from-primary via-[#1c4fa8] to-primary-glow relative">
              {a.profileImage ? (
                <img src={a.profileImage} alt={data.profile.name} className="h-full w-full object-cover" />
              ) : (
                <>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.35),transparent_60%)]" />
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="text-center">
                      <div className="mx-auto h-32 w-32 rounded-full glass grid place-items-center text-5xl font-display font-bold text-primary">
                        {data.profile.name.charAt(0)}
                      </div>
                      <p className="mt-4 text-white/90 font-semibold">{data.profile.name}</p>
                      <p className="text-white/70 text-xs">{data.profile.role}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="reveal">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">{a.sectionTitle}</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold">
            Editing built around <span className="text-gradient-blue">story, timing, and taste</span>.
          </h2>
          <p className="mt-5 text-muted-foreground">{a.paragraph1}</p>
          <p className="mt-4 text-muted-foreground">{a.paragraph2}</p>
          <p className="mt-4 text-sm font-semibold text-primary">{a.experienceText} · {a.workedWithText}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {a.skillChips.map((s) => (
              <span key={s} className="glass rounded-full px-4 py-2 text-xs font-semibold text-primary hover:scale-105 transition-transform">{s}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Clients() {
  const { data } = useCMS();
  const list = data.clients.filter((c) => c.visible);
  return (
    <section id="clients" className="relative py-20 sm:py-28 bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4">
        <div className="reveal text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Clients</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold">Creators and brands I have edited for</h2>
        </div>
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {list.map((c) => {
            const inner = c.logo
              ? <img src={c.logo} alt={c.name} className="max-h-16 max-w-full object-contain" />
              : <span className="font-display font-bold text-sm sm:text-base text-primary group-hover:scale-110 transition-transform text-center">{c.name}</span>;
            return c.link ? (
              <a key={c.id} href={c.link} target="_blank" rel="noreferrer"
                className="reveal group glass-shine glass-dark rounded-2xl p-6 h-32 grid place-items-center text-center transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-glow)]">
                {inner}
              </a>
            ) : (
              <div key={c.id} className="reveal group glass-shine glass-dark rounded-2xl p-6 h-32 grid place-items-center text-center transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-glow)]">
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Services() {
  const { data } = useCMS();
  const list = data.services.filter((s) => s.visible);
  return (
    <section id="services" className="relative py-20 sm:py-28 services-section-spacing">
      <div className="mx-auto max-w-7xl px-4">
        <div className="reveal max-w-2xl">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Services</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold">High end editing services</h2>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {list.map((s) => {
            const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[s.icon] || Icons.Sparkles;
            return (
              <div key={s.id} className="reveal group glass-shine glass-dark rounded-3xl p-6 transition-all hover:-translate-y-2 hover:shadow-[var(--shadow-glow)]">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-primary-glow grid place-items-center text-primary-foreground shadow-[var(--shadow-glow)] group-hover:scale-110 transition-transform">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display font-bold text-xl">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>
                {s.btnText && (
                  <a href={s.btnLink || "#contact"} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                    {s.btnText} <ArrowRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: "01", title: "Footage And Goal", desc: "You send raw clips, references, platform, and the outcome the video needs to create." },
  { n: "02", title: "Story And Pacing", desc: "I shape the edit around structure, rhythm, hooks, and viewer attention." },
  { n: "03", title: "Motion And Polish", desc: "I add graphics, captions, sound design, color, transitions, and clean visual flow." },
  { n: "04", title: "Review And Delivery", desc: "Final files are delivered clean, platform ready, and easy to publish." },
];

function Process() {
  return (
    <section className="relative py-20 sm:py-28 bg-secondary/40">
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="blob h-96 w-96 left-1/2 top-10 bg-primary/15" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4">
        <div className="reveal text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Process</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold">A simple workflow for premium results</h2>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s) => (
            <div key={s.n} className="reveal glass-dark rounded-3xl p-6 relative hover:-translate-y-1 transition-transform">
              <span className="absolute -top-4 -right-2 font-display font-bold text-5xl text-primary/15">{s.n}</span>
              <div className="h-10 w-10 rounded-xl bg-primary text-primary-foreground grid place-items-center font-display font-bold">{s.n}</div>
              <h3 className="mt-4 font-display font-bold text-lg">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              <CheckCircle2 className="mt-4 h-5 w-5 text-primary/60" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const REVIEWS = [
  {
    name: "Talha Reviews",
    role: "Featured creator client",
    rating: "5.0",
    featured: true,
    quote: "Kamran brings a clean editing sense to creator content. The pacing, captions, motion text, sound design, and structure make the videos easier to watch from the first second to the final cut.",
  },
  {
    name: "Mr Felax",
    role: "Featured short form client",
    rating: "5.0",
    featured: true,
    quote: "The edits feel sharp, modern, and ready to post. Hooks land fast, the cuts are smooth, and the final videos keep the energy high without looking messy.",
  },
  {
    name: "Fahad Films",
    role: "Featured visual client",
    rating: "5.0",
    featured: true,
    quote: "The storytelling and visual flow are strong. Kamran keeps the edit cinematic, clean, and easy to follow while still adding motion design that feels premium.",
  },
  {
    name: "Jesse Lane",
    role: "YouTube creator",
    rating: "4.9",
    featured: false,
    quote: "Great sense of timing. The long form edit felt tighter, clearer, and more focused without losing the original voice of the video.",
  },
  {
    name: "Daniel Brooks",
    role: "Brand content lead",
    rating: "4.9",
    featured: false,
    quote: "Clean workflow, fast delivery, and polished video structure. The final edit felt premium and ready for campaign use.",
  },
  {
    name: "Ryan Carter",
    role: "Creative director",
    rating: "4.8",
    featured: false,
    quote: "The motion graphics were controlled and tasteful. Every animation supported the message instead of distracting from it.",
  },
  {
    name: "Sophia Bennett",
    role: "Social media manager",
    rating: "4.9",
    featured: false,
    quote: "The reels had strong pacing, clean captions, and a smooth flow. The content felt more professional immediately.",
  },
  {
    name: "Ethan Miller",
    role: "Founder content",
    rating: "4.8",
    featured: false,
    quote: "Kamran made the video feel more focused. The cuts, sound moments, and visual rhythm helped the message land better.",
  },
  {
    name: "Olivia Hayes",
    role: "Product marketing",
    rating: "4.9",
    featured: false,
    quote: "The product video looked clean and premium. The edit made the offer easier to understand and more engaging to watch.",
  },
  {
    name: "Noah Williams",
    role: "Short form creator",
    rating: "4.8",
    featured: false,
    quote: "Strong short form editing. The hook, captions, zooms, and sound design all worked together naturally.",
  },
  {
    name: "Mason Reed",
    role: "YouTube channel owner",
    rating: "4.9",
    featured: false,
    quote: "The YouTube edit had much better pacing after Kamran worked on it. The boring parts were trimmed and the story felt cleaner.",
  },
  {
    name: "Liam Parker",
    role: "Creator manager",
    rating: "4.8",
    featured: false,
    quote: "Professional communication and a polished final file. The content felt ready for publishing without extra back and forth.",
  },
  {
    name: "Ava Morgan",
    role: "Lifestyle creator",
    rating: "4.9",
    featured: false,
    quote: "The edit felt smooth, premium, and natural. Captions and transitions were clean without feeling overdone.",
  },
  {
    name: "Caleb Ross",
    role: "Ecommerce creator",
    rating: "4.8",
    featured: false,
    quote: "The product focused edits were clear and sharp. The pacing made the offer feel stronger and more watchable.",
  },
  {
    name: "Grace Collins",
    role: "Content strategist",
    rating: "4.9",
    featured: false,
    quote: "Kamran understands retention editing. The final video moved with purpose and kept the viewer engaged throughout.",
  },
  {
    name: "Henry Adams",
    role: "Tech creator",
    rating: "4.8",
    featured: false,
    quote: "Clean B roll placement, good rhythm, and smooth sound design. The final video felt much more premium.",
  },
  {
    name: "Mia Foster",
    role: "Brand founder",
    rating: "4.9",
    featured: false,
    quote: "The commercial edit was simple, clear, and polished. It made the product feel more trustworthy and high quality.",
  },
  {
    name: "Jack Turner",
    role: "Podcast creator",
    rating: "4.8",
    featured: false,
    quote: "The clips were cut with strong timing. Each short had a clear hook and a clean payoff at the end.",
  },
  {
    name: "Emily Stone",
    role: "Agency producer",
    rating: "4.9",
    featured: false,
    quote: "Reliable editing style, strong visual taste, and a very clean final delivery. The project felt easy to manage.",
  },
  {
    name: "Lucas Bennett",
    role: "Gaming creator",
    rating: "4.8",
    featured: false,
    quote: "The edit had energy without becoming chaotic. Sound effects, cuts, and motion text were balanced nicely.",
  },
  {
    name: "Harper James",
    role: "Personal brand client",
    rating: "4.9",
    featured: false,
    quote: "The video felt sharper and more confident after the edit. Strong pacing, clean polish, and good attention to small details.",
  },
  {
    name: "Benjamin Cole",
    role: "Course creator",
    rating: "4.8",
    featured: false,
    quote: "The educational video became much easier to follow. The edit improved clarity, structure, and overall watch time.",
  },
];

function RatingStars({ rating }: { rating: string }) {
  return (
    <div className="client-review-rating" aria-label={`${rating} star rating`}>
      {Array.from({ length: 5 }).map((_, star) => (
        <Icons.Star key={star} className="h-4 w-4 fill-current" />
      ))}
      <span>{rating}</span>
    </div>
  );
}

function ClientReviewCard({ review, index, featured = false }: { review: typeof REVIEWS[number]; index: number; featured?: boolean }) {
  return (
    <article className={`client-review-card depth-card ${featured ? "client-review-featured" : ""}`}>
      <div className="client-review-topline">
        <span className="client-review-index">{String(index + 1).padStart(2, "0")}</span>
        <RatingStars rating={review.rating} />
      </div>
      <p className="client-review-quote">“{review.quote}”</p>
      <div className="review-person client-review-person">
        <span>{review.name.charAt(0)}</span>
        <div>
          <h3>{review.name}</h3>
          <p>{review.role}</p>
        </div>
      </div>
    </article>
  );
}

function Reviews() {
  const loop = [...REVIEWS, ...REVIEWS];

  return (
    <section id="reviews" className="relative py-24 sm:py-32 reviews-section client-review-section">
      <div className="review-fade-bg" aria-hidden>
        {REVIEWS.slice(0, 6).map((review, i) => (
          <span key={review.name} style={{ animationDelay: `${i * 1.2}s` }}>{review.name}</span>
        ))}
      </div>
      <div className="mx-auto max-w-7xl px-4 relative">
        <div className="reveal text-center max-w-3xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Client Reviews</p>
          <h2 className="mt-3 text-4xl sm:text-6xl font-bold">Trusted by creators who care about quality</h2>
          <p className="mt-5 text-muted-foreground">Clear feedback from creator, brand, and short form video projects, focused on pacing, retention, motion design, and professional delivery.</p>
        </div>

        <div className="review-carousel-shell mt-12" aria-label="Client reviews">
          <div className="review-carousel-track">
            {loop.map((review, index) => (
              <ClientReviewCard key={`${review.name}-${index}`} review={review} index={index % REVIEWS.length} featured={review.featured} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const PRICING_PLANS = [
  {
    eyebrow: "Limited short form offer",
    title: "10 Reels A Month",
    price: "$500",
    oldPrice: "$700",
    note: "Limited time offer",
    description: "Premium short form editing for creators who want sharper hooks, cleaner pacing, captions, motion text, sound design, and ready to post delivery.",
    features: ["10 edited reels every month", "Hook focused structure", "Captions, zooms, motion text", "Sound design and pacing polish", "Platform ready exports"],
  },
  {
    eyebrow: "Long form authority edits",
    title: "10 Iman Gadzhi Style Videos",
    price: "$1200",
    oldPrice: "",
    note: "Monthly long form package",
    description: "Clean long form YouTube editing with strong storytelling, retention cuts, B roll direction, premium pacing, and a high end creator style finish.",
    features: ["10 long form videos every month", "Story and retention structure", "B roll and visual direction", "Motion graphics and clean cuts", "Final files ready for YouTube"],
  },
];

const COMPARE_ROWS = [
  { other: "Late replies and unclear timelines", me: "Clear workflow, fast updates, and planned delivery" },
  { other: "Random effects that look busy", me: "Clean motion design that supports the story" },
  { other: "Weak hooks and flat pacing", me: "Retention first structure with sharper openings" },
  { other: "Basic captions and rough cuts", me: "Premium captions, sound design, polish, and final exports" },
  { other: "Excuses when revisions are needed", me: "Professional revision flow and clean communication" },
];

function PricingSection() {
  const [ref, progress] = useSectionProgress<HTMLElement>();
  const rotate = (progress - 0.5) * 5;
  const y = (0.5 - progress) * 18;

  return (
    <section id="pricing" ref={ref} className="relative py-24 sm:py-32 pricing-section">
      <div className="pricing-orb pricing-orb-one" aria-hidden />
      <div className="pricing-orb pricing-orb-two" aria-hidden />
      <div className="mx-auto max-w-7xl px-4 relative">
        <div className="reveal text-center max-w-3xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Pricing</p>
          <h2 className="mt-3 text-4xl sm:text-6xl font-bold">Simple monthly packages for serious content.</h2>
          <p className="mt-5 text-muted-foreground">Built for creators and brands who need clean edits, consistent delivery, and content that feels ready to publish.</p>
        </div>

        <div className="pricing-grid mt-14">
          {PRICING_PLANS.map((plan, index) => (
            <article
              key={plan.title}
              className={`reveal pricing-card depth-card ${index === 0 ? "pricing-card-featured" : ""}`}
              style={{ transform: `translate3d(0, ${y + index * 6}px, 0) rotate(${rotate * (index === 0 ? -1 : 1)}deg)` }}
            >
              <div className="pricing-card-shine" aria-hidden />
              <p className="pricing-eyebrow">{plan.eyebrow}</p>
              <h3>{plan.title}</h3>
              <p className="pricing-desc">{plan.description}</p>
              <div className="pricing-price-row">
                <span className="pricing-price">{plan.price}</span>
                {plan.oldPrice && <span className="pricing-old-price">{plan.oldPrice}</span>}
              </div>
              <p className="pricing-note">{plan.note}</p>
              <ul className="pricing-feature-list">
                {plan.features.map((feature) => (
                  <li key={feature}><CheckCircle2 className="h-4 w-4" /> {feature}</li>
                ))}
              </ul>
              <a href="#contact" className="pricing-cta btn-glow">Start this package <ArrowRight className="h-4 w-4" /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CompareSection() {
  const [ref, progress] = useSectionProgress<HTMLElement>();
  const rotate = (progress - 0.5) * 4;
  const y = (0.5 - progress) * 14;

  return (
    <section id="comparison" ref={ref} className="relative py-24 sm:py-32 compare-section">
      <div className="mx-auto max-w-7xl px-4 relative">
        <div className="reveal text-center max-w-3xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Comparison</p>
          <h2 className="mt-3 text-4xl sm:text-6xl font-bold">No messy edits. No excuses. Just clean delivery.</h2>
          <p className="mt-5 text-muted-foreground">A simple look at the difference between random editing and a focused creative workflow.</p>
        </div>

        <div className="compare-board mt-14" style={{ transform: `translate3d(0, ${y}px, 0) rotate(${rotate}deg)` }}>
          <div className="compare-column compare-muted">
            <div className="compare-heading">Other editors</div>
            {COMPARE_ROWS.map((row) => (
              <div key={row.other} className="compare-row"><Icons.X className="h-4 w-4" /> {row.other}</div>
            ))}
          </div>
          <div className="compare-column compare-highlight">
            <div className="compare-heading">Working with Kamran</div>
            {COMPARE_ROWS.map((row) => (
              <div key={row.me} className="compare-row"><CheckCircle2 className="h-4 w-4" /> {row.me}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


function Contact() {
  const { data } = useCMS();
  const c = data.contact;
  return (
    <section id="contact" className="relative py-20 sm:py-32">
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="blob h-[500px] w-[500px] left-1/4 top-10 bg-primary/30" />
        <div className="blob h-[420px] w-[420px] right-10 bottom-0 bg-primary-glow/30" />
      </div>
      <div className="relative mx-auto max-w-5xl px-4">
        <div className="reveal glass-dark rounded-[2.5rem] p-8 sm:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
          <div className="relative">
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-primary">
              <MessageCircle className="h-3.5 w-3.5" /> Let's collaborate
            </span>
            <h2 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05]">{c.headline}</h2>
            <p className="mt-6 text-muted-foreground max-w-xl mx-auto">{c.description}</p>
            <div className="mt-8 flex flex-wrap gap-3 justify-center">
              <a href={c.primaryBtnLink} target={c.primaryBtnLink.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
                className="btn-glow inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-7 py-4 text-sm font-semibold">
                <Instagram className="h-4 w-4" /> {c.primaryBtnText}
              </a>
              <a href={c.secondaryBtnLink}
                className="btn-glow glass inline-flex items-center gap-2 rounded-xl px-7 py-4 text-sm font-semibold text-primary">
                <Film className="h-4 w-4" /> {c.secondaryBtnText} <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="contact-direct-grid">
              <a href={data.profile.instagramLink} target="_blank" rel="noreferrer" className="contact-direct-card depth-card">
                <Instagram className="h-5 w-5" />
                <span>Instagram</span>
                <strong>@{data.profile.instagramHandle}</strong>
              </a>
              {c.email && (
                <a href={`mailto:${c.email}`} className="contact-direct-card depth-card">
                  <Icons.Mail className="h-5 w-5" />
                  <span>Email</span>
                  <strong>{c.email}</strong>
                </a>
              )}
            </div>
            {c.email && <p className="mt-5 text-sm text-muted-foreground">Or email: <a href={`mailto:${c.email}`} className="text-primary font-semibold">{c.email}</a></p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { data } = useCMS();
  return (
    <footer className="relative border-t border-border/60 py-12 bg-[#020617]/80">
      <div className="mx-auto max-w-7xl px-4 grid md:grid-cols-3 gap-8 items-center">
        <div>
          <div className="flex items-center gap-2 font-display font-bold text-xl">
            {data.profile.profileImage ? (
              <span className="h-9 w-9 rounded-xl overflow-hidden border border-white/40">
                <img src={data.profile.profileImage} alt={data.profile.name} className="h-full w-full object-cover" />
              </span>
            ) : (
              <span className="grid place-items-center h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
                {data.profile.name.charAt(0)}
              </span>
            )}
            <span className="text-gradient-blue">{data.profile.name}</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{data.profile.role}</p>
        </div>
        <div className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} {data.profile.name}. All rights reserved.
        </div>
        <div className="flex md:justify-end">
          <a href={data.profile.instagramLink} target="_blank" rel="noreferrer"
            className="glass btn-glow inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-primary">
            <Instagram className="h-4 w-4" /> @{data.profile.instagramHandle}
          </a>
        </div>
      </div>
    </footer>
  );
}

function Home() {
  useReveal();
  useMouseVars();
  return (
    <main className="relative overflow-x-clip floating-stage mouse-alive">
      <FloatingBackdrop />
      <Navbar />
      <Hero />
      <SocialWorkNav />
      <TalhaThumbnailShowcase />
      <StudioShowcase />
      <Reels />
      <TikTokSection />
      <YouTubeSection />
      <About />
      <Clients />
      <Services />
      <Process />
      <Reviews />
      <PricingSection />
      <CompareSection />
      <Contact />
      <Footer />
    </main>
  );
}
