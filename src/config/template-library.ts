import type { LayoutTemplate } from "@/types/template";

export type TemplateCategory =
  | "Glass"
  | "Minimal"
  | "Dark"
  | "Aurora"
  | "Terminal"
  | "Editorial"
  | "Bento"
  | "Brutalist"
  | "Warm"
  | "Neon";

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Glass",
  "Minimal",
  "Dark",
  "Aurora",
  "Terminal",
  "Editorial",
  "Bento",
  "Brutalist",
  "Warm",
  "Neon",
];

interface PaletteDef {
  slug: string;
  label: string;
  bg: string;
  bg2: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  accentText: string;
  border: string;
  preview: string;
  isLight: boolean;
}

const PALETTES: PaletteDef[] = [
  {
    slug: "ice",
    label: "Ice Slate",
    bg: "#0b1220",
    bg2: "#16243d",
    surface: "rgba(184,208,232,0.08)",
    text: "#f8fafc",
    muted: "#94a3b8",
    accent: "#7dd3fc",
    accent2: "#38bdf8",
    accentText: "#0b1220",
    border: "rgba(184,208,232,0.18)",
    preview: "linear-gradient(135deg, #0b1220 0%, #1e3a5f 60%, #38bdf8 100%)",
    isLight: false,
  },
  {
    slug: "indigo",
    label: "Indigo Dusk",
    bg: "#0e1026",
    bg2: "#1e1b4b",
    surface: "rgba(129,140,248,0.1)",
    text: "#eef2ff",
    muted: "#a5b4fc",
    accent: "#818cf8",
    accent2: "#6366f1",
    accentText: "#ffffff",
    border: "rgba(129,140,248,0.22)",
    preview: "linear-gradient(135deg, #0e1026 0%, #312e81 60%, #6366f1 100%)",
    isLight: false,
  },
  {
    slug: "emerald",
    label: "Emerald Pulse",
    bg: "#051914",
    bg2: "#064e3b",
    surface: "rgba(52,211,153,0.09)",
    text: "#ecfdf5",
    muted: "#6ee7b7",
    accent: "#34d399",
    accent2: "#10b981",
    accentText: "#042f2e",
    border: "rgba(52,211,153,0.22)",
    preview: "linear-gradient(135deg, #051914 0%, #065f46 60%, #10b981 100%)",
    isLight: false,
  },
  {
    slug: "amber",
    label: "Amber Alert",
    bg: "#181006",
    bg2: "#451a03",
    surface: "rgba(251,191,36,0.09)",
    text: "#fffbeb",
    muted: "#fcd34d",
    accent: "#fbbf24",
    accent2: "#f59e0b",
    accentText: "#1c1917",
    border: "rgba(251,191,36,0.24)",
    preview: "linear-gradient(135deg, #181006 0%, #78350f 60%, #f59e0b 100%)",
    isLight: false,
  },
  {
    slug: "rose",
    label: "Rose Signal",
    bg: "#1c0811",
    bg2: "#4c0519",
    surface: "rgba(251,113,133,0.1)",
    text: "#fff1f2",
    muted: "#fda4af",
    accent: "#fb7185",
    accent2: "#e11d48",
    accentText: "#ffffff",
    border: "rgba(251,113,133,0.24)",
    preview: "linear-gradient(135deg, #1c0811 0%, #881337 60%, #e11d48 100%)",
    isLight: false,
  },
  {
    slug: "violet",
    label: "Violet Haze",
    bg: "#140a24",
    bg2: "#3b0764",
    surface: "rgba(192,132,252,0.1)",
    text: "#faf5ff",
    muted: "#d8b4fe",
    accent: "#c084fc",
    accent2: "#a855f7",
    accentText: "#1e1b4b",
    border: "rgba(192,132,252,0.24)",
    preview: "linear-gradient(135deg, #140a24 0%, #581c87 60%, #a855f7 100%)",
    isLight: false,
  },
  {
    slug: "paper",
    label: "Warm Paper",
    bg: "#f7f3ea",
    bg2: "#efe7d8",
    surface: "#fffcf6",
    text: "#171717",
    muted: "#57534e",
    accent: "#ec7d43",
    accent2: "#c2410c",
    accentText: "#fffaf5",
    border: "#e2d8c8",
    preview: "linear-gradient(135deg, #f7f3ea 0%, #efe7d8 70%, #ec7d43 100%)",
    isLight: true,
  },
  {
    slug: "cloud",
    label: "Cloud Mist",
    bg: "#f4f6f9",
    bg2: "#e2e8f0",
    surface: "#ffffff",
    text: "#0f172a",
    muted: "#475569",
    accent: "#0284c7",
    accent2: "#0369a1",
    accentText: "#ffffff",
    border: "#cbd5e1",
    preview: "linear-gradient(135deg, #f8fafc 0%, #e0f2fe 70%, #0284c7 100%)",
    isLight: true,
  },
  {
    slug: "sage",
    label: "Nordic Sage",
    bg: "#f3f6f0",
    bg2: "#e4ece0",
    surface: "#fbfdf9",
    text: "#122116",
    muted: "#496350",
    accent: "#3d6a12",
    accent2: "#2f520e",
    accentText: "#f6faf0",
    border: "#d4e0cc",
    preview: "linear-gradient(135deg, #f3f6f0 0%, #dce8d3 70%, #3d6a12 100%)",
    isLight: true,
  },
  {
    slug: "obsidian",
    label: "Monochrome Ink",
    bg: "#09090b",
    bg2: "#18181b",
    surface: "rgba(255,255,255,0.05)",
    text: "#fafafa",
    muted: "#a1a1aa",
    accent: "#fafafa",
    accent2: "#d4d4d8",
    accentText: "#09090b",
    border: "rgba(255,255,255,0.14)",
    preview: "linear-gradient(135deg, #09090b 0%, #18181b 65%, #3f3f46 100%)",
    isLight: false,
  },
];

function buildArchetype(
  category: TemplateCategory,
  p: PaletteDef
): Omit<LayoutTemplate, "userId"> {
  const id = `${category.toLowerCase()}-${p.slug}`;
  const now = 1735257600000;

  const baseReset = `*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100%;height:100%;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-font-smoothing:antialiased}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

  switch (category) {
    case "Glass":
      return {
        id,
        name: `Glass ${p.label}`,
        description: `Frosted glassmorphism overlay with ${p.label.toLowerCase()} radial glow`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-glow"></div><div class="sw-card"><div class="sw-icon">{{ICON}}</div><span class="sw-pill"><i class="sw-dot"></i>{{MODE_LABEL}}</span><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p><div class="sw-bar"><span></span></div>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}<div class="sw-ft">Protected by <strong>Switchy</strong></div></div></div>`,
        css: `${baseReset}
@keyframes sw-pulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes sw-slide{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:clamp(16px,4vw,32px);background:${p.bg};color:${p.text};overflow:hidden}
.sw-glow{position:absolute;inset:0;background:radial-gradient(600px circle at 20% 20%,${p.accent}2e,transparent 60%),radial-gradient(500px circle at 85% 80%,${p.accent2}24,transparent 62%);pointer-events:none}
.sw-card{position:relative;z-index:1;width:100%;max-width:480px;padding:clamp(24px,5vw,40px);border-radius:24px;background:${p.surface};border:1px solid ${p.border};backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);text-align:center;box-shadow:0 28px 60px -20px rgba(0,0,0,.45)}
.sw-icon{width:64px;height:64px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:${p.accent}22;border:1px solid ${p.accent}44;color:${p.accent}}
.sw-pill{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border-radius:999px;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;border:1px solid ${p.border};color:${p.muted}}
.sw-dot{width:7px;height:7px;border-radius:50%;background:${p.accent};animation:sw-pulse 2s infinite}
.sw-h1{margin-top:16px;font-size:clamp(24px,4.5vw,34px);font-weight:750;letter-spacing:-.025em;line-height:1.12}
.sw-msg{margin-top:10px;font-size:15px;line-height:1.55;color:${p.muted}}
.sw-bar{margin:22px auto 0;max-width:220px;height:3px;border-radius:99px;background:${p.border};overflow:hidden}
.sw-bar span{display:block;width:40%;height:100%;background:${p.accent};animation:sw-slide 1.8s ease-in-out infinite}
.sw-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:22px;min-height:44px;padding:0 26px;border-radius:999px;background:${p.accent};color:${p.accentText};font-size:14px;font-weight:600;text-decoration:none}
.sw-ft{margin-top:22px;font-size:11.5px;color:${p.muted};opacity:.8}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Minimal":
      return {
        id,
        name: `Minimal ${p.label}`,
        description: `Quiet open-canvas minimal screen with ${p.label.toLowerCase()} accent`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><main class="sw-main"><div class="sw-ic">{{ICON}}</div><p class="sw-kicker">{{MODE_LABEL}}</p><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p><div class="sw-rule"></div>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}<p class="sw-ft">Status managed by Switchy</p></main></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:${p.bg};color:${p.text}}
.sw-main{width:100%;max-width:460px;text-align:center}
.sw-ic{width:52px;height:52px;margin:0 auto 20px;border-radius:14px;display:grid;place-items:center;background:${p.accent}18;color:${p.accent}}
.sw-kicker{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:${p.accent}}
.sw-h1{margin-top:10px;font-size:clamp(26px,5vw,38px);font-weight:750;letter-spacing:-.03em;line-height:1.1}
.sw-msg{margin-top:12px;font-size:15.5px;line-height:1.6;color:${p.muted}}
.sw-rule{width:48px;height:2px;margin:24px auto;background:${p.accent}66;border-radius:2px}
.sw-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 28px;border-radius:999px;background:${p.text};color:${p.bg};font-size:14px;font-weight:600;text-decoration:none}
.sw-ft{margin-top:26px;font-size:12px;color:${p.muted};opacity:.7}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Dark":
      return {
        id,
        name: `Dark ${p.label}`,
        description: `High-contrast dark grid layout accented with ${p.label.toLowerCase()}`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-grid"></div><section class="sw-box"><div class="sw-top"><span class="sw-badge">{{MODE_LABEL}}</span><span class="sw-dot"></span></div><div class="sw-icon">{{ICON}}</div><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}<footer class="sw-ft">Switchy Runtime</footer></section></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:${p.isLight ? "#0b0d12" : p.bg};color:#f8fafc}
.sw-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:44px 44px}
.sw-box{position:relative;z-index:1;width:100%;max-width:460px;padding:clamp(24px,4vw,34px);border-radius:18px;background:rgba(16,18,24,.92);border:1px solid rgba(255,255,255,.1)}
.sw-top{display:flex;align-items:center;justify-content:space-between}
.sw-badge{font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:${p.accent}}
.sw-dot{width:8px;height:8px;border-radius:50%;background:${p.accent};box-shadow:0 0 12px ${p.accent}}
.sw-icon{width:54px;height:54px;margin:20px 0 16px;border-radius:14px;display:grid;place-items:center;background:${p.accent}1f;color:${p.accent}}
.sw-h1{font-size:clamp(22px,4vw,32px);font-weight:700;letter-spacing:-.025em}
.sw-msg{margin-top:8px;font-size:14.5px;line-height:1.6;color:#94a3b8}
.sw-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:22px;min-height:44px;padding:0 24px;border-radius:10px;background:${p.accent};color:${p.accentText};font-size:14px;font-weight:600;text-decoration:none}
.sw-ft{margin-top:22px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08);font-size:11.5px;color:#64748b}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Aurora":
      return {
        id,
        name: `Aurora ${p.label}`,
        description: `Soft aurora gradient ribbon backdrop with ${p.label.toLowerCase()} glass lockup`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-orb a"></div><div class="sw-orb b"></div><div class="sw-card"><div class="sw-ic">{{ICON}}</div><span class="sw-tag">{{MODE_LABEL}}</span><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}</div></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:${p.bg};color:${p.text};overflow:hidden}
.sw-orb{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55;pointer-events:none}
.sw-orb.a{width:460px;height:460px;top:-120px;left:-80px;background:${p.accent}}
.sw-orb.b{width:420px;height:420px;bottom:-120px;right:-60px;background:${p.accent2}}
.sw-card{position:relative;z-index:1;width:100%;max-width:480px;padding:clamp(28px,5vw,42px);border-radius:26px;background:${p.surface};border:1px solid ${p.border};backdrop-filter:blur(28px);text-align:center}
.sw-ic{width:62px;height:62px;margin:0 auto 18px;border-radius:18px;display:grid;place-items:center;background:${p.accent}24;color:${p.accent}}
.sw-tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${p.accent}}
.sw-h1{margin-top:10px;font-size:clamp(24px,4.5vw,36px);font-weight:800;letter-spacing:-.03em}
.sw-msg{margin-top:10px;font-size:15px;line-height:1.55;color:${p.muted}}
.sw-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:24px;min-height:44px;padding:0 28px;border-radius:999px;background:linear-gradient(135deg,${p.accent},${p.accent2});color:${p.accentText};font-size:14px;font-weight:600;text-decoration:none}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Terminal":
      return {
        id,
        name: `Terminal ${p.label}`,
        description: `Developer console incident screen styled in ${p.label.toLowerCase()}`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-win"><div class="sw-bar"><i></i><i></i><i></i><span>switchy://status</span></div><div class="sw-body"><p class="sw-line">$ status --mode=<b>{{MODE_LABEL}}</b></p><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p><p class="sw-dim">&gt; monitoring services... <span class="sw-cur">_</span></p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}</div></div></div>`,
        css: `${baseReset}
@keyframes sw-blink{50%{opacity:0}}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:#07090d;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.sw-win{width:100%;max-width:540px;border-radius:14px;border:1px solid ${p.accent}44;background:#0d1117;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6)}
.sw-bar{display:flex;align-items:center;gap:7px;padding:12px 16px;background:#161b22;border-bottom:1px solid rgba(255,255,255,.08)}
.sw-bar i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.2)}
.sw-bar span{margin-left:auto;font-size:11px;color:#94a3b8}
.sw-body{padding:clamp(22px,4vw,32px)}
.sw-line{font-size:12.5px;color:#94a3b8}.sw-line b{color:${p.accent};text-transform:uppercase}
.sw-h1{margin-top:14px;font-size:clamp(22px,4vw,30px);font-weight:700;color:#f8fafc;letter-spacing:-.02em}
.sw-msg{margin-top:10px;font-size:14px;line-height:1.65;color:#cbd5e1}
.sw-dim{margin-top:16px;font-size:12.5px;color:${p.accent}}
.sw-cur{animation:sw-blink 1s steps(1) infinite}
.sw-btn{display:inline-flex;align-items:center;margin-top:22px;min-height:42px;padding:0 20px;border-radius:8px;background:${p.accent};color:${p.accentText};font-size:13px;font-weight:600;text-decoration:none}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Editorial":
      return {
        id,
        name: `Editorial ${p.label}`,
        description: `Asymmetric 2-column split layout with ${p.label.toLowerCase()} typography`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-split"><div class="sw-left"><span class="sw-tag">{{MODE_LABEL}}</span><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}</div><div class="sw-right"><div class="sw-ic">{{ICON}}</div><span class="sw-note">Protected by Switchy</span></div></div></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:${p.bg};color:${p.text}}
.sw-split{display:grid;grid-template-columns:1fr;gap:24px;width:100%;max-width:780px;align-items:center}
@media(min-width:680px){.sw-split{grid-template-columns:1.35fr 1fr;gap:40px}}
.sw-tag{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${p.accent}}
.sw-h1{margin-top:10px;font-size:clamp(28px,5vw,44px);font-weight:800;letter-spacing:-.035em;line-height:1.06}
.sw-msg{margin-top:12px;font-size:15.5px;line-height:1.6;color:${p.muted}}
.sw-btn{display:inline-flex;align-items:center;margin-top:24px;min-height:44px;padding:0 26px;border-radius:999px;background:${p.accent};color:${p.accentText};font-size:14px;font-weight:600;text-decoration:none}
.sw-right{padding:36px 24px;border-radius:20px;background:${p.surface};border:1px solid ${p.border};display:flex;flex-direction:column;align-items:center;gap:14px}
.sw-ic{width:68px;height:68px;border-radius:18px;display:grid;place-items:center;background:${p.accent}22;color:${p.accent}}
.sw-note{font-size:12px;color:${p.muted}}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Bento":
      return {
        id,
        name: `Bento ${p.label}`,
        description: `Aceternity-style bento frame with ${p.label.toLowerCase()} spotlight pills`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-bento"><div class="sw-hero"><div class="sw-ic">{{ICON}}</div><span class="sw-pill">{{MODE_LABEL}}</span><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}</div><div class="sw-row"><div class="sw-tile"><strong>Secure</strong><span>Key verified</span></div><div class="sw-tile"><strong>Fast</strong><span>Edge cached</span></div><div class="sw-tile"><strong>Live</strong><span>Zero deploy</span></div></div></div></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:${p.bg};color:${p.text}}
.sw-bento{width:100%;max-width:560px;display:flex;flex-direction:column;gap:12px}
.sw-hero{padding:clamp(24px,4vw,36px);border-radius:20px;background:${p.surface};border:1px solid ${p.border};text-align:center}
.sw-ic{width:56px;height:56px;margin:0 auto 14px;border-radius:14px;display:grid;place-items:center;background:${p.accent}20;color:${p.accent}}
.sw-pill{display:inline-block;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;background:${p.accent}20;color:${p.accent}}
.sw-h1{margin-top:12px;font-size:clamp(24px,4.5vw,34px);font-weight:800;letter-spacing:-.025em}
.sw-msg{margin-top:8px;font-size:14.5px;line-height:1.55;color:${p.muted}}
.sw-btn{display:inline-flex;align-items:center;margin-top:18px;min-height:42px;padding:0 24px;border-radius:999px;background:${p.accent};color:${p.accentText};font-size:13.5px;font-weight:600;text-decoration:none}
.sw-row{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.sw-tile{padding:12px;border-radius:14px;background:${p.surface};border:1px solid ${p.border};text-align:center}
.sw-tile strong{display:block;font-size:13px}.sw-tile span{font-size:11px;color:${p.muted}}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Brutalist":
      return {
        id,
        name: `Brutalist ${p.label}`,
        description: `Bold neo-brutalist card with hard offset shadow in ${p.label.toLowerCase()}`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-card"><span class="sw-badge">{{MODE_LABEL}}</span><div class="sw-icon">{{ICON}}</div><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}</div></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:${p.bg2};color:#09090b}
.sw-card{width:100%;max-width:460px;padding:clamp(24px,5vw,38px);background:#fff;border:3px solid #09090b;border-radius:14px;box-shadow:8px 8px 0 ${p.accent}}
.sw-badge{display:inline-block;padding:4px 10px;border:2px solid #09090b;background:${p.accent};color:${p.accentText};font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em}
.sw-icon{margin-top:18px;color:#09090b}
.sw-h1{margin-top:12px;font-size:clamp(26px,5vw,36px);font-weight:900;letter-spacing:-.03em;line-height:1.05}
.sw-msg{margin-top:10px;font-size:15px;font-weight:500;line-height:1.5;color:#27272a}
.sw-btn{display:inline-flex;align-items:center;margin-top:22px;min-height:44px;padding:0 24px;border:2.5px solid #09090b;background:#09090b;color:#fff;font-size:14px;font-weight:700;text-decoration:none;box-shadow:4px 4px 0 ${p.accent}}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Warm":
      return {
        id,
        name: `Warm ${p.label}`,
        description: `Calm editorial broadsheet frame with ${p.label.toLowerCase()} accent`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><article class="sw-sheet"><div class="sw-head"><span>{{MODE_LABEL}}</span><span>Switchy</span></div><div class="sw-body"><div class="sw-ic">{{ICON}}</div><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}</div><div class="sw-foot">We appreciate your patience</div></article></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:${p.isLight ? p.bg : "#f7f3ea"};color:#1c1917}
.sw-sheet{width:100%;max-width:500px;background:#fffcf6;border:1px solid #e7dfd1;border-radius:16px;overflow:hidden;box-shadow:0 20px 50px -24px rgba(66,52,33,.2)}
.sw-head{display:flex;justify-content:space-between;padding:14px 22px;border-bottom:1px solid #e7dfd1;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${p.accent2}}
.sw-body{padding:clamp(26px,5vw,40px) 26px;text-align:center}
.sw-ic{width:54px;height:54px;margin:0 auto 16px;border-radius:50%;display:grid;place-items:center;background:${p.accent}1f;color:${p.accent2}}
.sw-h1{font-size:clamp(24px,4.5vw,34px);font-weight:750;letter-spacing:-.025em}
.sw-msg{margin-top:10px;font-size:15px;line-height:1.6;color:#57534e}
.sw-btn{display:inline-flex;align-items:center;margin-top:22px;min-height:44px;padding:0 26px;border-radius:999px;background:#1c1917;color:#fffcf6;font-size:14px;font-weight:600;text-decoration:none}
.sw-foot{padding:12px 22px;border-top:1px solid #e7dfd1;text-align:center;font-size:11.5px;color:#78716c}`,
        createdAt: now,
        updatedAt: now,
      };

    case "Neon":
      return {
        id,
        name: `Neon ${p.label}`,
        description: `Precision HUD frame with glowing ${p.label.toLowerCase()} corner accents`,
        category,
        type: "builtin",
        preview: p.preview,
        html: `<div class="sw-wrap"><div class="sw-hud"><span class="sw-c tl"></span><span class="sw-c tr"></span><span class="sw-c bl"></span><span class="sw-c br"></span><div class="sw-ic">{{ICON}}</div><p class="sw-mode">{{MODE_LABEL}}</p><h1 class="sw-h1">{{TITLE}}</h1><p class="sw-msg">{{MESSAGE}}</p>{{#BUTTON}}<a href="{{REDIRECT}}" class="sw-btn">{{BUTTON_TEXT}}</a>{{/BUTTON}}</div></div>`,
        css: `${baseReset}
.sw-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:#05070c;color:#f8fafc}
.sw-hud{position:relative;width:100%;max-width:480px;padding:clamp(28px,5vw,44px);text-align:center;background:radial-gradient(circle at 50% 0%,${p.accent}1a,transparent 65%),rgba(10,14,22,.88);border:1px solid ${p.accent}33}
.sw-c{position:absolute;width:14px;height:14px;border-color:${p.accent};border-style:solid}
.tl{top:-1px;left:-1px;border-width:2px 0 0 2px}.tr{top:-1px;right:-1px;border-width:2px 2px 0 0}
.bl{bottom:-1px;left:-1px;border-width:0 0 2px 2px}.br{bottom:-1px;right:-1px;border-width:0 2px 2px 0}
.sw-ic{width:60px;height:60px;margin:0 auto 16px;border-radius:12px;display:grid;place-items:center;background:${p.accent}1f;color:${p.accent};box-shadow:0 0 28px ${p.accent}33}
.sw-mode{font-family:ui-monospace,monospace;font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${p.accent}}
.sw-h1{margin-top:10px;font-size:clamp(24px,4.5vw,34px);font-weight:800;letter-spacing:-.025em}
.sw-msg{margin-top:10px;font-size:14.5px;line-height:1.6;color:#94a3b8}
.sw-btn{display:inline-flex;align-items:center;margin-top:24px;min-height:44px;padding:0 26px;border-radius:6px;border:1px solid ${p.accent};color:${p.accent};background:${p.accent}14;font-size:13.5px;font-weight:600;text-decoration:none}`,
        createdAt: now,
        updatedAt: now,
      };
  }
}

export const TEMPLATE_LIBRARY: Omit<LayoutTemplate, "userId">[] =
  TEMPLATE_CATEGORIES.flatMap((category) =>
    PALETTES.map((palette) => buildArchetype(category, palette))
  );
