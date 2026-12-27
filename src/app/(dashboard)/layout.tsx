import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DM_Serif_Display, JetBrains_Mono } from "next/font/google";
import { verifySession } from "@/lib/services/auth.service";
import { DashboardAuthProvider } from "@/components/dashboard/dashboard-auth-provider";
import "@/components/dashboard/bjork-theme.css";

const bjorkDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-bjork-display",
  display: "swap",
});

const bjorkMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-bjork-mono",
  display: "swap",
});

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await verifySession();

  if (!user) {
    redirect("/login");
  }

  return (
    <DashboardAuthProvider user={user}>
      <div
        className={`bjork-dashboard ${bjorkDisplay.variable} ${bjorkMono.variable} flex min-h-svh flex-1 flex-col md:flex-row bg-[var(--bjork-bg)] text-[color:var(--bjork-text)] overflow-x-clip`}
      >
        {children}
      </div>
    </DashboardAuthProvider>
  );
}
