import type { Metadata } from "next";
import localFont from "next/font/local";
import { Fraunces } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import {
  BASE_OPEN_GRAPH,
  IS_INDEXABLE_DEPLOYMENT,
  SHARE_IMAGE,
  SITE_DESCRIPTION,
  SITE_URL,
} from "@/lib/site";
import Navbar from "@/components/navbar";
import NavigationProgress from "@/components/navigation-progress";
import Footer from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/auth-context";
import { AuthDrawerProvider } from "@/contexts/auth-drawer-context";
import AuthDrawer from "@/components/auth-drawer";
import ReferralTracker from "@/components/referral-tracker";
import SplashScreen from "@/components/splash-screen";
import ChatbotFab from "@/components/chatbot-fab";
import SmoothScroll from "@/components/motion/smooth-scroll";

const axiforma = localFont({
  src: [
    {
      path: "../public/fonts/Axiforma-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Axiforma-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/Axiforma-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  // 700 isn't used anywhere: leaving it out saves a 40KB preload per page.
});

// Variable Fraunces with the optical-size axis: hairlines sharpen
// automatically as display type grows (font-optical-sizing: auto).
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "El-Moore Real Estate | Verified land and property in Lagos & Abuja",
    template: "%s | El-Moore Real Estate",
  },
  description: SITE_DESCRIPTION,
  applicationName: "El-Moore Real Estate",
  alternates: { canonical: "/" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: "/",
    title: "El-Moore Real Estate",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
    title: "El-Moore Real Estate",
    description: SITE_DESCRIPTION,
  },
  formatDetection: { telephone: false },
  // Preview deployments stay out of search results.
  ...(IS_INDEXABLE_DEPLOYMENT
    ? {}
    : { robots: { index: false, follow: false } }),
  // Android Chrome: follow the OS font-size setting (as iOS Dynamic Type does
  // via globals.css) instead of scaling the whole page.
  other: { "text-scale": "scale" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        axiforma.variable,
        fraunces.variable,
        "font-sans",
      )}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col" suppressHydrationWarning>
        <AuthProvider>
          <AuthDrawerProvider>
            <ReferralTracker />
            <SmoothScroll />
            <SplashScreen />
            <Navbar />
            <NavigationProgress />
            {/* The navbar is fixed; pages with a full-bleed hero pull up
                under it with -mt-(--nav-h). */}
            <main className="flex-1 pt-(--nav-h)">{children}</main>
            <Footer />
            <ChatbotFab />
            <AuthDrawer />
            <Toaster />
          </AuthDrawerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
