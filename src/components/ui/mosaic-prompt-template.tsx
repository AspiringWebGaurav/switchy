"use client"

import * as React from "react"
import Link from "next/link"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"
import { KineticGrid } from "@/components/ui/kinetic-grid"
import { ComingSoonSpecimen } from "@/components/shared/coming-soon-specimen"
import { BackToTopButton } from "@/components/shared/back-to-top-button"
import { LogoMark } from "@/components/shared/logo"

/*
 * Mosaic Prompt Template: a landing page for an app builder you talk to.
 * One sticky interactive Kinetic Grid canvas sits behind the whole page,
 * warping softly toward the pointer and rippling on every click or tap,
 * optimized for both dark and light themes and synced to the active accent.
 *
 * The headlines are set in a pixel face drawn in code (every pixel is an
 * SVG square), so nothing is downloaded: the pixels fly in and assemble on
 * load, step aside from the pointer, and scatter glyph by glyph as you
 * scroll away. The composer works: a typing placeholder, platform chips, a
 * model menu, attachments and a send button that morphs the card into a
 * build log and then into a preview of the app it "made". Nothing is
 * generated; `onSubmit` hands you the prompt.
 */

export type MosaicIcon = "spark" | "eye" | "code" | "chat" | "phone" | "rocket" | "window" | "bars" | "game" | "bolt"

export type MosaicFeature = {
  icon: MosaicIcon
  title: string
  body: string
}

export type MosaicPlan = {
  name: string
  /** Monthly price in whole currency units. Yearly shows this less `yearlyDiscount`. */
  price: number
  blurb: string
  features: string[]
  cta: string
  featured?: boolean
  badge?: string
}

export type MosaicPlatform = {
  label: string
  icon: MosaicIcon
  deviceKind?: "phone" | "screen"
}

export type MosaicModel =
  | string
  | {
      label: string
      description?: string
    }

export type MosaicAccent = "ice" | "ember" | "lime"

export type MosaicSectionKey = "home" | "features" | "pricing"

export type MosaicNavItem = {
  id: Exclude<MosaicSectionKey, "home"> | "docs" | (string & {})
  label: string
  href?: string
}

export type MosaicFooterLink = {
  href: string
  label: string
}

export type MosaicSubmit = {
  prompt: string
  platform: string
  model: string
  files: string[]
}

export interface MosaicPromptTemplateProps {
  /** Wordmark next to the F mark, and the big pixel word in the footer. */
  brand?: string
  /** The hero headline, one entry per line, drawn in the pixel face. */
  headline?: string[]
  /** Example prompts the placeholder types out, one after another. */
  prompts?: string[]
  platforms?: MosaicPlatform[]
  /** Model names or `{ label, description }` objects for the composer model menu. */
  models?: MosaicModel[]
  /** Progress steps displayed while the demo build log runs. */
  buildSteps?: string[]
  features?: MosaicFeature[]
  featuresKicker?: string
  featuresTitle?: string
  featuresLede?: string
  plans?: MosaicPlan[]
  pricingKicker?: string
  pricingTitle?: string
  pricingLede?: string
  pricingComingSoon?: boolean
  /** Section navigation links shown in the header, mobile sheet, and footer. */
  navItems?: MosaicNavItem[]
  /** Primary action button label in the header and mobile sheet. */
  ctaLabel?: string
  /** Optional route URL for the primary CTA (renders a Next.js Link). */
  ctaHref?: string
  /** Optional extra footer links (e.g., legal pages). */
  footerLinks?: MosaicFooterLink[]
  currency?: string
  /** Fraction taken off the monthly price when billed yearly. */
  yearlyDiscount?: number
  footerNote?: string
  /** `ice` (the reference), `ember` or `lime`: the send button, highlights and a touch of the grid. */
  accent?: MosaicAccent
  /** Controlled color theme (`dark` or `light`). */
  theme?: "dark" | "light"
  /** Initial uncontrolled color theme. Defaults to system preference after mount. */
  defaultTheme?: "dark" | "light"
  /** Called when the user toggles between dark and light themes. */
  onThemeChange?: (theme: "dark" | "light") => void
  /** Kinetic Grid color mode: `"default"` uses the accent hue, `"monochrome"` uses B/W. */
  gridColor?: "default" | "monochrome"
  /** Height of one screen of the page. Must be a definite length. */
  height?: string
  /** Optional custom content replacing the AI prompt composer inside the hero. */
  heroContent?: React.ReactNode
  /** Called with the prompt when the composer is sent. The build log that follows is a demo. */
  onSubmit?: (submission: MosaicSubmit) => void
  /** Get Started and the logo. Defaults to scrolling home and focusing the composer. */
  onGetStarted?: () => void
  /** A pricing button. Defaults to scrolling home and focusing the composer. */
  onPlanSelect?: (plan: MosaicPlan, yearly: boolean) => void
  className?: string
}

/* ------------------------------------------------------------------ */
/* Defaults                                                            */
/* ------------------------------------------------------------------ */

const DEFAULT_PROMPTS = [
  "A habit tracker with streaks, gentle reminders and a weekly recap...",
  "A booking app for a small yoga studio, with class passes and a waitlist...",
  "A shared grocery list that sorts itself by supermarket aisle...",
  "A dashboard for my store's daily sales, refunds and best sellers...",
]

const DEFAULT_PLATFORMS: MosaicPlatform[] = [
  { label: "Mobile app", icon: "phone" },
  { label: "Web app", icon: "window" },
  { label: "Dashboard", icon: "bars" },
  { label: "Game", icon: "game" },
]

const DEFAULT_MODELS: MosaicModel[] = ["Turbo", "Studio", "Deep"]

const DEFAULT_NAV_ITEMS: MosaicNavItem[] = [
  { id: "features", label: "Features" },
  { id: "pricing", label: "Pricing" },
]

const DEFAULT_BUILD_STEPS = [
  "Reading your idea",
  "Sketching the screens",
  "Writing components",
  "Wiring data and sign-in",
  "Polishing the details",
]

function normalizeModel(model: MosaicModel, index: number, total: number): { label: string; description: string } {
  if (typeof model === "string") {
    return {
      label: model,
      description: index === 0 ? "Fastest drafts" : index === total - 1 ? "Most careful" : "Balanced",
    }
  }
  return {
    label: model.label,
    description: model.description ?? (index === 0 ? "Fastest drafts" : index === total - 1 ? "Most careful" : "Balanced"),
  }
}

const DEFAULT_FEATURES: MosaicFeature[] = [
  { icon: "spark", title: "Plain words in", body: "Describe screens, data and flows the way you would to a teammate. No spec template, no setup." },
  { icon: "eye", title: "Live preview", body: "Watch the app assemble while it builds, then click through every screen before anyone else sees it." },
  { icon: "code", title: "Code you own", body: "Readable React and React Native you can export, keep in your repo and go on editing anywhere." },
  { icon: "chat", title: "Edit by chatting", body: "Ask for a darker theme or one more tab. Changes land in the app you have, not in a fresh project." },
  { icon: "phone", title: "Phone and web", body: "One description, both targets. Layouts adapt to the screen they land on, down to the tap targets." },
  { icon: "rocket", title: "Ship in a click", body: "Publish to a link you can share when it feels right, and roll back just as fast when it does not." },
]

const DEFAULT_PLANS: MosaicPlan[] = [
  { name: "Starter", price: 0, blurb: "For trying an idea on a quiet evening.", features: ["5 builds a month", "Web previews", "Community templates"], cta: "Start free" },
  { name: "Pro", price: 24, blurb: "For makers shipping something every week.", features: ["Unlimited builds", "Mobile and web export", "Custom domains", "Every model, first in line"], cta: "Go Pro", featured: true, badge: "Most popular" },
  { name: "Team", price: 64, blurb: "For product teams who review before they ship.", features: ["Everything in Pro", "Shared workspaces", "Roles and review", "Single sign-on"], cta: "Bring the team" },
]

const ACCENTS = {
  ice: {
    a1: "#e8f6ff",
    a2: "#a9dcff",
    a3: "#5fb2f2",
    glow: "rgba(95,178,242,.42)",
    ink: "#06233a",
    lightA2: "#0284c7",
    lightGlow: "rgba(2,132,199,.32)",
    rgbDark: [95, 178, 242] as [number, number, number],
    rgbLight: [2, 132, 199] as [number, number, number],
  },
  ember: {
    a1: "#fcc8a6",
    a2: "#f49d70",
    a3: "#e07a45",
    glow: "rgba(224,122,69,.42)",
    ink: "#3a1606",
    lightA2: "#c2410c",
    lightGlow: "rgba(194,65,12,.3)",
    rgbDark: [244, 157, 112] as [number, number, number],
    rgbLight: [194, 65, 12] as [number, number, number],
  },
  lime: {
    a1: "#efffc4",
    a2: "#c4f26a",
    a3: "#8fcf2e",
    glow: "rgba(143,207,46,.38)",
    ink: "#1c2a05",
    lightA2: "#4d7c0f",
    lightGlow: "rgba(77,124,15,.28)",
    rgbDark: [158, 224, 68] as [number, number, number],
    rgbLight: [77, 124, 15] as [number, number, number],
  },
}

/* ------------------------------------------------------------------ */
/* Pixel face                                                          */
/* ------------------------------------------------------------------ */

// #region pixel-font
/** Rows top to bottom, `#` lit. Capitals are 7 rows; lowercase descends into row 8. */
const GLYPHS: { [ch: string]: string } = {
  A: ".###./#...#/#...#/#####/#...#/#...#/#...#",
  B: "####./#...#/#...#/####./#...#/#...#/####.",
  C: ".###./#...#/#..../#..../#..../#...#/.###.",
  D: "####./#...#/#...#/#...#/#...#/#...#/####.",
  E: "#####/#..../#..../####./#..../#..../#####",
  F: "#####/#..../#..../####./#..../#..../#....",
  G: ".###./#...#/#..../#.###/#...#/#...#/.####",
  H: "#...#/#...#/#...#/#####/#...#/#...#/#...#",
  I: "###/.#./.#./.#./.#./.#./###",
  J: "..###/...#./...#./...#./...#./#..#./.##..",
  K: "#...#/#..#./#.#../##.../#.#../#..#./#...#",
  L: "#..../#..../#..../#..../#..../#..../#####",
  M: "#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#",
  N: "#...#/##..#/#.#.#/#..##/#...#/#...#/#...#",
  O: ".###./#...#/#...#/#...#/#...#/#...#/.###.",
  P: "####./#...#/#...#/####./#..../#..../#....",
  Q: ".###./#...#/#...#/#...#/#.#.#/#..#./.##.#",
  R: "####./#...#/#...#/####./#.#../#..#./#...#",
  S: ".####/#..../#..../.###./....#/....#/####.",
  T: "#####/..#../..#../..#../..#../..#../..#..",
  U: "#...#/#...#/#...#/#...#/#...#/#...#/.###.",
  V: "#...#/#...#/#...#/#...#/#...#/.#.#./..#..",
  W: "#...#/#...#/#...#/#.#.#/#.#.#/#.#.#/.#.#.",
  X: "#...#/#...#/.#.#./..#../.#.#./#...#/#...#",
  Y: "#...#/#...#/.#.#./..#../..#../..#../..#..",
  Z: "#####/....#/...#./..#../.#.../#..../#####",
  a: "...../...../.###./....#/.####/#...#/.####",
  b: "#..../#..../####./#...#/#...#/#...#/####.",
  c: "..../..../.###/#.../#.../#.../.###",
  d: "....#/....#/.####/#...#/#...#/#...#/.####",
  e: "...../...../.###./#...#/#####/#..../.###.",
  f: ".##/#../###/#../#../#../#..",
  g: "...../...../.####/#...#/#...#/.####/....#/.###.",
  h: "#..../#..../####./#...#/#...#/#...#/#...#",
  i: "#/./#/#/#/#/#",
  j: "..#/.../..#/..#/..#/..#/..#/##.",
  k: "#.../#.../#..#/#.#./##../#.#./#..#",
  l: "#./#./#./#./#./#./.#",
  m: "...../...../##.#./#.#.#/#.#.#/#...#/#...#",
  n: "...../...../####./#...#/#...#/#...#/#...#",
  o: "...../...../.###./#...#/#...#/#...#/.###.",
  p: "...../...../####./#...#/#...#/####./#..../#....",
  q: "...../...../.####/#...#/#...#/.####/....#/....#",
  r: "..../..../#.##/##../#.../#.../#...",
  s: "...../...../.####/#..../.###./....#/####.",
  t: ".#../.#../####/.#../.#../.#../..##",
  u: "...../...../#...#/#...#/#...#/#...#/.####",
  v: "...../...../#...#/#...#/#...#/.#.#./..#..",
  w: "...../...../#...#/#...#/#.#.#/#.#.#/.#.#.",
  x: "...../...../#...#/.#.#./..#../.#.#./#...#",
  y: "...../...../#...#/#...#/#...#/.####/....#/.###.",
  z: "...../...../#####/...#./..#../.#.../#####",
  "0": ".###./#...#/#..##/#.#.#/##..#/#...#/.###.",
  "1": "..#../.##../..#../..#../..#../..#../.###.",
  "2": ".###./#...#/....#/...#./..#../.#.../#####",
  "3": "####./....#/....#/.###./....#/....#/####.",
  "4": "...#./..##./.#.#./#..#./#####/...#./...#.",
  "5": "#####/#..../####./....#/....#/#...#/.###.",
  "6": ".###./#..../#..../####./#...#/#...#/.###.",
  "7": "#####/....#/...#./..#../.#.../.#.../.#...",
  "8": ".###./#...#/#...#/.###./#...#/#...#/.###.",
  "9": ".###./#...#/#...#/.####/....#/....#/.###.",
  ".": "././././././#",
  ",": "././././././#/#",
  "'": "#/#/././././.",
  "!": "#/#/#/#/#/./#",
  "?": ".###./#...#/....#/...#./..#../...../..#..",
  "-": ".../.../.../###/.../.../...",
  ":": "././#/././././#",
  "/": "....#/...#./...#./..#../.#.../.#.../#....",
  "&": ".##../#..#./#.#../.#.../#.#.#/#..#./.##.#",
  "$": "..#../.####/#.#../.###./..#.#/####./..#..",
  "+": "...../..#../..#../#####/..#../..#../.....",
  "%": "##..#/##.#./...#./..#../.#.../.#.##/#..##",
}

export type PixelGlyph = { x: number; w: number; cells: readonly (readonly [number, number])[] }
export type PixelLayout = { width: number; height: number; glyphs: PixelGlyph[] }

type ParsedBitmap = { w: number; flat: Uint8Array }

function parseBitmapFlat(raw: string): ParsedBitmap {
  const rows = raw.split("/")
  let w = 0
  let count = 0
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y]
    if (r.length > w) w = r.length
    for (let x = 0; x < r.length; x++) {
      if (r.charCodeAt(x) === 35 /* '#' */) count++
    }
  }
  const flat = new Uint8Array(count * 2)
  let p = 0
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y]
    for (let x = 0; x < r.length; x++) {
      if (r.charCodeAt(x) === 35 /* '#' */) {
        flat[p++] = x
        flat[p++] = y
      }
    }
  }
  return { w, flat }
}

function flatToIconPath(flat: Uint8Array): string {
  const n = flat.length >>> 1
  const s = 0.84
  const r = 0.12
  const w = +(s - 2 * r).toFixed(2)
  let d = ""
  for (let i = 0; i < n; i++) {
    const x0 = +(flat[i * 2] + 0.08).toFixed(2)
    const y0 = +(flat[i * 2 + 1] + 0.08).toFixed(2)
    d += `M${+(x0 + r).toFixed(2)} ${y0}h${w}a${r} ${r} 0 0 1 ${r} ${r}v${w}a${r} ${r} 0 0 1-${r} ${r}h-${w}a${r} ${r} 0 0 1-${r}-${r}v-${w}a${r} ${r} 0 0 1 ${r}-${r}z`
  }
  return d
}

const PARSED_GLYPHS = new Map<string, ParsedBitmap>()
for (const key in GLYPHS) {
  PARSED_GLYPHS.set(key, parseBitmapFlat(GLYPHS[key]))
}

const LAYOUT_CACHE = new Map<string, PixelLayout>()
const MAX_LAYOUT_CACHE = 32

/** Lays a line of text out on the pixel grid in O(lit pixels) using packed Uint8Array glyph tables + bounded LRU cache. */
export function layoutPixels(text: string): PixelLayout {
  const cached = LAYOUT_CACHE.get(text)
  if (cached) return cached
  const glyphs: PixelGlyph[] = []
  let x = 0
  for (const ch of text) {
    const g = PARSED_GLYPHS.get(ch) ?? PARSED_GLYPHS.get(ch.toUpperCase())
    if (!g) {
      x += 3
      continue
    }
    const flat = g.flat
    const n = flat.length >>> 1
    const cells: [number, number][] = new Array(n)
    for (let i = 0; i < n; i++) {
      cells[i] = [x + flat[i * 2], flat[i * 2 + 1]]
    }
    glyphs.push({ x, w: g.w, cells })
    x += g.w + 1
  }
  const layout: PixelLayout = { width: Math.max(1, x - 1), height: 8, glyphs }
  if (LAYOUT_CACHE.size >= MAX_LAYOUT_CACHE) {
    const oldest = LAYOUT_CACHE.keys().next().value
    if (oldest !== undefined) LAYOUT_CACHE.delete(oldest)
  }
  LAYOUT_CACHE.set(text, layout)
  return layout
}
// #endregion pixel-font

const ICONS: { [k: string]: string } = {
  spark: "...#.../...#.../..###../#######/..###../...#.../...#...",
  eye: "......./..###../.#...#./#..#..#/.#...#./..###../.......",
  code: ".##.##./.#...#./#.....#/#.....#/#.....#/.#...#./.##.##.",
  chat: "#######/#.....#/#.#.#.#/#.....#/#######/.##..../.#.....",
  phone: ".#####./.#...#./.#...#./.#...#./.#####./.##.##./.#####.",
  rocket: "...#.../..###../..#.#../..###../.#####./#.###.#/..#.#..",
  window: "#######/#.#.#.#/#######/#.....#/#.....#/#.....#/#######",
  bars: "......#/....#.#/....#.#/..#.#.#/..#.#.#/#.#.#.#/#######",
  game: "...#.../...#.../..###../.#####./#######/#.#.#.#/#######",
  bolt: "....##./...##../..##.../.######/...##../..##.../.##....",
  check: "......./......#/.....#./#...#../.#.#.../..#..../.......",
  arrow: "...#.../..###../.#.#.#./#..#..#/...#.../...#.../...#...",
  down: "...#.../...#.../...#.../#..#..#/.#.#.#./..###../...#...",
  clip: "..###../.#...#./.#.#.#./.#.#.#./.#.#.#./.#...#./..###..",
}

const ICON_PATHS = new Map<string, string>()
for (const key in ICONS) {
  ICON_PATHS.set(key, flatToIconPath(parseBitmapFlat(ICONS[key]).flat))
}
const DEFAULT_ICON_PATH = ICON_PATHS.get("spark") ?? ""

// #region app-name
const FILLER = new Set(["a", "an", "the", "app", "application", "for", "that", "with", "build", "make", "me", "my", "i", "want", "need", "please", "to", "of", "and", "simple", "small", "new", "create", "which", "where", "who", "lets", "let"])

/** Names the "built" app from its prompt: the first two meaningful words, capitalised. */
export function appNameFrom(prompt: string) {
  const words = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !FILLER.has(w))
  if (!words.length) return "Untitled"
  return words
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}
// #endregion app-name

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeReducedMotion(cb: () => void) {
  if (typeof matchMedia !== "function") return () => {}
  const mq = matchMedia(REDUCED_MOTION_QUERY)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

function getReducedMotionSnapshot() {
  return typeof matchMedia === "function" && matchMedia(REDUCED_MOTION_QUERY).matches
}

function getReducedMotionServerSnapshot() {
  return false
}

function useReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  )
}

function findScroller(el: HTMLElement): HTMLElement | Window {
  let p = el.parentElement
  while (p && p !== document.body && p !== document.documentElement) {
    const s = getComputedStyle(p)
    if (/(auto|scroll|overlay)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p
    p = p.parentElement
  }
  return window
}

function scrollToEl(scroller: HTMLElement | Window, el: HTMLElement, smooth: boolean) {
  const behavior = smooth ? "smooth" : "auto"
  if (scroller === window) {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior })
  } else {
    const s = scroller as HTMLElement
    s.scrollTo({ top: el.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop, behavior })
  }
}

function money(n: number, currency: string) {
  return currency + Math.round(n).toLocaleString("en-US")
}

/* ------------------------------------------------------------------ */
/* WebGL sky shader (Features prism + Pricing waves)                   */
/* ------------------------------------------------------------------ */

const VERT = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}"

const FRAG = `precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uMix;
uniform float uLight;
uniform vec3 uAccent;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }
vec3 spectrum(float x){ return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.0, 0.33, 0.67))); }

/* Features: diagonal prismatic facets on slate blue (original dark + airy light). */
vec3 prism(vec2 frag){
  vec2 p = frag / uRes.y;
  float t = uTime * 0.05;
  vec3 col = mix(vec3(0.06, 0.08, 0.13), vec3(0.17, 0.22, 0.31), smoothstep(-0.2, 1.3, p.y + p.x * 0.15));
  float d = dot(p, normalize(vec2(1.0, -0.58)));
  float warp = fbm(vec2(d * 1.2 - t, p.y * 0.8 + t)) * 0.7;
  float bands = d * 2.6 + warp - t * 1.6;
  float s = fract(bands);
  float facet = smoothstep(0.0, 0.03, s) * (1.0 - smoothstep(0.03, 0.6, s));
  vec3 spec = spectrum(bands * 0.31 + p.y * 0.25 + t * 0.5);
  float beam = exp(-pow((d - (0.55 + 0.35 * sin(t * 2.0))) * 2.4, 2.0));
  col += spec * facet * (0.09 + 0.3 * beam);
  col += spec * beam * 0.06;
  float glint = pow(max(0.0, 1.0 - abs(s - 0.02) * 30.0), 3.0) * beam;
  col += vec3(0.9, 0.95, 1.0) * glint * 0.22;
  col += uAccent * 0.03;

  vec3 lCol = mix(vec3(0.91, 0.94, 0.98), vec3(0.97, 0.98, 1.0), smoothstep(-0.2, 1.3, p.y + p.x * 0.15));
  lCol -= (1.0 - spec) * facet * (0.06 + 0.12 * beam);
  lCol += spec * beam * 0.08;
  lCol -= vec3(0.05, 0.06, 0.08) * glint * 0.35;
  lCol = mix(lCol, mix(lCol, uAccent, 0.12), 0.35);
  return mix(col, lCol, uLight);
}

/* Pricing: flowing spectral silk on muted plum (original dark + pearlescent light). */
vec3 waves(vec2 frag){
  vec2 p = frag / uRes.y;
  float t = uTime * 0.11;
  vec3 col = mix(vec3(0.07, 0.04, 0.08), vec3(0.20, 0.11, 0.19), smoothstep(0.0, 1.1, p.y));
  vec3 lCol = mix(vec3(0.96, 0.93, 0.97), vec3(0.99, 0.97, 0.99), smoothstep(0.0, 1.1, p.y));
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float y = 0.52 + (fi - 2.0) * 0.055
      + 0.16 * sin(p.x * (1.5 + fi * 0.3) + t * (1.0 + fi * 0.22) + fi * 1.7)
      + 0.05 * sin(p.x * 3.7 - t * 1.4 + fi * 2.3);
    float dist = abs(p.y - y);
    vec3 c = spectrum(fi * 0.16 + p.x * 0.12 - t * 0.25);
    float band = exp(-dist * 42.0) * 0.28 + exp(-dist * 7.0) * 0.05;
    col += c * band;
    lCol -= (1.0 - c) * (exp(-dist * 34.0) * 0.18 + exp(-dist * 7.0) * 0.035);
  }
  float n = fbm(p * 2.2 + t);
  col *= 0.88 + 0.24 * n;
  lCol = clamp(lCol * (0.97 + 0.05 * n), 0.0, 1.0);
  return mix(col, lCol, uLight);
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  float k = clamp(uMix, 0.0, 1.0);
  float w = smoothstep(0.0, 1.0, k);
  vec3 col;
  if (w <= 0.001) {
    col = prism(frag);
  } else if (w >= 0.999) {
    col = waves(frag);
  } else {
    col = mix(prism(frag), waves(frag), w);
  }
  vec2 uv = frag / uRes;
  float vig = smoothstep(1.25, 0.25, length((uv - 0.5) * vec2(1.0, 1.15)));
  col *= mix(0.55 + 0.45 * vig, 0.92 + 0.08 * vig, uLight);
  col += (hash(frag + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const PixelText = React.memo(function PixelText({
  text,
  layout,
  className,
  maxWidth,
}: {
  text?: string
  layout?: PixelLayout
  className?: string
  maxWidth?: number
}) {
  const lay = React.useMemo(() => layout ?? layoutPixels(text ?? ""), [layout, text])
  const vw = lay.width + 1
  const vh = lay.height + 1
  return (
    <svg
      className={cn("mpt-ptext block h-auto overflow-visible fill-current max-w-none", className)}
      viewBox={"-0.5 -0.5 " + vw + " " + vh}
      aria-hidden="true"
      focusable="false"
      style={{ ["--w" as string]: vw, ["--wmax" as string]: maxWidth || vw, aspectRatio: vw + " / " + vh } as React.CSSProperties}
    >
      {lay.glyphs.map((g, gi) => (
        <g key={gi} className="mpt-glyph">
          {g.cells.map(([x, y], i) => (
            <rect key={i} className="mpt-px" x={x + 0.06} y={y + 0.06} width={0.88} height={0.88} rx={0.16} />
          ))}
        </g>
      ))}
    </svg>
  )
})

const PixelIcon = React.memo(function PixelIcon({ name, className }: { name: string; className?: string }) {
  const d = ICON_PATHS.get(name) ?? DEFAULT_ICON_PATH
  return (
    <svg className={cn("mpt-picon block max-w-none", className)} viewBox="0 0 7 7" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  )
})

const SMark = React.memo(function SMark({ className }: { className?: string }) {
  return <LogoMark tone="auto" className={className} />
})

/** Isolated typing placeholder so idle ticks only re-render this single <span> instead of the full template tree. */
const TypingPlaceholder = React.memo(function TypingPlaceholder({
  prompts,
  focused,
  reduced,
}: {
  prompts: string[]
  focused: boolean
  reduced: boolean
}) {
  const [typed, setTyped] = React.useState("")
  React.useEffect(() => {
    if (!prompts.length || reduced || focused) return
    let i = 0
    let n = 0
    let back = false
    let id = 0
    const tick = () => {
      const full = prompts[i % prompts.length]
      if (!back) {
        n++
        setTyped(full.slice(0, n))
        if (n >= full.length) {
          back = true
          id = window.setTimeout(tick, 2200)
          return
        }
        id = window.setTimeout(tick, 26 + Math.random() * 40)
      } else {
        n = Math.max(0, n - 3)
        setTyped(full.slice(0, n))
        if (n === 0) {
          back = false
          i++
          id = window.setTimeout(tick, 380)
          return
        }
        id = window.setTimeout(tick, 14)
      }
    }
    id = window.setTimeout(tick, 900)
    return () => window.clearTimeout(id)
  }, [prompts, reduced, focused])

  return (
    <span
      className="pointer-events-none absolute inset-x-0 top-0 line-clamp-2 overflow-hidden text-[16px] leading-[1.55] text-[var(--mpt-placeholder)]"
      aria-hidden="true"
    >
      {focused ? "Describe your app in a sentence or two..." : reduced ? (prompts[0] ?? "") : typed}
      {!focused && <i className="ml-[2px] inline-block h-[1.05em] w-[2px] align-[-2px] bg-[var(--mpt-a2)] animate-mpt-blink" />}
    </span>
  )
})

/** Fills `out` with up to `out.length` unique random indices in [0, len) in O(k) time and O(1) space. */
function sampleUniqueIndices(len: number, out: Int32Array): number {
  const k = Math.min(out.length, len)
  let written = 0
  while (written < k) {
    const idx = (Math.random() * len) | 0
    let dup = false
    for (let j = 0; j < written; j++) {
      if (out[j] === idx) {
        dup = true
        break
      }
    }
    if (!dup) out[written++] = idx
  }
  return written
}

/* ------------------------------------------------------------------ */
/* Template                                                            */
/* ------------------------------------------------------------------ */

export default function MosaicPromptTemplate({
  brand = "Frameloom",
  headline = ["Describe an app", "We'll build it"],
  prompts = DEFAULT_PROMPTS,
  platforms = DEFAULT_PLATFORMS,
  models = DEFAULT_MODELS,
  buildSteps = DEFAULT_BUILD_STEPS,
  features = DEFAULT_FEATURES,
  featuresKicker = "Features",
  featuresTitle = "Built to ship",
  featuresLede = "Everything between a sentence and a working app, without the parts that usually slow it down.",
  plans = DEFAULT_PLANS,
  pricingKicker = "Pricing",
  pricingTitle = "Simple plans",
  pricingLede = "Start free. Upgrade when the ideas start shipping. Prices are illustrative.",
  pricingComingSoon = false,
  navItems = DEFAULT_NAV_ITEMS,
  ctaLabel = "Get Started",
  ctaHref,
  footerLinks,
  currency = "$",
  yearlyDiscount = 0.2,
  footerNote = "Made from a sentence.",
  accent = "ice",
  theme: controlledTheme,
  defaultTheme,
  onThemeChange,
  gridColor = "default",
  height = "100svh",
  heroContent,
  onSubmit,
  onGetStarted,
  onPlanSelect,
  className,
}: MosaicPromptTemplateProps) {
  const reduced = useReducedMotion()
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const tone = ACCENTS[accent] || ACCENTS.ice

  const [themeOverride, setThemeOverride] = React.useState<"dark" | "light" | null>(defaultTheme ?? null)
  const systemTheme = React.useSyncExternalStore(
    React.useCallback((cb: () => void) => {
      const mq = window.matchMedia?.("(prefers-color-scheme: light)")
      if (!mq) return () => {}
      mq.addEventListener?.("change", cb)
      return () => mq.removeEventListener?.("change", cb)
    }, []),
    () => (window.matchMedia?.("(prefers-color-scheme: light)").matches ? ("light" as const) : ("dark" as const)),
    () => "dark" as const,
  )
  const activeTheme: "dark" | "light" = controlledTheme ?? themeOverride ?? systemTheme

  React.useEffect(() => {
    document.documentElement.dataset.theme = activeTheme
  }, [activeTheme])

  const toggleTheme = React.useCallback(() => {
    const next = activeTheme === "dark" ? "light" : "dark"
    if (controlledTheme === undefined) setThemeOverride(next)
    onThemeChange?.(next)
  }, [activeTheme, controlledTheme, onThemeChange])

  const rootRef = React.useRef(null as HTMLDivElement | null)
  const skyRef = React.useRef(null as HTMLDivElement | null)
  const headerRef = React.useRef(null as HTMLElement | null)
  const heroRef = React.useRef(null as HTMLElement | null)
  const featuresRef = React.useRef(null as HTMLElement | null)
  const pricingRef = React.useRef(null as HTMLElement | null)
  const cardRef = React.useRef(null as HTMLFormElement | null)
  const inputRef = React.useRef(null as HTMLTextAreaElement | null)
  const fileRef = React.useRef(null as HTMLInputElement | null)
  const modelBtnRef = React.useRef(null as HTMLButtonElement | null)
  const menuRef = React.useRef(null as HTMLDivElement | null)
  const linksRef = React.useRef(null as HTMLDivElement | null)
  const pillRef = React.useRef(null as HTMLSpanElement | null)
  const priceRefs = React.useRef([] as (HTMLSpanElement | null)[])
  const scrollerRef = React.useRef(null as HTMLElement | Window | null)
  const sheetRef = React.useRef(null as HTMLDivElement | null)
  const mixRef = React.useRef({ b: 0, dirty: true })
  const lightRef = React.useRef(activeTheme === "light" ? 1 : 0)
  const toneRgbRef = React.useRef(activeTheme === "light" ? tone.rgbLight : tone.rgbDark)
  const prevHeight = React.useRef(0)
  const buildTl = React.useRef(null as gsap.core.Timeline | null)

  const [prompt, setPrompt] = React.useState("")
  const [platform, setPlatform] = React.useState(0)
  const [model, setModel] = React.useState(0)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [files, setFiles] = React.useState([] as string[])
  const [phase, setPhase] = React.useState("idle" as "idle" | "building" | "done")
  const [step, setStep] = React.useState(0)
  const [built, setBuilt] = React.useState({ name: "", platform: "", prompt: "", deviceKind: "screen" as "phone" | "screen" })
  const [focused, setFocused] = React.useState(false)
  const [nudge, setNudge] = React.useState(false)
  const [yearly, setYearly] = React.useState(false)
  const [active, setActive] = React.useState("home" as MosaicSectionKey)
  const [sheet, setSheet] = React.useState(false)

  const normalizedModels = React.useMemo(
    () => models.map((m, i) => normalizeModel(m, i, models.length)),
    [models],
  )
  const safePlatform = platform < platforms.length ? platform : 0
  const safeModel = model < normalizedModels.length ? model : 0
  const headLayouts = React.useMemo(() => headline.map((line) => layoutPixels(line)), [headline])
  const headlineKey = headline.join("|")
  const headWidth = React.useMemo(
    () => Math.max(1, ...headLayouts.map((lay) => lay.width + 1)),
    [headLayouts],
  )
  const yearlyPrice = React.useCallback((p: number) => Math.round(p * (1 - yearlyDiscount)), [yearlyDiscount])

  /* ---------- navigation ---------- */

  const go = React.useCallback(
    (where: "home" | "features" | "pricing", focus?: boolean) => {
      setSheet(false)
      const el = where === "home" ? rootRef.current : where === "features" ? featuresRef.current : pricingRef.current
      if (!el) return
      scrollToEl(scrollerRef.current || window, el, !reduced)
      if (focus) window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), reduced ? 0 : 650)
    },
    [reduced],
  )

  const getStarted = () => {
    if (onGetStarted) return onGetStarted()
    go("home", true)
  }

  /* ---------- composer ---------- */

  const submit = (e?: { preventDefault: () => void }) => {
    if (e) e.preventDefault()
    const text = prompt.trim()
    if (!text) {
      setNudge(true)
      window.setTimeout(() => setNudge(false), 500)
      inputRef.current?.focus()
      return
    }
    const activePlatform = platforms[safePlatform]
    const activeModel = normalizedModels[safeModel]
    onSubmit?.({ prompt: text, platform: activePlatform?.label || "", model: activeModel?.label || "", files })
    if (cardRef.current) prevHeight.current = cardRef.current.offsetHeight
    const kind = activePlatform?.deviceKind ?? (/mobile|phone/i.test(activePlatform?.label || "") ? "phone" : "screen")
    setBuilt({ name: appNameFrom(text), platform: activePlatform?.label || "App", prompt: text, deviceKind: kind })
    setStep(0)
    setPhase("building")
  }

  const reset = (keep: boolean) => {
    buildTl.current?.kill()
    if (cardRef.current) prevHeight.current = cardRef.current.offsetHeight
    if (!keep) {
      setPrompt("")
      setFiles([])
    }
    setPhase("idle")
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30)
  }

  // the build log: one step at a time, then the preview
  React.useEffect(() => {
    if (phase !== "building") return
    const tl = gsap.timeline()
    buildSteps.forEach((_, i) => tl.call(() => setStep(i + 1), undefined, (i + 1) * (reduced ? 0.35 : 0.72)))
    tl.call(
      () => {
        if (cardRef.current) prevHeight.current = cardRef.current.offsetHeight
        setPhase("done")
      },
      undefined,
      "+=0.45",
    )
    buildTl.current = tl
    return () => {
      tl.kill()
    }
  }, [phase, reduced, buildSteps])

  // the card morphs between its three bodies instead of jumping
  useIsoLayoutEffect(() => {
    const card = cardRef.current
    if (!card || !prevHeight.current) return
    const from = prevHeight.current
    prevHeight.current = 0
    if (reduced) return
    const kids = card.querySelectorAll(".mpt-enter")
    const tw = gsap.fromTo(card, { height: from }, { height: card.offsetHeight, duration: 0.6, ease: "expo.out", clearProps: "height" })
    const tk =
      kids.length > 0
        ? gsap.fromTo(kids, { opacity: 0, y: 12, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, stagger: 0.05, ease: "power3.out", clearProps: "filter,transform" })
        : null
    return () => {
      tw.kill()
      tk?.kill()
    }
  }, [phase, reduced])

  // model menu closes on outside press and Escape
  React.useEffect(() => {
    if (!menuOpen) return
    const first = menuRef.current?.querySelector("[role=menuitemradio]") as HTMLElement | null
    first?.focus()
    const down = (e: PointerEvent) => {
      if (menuRef.current?.contains(e.target as Node) || modelBtnRef.current?.contains(e.target as Node)) return
      setMenuOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false)
        modelBtnRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", down)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", down)
      document.removeEventListener("keydown", key)
    }
  }, [menuOpen])

  const menuKeys = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    e.preventDefault()
    const items = Array.from(menuRef.current?.querySelectorAll("[role=menuitemradio]") || []) as HTMLElement[]
    const at = items.indexOf(document.activeElement as HTMLElement)
    items[(at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus()
  }

  // the glass sheen follows the pointer
  const sheen = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%")
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%")
  }

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    sheen(e)
    if (reduced || e.pointerType !== "mouse") return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(el, { rotateY: x * 7, rotateX: -y * 7, transformPerspective: 900, duration: 0.5, ease: "power3.out", overwrite: "auto" })
  }
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.7, ease: "elastic.out(1,0.6)", overwrite: "auto" })
  }

  // the closed menu sheet is out of the tab order
  React.useEffect(() => {
    const el = sheetRef.current
    if (!el) return
    if (sheet) el.removeAttribute("inert")
    else el.setAttribute("inert", "")
  }, [sheet])

  React.useEffect(() => {
    lightRef.current = activeTheme === "light" ? 1 : 0
    toneRgbRef.current = activeTheme === "light" ? tone.rgbLight : tone.rgbDark
    mixRef.current.dirty = true
  }, [activeTheme, tone.rgbDark, tone.rgbLight])

  /* ---------- WebGL sky for Features (prism) & Pricing (waves) ---------- */

  React.useEffect(() => {
    const sky = skyRef.current
    const root = rootRef.current
    if (!sky || !root) return
    const canvas = document.createElement("canvas")
    canvas.className = "mpt-canvas pointer-events-none absolute inset-0 block h-full w-full opacity-0 transition-opacity duration-[900ms] ease-in-out"
    sky.prepend(canvas)
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" })
    if (!gl) {
      root.dataset.sky = "fallback"
      canvas.remove()
      return
    }
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)
      if (!sh) return null
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh)
        return null
      }
      return sh
    }
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) {
      root.dataset.sky = "fallback"
      canvas.remove()
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      root.dataset.sky = "fallback"
      canvas.remove()
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "aPos")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      mix: gl.getUniformLocation(prog, "uMix"),
      light: gl.getUniformLocation(prog, "uLight"),
      accent: gl.getUniformLocation(prog, "uAccent"),
    }
    const state = mixRef.current
    let lastLight = lightRef.current
    let lastRgb = toneRgbRef.current
    gl.uniform1f(U.light, lastLight)
    gl.uniform3f(U.accent, lastRgb[0] / 255, lastRgb[1] / 255, lastRgb[2] / 255)
    root.dataset.sky = "webgl"

    let w = 0
    let h = 0
    const size = () => {
      const r = sky.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75
      w = Math.max(1, Math.round(r.width * scale))
      h = Math.max(1, Math.round(r.height * scale))
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
      state.dirty = true
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(sky)

    const onContextLost = (ev: Event) => {
      ev.preventDefault()
      root.dataset.sky = "fallback"
      cancelAnimationFrame(raf)
    }
    canvas.addEventListener("webglcontextlost", onContextLost)

    let visible = true
    let tabVisible = !document.hidden
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(root)

    const onVis = () => {
      tabVisible = !document.hidden
      if (tabVisible) state.dirty = true
    }
    document.addEventListener("visibilitychange", onVis)

    const t0 = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible || !tabVisible) return
      if (reduced && !state.dirty) return
      state.dirty = false
      const curLight = lightRef.current
      if (curLight !== lastLight) {
        lastLight = curLight
        gl.uniform1f(U.light, curLight)
      }
      const curRgb = toneRgbRef.current
      if (curRgb !== lastRgb) {
        lastRgb = curRgb
        gl.uniform3f(U.accent, curRgb[0] / 255, curRgb[1] / 255, curRgb[2] / 255)
      }
      gl.uniform2f(U.res, w, h)
      gl.uniform1f(U.time, reduced ? 12.0 : (now - t0) / 1000)
      gl.uniform1f(U.mix, state.b)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
      canvas.remove()
    }
  }, [reduced])

  /* ---------- choreography ---------- */

  useIsoLayoutEffect(() => {
    const root = rootRef.current
    const hero = heroRef.current
    const featuresEl = featuresRef.current
    const pricingEl = pricingRef.current
    if (!root || !hero || !featuresEl || !pricingEl) return
    gsap.registerPlugin(ScrollTrigger)
    const scroller = findScroller(root)
    scrollerRef.current = scroller
    const R = reduced
    const state = mixRef.current

    const ctx = gsap.context((self) => {
      const q = gsap.utils.selector(root)

      // re-tile the WebGL sky from Features (prism) into Pricing (waves)
      ScrollTrigger.create({
        trigger: pricingEl,
        scroller,
        start: "top 85%",
        end: "top 20%",
        scrub: R ? false : 0.6,
        onUpdate: (st) => {
          state.b = st.progress
          state.dirty = true
        },
      })

      // the header gains its glass once the page moves
      ScrollTrigger.create({
        trigger: root,
        scroller,
        start: "top+=12 top",
        end: "bottom top",
        toggleClass: { targets: headerRef.current as Element, className: "is-scrolled" },
      })

      // the nav knows where you are
      const mark = (name: "home" | "features" | "pricing", el: Element) =>
        ScrollTrigger.create({
          trigger: el,
          scroller,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (st) => {
            if (st.isActive) setActive(name)
          },
        })
      mark("home", hero)
      mark("features", featuresEl)
      mark("pricing", pricingEl)

      const heroPx = q(".mpt-hero .mpt-px") as Element[]
      const heroGlyphs = q(".mpt-hero .mpt-glyph") as Element[]

      if (!R) {
        // intro: the pixels fly in from everywhere and assemble the headline
        const intro = gsap.timeline({
          defaults: { ease: "expo.out" },
          onComplete: () => {
            gsap.set(heroPx, { x: 0, y: 0, scale: 1, opacity: 1, clearProps: "transform" })
          },
        })
        intro
          .fromTo(
            heroPx,
            {
              x: () => gsap.utils.random(-40, 40),
              y: () => gsap.utils.random(-26, 26),
              scale: () => gsap.utils.random(0, 2.4),
              opacity: 0,
              transformOrigin: "50% 50%",
            },
            { x: 0, y: 0, scale: 1, opacity: 1, duration: 1.05, stagger: { amount: 0.55, from: "random" } },
          )
          .fromTo(
            q(".mpt-composer"),
            { y: 40, opacity: 0, scale: 0.96, filter: "blur(10px)" },
            { y: 0, opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.95, clearProps: "filter,transform" },
            0.35,
          )
          .fromTo(q(".mpt-hint, .mpt-cue .mpt-picon"), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.1 }, 0.75)
          .fromTo(q(".mpt-brand, .mpt-bar > .mpt-cta, .mpt-burger"), { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, clearProps: "transform" }, 0.15)
          .fromTo(q(".mpt-links"), { opacity: 0 }, { opacity: 1, duration: 0.7 }, 0.25)

        // leaving the hero: glyphs scatter upward one by one, the composer sinks back
        // Use deterministic fromTo + finish active intro on scroll so round-trips always reset cleanly
        const out = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            scroller,
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
            onUpdate: (st) => {
              if (st.progress > 0.005 && intro.isActive()) intro.progress(1)
            },
            onLeaveBack: () => {
              if (intro.isActive()) intro.progress(1)
              gsap.set(heroGlyphs, { x: 0, y: 0, rotation: 0, opacity: 1 })
              gsap.set(heroPx, { x: 0, y: 0, scale: 1, opacity: 1, clearProps: "transform" })
              gsap.set(q(".mpt-composer-wrap"), { y: 0, scale: 1, opacity: 1, clearProps: "transform" })
              gsap.set(q(".mpt-cue"), { opacity: 1, y: 0, clearProps: "transform" })
            },
          },
        })
        out
          .fromTo(
            heroGlyphs,
            { y: 0, x: 0, rotation: 0, opacity: 1, transformOrigin: "50% 50%" },
            {
              y: () => gsap.utils.random(-14, -4),
              x: () => gsap.utils.random(-3, 3),
              rotation: () => gsap.utils.random(-30, 30),
              opacity: 0,
              transformOrigin: "50% 50%",
              stagger: { amount: 0.5, from: "random" },
              ease: "power2.in",
            },
          )
          .fromTo(
            q(".mpt-composer-wrap"),
            { y: 0, scale: 1, opacity: 1 },
            { y: -80, scale: 0.92, opacity: 0, ease: "power2.in" },
            0.15,
          )
          .fromTo(
            q(".mpt-cue"),
            { opacity: 1, y: 0 },
            { opacity: 0, y: 20 },
            0,
          )

        // a few pixels catch the accent now and then (O(k) time, O(1) heap space via reused Int32Array)
        const shimmerBuf = new Int32Array(7)
        const activeShimmers = new Set<gsap.core.Tween>()
        let shimmerCancelled = false
        const trackCall = (delay: number, fn: () => void) => {
          const call = gsap.delayedCall(delay, () => {
            activeShimmers.delete(call)
            if (!shimmerCancelled) fn()
          })
          activeShimmers.add(call)
        }
        const shimmer = () => {
          if (shimmerCancelled) return
          const n = sampleUniqueIndices(heroPx.length, shimmerBuf)
          for (let i = 0; i < n; i++) {
            const el = heroPx[shimmerBuf[i]]
            trackCall(i * 0.09, () => el.classList.add("is-lit"))
            trackCall(0.9 + i * 0.09, () => el.classList.remove("is-lit"))
          }
          trackCall(gsap.utils.random(1.8, 3.2), shimmer)
        }
        trackCall(2.4, shimmer)
        self.add(() => () => {
          shimmerCancelled = true
          activeShimmers.forEach((c) => c.kill())
          activeShimmers.clear()
        })

        // section headings assemble from their pixels when reached
        ;(q(".mpt-sec-title") as Element[]).forEach((svg) => {
          gsap.fromTo(svg.querySelectorAll(".mpt-px"), {
            x: () => gsap.utils.random(-14, 14),
            y: () => gsap.utils.random(-10, 10),
            opacity: 0,
            scale: 0,
            transformOrigin: "50% 50%",
          }, {
            x: 0,
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.1,
            ease: "expo.out",
            stagger: { amount: 0.5, from: "random" },
            scrollTrigger: { trigger: svg, scroller, start: "top 85%", toggleActions: "play none none reverse" },
          })
        })
        const lift = (targets: Element[], trigger: Element) =>
          gsap.fromTo(
            targets,
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger, scroller, start: "top 75%", toggleActions: "play none none reverse" } },
          )
        lift(q(".mpt-features .mpt-kicker, .mpt-features .mpt-lede") as Element[], featuresEl)
        lift(q(".mpt-pricing .mpt-kicker, .mpt-pricing .mpt-lede, .mpt-pricing .mpt-cycle") as Element[], pricingEl)

        // features drop into place, staggered, like tiles falling into a grid
        gsap.fromTo(q(".mpt-feature"), {
          y: -70,
          rotateX: 24,
          transformPerspective: 900,
          transformOrigin: "50% 0%",
          opacity: 0,
        }, {
          y: 0,
          rotateX: 0,
          opacity: 1,
          duration: 1,
          ease: "back.out(1.4)",
          stagger: { each: 0.09, grid: "auto", from: "start" },
          clearProps: "transform",
          scrollTrigger: { trigger: q(".mpt-features-grid")[0], scroller, start: "top 82%", toggleActions: "play none none reverse" },
        })

        // plans rise and unfold, the featured one last and largest
        gsap.fromTo(q(".mpt-plan"), { y: 90, scale: 0.9, opacity: 0 }, {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 1.1,
          ease: "expo.out",
          stagger: (i: number, el: Element) => ((el as HTMLElement).dataset.featured ? 0.28 : i * 0.08),
          clearProps: "transform",
          scrollTrigger: { trigger: q(".mpt-plans")[0], scroller, start: "top 82%", toggleActions: "play none none reverse" },
        })

        // the footer wordmark gathers its pixels as you reach the end
        const foot = q(".mpt-foot-mark .mpt-px") as Element[]
        if (foot.length) {
          gsap.fromTo(
            foot,
            { x: () => gsap.utils.random(-30, 30), y: () => gsap.utils.random(-6, 30), opacity: 0, scale: 0.2, transformOrigin: "50% 50%" },
            {
              x: 0,
              y: 0,
              opacity: 1,
              scale: 1,
              ease: "none",
              stagger: { amount: 0.5, from: "random" },
              scrollTrigger: {
                trigger: q(".mpt-foot")[0],
                scroller,
                start: "top 96%",
                end: "bottom-=16 bottom",
                scrub: 0.35,
                onLeave: () => gsap.set(foot, { x: 0, y: 0, opacity: 1, scale: 1 }),
              },
            },
          )
        }

        // the headline's pixels step aside from the pointer:
        // sorted x-index + binary search + cached rects + generation-stamped activePts -> O(log N + k) time, O(1) per-frame alloc
        type PixelPt = { el: SVGRectElement; x: number; y: number; stamp: number }
        const svgs = q(".mpt-h1 .mpt-ptext") as unknown as SVGSVGElement[]
        const pts: PixelPt[][] = svgs.map((svg) => {
          const list = (Array.from(svg.querySelectorAll(".mpt-px")) as SVGRectElement[]).map((el) => ({
            el,
            x: el.x.baseVal.value,
            y: el.y.baseVal.value,
            stamp: 0,
          }))
          list.sort((a, b) => a.x - b.x)
          return list
        })
        const activePts = new Set<PixelPt>()
        let gen = 0
        let svgRects: { left: number; top: number; unit: number }[] = []
        let rectsDirty = true
        const invalidateRects = () => {
          rectsDirty = true
        }
        const refreshRects = () => {
          svgRects = svgs.map((svg) => {
            const r = svg.getBoundingClientRect()
            return { left: r.left, top: r.top, unit: r.width / (svg.viewBox.baseVal.width || 1) || 1 }
          })
          rectsDirty = false
        }
        const lowerBoundX = (arr: PixelPt[], target: number) => {
          let lo = 0
          let hi = arr.length
          while (lo < hi) {
            const mid = (lo + hi) >>> 1
            if (arr[mid].x < target) lo = mid + 1
            else hi = mid
          }
          return lo
        }
        let pending = 0
        let last = { x: -1e4, y: -1e4 }
        const RADIUS = 3.4
        const RADIUS_SQ = RADIUS * RADIUS
        const repel = () => {
          pending = 0
          if (rectsDirty) refreshRects()
          gen = (gen + 1) | 0
          for (let si = 0; si < svgs.length; si++) {
            const sr = svgRects[si]
            const ux = (last.x - sr.left) / sr.unit - 0.5
            const uy = (last.y - sr.top) / sr.unit - 0.5
            if (uy < -RADIUS - 1 || uy > 9 + RADIUS) continue
            const arr = pts[si]
            const minX = ux - RADIUS - 0.44
            const maxX = ux + RADIUS - 0.44
            for (let i = lowerBoundX(arr, minX); i < arr.length; i++) {
              const p = arr[i]
              if (p.x > maxX) break
              const dx = p.x + 0.44 - ux
              const dy = p.y + 0.44 - uy
              const d2 = dx * dx + dy * dy
              if (d2 < RADIUS_SQ) {
                const d = Math.sqrt(d2)
                const push = (1 - d / RADIUS) * 1.5
                const nx = d > 1e-4 ? dx / d : 0
                const ny = d > 1e-4 ? dy / d : -1
                p.stamp = gen
                activePts.add(p)
                gsap.to(p.el, { attr: { x: p.x + nx * push, y: p.y + ny * push }, duration: 0.35, ease: "power3.out", overwrite: "auto" })
              }
            }
          }
          activePts.forEach((p) => {
            if (p.stamp !== gen) {
              activePts.delete(p)
              gsap.to(p.el, { attr: { x: p.x, y: p.y }, duration: 0.9, ease: "elastic.out(1,0.45)", overwrite: "auto" })
            }
          })
        }
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return
          last = { x: e.clientX, y: e.clientY }
          if (!pending) pending = requestAnimationFrame(repel)
        }
        const onLeave = () => {
          last = { x: -1e4, y: -1e4 }
          if (!pending) pending = requestAnimationFrame(repel)
        }
        const onScroll = () => {
          rectsDirty = true
          if (activePts.size > 0) {
            activePts.forEach((p) => {
              activePts.delete(p)
              gsap.to(p.el, { attr: { x: p.x, y: p.y }, duration: 0.35, ease: "power2.out", overwrite: "auto" })
            })
          }
        }
        const h1 = q(".mpt-h1")[0] as HTMLElement | undefined
        const h1Ro = new ResizeObserver(invalidateRects)
        if (h1) h1Ro.observe(h1)
        const scrollTarget = scroller === window ? window : (scroller as HTMLElement)
        scrollTarget.addEventListener("scroll", onScroll, { passive: true })
        h1?.addEventListener("pointermove", onMove, { passive: true })
        h1?.addEventListener("pointerleave", onLeave)
        self.add(() => () => {
          cancelAnimationFrame(pending)
          h1Ro.disconnect()
          scrollTarget.removeEventListener("scroll", onScroll)
          h1?.removeEventListener("pointermove", onMove)
          h1?.removeEventListener("pointerleave", onLeave)
        })
      }
    }, root)

    // late layout (fonts, images in an installer's page) re-measures the triggers
    let t = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t)
      t = window.setTimeout(() => ScrollTrigger.refresh(), 120)
    })
    ro.observe(root)

    return () => {
      window.clearTimeout(t)
      ro.disconnect()
      ctx.revert()
    }
  }, [reduced, features.length, plans.length, headlineKey])

  // the nav pill slides to the active link
  useIsoLayoutEffect(() => {
    const links = linksRef.current
    const pill = pillRef.current
    if (!links || !pill) return
    const place = () => {
      const a = links.querySelector('[data-nav="' + active + '"]') as HTMLElement | null
      if (!a) {
        pill.style.opacity = "0"
        return
      }
      pill.style.opacity = "1"
      pill.style.width = a.offsetWidth + "px"
      pill.style.transform = "translateX(" + a.offsetLeft + "px)"
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(links)
    return () => ro.disconnect()
  }, [active])

  // prices count to their new value when the billing cycle or plan values change
  const prevPricesRef = React.useRef<number[] | null>(null)
  React.useEffect(() => {
    const targetPrices = plans.map((p) => (yearly ? yearlyPrice(p.price) : p.price))
    const prevPrices = prevPricesRef.current
    prevPricesRef.current = targetPrices
    if (!prevPrices) {
      plans.forEach((_, i) => {
        const el = priceRefs.current[i]
        if (el) el.textContent = money(targetPrices[i], currency)
      })
      return
    }
    const tweens = plans.map((p, i) => {
      const el = priceRefs.current[i]
      if (!el) return null
      const to = targetPrices[i]
      const from = prevPrices[i] ?? p.price
      if (reduced || from === to) {
        el.textContent = money(to, currency)
        return null
      }
      const o = { v: from }
      return gsap.to(o, {
        v: to,
        duration: 0.7,
        ease: "power3.out",
        onUpdate: () => {
          el.textContent = money(o.v, currency)
        },
      })
    })
    return () => tweens.forEach((t) => t?.kill())
  }, [plans, yearly, yearlyPrice, currency, reduced])

  /* ---------- render ---------- */

  const rootStyle = {
    "--mpt-h": height,
    "--mpt-a1": tone.a1,
    "--mpt-a2": activeTheme === "light" ? tone.lightA2 : tone.a2,
    "--mpt-a3": tone.a3,
    "--mpt-glow": activeTheme === "light" ? tone.lightGlow : tone.glow,
    "--mpt-ink": tone.ink,
  } as React.CSSProperties

  const navLinks = navItems.map((item) => {
    const cls = cn(
      "mpt-link group relative cursor-pointer overflow-hidden rounded-[10px] border-0 bg-transparent px-4 py-2 text-[16px] text-[var(--mpt-fg-muted)] no-underline transition-[color,transform,background-color] duration-200 hover:-translate-y-[1px] hover:bg-[var(--mpt-hover-bg)] hover:text-[var(--mpt-fg)] aria-[current=true]:text-[var(--mpt-fg)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]",
      "after:pointer-events-none after:absolute after:right-4 after:bottom-1.5 after:left-4 after:h-[1.5px] after:origin-left after:scale-x-0 after:rounded-full after:bg-[var(--mpt-a2)] after:transition-transform after:duration-250 after:ease-out hover:after:scale-x-100 aria-[current=true]:after:scale-x-100",
      "max-[760px]:flex max-[760px]:min-h-[48px] max-[760px]:items-center max-[760px]:p-3 max-[760px]:text-left max-[760px]:text-[16px] max-[760px]:after:right-3 max-[760px]:after:left-3",
    )
    if (item.href) {
      return (
        <Link
          key={item.id}
          href={item.href}
          className={cls}
          data-nav={item.id}
          onClick={() => setSheet(false)}
        >
          {item.label}
        </Link>
      )
    }
    return (
      <button
        key={item.id}
        type="button"
        className={cls}
        data-nav={item.id}
        aria-current={active === item.id ? "true" : undefined}
        onClick={() => go(item.id as MosaicSectionKey)}
      >
        {item.label}
      </button>
    )
  })

  const empty = !prompt
  const ids = { h1: uid + "-h1", input: uid + "-input", menu: uid + "-menu", feat: uid + "-feat", price: uid + "-price", sheet: uid + "-sheet" }

  const ghostBtnCls =
    "mpt-ghost inline-grid h-[38px] cursor-pointer place-items-center rounded-[11px] border-0 bg-[var(--mpt-hover-bg)] px-4 text-[14px] font-[550] tracking-[-0.005em] text-[var(--mpt-fg)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)] transition-[background,filter,transform] duration-200 hover:brightness-[1.08] active:translate-y-px max-[760px]:h-[44px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
  const solidBtnCls =
    "mpt-solid inline-grid h-[38px] cursor-pointer place-items-center rounded-[11px] border-0 px-4 text-[14px] font-[550] tracking-[-0.005em] text-[var(--mpt-ink)] [background:linear-gradient(160deg,var(--mpt-a1),var(--mpt-a2)_55%,var(--mpt-a3))] [box-shadow:inset_0_1px_0_rgba(255,255,255,.5),0_6px_20px_var(--mpt-glow)] transition-[background,filter,transform] duration-200 hover:brightness-[1.06] active:translate-y-px max-[760px]:h-[44px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
  const ctaBtnCls =
    activeTheme === "light"
      ? "mpt-cta grid h-[42px] cursor-pointer place-items-center rounded-[12px] border-0 px-5 text-[15px] font-[550] tracking-[-0.01em] text-white [background:linear-gradient(180deg,#1e293b,#0f172a)] [box-shadow:inset_0_1px_0_rgba(255,255,255,.16),0_6px_18px_rgba(15,23,42,.22)] transition-[filter,transform] duration-200 hover:brightness-[1.12] active:translate-y-px [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
      : "mpt-cta grid h-[42px] cursor-pointer place-items-center rounded-[12px] border-0 px-5 text-[15px] font-[550] tracking-[-0.01em] text-white [background:linear-gradient(180deg,#3d3d41,#1c1c20)] [box-shadow:inset_0_1px_0_rgba(255,255,255,.12),inset_0_0_0_1px_rgba(255,255,255,.06),0_6px_18px_rgba(0,0,0,.35)] transition-[filter,transform] duration-200 hover:brightness-[1.18] active:translate-y-px [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
  const glassCardCls =
    "mpt-glass relative min-w-0 rounded-[22px] [background:var(--mpt-card-bg)] backdrop-blur-[20px] backdrop-saturate-[140%] [-webkit-backdrop-filter:blur(20px)_saturate(140%)] [box-shadow:var(--mpt-card-shadow)] [transform-style:preserve-3d] will-change-transform"
  const themeBtnCls =
    "grid h-[40px] w-[40px] cursor-pointer place-items-center rounded-[12px] border-0 bg-[var(--mpt-hover-bg)] p-0 text-[var(--mpt-fg)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)] transition-[background,color,transform] duration-200 hover:brightness-[1.08] active:scale-[0.96] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"

  return (
    <div
      ref={rootRef}
      className={cn(
        "mpt-root relative isolate min-h-[var(--mpt-h)] overflow-x-clip bg-[var(--mpt-bg)] text-left font-[ui-sans-serif,system-ui,-apple-system,'Segoe_UI',Roboto,'Helvetica_Neue',Arial,sans-serif] leading-[1.5] text-[var(--mpt-fg)] antialiased transition-colors duration-300 [--mpt-pxs:clamp(3.4px,min(.62vw+1.6px,1.05svh+.9px),8.2px)]",
        className,
      )}
      style={rootStyle}
      data-theme={activeTheme}
      data-motion={reduced ? "reduced" : "full"}
    >
      <div
        ref={skyRef}
        className="sticky top-0 z-0 mb-[calc(var(--mpt-h)*-1)] h-[var(--mpt-h)] overflow-hidden"
        aria-hidden="true"
      >
        <div className="pointer-events-none absolute inset-0 h-full w-full [background:var(--mpt-vignette)]" />
      </div>

      <header ref={headerRef} className="mpt-header sticky top-0 z-30 h-0">
        <div className="mpt-bar relative flex h-[calc(72px+env(safe-area-inset-top,0px))] items-center justify-between gap-4 pt-[env(safe-area-inset-top,0px)] pr-[max(clamp(18px,4.6vw,64px),env(safe-area-inset-right,0px))] pb-0 pl-[max(clamp(18px,4.6vw,64px),env(safe-area-inset-left,0px))] transition-[background-color,box-shadow,backdrop-filter] duration-400 ease-in-out max-[760px]:h-[calc(64px+env(safe-area-inset-top,0px))] [@media(max-height:520px)]:h-[calc(52px+env(safe-area-inset-top,0px))]">
          <button
            type="button"
            className="mpt-brand group inline-flex cursor-pointer items-center gap-[11px] border-0 bg-transparent p-0 text-[18px] font-semibold tracking-[-0.015em] text-inherit max-[760px]:min-h-[44px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px] focus-visible:rounded-[8px]"
            onClick={getStarted}
            aria-label={brand + ", home"}
          >
            <SMark className="block h-8 w-8 max-w-none transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-rotate-8 group-hover:scale-[1.06]" />
            <span>{brand}</span>
          </button>
          <nav
            className="mpt-links absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 gap-1.5 rounded-[14px] p-1 max-[760px]:hidden"
            ref={linksRef}
            aria-label="Sections"
          >
            <span
              ref={pillRef}
              className="pointer-events-none absolute top-1 left-0 h-[calc(100%-8px)] rounded-[10px] bg-[var(--mpt-pill-bg)] [box-shadow:inset_0_0_0_1px_var(--mpt-pill-border)] transition-[transform,width,opacity] duration-[550ms] ease-[cubic-bezier(.16,1,.3,1)]"
              aria-hidden="true"
            />
            {navLinks}
          </nav>
          <div className="flex items-center gap-2 max-[760px]:hidden">
            <button
              type="button"
              className={themeBtnCls}
              onClick={toggleTheme}
              aria-label={activeTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              title={activeTheme === "dark" ? "Light theme" : "Dark theme"}
            >
              {activeTheme === "dark" ? <Sun className="h-[18px] w-[18px]" aria-hidden="true" /> : <Moon className="h-[18px] w-[18px]" aria-hidden="true" />}
            </button>
            {ctaHref ? (
              <Link href={ctaHref} className={cn(ctaBtnCls, "no-underline")}>
                <span>{ctaLabel}</span>
              </Link>
            ) : (
              <button type="button" className={ctaBtnCls} onClick={getStarted}>
                <span>{ctaLabel}</span>
              </button>
            )}
          </div>
          <div className="hidden items-center gap-2 max-[760px]:flex">
            <button
              type="button"
              className={cn(themeBtnCls, "h-[44px] w-[44px]")}
              onClick={toggleTheme}
              aria-label={activeTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              {activeTheme === "dark" ? <Sun className="h-[18px] w-[18px]" aria-hidden="true" /> : <Moon className="h-[18px] w-[18px]" aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="mpt-burger group grid h-[44px] w-[44px] cursor-pointer place-items-center content-center gap-[5px] rounded-[12px] border-0 bg-[var(--mpt-hover-bg)] p-0 [box-shadow:inset_0_0_0_1px_var(--mpt-border-mid)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
              aria-expanded={sheet}
              aria-controls={ids.sheet}
              aria-label={sheet ? "Close menu" : "Open menu"}
              onClick={() => setSheet((s) => !s)}
            >
              <span className="block h-[1.6px] w-4 rounded-[2px] bg-[var(--mpt-fg)] transition-transform duration-[350ms] ease-[cubic-bezier(.16,1,.3,1)] group-aria-expanded:translate-y-[3.3px] group-aria-expanded:rotate-45" />
              <span className="block h-[1.6px] w-4 rounded-[2px] bg-[var(--mpt-fg)] transition-transform duration-[350ms] ease-[cubic-bezier(.16,1,.3,1)] group-aria-expanded:-translate-y-[3.3px] group-aria-expanded:-rotate-45" />
            </button>
          </div>
        </div>
        <div
          ref={sheetRef}
          id={ids.sheet}
          className="pointer-events-none hidden grid-rows-[0fr] transition-[grid-template-rows] duration-400 ease-[cubic-bezier(.16,1,.3,1)] data-[open=true]:pointer-events-auto data-[open=true]:grid-rows-[1fr] max-[760px]:absolute max-[760px]:top-[calc(70px+env(safe-area-inset-top,0px))] max-[760px]:right-[max(14px,env(safe-area-inset-right,0px))] max-[760px]:left-[max(14px,env(safe-area-inset-left,0px))] max-[760px]:grid"
          data-open={sheet ? "true" : "false"}
        >
          <div className="min-h-0 overflow-hidden p-1.5 -m-1.5">
            <div className="grid max-h-[calc(100dvh-88px-env(safe-area-inset-top,0px))] gap-1 overflow-y-auto overscroll-contain rounded-[18px] bg-[var(--mpt-surface-strong)] p-3 backdrop-blur-[22px] [-webkit-backdrop-filter:blur(22px)] [-webkit-overflow-scrolling:touch] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft),0_14px_34px_rgba(0,0,0,.18)]">
              {navLinks}
              {ctaHref ? (
                <Link
                  href={ctaHref}
                  className={cn(ctaBtnCls, "mt-1.5 h-[44px] w-full no-underline")}
                  onClick={() => setSheet(false)}
                >
                  <span>{ctaLabel}</span>
                </Link>
              ) : (
                <button type="button" className={cn(ctaBtnCls, "mt-1.5 h-[44px] w-full")} onClick={getStarted}>
                  <span>{ctaLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main>
        <section
          ref={heroRef}
          className="mpt-hero relative z-[1] flex min-h-[max(var(--mpt-h),600px)] flex-col items-center justify-center gap-[clamp(30px,6.2svh,56px)] overflow-hidden px-[clamp(16px,4vw,40px)] pt-24 pb-[88px] [container-type:inline-size] max-[760px]:gap-[30px] max-[760px]:pt-[calc(84px+env(safe-area-inset-top,0px))] max-[760px]:pr-[max(clamp(16px,4vw,40px),env(safe-area-inset-right,0px))] max-[760px]:pb-[88px] max-[760px]:pl-[max(clamp(16px,4vw,40px),env(safe-area-inset-left,0px))] max-[760px]:[--mpt-pxs:6px] [@media(max-height:520px)]:min-h-[var(--mpt-h)] [@media(max-height:520px)]:gap-3.5 [@media(max-height:520px)]:pt-[calc(62px+env(safe-area-inset-top,0px))] [@media(max-height:520px)]:pr-[max(clamp(16px,4vw,40px),env(safe-area-inset-right,0px))] [@media(max-height:520px)]:pb-5 [@media(max-height:520px)]:pl-[max(clamp(16px,4vw,40px),env(safe-area-inset-left,0px))] [@media(max-height:520px)]:[--mpt-pxs:clamp(2.8px,0.85svh+0.5px,4.2px)]"
          aria-labelledby={ids.h1}
        >
          <div
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,black_0%,black_44%,rgba(0,0,0,0.9)_54%,rgba(0,0,0,0.68)_66%,rgba(0,0,0,0.38)_78%,rgba(0,0,0,0.14)_90%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_44%,rgba(0,0,0,0.9)_54%,rgba(0,0,0,0.68)_66%,rgba(0,0,0,0.38)_78%,rgba(0,0,0,0.14)_90%,transparent_100%)]"
            aria-hidden="true"
          >
            <KineticGrid
              mode="fill"
              themeMode={activeTheme}
              globalColor={gridColor}
              accentRgb={activeTheme === "light" ? tone.rgbLight : tone.rgbDark}
              reducedMotion={reduced}
            />
          </div>
          <h1
            id={ids.h1}
            className="mpt-h1 m-0 flex cursor-default flex-col items-center gap-[calc(var(--mpt-pxs)*2.1)] text-[var(--mpt-fg)] [filter:var(--mpt-title-shadow)] [@media(max-height:520px)]:gap-[calc(var(--mpt-pxs)*1.4)]"
          >
            <span className="sr-only">{headline.join(" ")}</span>
            {headline.map((line, i) => (
              <PixelText
                key={i}
                text={line}
                layout={headLayouts[i]}
                maxWidth={headWidth}
                className="w-[min(calc(var(--mpt-pxs)*var(--w)),calc(min(100cqi-32px,1100px)*var(--w)/var(--wmax)))]"
              />
            ))}
          </h1>

          <div className="mpt-composer-wrap flex w-[min(720px,100%)] min-w-0 flex-col items-center gap-3.5">
            {heroContent ? (
              heroContent
            ) : (
              <>
                <form
              ref={cardRef}
              className={cn(
                "mpt-composer relative w-full min-w-0 rounded-[26px] bg-[var(--mpt-surface)] pt-[22px] pr-[18px] pb-4 pl-6 backdrop-blur-[26px] backdrop-saturate-150 [-webkit-backdrop-filter:blur(26px)_saturate(150%)] [box-shadow:var(--mpt-composer-shadow)] transition-shadow duration-[350ms] ease-in-out focus-within:[box-shadow:var(--mpt-composer-focus-shadow)] data-[nudge=true]:animate-mpt-nudge",
                "max-[760px]:rounded-[22px] max-[760px]:pt-[18px] max-[760px]:pr-4 max-[760px]:pb-4 max-[760px]:pl-4 max-[360px]:pt-4 max-[360px]:pr-3.5 max-[360px]:pb-3.5 max-[360px]:pl-3.5 [@media(max-height:520px)]:rounded-[20px] [@media(max-height:520px)]:pt-3.5 [@media(max-height:520px)]:pr-4 [@media(max-height:520px)]:pb-3 [@media(max-height:520px)]:pl-4",
              )}
              data-phase={phase}
              data-nudge={nudge ? "true" : "false"}
              onSubmit={submit}
              onPointerMove={sheen}
              aria-label="Describe your app"
            >
              <span
                className="pointer-events-none absolute inset-0 h-full w-full rounded-[inherit] opacity-90 [background:radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,0%),rgba(255,255,255,.075),transparent_55%)]"
                aria-hidden="true"
              />
              {phase === "idle" && (
                <>
                  <div className="mpt-enter relative">
                    <label htmlFor={ids.input} className="sr-only">
                      Describe the app you want
                    </label>
                    <textarea
                      ref={inputRef}
                      id={ids.input}
                      className="block max-h-[180px] min-h-[52px] w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.55] tracking-[0.005em] text-[var(--mpt-fg)] outline-0 [field-sizing:content] focus-visible:outline-none [@media(max-height:520px)]:max-h-[96px] [@media(max-height:520px)]:min-h-[38px]"
                      rows={2}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
                      }}
                    />
                    {empty && <TypingPlaceholder prompts={prompts} focused={focused} reduced={reduced} />}
                  </div>
                  {files.length > 0 && (
                    <ul className="mpt-enter mt-3 flex flex-wrap gap-1.5" aria-label="Attached files">
                      {files.map((f, i) => (
                        <li
                          key={f + i}
                          className="inline-flex h-[28px] max-w-[min(220px,100%)] min-w-0 items-center gap-1.5 rounded-[9px] bg-[var(--mpt-hover-bg)] pr-1.5 pl-[9px] text-[12px] text-[var(--mpt-fg-muted)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)]"
                        >
                          <PixelIcon name="clip" className="h-[11px] w-[11px] flex-none fill-[var(--mpt-a2)]" />
                          <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{f}</span>
                          <button
                            type="button"
                            className="relative grid h-[18px] w-[18px] flex-none cursor-pointer place-items-center rounded-[6px] border-0 bg-transparent p-0 text-[11px] text-[var(--mpt-fg-subtle)] hover:bg-[var(--mpt-hover-bg)] hover:text-[var(--mpt-fg)] max-[760px]:h-[26px] max-[760px]:w-[26px] max-[760px]:before:absolute max-[760px]:before:-inset-[9px] max-[760px]:before:content-['']"
                            aria-label={"Remove " + f}
                            onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}
                          >
                            x
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mpt-enter mt-[22px] flex items-center justify-between gap-3 max-[760px]:mt-4 max-[760px]:flex-col max-[760px]:items-stretch [@media(max-height:520px)]:mt-2.5 [@media(max-height:520px)]:flex-row [@media(max-height:520px)]:flex-wrap [@media(max-height:520px)]:items-center [@media(max-height:520px)]:gap-2">
                    <div className="flex flex-wrap gap-1.5 max-[760px]:gap-2" role="radiogroup" aria-label="What are you building?">
                      {platforms.map((p, i) => (
                        <button
                          key={p.label}
                          type="button"
                          role="radio"
                          aria-checked={safePlatform === i}
                          className="group inline-flex h-[32px] cursor-pointer items-center gap-[7px] rounded-[10px] border-0 bg-[var(--mpt-hover-bg)] pr-[11px] pl-[9px] text-[12.5px] font-medium text-[var(--mpt-fg-subtle)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)] transition-[color,background,box-shadow,transform] duration-200 hover:text-[var(--mpt-fg)] active:scale-[0.96] aria-checked:bg-[var(--mpt-pill-bg)] aria-checked:text-[var(--mpt-fg)] aria-checked:[box-shadow:inset_0_0_0_1px_var(--mpt-border-mid)] max-[760px]:h-[44px] max-[760px]:pr-3 max-[760px]:pl-2.5 max-[760px]:text-[13px] max-[420px]:min-w-0 max-[420px]:max-w-full max-[420px]:pr-2.5 max-[420px]:pl-2 max-[420px]:text-[12.5px] [@media(max-height:520px)]:h-[38px] [@media(max-height:520px)]:pr-2.5 [@media(max-height:520px)]:pl-2 [@media(max-height:520px)]:text-[12px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
                          onClick={() => setPlatform(i)}
                        >
                          <PixelIcon name={p.icon} className="h-3 w-3 fill-current group-aria-checked:fill-[var(--mpt-a2)]" />
                          <span>{p.label}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-none items-center gap-1.5 max-[760px]:justify-end max-[760px]:gap-2">
                      <div className="relative max-[760px]:mr-auto">
                        <button
                          ref={modelBtnRef}
                          type="button"
                          className="group inline-flex h-[32px] cursor-pointer items-center gap-[7px] rounded-[10px] border-0 bg-transparent px-2.5 text-[12.5px] text-[var(--mpt-fg-subtle)] transition-[background,color] duration-200 hover:bg-[var(--mpt-hover-bg)] hover:text-[var(--mpt-fg)] aria-expanded:bg-[var(--mpt-hover-bg)] aria-expanded:text-[var(--mpt-fg)] max-[760px]:h-[44px] max-[760px]:px-3 max-[760px]:text-[13px] [@media(max-height:520px)]:h-[38px] [@media(max-height:520px)]:px-2.5 [@media(max-height:520px)]:text-[12px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
                          aria-haspopup="menu"
                          aria-expanded={menuOpen}
                          aria-controls={ids.menu}
                          onClick={() => setMenuOpen((o) => !o)}
                        >
                          <PixelIcon name="bolt" className="h-[11px] w-[11px] fill-[var(--mpt-a2)]" />
                          <span>{normalizedModels[safeModel]?.label}</span>
                          <svg className="block h-[6px] w-[9px] max-w-none transition-transform duration-300 group-aria-expanded:rotate-180" viewBox="0 0 10 6" aria-hidden="true">
                            <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        {menuOpen && (
                          <div
                            ref={menuRef}
                            id={ids.menu}
                            className="animate-mpt-pop absolute right-0 bottom-[calc(100%+10px)] z-[5] min-w-[200px] max-w-[calc(100vw-48px)] origin-[90%_100%] rounded-[14px] bg-[var(--mpt-surface-strong)] p-1.5 backdrop-blur-[20px] [-webkit-backdrop-filter:blur(20px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft),0_18px_50px_rgba(0,0,0,.3)] max-[760px]:right-auto max-[760px]:left-0 max-[760px]:origin-[10%_100%]"
                            role="menu"
                            aria-label="Model"
                            onKeyDown={menuKeys}
                          >
                            {normalizedModels.map((m, i) => (
                              <button
                                key={m.label}
                                type="button"
                                role="menuitemradio"
                                aria-checked={safeModel === i}
                                className="group flex w-full cursor-pointer items-baseline justify-between gap-4 rounded-[9px] border-0 bg-transparent px-2.5 py-[9px] text-left text-[13.5px] text-[var(--mpt-fg)] hover:bg-[var(--mpt-hover-bg)] focus-visible:bg-[var(--mpt-hover-bg)] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px] max-[760px]:min-h-[44px] max-[760px]:items-center"
                                onClick={() => {
                                  setModel(i)
                                  setMenuOpen(false)
                                  modelBtnRef.current?.focus()
                                }}
                              >
                                <span className="group-aria-checked:text-[var(--mpt-a2)]">{m.label}</span>
                                <small className="text-[11.5px] text-[var(--mpt-fg-faint)]">{m.description}</small>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="grid h-[34px] w-[34px] cursor-pointer place-items-center rounded-[10px] border-0 bg-transparent p-0 text-[var(--mpt-fg-subtle)] transition-[background,color] duration-200 hover:bg-[var(--mpt-hover-bg)] hover:text-[var(--mpt-fg)] max-[760px]:h-[44px] max-[760px]:w-[44px] [@media(max-height:520px)]:h-[38px] [@media(max-height:520px)]:w-[38px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
                        aria-label="Attach a sketch or screenshot"
                        onClick={() => fileRef.current?.click()}
                      >
                        <svg className="block h-[19px] w-[19px] max-w-none" viewBox="0 0 20 20" aria-hidden="true">
                          <path
                            d="M13.5 6.5l-5.8 5.8a1.6 1.6 0 002.3 2.3l6-6a3.2 3.2 0 00-4.5-4.5l-6.2 6.2a4.8 4.8 0 006.8 6.8l5.3-5.3"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                      <input
                        ref={fileRef}
                        type="file"
                        multiple
                        accept="image/*,.pdf,.fig,.sketch"
                        className="sr-only"
                        tabIndex={-1}
                        onChange={(e) => {
                          const list = Array.from(e.target.files || []).map((f) => f.name)
                          if (list.length) setFiles((fs) => fs.concat(list).slice(0, 4))
                          e.target.value = ""
                        }}
                      />
                      <button
                        type="submit"
                        className={cn(
                          "relative ml-1 grid h-[38px] w-[38px] cursor-pointer place-items-center rounded-full border-0 p-0 [box-shadow:inset_0_1px_0_rgba(255,255,255,.45),0_4px_16px_var(--mpt-glow)] transition-[transform,filter,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:scale-[1.07] active:scale-[0.94] data-[ready=true]:animate-mpt-ready max-[760px]:ml-0 max-[760px]:h-[44px] max-[760px]:w-[44px] [@media(max-height:520px)]:h-[38px] [@media(max-height:520px)]:w-[38px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]",
                          activeTheme === "light"
                            ? "[background:linear-gradient(160deg,var(--mpt-a3),var(--mpt-a2)_70%)] data-[ready=false]:opacity-75 data-[ready=false]:saturate-[.65]"
                            : "[background:linear-gradient(160deg,var(--mpt-a1),var(--mpt-a2)_48%,var(--mpt-a3))] data-[ready=false]:[filter:saturate(.35)_brightness(.8)]",
                        )}
                        aria-label="Build it"
                        data-ready={empty ? "false" : "true"}
                      >
                        <PixelIcon
                          name="arrow"
                          className={cn("h-3.5 w-3.5", activeTheme === "light" ? "fill-white" : "fill-[var(--mpt-ink)]")}
                        />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {phase === "building" && (
                <div className="flex flex-col gap-3.5 pt-[2px] pr-1.5" role="status" aria-live="polite">
                  <div className="mpt-enter flex items-baseline justify-between gap-3">
                    <span className="text-[16px] font-semibold tracking-[-0.01em]">Building {built.name}</span>
                    <span className="text-[13px] text-[var(--mpt-a2)] tabular-nums">{Math.round((step / Math.max(1, buildSteps.length)) * 100)}%</span>
                  </div>
                  <div className="mpt-enter h-1 overflow-hidden rounded-[4px] bg-[var(--mpt-hover-bg)]" aria-hidden="true">
                    <span
                      className="block h-1 w-full origin-[0_50%] rounded-[4px] [background:linear-gradient(90deg,var(--mpt-a3),var(--mpt-a1))] transition-transform duration-600 ease-[cubic-bezier(.16,1,.3,1)]"
                      style={{ transform: "scaleX(" + step / Math.max(1, buildSteps.length) + ")" }}
                    />
                  </div>
                  <ol className="m-0 grid list-none gap-2 p-0">
                    {buildSteps.map((s, i) => (
                      <li
                        key={s + "-" + i}
                        className="mpt-enter group flex items-center gap-2.5 text-[14px] text-[var(--mpt-fg-faint)] transition-colors duration-400 data-[state=active]:text-[var(--mpt-fg)] data-[state=done]:text-[var(--mpt-fg-muted)]"
                        data-state={i < step ? "done" : i === step ? "active" : "todo"}
                      >
                        <span className="grid h-4 w-4 flex-none place-items-center" aria-hidden="true">
                          {i < step ? (
                            <PixelIcon name="check" className="h-[13px] w-[13px] fill-[var(--mpt-a2)]" />
                          ) : (
                            <i className="h-1.5 w-1.5 rounded-[1.5px] bg-current opacity-50 group-data-[state=active]:animate-mpt-spin group-data-[state=active]:bg-[var(--mpt-a2)] group-data-[state=active]:opacity-100 group-data-[state=active]:[box-shadow:8px_0_0_-1px_var(--mpt-a2),-8px_0_0_-1px_var(--mpt-a2)]" />
                          )}
                        </span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="mpt-enter flex justify-end">
                    <button type="button" className={ghostBtnCls} onClick={() => reset(true)}>
                      Stop
                    </button>
                  </div>
                </div>
              )}

              {phase === "done" && (
                <div className="grid grid-cols-[1fr_auto] items-center gap-[22px] max-[760px]:grid-cols-1 max-[760px]:pb-2">
                  <div className="flex min-w-0 flex-col gap-2">
                    <span className="mpt-enter inline-flex items-center gap-[7px] text-[12px] font-semibold tracking-[0.06em] text-[var(--mpt-a2)] uppercase">
                      <PixelIcon name="check" className="h-3 w-3 fill-current" /> Preview ready
                    </span>
                    <p className="mpt-enter m-0 text-[26px] font-[650] leading-[1.1] tracking-[-0.025em] [overflow-wrap:anywhere] [text-wrap:balance]">{built.name}</p>
                    <p className="mpt-enter m-0 line-clamp-2 overflow-hidden text-[13.5px] text-[#a3a3ab] [overflow-wrap:anywhere]">{built.prompt}</p>
                    <div className="mpt-enter mt-2 flex flex-wrap gap-2">
                      <button type="button" className={ghostBtnCls} onClick={() => reset(true)}>
                        Refine prompt
                      </button>
                      <button type="button" className={solidBtnCls} onClick={() => reset(false)}>
                        New app
                      </button>
                    </div>
                  </div>
                  <div
                    className="mpt-enter flex w-[150px] max-w-full rotate-[3deg] flex-col gap-[7px] rounded-[20px] p-2.5 [background:linear-gradient(180deg,#17171b,#0f0f12)] [box-shadow:inset_0_0_0_1px_rgba(255,255,255,.1),0_16px_40px_rgba(0,0,0,.5)] data-[kind=screen]:w-[210px] data-[kind=screen]:-rotate-[2deg] data-[kind=screen]:rounded-[14px] max-[760px]:my-1 max-[760px]:mb-2 max-[760px]:justify-self-center"
                    data-kind={built.deviceKind}
                    aria-hidden="true"
                  >
                    <div className="flex items-center gap-1.5 overflow-hidden text-[10px] font-semibold whitespace-nowrap text-[#ececef]">
                      <i className="h-3 w-3 flex-none rounded-[4px] [background:linear-gradient(160deg,var(--mpt-a1),var(--mpt-a3))]" />
                      <span>{built.name}</span>
                    </div>
                    <div className="h-[46px] rounded-[9px] opacity-85 [background:linear-gradient(120deg,var(--mpt-a3),var(--mpt-a1)_60%,rgba(255,255,255,.8))]" />
                    <div className="flex items-center gap-1.5">
                      <i className="h-4 w-4 flex-none rounded-[5px] bg-white/[0.12]" />
                      <span className="h-1.5 flex-1 animate-mpt-shim rounded-[3px] [background:linear-gradient(90deg,rgba(255,255,255,.08),rgba(255,255,255,.2),rgba(255,255,255,.08))] [background-size:200%_100%]" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <i className="h-4 w-4 flex-none rounded-[5px] bg-white/[0.12]" />
                      <span className="h-1.5 w-[70%] flex-none animate-mpt-shim rounded-[3px] [background:linear-gradient(90deg,rgba(255,255,255,.08),rgba(255,255,255,.2),rgba(255,255,255,.08))] [background-size:200%_100%]" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <i className="h-4 w-4 flex-none rounded-[5px] bg-white/[0.12]" />
                      <span className="h-1.5 flex-1 animate-mpt-shim rounded-[3px] [background:linear-gradient(90deg,rgba(255,255,255,.08),rgba(255,255,255,.2),rgba(255,255,255,.08))] [background-size:200%_100%]" />
                    </div>
                    <div className="flex justify-around border-t border-white/[0.08] pt-1.5">
                      <i className="h-2.5 w-2.5 rounded-[3px] bg-[var(--mpt-a2)]" />
                      <i className="h-2.5 w-2.5 rounded-[3px] bg-white/[0.18]" />
                      <i className="h-2.5 w-2.5 rounded-[3px] bg-white/[0.18]" />
                    </div>
                  </div>
                </div>
              )}
            </form>
            <p className="mpt-hint m-0 text-[12px] tracking-[0.01em] text-[var(--mpt-fg-subtle)] [text-shadow:var(--mpt-text-shadow)] max-[760px]:hidden [@media(max-height:520px)]:hidden">
              <kbd className="rounded-[5px] bg-[var(--mpt-surface-strong)] px-1.5 py-px font-[inherit] text-[11px] text-[var(--mpt-fg)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-mid)]">Enter</kbd> to build{" "}
              <span aria-hidden="true">/</span>{" "}
              <kbd className="rounded-[5px] bg-[var(--mpt-surface-strong)] px-1.5 py-px font-[inherit] text-[11px] text-[var(--mpt-fg)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-mid)]">Shift</kbd> +{" "}
              <kbd className="rounded-[5px] bg-[var(--mpt-surface-strong)] px-1.5 py-px font-[inherit] text-[11px] text-[var(--mpt-fg)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-mid)]">Enter</kbd> for a new line
            </p>
              </>
            )}
          </div>

          <button
            type="button"
            className="mpt-cue absolute bottom-[26px] left-1/2 -ml-5 grid h-[40px] w-[40px] cursor-pointer place-items-center rounded-[12px] border-0 bg-transparent p-0 text-[var(--mpt-fg-subtle)] transition-[color,background] duration-200 hover:bg-[var(--mpt-hover-bg)] hover:text-[var(--mpt-fg)] max-[760px]:bottom-[max(20px,env(safe-area-inset-bottom,0px))] max-[760px]:-ml-[22px] max-[760px]:h-[44px] max-[760px]:w-[44px] [@media(max-height:520px)]:hidden [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
            onClick={() => go("features")}
            aria-label="Scroll to features"
          >
            <PixelIcon name="down" className="h-3.5 w-3.5 animate-mpt-bob fill-current" />
          </button>
        </section>

        <section
          ref={featuresRef}
          className="mpt-features relative z-[1] px-[clamp(16px,4vw,40px)] pt-[clamp(96px,16svh,170px)] pb-[clamp(56px,9svh,110px)]"
          aria-labelledby={ids.feat}
        >
          <div className="mx-auto w-[min(1140px,100%)] [container-type:inline-size]">
            <div className="mb-[clamp(44px,7svh,72px)] flex flex-col items-center gap-[18px] text-center">
              <span className="mpt-kicker inline-flex h-[28px] items-center gap-2 rounded-full bg-[var(--mpt-hover-bg)] px-3 text-[12px] font-semibold tracking-[0.08em] text-[var(--mpt-fg-muted)] uppercase backdrop-blur-[12px] [-webkit-backdrop-filter:blur(12px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)]">
                <i className="h-1.5 w-1.5 rounded-[1.5px] bg-[var(--mpt-a2)] [box-shadow:0_0_10px_var(--mpt-a2)]" /> {featuresKicker}
              </span>
              <h2 id={ids.feat} className="m-0 text-[var(--mpt-fg)] [filter:var(--mpt-title-shadow)]">
                <span className="sr-only">{featuresTitle}</span>
                <PixelText text={featuresTitle} className="mpt-sec-title w-[min(calc(var(--mpt-pxs)*.8*var(--w)),100cqi)]" />
              </h2>
              <p className="mpt-lede m-0 max-w-[54ch] text-[clamp(15px,1.25vw,17px)] text-[var(--mpt-fg-subtle)] [text-shadow:var(--mpt-text-shadow)] [text-wrap:pretty]">{featuresLede}</p>
            </div>
            <ul className="mpt-features-grid m-0 grid list-none grid-cols-3 gap-4 p-0 max-[980px]:grid-cols-2 max-[760px]:grid-cols-1">
              {features.map((f, i) => (
                <li
                  key={f.title}
                  className={cn(
                    glassCardCls,
                    "mpt-feature group flex min-h-[220px] flex-col gap-2.5 px-6 pt-[26px] pb-[28px] max-[760px]:min-h-0 max-[360px]:px-[18px] max-[360px]:pt-[22px] max-[360px]:pb-6",
                  )}
                  onPointerMove={tilt}
                  onPointerLeave={untilt}
                >
                  <span className="absolute top-[22px] right-[22px] text-[12px] tracking-[0.06em] text-[var(--mpt-fg-faint)] tabular-nums" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="grid h-[46px] w-[46px] place-items-center rounded-[13px] bg-[var(--mpt-hover-bg)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-mid)]">
                    <PixelIcon name={f.icon} className="h-5 w-5 fill-[var(--mpt-fg)] transition-[fill,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.12] group-hover:fill-[var(--mpt-a2)]" />
                  </span>
                  <h3 className="m-0 mt-2.5 text-[18px] font-semibold tracking-[-0.015em] text-[var(--mpt-fg)] [text-wrap:balance]">{f.title}</h3>
                  <p className="m-0 text-[14.5px] leading-[1.6] text-[var(--mpt-fg-muted)] [text-wrap:pretty]">{f.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          ref={pricingRef}
          className="mpt-pricing relative z-[1] px-[clamp(16px,4vw,40px)] py-[clamp(96px,16svh,170px)]"
          aria-labelledby={ids.price}
        >
          <div className="mx-auto w-[min(1140px,100%)] [container-type:inline-size]">
            <div className="mb-[clamp(44px,7svh,72px)] flex flex-col items-center gap-[18px] text-center">
              <span className="mpt-kicker inline-flex h-[28px] items-center gap-2 rounded-full bg-[var(--mpt-hover-bg)] px-3 text-[12px] font-semibold tracking-[0.08em] text-[var(--mpt-fg-muted)] uppercase backdrop-blur-[12px] [-webkit-backdrop-filter:blur(12px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)]">
                <i className="h-1.5 w-1.5 rounded-[1.5px] bg-[var(--mpt-a2)] [box-shadow:0_0_10px_var(--mpt-a2)]" /> {pricingKicker}
              </span>
              <h2 id={ids.price} className="m-0 text-[var(--mpt-fg)] [filter:var(--mpt-title-shadow)]">
                <span className="sr-only">{pricingTitle}</span>
                <PixelText text={pricingTitle} className="mpt-sec-title w-[min(calc(var(--mpt-pxs)*.8*var(--w)),100cqi)]" />
              </h2>
              <p className="mpt-lede m-0 max-w-[54ch] text-[clamp(15px,1.25vw,17px)] text-[var(--mpt-fg-subtle)] [text-shadow:var(--mpt-text-shadow)] [text-wrap:pretty]">{pricingLede}</p>
              <div
                className="mpt-cycle group relative inline-grid grid-cols-2 rounded-[13px] bg-[var(--mpt-hover-bg)] p-1 backdrop-blur-[12px] [-webkit-backdrop-filter:blur(12px)] [box-shadow:inset_0_0_0_1px_var(--mpt-border-soft)]"
                role="group"
                aria-label="Billing cycle"
                data-yearly={yearly ? "true" : "false"}
              >
                <span
                  className="absolute top-1 left-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-[9px] bg-[var(--mpt-pill-bg)] [box-shadow:inset_0_0_0_1px_var(--mpt-pill-border)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-data-[yearly=true]:translate-x-full"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  className="relative z-[1] h-[34px] cursor-pointer rounded-[9px] border-0 bg-transparent px-4 text-[13.5px] font-[550] text-[var(--mpt-fg-subtle)] transition-colors duration-300 aria-pressed:text-[var(--mpt-fg)] max-[760px]:h-[44px] max-[760px]:px-3.5 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
                  aria-pressed={!yearly}
                  onClick={() => setYearly(false)}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  className="relative z-[1] h-[34px] cursor-pointer rounded-[9px] border-0 bg-transparent px-4 text-[13.5px] font-[550] text-[var(--mpt-fg-subtle)] transition-colors duration-300 aria-pressed:text-[var(--mpt-fg)] max-[760px]:h-[44px] max-[760px]:px-3.5 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px]"
                  aria-pressed={yearly}
                  onClick={() => setYearly(true)}
                >
                  Yearly <em className="ml-1 text-[11.5px] not-italic text-[var(--mpt-a2)]">-{Math.round(yearlyDiscount * 100)}%</em>
                </button>
              </div>
            </div>
            {(() => {
              const plansList = (
                <ul className="mpt-plans m-0 grid list-none grid-cols-3 items-stretch gap-4 p-0 max-[980px]:grid-cols-2 max-[760px]:mx-auto max-[760px]:max-w-[520px] max-[760px]:grid-cols-1">
                  {plans.map((p, i) => (
                    <li
                      key={p.name}
                      className={cn(
                        glassCardCls,
                        "mpt-plan flex flex-col gap-3.5 px-[26px] py-7 max-[360px]:px-[18px] max-[360px]:py-[22px]",
                        "data-[featured]:[background:var(--mpt-card-featured-bg)] data-[featured]:[box-shadow:var(--mpt-card-shadow),0_0_0_1px_var(--mpt-glow),0_0_50px_-20px_var(--mpt-glow)]",
                        "max-[980px]:data-[featured]:col-span-full max-[980px]:data-[featured]:-order-1 max-[980px]:data-[featured]:w-full max-[980px]:data-[featured]:max-w-[520px] max-[980px]:data-[featured]:justify-self-center",
                      )}
                      data-featured={p.featured ? "true" : undefined}
                      onPointerMove={tilt}
                      onPointerLeave={untilt}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <h3 className="m-0 text-[19px] font-semibold tracking-[-0.015em] text-[var(--mpt-fg)]">{p.name}</h3>
                        {p.badge && (
                          <span className="rounded-full px-[9px] py-1 text-[11px] font-[650] tracking-[0.04em] text-[var(--mpt-ink)] [background:linear-gradient(160deg,var(--mpt-a1),var(--mpt-a2))]">
                            {p.badge}
                          </span>
                        )}
                      </div>
                      <p className="m-0 min-h-[2.6em] text-[14px] text-[var(--mpt-fg-subtle)]">{p.blurb}</p>
                      <p className="m-0 mt-1.5 mb-1 flex items-end gap-2.5">
                        <span
                          ref={(el) => {
                            priceRefs.current[i] = el
                          }}
                          className="text-[clamp(40px,4.4vw,52px)] leading-none font-[650] tracking-[-0.04em] text-[var(--mpt-fg)] tabular-nums"
                        >
                          {money(p.price, currency)}
                        </span>
                        <span className="flex flex-col pb-1 text-[13px] leading-[1.3] text-[var(--mpt-fg-muted)]">
                          / month
                          <small className="text-[11.5px] text-[var(--mpt-fg-faint)]">{p.price === 0 ? "free forever" : yearly ? "billed yearly" : "billed monthly"}</small>
                        </span>
                      </p>
                      <button
                        type="button"
                        className={cn(p.featured ? solidBtnCls : ghostBtnCls, "h-[44px] w-full")}
                        onClick={() => (onPlanSelect ? onPlanSelect(p, yearly) : go("home", true))}
                      >
                        {p.cta}
                      </button>
                      <ul className="m-0 mt-2 grid list-none gap-2.5 border-t border-[var(--mpt-border-soft)] p-0 pt-[18px]">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-center gap-2.5 text-[14px] text-[var(--mpt-fg-muted)]">
                            <PixelIcon name="check" className="h-3 w-3 flex-none fill-[var(--mpt-a2)]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )
              return pricingComingSoon ? <ComingSoonSpecimen>{plansList}</ComingSoonSpecimen> : plansList
            })()}
          </div>
        </section>
      </main>

      <footer className="mpt-foot relative z-[1] pt-[clamp(60px,10svh,110px)] pr-[max(clamp(16px,4vw,40px),env(safe-area-inset-right,0px))] pb-[calc(36px+env(safe-area-inset-bottom,0px))] pl-[max(clamp(16px,4vw,40px),env(safe-area-inset-left,0px))] [background:var(--mpt-foot-fade)]">
        <div className="w-full [container-type:inline-size]">
          <div className="mpt-foot-mark mb-[clamp(40px,7svh,70px)] flex justify-center text-[var(--mpt-fg)] opacity-90" aria-hidden="true">
            <PixelText text={brand} className="w-[min(100%,980px)]" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--mpt-border-soft)] pt-[22px] text-[13.5px] text-[var(--mpt-fg-subtle)]">
            <span className="inline-flex items-center gap-2.5">
              <SMark className="block h-[22px] w-[22px] max-w-none" />
              {footerNote}
            </span>
            <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {navItems.map((item) =>
                item.href ? (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="relative cursor-pointer border-0 bg-transparent py-1 text-[var(--mpt-fg-subtle)] no-underline transition-[color,transform] duration-200 hover:-translate-y-[1px] hover:text-[var(--mpt-fg)] after:pointer-events-none after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:rounded-full after:bg-[var(--mpt-a2)] after:transition-transform after:duration-250 after:ease-out hover:after:scale-x-100 max-[760px]:inline-flex max-[760px]:min-h-[44px] max-[760px]:items-center max-[760px]:px-1 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px] focus-visible:rounded-[8px]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    className="relative cursor-pointer border-0 bg-transparent py-1 text-[var(--mpt-fg-subtle)] transition-[color,transform] duration-200 hover:-translate-y-[1px] hover:text-[var(--mpt-fg)] after:pointer-events-none after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:rounded-full after:bg-[var(--mpt-a2)] after:transition-transform after:duration-250 after:ease-out hover:after:scale-x-100 max-[760px]:inline-flex max-[760px]:min-h-[44px] max-[760px]:items-center max-[760px]:px-1 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px] focus-visible:rounded-[8px]"
                    onClick={() => go(item.id as MosaicSectionKey)}
                  >
                    {item.label}
                  </button>
                ),
              )}
              {footerLinks?.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative cursor-pointer border-0 bg-transparent py-1 text-[var(--mpt-fg-subtle)] no-underline transition-[color,transform] duration-200 hover:-translate-y-[1px] hover:text-[var(--mpt-fg)] after:pointer-events-none after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:rounded-full after:bg-[var(--mpt-a2)] after:transition-transform after:duration-250 after:ease-out hover:after:scale-x-100 max-[760px]:inline-flex max-[760px]:min-h-[44px] max-[760px]:items-center max-[760px]:px-1 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-[var(--mpt-a2)] focus-visible:outline-offset-[3px] focus-visible:rounded-[8px]"
                >
                  {link.label}
                </Link>
              ))}
              <BackToTopButton onClick={() => go("home", true)} />
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

