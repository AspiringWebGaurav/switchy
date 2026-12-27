"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Key, Search, X, Loader2, AlertCircle, Sparkles, Globe, Eye, EyeOff, ChevronDown } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { frameworks, getSnippet, getAiPrompt, type FrameworkId } from "@/config/frameworks";
import { FrameworkIcon } from "@/components/ui/framework-icon";
import { useSmartSearch } from "@/hooks/use-smart-search";

interface Project {
  id: string;
  name: string;
  publicKey: string;
  mode: string;
  enabled?: boolean;
  detected?: boolean;
}

interface ProjectKeysProps {
  project: Project;
}

export function ProjectKeys({ project }: ProjectKeysProps) {
  const [appUrl, setAppUrl] = useState("");
  const [framework, setFramework] = useState<FrameworkId>("html");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [showScriptSection, setShowScriptSection] = useState(false);
  const [showApiSnippet, setShowApiSnippet] = useState(false);

  const frameworkLabels = useMemo(() => frameworks.map(f => f.label), []);
  const search = useSmartSearch({
    items: frameworkLabels,
    debounceMs: 150,
    maxSuggestions: 5,
  });

  const handleSelectSuggestion = useCallback((suggestion: string) => {
    search.selectSuggestion(suggestion);
    setShowSuggestions(false);
    const matchingFw = frameworks.find(f => f.label.toLowerCase() === suggestion.toLowerCase());
    if (matchingFw) {
      setFramework(matchingFw.id);
    }
  }, [search]);

  const handleResetSearch = useCallback(() => {
    search.reset();
    setShowSuggestions(false);
  }, [search]);

  const filteredFrameworks = useMemo(() => {
    if (!search.query.trim()) return frameworks;
    if (search.results.matches.length > 0) {
      const matchedLabels = new Set(search.results.matches.map(m => m.item.toLowerCase()));
      return frameworks.filter(fw => matchedLabels.has(fw.label.toLowerCase()));
    }
    return frameworks.filter(fw => 
      fw.label.toLowerCase().includes(search.query.toLowerCase())
    );
  }, [search.query, search.results.matches]);

  const connectionState = project.enabled === true
    ? "connected"
    : project.enabled === false
    ? "disconnected"
    : project.detected
    ? "detected"
    : "waiting";

  useEffect(() => {
    const t = setTimeout(() => setAppUrl(window.location.origin), 0);
    return () => clearTimeout(t);
  }, []);

  const maskedKey = "pk_" + "•".repeat(20);
  const activeKeyForDisplay = showKey ? project.publicKey : maskedKey;

  const displayScriptUrl = `${appUrl}/switchy.js?key=${activeKeyForDisplay}&project=${project.id}`;
  const realScriptUrl = `${appUrl}/switchy.js?key=${project.publicKey}&project=${project.id}`;
  const apiEndpoint = `${appUrl}/api/v1/decide?projectId=${project.id}&key=${activeKeyForDisplay}`;
  const realApiEndpoint = `${appUrl}/api/v1/decide?projectId=${project.id}&key=${project.publicKey}`;
  const currentFramework = frameworks.find(f => f.id === framework)!;
  const currentSnippet = getSnippet(framework, displayScriptUrl);
  const realSnippet = getSnippet(framework, realScriptUrl);
  const aiPrompt = getAiPrompt(framework, {
    projectName: project.name,
    projectId: project.id,
    publicKey: project.publicKey,
    scriptUrl: realScriptUrl,
    appUrl,
  });

  const apiSnippet = `// .env
SWITCHY_API_URL="${appUrl}"
SWITCHY_PROJECT_ID="${project.id}"
SWITCHY_PUBLIC_KEY="${activeKeyForDisplay}"

// fetch-mode.js
const res = await fetch(
  \`\${process.env.SWITCHY_API_URL}/api/v1/decide?projectId=\${encodeURIComponent(process.env.SWITCHY_PROJECT_ID)}&key=\${encodeURIComponent(process.env.SWITCHY_PUBLIC_KEY)}\`
);
const { data } = await res.json();
const mode = data?.mode;
// current mode: "${project.mode}"

switch (mode) {
  case "${project.mode}":
    // active — handle current mode
    break;
  default:
    // fallback for any other mode
    break;
}`;

  const realApiSnippet = `// .env
SWITCHY_API_URL="${appUrl}"
SWITCHY_PROJECT_ID="${project.id}"
SWITCHY_PUBLIC_KEY="${project.publicKey}"

// fetch-mode.js
const res = await fetch(
  \`\${process.env.SWITCHY_API_URL}/api/v1/decide?projectId=\${encodeURIComponent(process.env.SWITCHY_PROJECT_ID)}&key=\${encodeURIComponent(process.env.SWITCHY_PUBLIC_KEY)}\`
);
const { data } = await res.json();
const mode = data?.mode;
// current mode: "${project.mode}"

switch (mode) {
  case "${project.mode}":
    // active — handle current mode
    break;
  default:
    // fallback for any other mode
    break;
}`;

  return (
    <div className="flex flex-col gap-4">
      {/* Public Key */}
      <div className="rounded-xl border border-zinc-200 bg-white">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100">
              <Key size={18} className="text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">Public Key</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <code className={`text-sm font-mono transition-all ${showKey ? "text-zinc-700" : "text-zinc-500 font-semibold tracking-wider"}`}>
                  {activeKeyForDisplay}
                </code>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              aria-label={showKey ? "Hide public key" : "Show public key"}
              title={showKey ? "Hide public key" : "Show public key"}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
            >
              {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
              <span>{showKey ? "Hide" : "Reveal"}</span>
            </button>
            <CopyButton value={project.publicKey} variant="outline" />
          </div>
        </div>
      </div>

      {/* Script Snippet — collapsible single-line header */}
      <div className="rounded-[16px] border border-zinc-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <button
            type="button"
            onClick={() => setShowScriptSection((prev) => !prev)}
            aria-expanded={showScriptSection}
            aria-controls="script-snippet-body"
            className="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--bjork-accent,#6366f1)] rounded-[9px]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100">
              <Code2 size={16} className="text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-zinc-900">Script Snippet</h3>
                <span className="rounded-[6px] bg-zinc-100 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-zinc-600">
                  {currentFramework.label}
                </span>
                <span className="hidden truncate text-[11.5px] text-zinc-400 sm:inline">
                  {currentFramework.file}
                </span>
              </div>
            </div>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`shrink-0 text-zinc-400 transition-transform duration-200 group-hover:text-zinc-700 ${
                showScriptSection ? "rotate-180" : ""
              }`}
            />
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge
              variant={connectionState === "connected" ? "success" : "neutral"}
              label={connectionState === "connected" ? "Connected" : "Not Connected"}
            />
            <CopyButton value={aiPrompt} label="Copy AI prompt for mode install" variant="outline" />
            <CopyButton value={realSnippet} variant="outline" />
          </div>
        </div>
        <AnimatePresence initial={false}>
          {showScriptSection && (
            <motion.div
              id="script-snippet-body"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden border-t border-zinc-100"
            >
              <div className="p-3.5 flex flex-col gap-2.5">
                {/* Search + Framework selector */}
                <div className="relative">
                  <div className="relative">
                    {search.isSearching ? (
                      <Loader2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500 animate-spin" />
                    ) : (
                      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                    )}
                    <input
                      type="text"
                      placeholder="Search framework..."
                      value={search.query}
                      onChange={(e) => search.setQuery(e.target.value)}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      className={`w-full pl-9 pr-9 py-1.5 text-[13px] rounded-lg border bg-zinc-50 focus:bg-white outline-none transition-all ${
                        !search.results.isSupported && search.query.trim()
                          ? "border-amber-300 focus:border-amber-400 focus:ring-1 focus:ring-amber-200"
                          : "border-zinc-200 focus:border-indigo-300 focus:ring-1 focus:ring-indigo-200"
                      }`}
                    />
                    {search.query && (
                      <button
                        type="button"
                        onClick={handleResetSearch}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <AnimatePresence>
                    {showSuggestions && search.suggestions.length > 0 && search.query.trim() && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="absolute z-20 top-full left-0 right-0 mt-1 bg-white rounded-lg border border-zinc-200 shadow-lg overflow-hidden"
                      >
                        {search.suggestions.map((suggestion, idx) => {
                          const fw = frameworks.find(f => f.label === suggestion);
                          return (
                            <button
                              type="button"
                              key={suggestion}
                              onClick={() => handleSelectSuggestion(suggestion)}
                              className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left hover:bg-indigo-50 transition-colors ${
                                idx === 0 ? "bg-zinc-50" : ""
                              }`}
                            >
                              {fw && <FrameworkIcon svg={fw.svg} hex={fw.hex} size={16} />}
                              <span className="font-medium text-zinc-800">{suggestion}</span>
                              {idx === 0 && (
                                <span className="ml-auto text-xs text-indigo-500 font-medium">Best match</span>
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <AnimatePresence>
                    {search.results.message && search.query.trim() && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-1.5"
                      >
                        <div className={`flex items-start gap-2 px-3 py-2 rounded-lg text-xs ${
                          search.results.isSupported ? "bg-indigo-50 text-indigo-700" : "bg-amber-50 text-amber-700"
                        }`}>
                          {search.results.isSupported ? (
                            <Sparkles size={14} className="shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle size={14} className="shrink-0 mt-0.5" />
                          )}
                          <p className="flex-1">{search.results.message}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="hide-scrollbar flex gap-1 overflow-x-auto p-1 bg-zinc-100 rounded-lg shrink-0">
                  {filteredFrameworks.map((fw) => (
                    <button
                      type="button"
                      key={fw.id}
                      onClick={() => setFramework(fw.id)}
                      className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${
                        framework === fw.id ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
                      }`}
                    >
                      <FrameworkIcon svg={fw.svg} hex={fw.hex} size={15} />
                      <span>{fw.label}</span>
                    </button>
                  ))}
                </div>

                {/* Code */}
                <div className="relative rounded-lg border border-zinc-200 bg-zinc-50">
                  <pre className="p-3 pr-20 text-[12.5px] font-mono text-zinc-700 leading-relaxed whitespace-pre-wrap break-all max-h-[160px] overflow-y-auto">
                    {currentSnippet}
                  </pre>
                  <div className="absolute top-2 right-2">
                    <CopyButton value={realSnippet} variant="outline" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* API Endpoint */}
      <div className="rounded-[16px] border border-zinc-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-zinc-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100">
              <Globe size={18} className="text-emerald-600" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-zinc-900">API Endpoint</h3>
              <p className="text-xs text-zinc-500">REST API for server-side integration</p>
            </div>
          </div>
          <CopyButton value={realApiEndpoint} variant="outline" />
        </div>
        <div className="p-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setShowApiSnippet((prev) => !prev)}
            aria-expanded={showApiSnippet}
            aria-controls="api-endpoint-snippet"
            className="group flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] border border-zinc-200 bg-zinc-50 p-3 text-left transition-all duration-150 hover:border-[color:var(--bjork-border-strong,#d4d4d8)] hover:bg-[var(--bjork-surface-hover,#f4f4f5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--bjork-accent,#6366f1)]"
          >
            <span className="shrink-0 rounded-[6px] bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
              GET
            </span>
            <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-zinc-700">
              {apiEndpoint}
            </code>
            <span className="hidden shrink-0 text-[11.5px] font-medium text-zinc-500 transition-colors group-hover:text-zinc-700 sm:inline">
              {showApiSnippet ? "Hide snippet" : "Show snippet"}
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`shrink-0 text-zinc-400 transition-transform duration-200 group-hover:text-zinc-700 ${
                showApiSnippet ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {showApiSnippet && (
              <motion.div
                id="api-endpoint-snippet"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="relative rounded-[11px] border border-zinc-200 bg-zinc-50">
                  <pre className="overflow-x-auto whitespace-pre-wrap break-all p-4 pr-20 font-mono text-[13px] leading-relaxed text-zinc-700">
                    {apiSnippet}
                  </pre>
                  <div className="absolute right-2.5 top-2.5">
                    <CopyButton value={realApiSnippet} variant="outline" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
