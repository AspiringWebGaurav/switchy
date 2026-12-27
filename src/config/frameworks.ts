import {
  siHtml5,
  siReact,
  siNextdotjs,
  siVuedotjs,
  siNuxt,
  siSvelte,
  siAstro,
  siRemix,
  siAngular,
  siGatsby,
} from "simple-icons";

export type FrameworkId = 
  | "html" 
  | "react" 
  | "nextjs" 
  | "vue" 
  | "nuxt" 
  | "svelte" 
  | "astro" 
  | "remix" 
  | "angular" 
  | "gatsby";

export interface Framework {
  id: FrameworkId;
  label: string;
  svg: string;
  hex: string;
  file: string;
}

export const frameworks: Framework[] = [
  { id: "html", label: "HTML", svg: siHtml5.svg, hex: siHtml5.hex, file: "index.html" },
  { id: "react", label: "React", svg: siReact.svg, hex: siReact.hex, file: "public/index.html" },
  { id: "nextjs", label: "Next.js", svg: siNextdotjs.svg, hex: siNextdotjs.hex, file: "app/layout.tsx" },
  { id: "vue", label: "Vue", svg: siVuedotjs.svg, hex: siVuedotjs.hex, file: "index.html" },
  { id: "nuxt", label: "Nuxt", svg: siNuxt.svg, hex: siNuxt.hex, file: "nuxt.config.ts" },
  { id: "svelte", label: "Svelte", svg: siSvelte.svg, hex: siSvelte.hex, file: "src/app.html" },
  { id: "astro", label: "Astro", svg: siAstro.svg, hex: siAstro.hex, file: "src/layouts/Layout.astro" },
  { id: "remix", label: "Remix", svg: siRemix.svg, hex: siRemix.hex, file: "app/root.tsx" },
  { id: "angular", label: "Angular", svg: siAngular.svg, hex: siAngular.hex, file: "src/index.html" },
  { id: "gatsby", label: "Gatsby", svg: siGatsby.svg, hex: siGatsby.hex, file: "gatsby-ssr.js" },
];

export function getSnippet(fw: FrameworkId, scriptUrl: string): string {
  const snippets: Record<FrameworkId, string> = {
    html: `<!-- Add to <head> -->\n<script src="${scriptUrl}"></script>`,
    react: `<!-- Add to public/index.html <head> -->\n<script src="${scriptUrl}"></script>`,
    nextjs: `// app/layout.tsx
import Script from "next/script";

// In <head>:
<Script src="${scriptUrl}" strategy="beforeInteractive" />`,
    vue: `<!-- Add to index.html <head> -->\n<script src="${scriptUrl}"></script>`,
    nuxt: `// nuxt.config.ts
export default defineNuxtConfig({
  app: {
    head: {
      script: [{ src: "${scriptUrl}" }]
    }
  }
})`,
    svelte: `<!-- src/app.html <head> -->\n<script src="${scriptUrl}"></script>`,
    astro: `<!-- src/layouts/Layout.astro <head> -->\n<script src="${scriptUrl}"></script>`,
    remix: `// app/root.tsx
import { Links, Meta, Scripts } from "@remix-run/react";

// In <head>:
<script src="${scriptUrl}" />`,
    angular: `<!-- src/index.html <head> -->\n<script src="${scriptUrl}"></script>`,
    gatsby: `// gatsby-ssr.js
export const onRenderBody = ({ setHeadComponents }) => {
  setHeadComponents([<script key="switchy" src="${scriptUrl}" />]);
};`,
  };
  
  return snippets[fw];
}

export interface AiPromptContext {
  projectName: string;
  projectId: string;
  publicKey: string;
  scriptUrl: string;
  appUrl: string;
}

const FRAMEWORK_PROMPT_META: Record<
  FrameworkId,
  { lang: string; instructions: string; verify: string }
> = {
  html: {
    lang: "html",
    instructions: `- Find the main HTML entry file (e.g. \`index.html\`).
- Insert the Switchy \`<script>\` tag inside \`<head>\` just before \`</head>\`.
- Do NOT remove or alter existing \`<meta>\`, \`<title>\`, stylesheet, or script tags.`,
    verify: `- Confirm the Switchy \`<script>\` tag appears once inside \`<head>\` in \`index.html\`.
- Open the page and verify zero console errors and that \`switchy.js\` loads with HTTP 200.`,
  },
  react: {
    lang: "html",
    instructions: `- Detect whether this React app uses Vite (\`index.html\` at root) or Create React App (\`public/index.html\`).
- Add the Switchy \`<script>\` tag inside \`<head>\` without removing existing meta tags, title, or root mount element (\`<div id="root">\`).`,
    verify: `- Confirm the Switchy \`<script>\` tag appears once in the entry \`<head>\`.
- Run the project build/typecheck command (\`npm run build\`) to verify zero errors.`,
  },
  nextjs: {
    lang: "tsx",
    instructions: `- Detect whether this Next.js repo uses **App Router** (\`app/layout.tsx\` or \`src/app/layout.tsx\`) or **Pages Router** (\`pages/_document.tsx\` or \`src/pages/_document.tsx\`).
- Add \`import Script from "next/script";\` at the top of the root layout/document file.
- Render \`<Script id="switchy-mode" src="..." strategy="beforeInteractive" />\` inside \`<head>\` (App Router: in \`RootLayout\` inside \`<head>\` or directly under \`<html>\`; Pages Router: inside \`<Head>\` in \`pages/_document.tsx\`).
- Do NOT add a raw \`<script>\` tag to an \`index.html\` file — Next.js does NOT use static \`index.html\`.
- Preserve all existing fonts, metadata, CSS imports, and providers.`,
    verify: `- Confirm \`next/script\` is imported and \`<Script strategy="beforeInteractive" ... />\` is rendered once in the Next.js root layout/document (\`app/layout.tsx\` / \`src/app/layout.tsx\` / \`pages/_document.tsx\`).
- Run \`npm run build\` (or \`npx tsc --noEmit\`) to confirm zero TypeScript or Next.js build errors.`,
  },
  vue: {
    lang: "html",
    instructions: `- Locate \`index.html\` (Vite) or \`public/index.html\` (Vue CLI).
- Add the Switchy \`<script>\` tag inside \`<head>\` without modifying the \`#app\` mount node or module entry scripts.`,
    verify: `- Confirm the Switchy \`<script>\` tag appears once in \`<head>\`.
- Run \`npm run build\` to confirm zero errors.`,
  },
  nuxt: {
    lang: "ts",
    instructions: `- Open \`nuxt.config.ts\` (or \`nuxt.config.js\`).
- Merge \`{ src: "..." }\` into \`app.head.script\` while preserving every existing property inside \`app.head\` (meta, link, title, etc.).`,
    verify: `- Confirm \`nuxt.config.ts\` exports valid config containing the Switchy script entry inside \`app.head.script\`.
- Run \`npm run build\` (or \`npx nuxi prepare\`) to confirm zero errors.`,
  },
  svelte: {
    lang: "html",
    instructions: `- Open \`src/app.html\`.
- Add the Switchy \`<script>\` tag inside \`<head>\` alongside \`%sveltekit.head%\` without altering \`%sveltekit.body%\`.`,
    verify: `- Confirm the Switchy \`<script>\` tag appears once inside \`src/app.html\` \`<head>\`.
- Run \`npm run build\` (or \`npm run check\`) to confirm zero errors.`,
  },
  astro: {
    lang: "astro",
    instructions: `- Locate the shared root layout (typically \`src/layouts/Layout.astro\`).
- Add \`<script is:inline src="..."></script>\` inside \`<head>\` so Astro loads it directly without bundling and every page using the layout inherits mode switching.`,
    verify: `- Confirm the inline external \`<script is:inline>\` tag is present inside the root Astro layout \`<head>\`.
- Run \`npm run build\` (or \`npx astro check\`) to confirm zero errors.`,
  },
  remix: {
    lang: "tsx",
    instructions: `- Open \`app/root.tsx\`.
- Add the Switchy \`<script src="..." />\` tag inside \`<head>\` alongside \`<Meta />\` and \`<Links />\`.
- Do NOT alter \`<Outlet />\`, \`<Scripts />\`, or \`<ScrollRestoration />\`.`,
    verify: `- Confirm the Switchy \`<script>\` tag is rendered once inside \`app/root.tsx\` \`<head>\`.
- Run \`npm run build\` (or \`npx tsc --noEmit\`) to confirm zero TypeScript/build errors.`,
  },
  angular: {
    lang: "html",
    instructions: `- Open \`src/index.html\`.
- Add the Switchy \`<script>\` tag inside \`<head>\` without altering \`<base href="/">\` or \`<app-root>\`.`,
    verify: `- Confirm the Switchy \`<script>\` tag appears once inside \`src/index.html\` \`<head>\`.
- Run \`npm run build\` to confirm zero Angular build errors.`,
  },
  gatsby: {
    lang: "js",
    instructions: `- Open \`gatsby-ssr.js\` at the project root (create it if missing).
- Export \`onRenderBody\` and include \`<script key="switchy" src="..." />\` in \`setHeadComponents([...])\`. Preserve any existing \`onRenderBody\` logic.`,
    verify: `- Confirm \`gatsby-ssr.js\` exports \`onRenderBody\` with the Switchy \`<script key="switchy" ... />\` element.
- Run \`npm run build\` to confirm zero Gatsby build errors.`,
  },
};

/**
 * Generates a dynamic, execution-ready AI prompt for installing Switchy real-time mode
 * switching in the selected framework — optimized for Cursor, Claude Code, ChatGPT,
 * Antigravity, Windsurf, GitHub Copilot, v0, Bolt, and Lovable.
 */
export function getAiPrompt(fw: FrameworkId, ctx: AiPromptContext): string {
  const framework = frameworks.find((f) => f.id === fw)!;
  const snippet = getSnippet(fw, ctx.scriptUrl);
  const meta = FRAMEWORK_PROMPT_META[fw];

  return `Install **Switchy real-time mode switching** (Live, Maintenance, Offline, Custom overlays) in this **${framework.label}** project ("${ctx.projectName}").

## Target Setup
- Framework: **${framework.label}**
- Target file: \`${framework.file}\`
- Project ID: \`${ctx.projectId}\`
- Public Key: \`${ctx.publicKey}\`
- Script URL: \`${ctx.scriptUrl}\`
- Switchy Origin: \`${ctx.appUrl}\`

## Exact Code to Add (${framework.label})
\`\`\`${meta.lang}
${snippet}
\`\`\`

## Execution Rules
${meta.instructions}
- If a Switchy script tag already exists, update its \`src\` in place instead of adding a duplicate.
- Make the smallest possible edit. Do NOT touch unrelated files, routes, styling, or business logic.

## Verification
${meta.verify}
- Reply with the exact file path you updated so I can click **Check connection** in Switchy.`;
}
