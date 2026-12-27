import Link from "next/link";
import { SITE_NAME } from "@/config/seo";
import { LogoMark } from "@/components/shared/logo";

const footerLinks = {
  product: [
    { label: "Feature Flags", href: "/feature-flags" },
    { label: "Maintenance Mode", href: "/maintenance-mode" },
    { label: "Real-Time Switching", href: "/real-time-mode-switching" },
    { label: "How It Works", href: "/how-it-works" },
  ],
  resources: [
    { label: "Documentation", href: "/docs" },
    { label: "Feature Flags Guide", href: "/docs/feature-flags" },
    { label: "Mode Switching", href: "/docs/mode-switching" },
    { label: "Architecture", href: "/docs/architecture" },
  ],
  legal: [
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "License", href: "/license" },
  ],
};

export function Footer() {
  return (
    <footer className="relative w-full z-10">
      
      {/* Main Footer */}
      <div className="relative z-10 w-full px-6 lg:px-10 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" aria-label="Switchy Home" className="inline-flex items-center gap-2.5 group">
              <LogoMark tone="dark" className="h-8 w-8 shrink-0 transition-transform group-hover:scale-105" />
              <span className="font-semibold text-lg text-zinc-800">{SITE_NAME}</span>
            </Link>
            <p className="mt-4 text-sm text-zinc-500 leading-relaxed max-w-xs">
              Real-time mode control for your apps. No redeployments needed.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="font-semibold text-zinc-800 text-sm mb-4">Product</h3>
            <ul className="space-y-2.5">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-zinc-500 hover:text-zinc-800 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="font-semibold text-zinc-800 text-sm mb-4">Resources</h3>
            <ul className="space-y-2.5">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-zinc-500 hover:text-zinc-800 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="font-semibold text-zinc-800 text-sm mb-4">Legal</h3>
            <ul className="space-y-2.5">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-zinc-500 hover:text-zinc-800 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA */}
          <div className="col-span-2 md:col-span-2 lg:col-span-1">
            <h3 className="font-semibold text-zinc-800 text-sm mb-4">Get Started</h3>
            <div className="flex flex-col items-start gap-1.5">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                Go to Dashboard
                <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <p className="text-xs text-zinc-400">
                Free to start. No credit card required.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 w-full">
        <div className="w-full px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-zinc-400">
            © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs">
            <Link 
              href="/docs" 
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              Docs
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
