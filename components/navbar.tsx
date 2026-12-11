"use client";

import Link from "next/link";
import { Heart, LogOut, Search, User } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { toast } from "sonner";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/contexts/auth-context";
import { useAuthDrawer } from "@/contexts/auth-drawer-context";
import { getShortName } from "@/lib/utils";
import { cn } from "@/lib/utils";
import SearchDialog from "@/components/search-dialog";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { useNavOverDark } from "@/components/nav-theme";
import Photo from "@/components/ui/photo";
import logoOnDark from "@/public/assets/el-moore-1.png";
import logoOnLight from "@/public/assets/el-moore.png";

const navItems = [
  { label: "Lobby", path: "/" },
  { label: "Listings", path: "/listings" },
  { label: "ROI Calculator", path: "/calculator" },
  { label: "Blog", path: "/blog" },
  { label: "Helpdesk", path: "/helpdesk" },
  { label: "About Us", path: "/about-us" },
];

const mobileNavItems = [...navItems, { label: "Saved", path: "/saved" }];

/** Routes rendered on the dark forest canvas — the navbar matches them.
 *  (Pages that are only partly dark use useDarkUnderNav instead.) */
const DARK_ROUTES = ["/", "/about-us", "/blog"];
/** Routes whose first section is a full-bleed hero the navbar floats over. */
const HERO_ROUTES = ["/"];


const isActive = (pathname: string, path: string) =>
  path === "/" ? pathname === "/" : pathname.startsWith(path);

export default function Navbar() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Pages that open on a dark section (property detail) report it here.
  const overDark = useNavOverDark();
  const { favorites } = useFavorites();
  const { user, logout } = useAuth();
  const { open: openAuthDrawer } = useAuthDrawer();

  const dark = DARK_ROUTES.includes(pathname) || overDark;
  const overHero = HERO_ROUTES.includes(pathname) && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation (adjusting state during render,
  // not in an effect) and on Escape.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out.");
  };

  const fg = dark || open ? "text-ivory" : "text-forest-900";
  const iconBtn = cn(
    "relative flex size-[min(2.75rem,52px)] items-center justify-center rounded-full transition-[background-color,transform] duration-150 active:scale-95",
    dark || open ? "hover:bg-ivory/10" : "hover:bg-forest-900/6",
  );

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 h-(--nav-h) transition-[background-color,backdrop-filter] duration-500",
          fg,
          overHero
            ? "bg-transparent"
            : dark || open
              ? "glass-forest"
              : "glass-paper",
        )}
      >
        <div className="container relative flex h-full items-center justify-between gap-3 sm:gap-6">
          <Link href="/" className="min-w-0 shrink" aria-label="El-Moore — home">
            {/* Sized for a ~48px-tall slot at 2x, not the 2,000px source. */}
            <Photo
              src={dark || open ? logoOnDark : logoOnLight}
              alt="El-Moore Real Estate"
              width={240}
              quality={82}
              placeholder="empty"
              priority
              className="h-[min(2.5rem,48px)] w-auto"
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = isActive(pathname, item.path);
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative px-3 py-2 text-[min(var(--text-footnote),16px)] tracking-[0.01em] transition-opacity",
                    active ? "opacity-100" : "opacity-65 hover:opacity-100",
                  )}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold"
                      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-haspopup="dialog"
              aria-label="Search properties"
              className={iconBtn}
            >
              <Search className="h-4.5 w-4.5" strokeWidth={1.75} />
            </button>
            <Link
              href="/saved"
              aria-label={`Saved properties${favorites.length ? ` (${favorites.length})` : ""}`}
              className={cn(iconBtn, "hidden sm:flex")}
            >
              <Heart className="h-4.5 w-4.5" strokeWidth={1.75} />
              {favorites.length > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-caption leading-none font-semibold text-forest-950 tabular-nums">
                  {favorites.length}
                </span>
              )}
            </Link>

            <div className="hidden items-center gap-1 pl-2 lg:flex">
              {user ? (
                <>
                  <Link
                    href="/profile"
                    className={cn("pill min-h-[min(2.75rem,52px)] text-[min(var(--text-footnote),16px)]", dark ? "pill-ivory" : "pill-forest")}
                  >
                    <User className="h-3.5 w-3.5" /> {getShortName(user) || "Profile"}
                  </Link>
                  <button
                    onClick={handleLogout}
                    aria-label="Sign out"
                    title="Sign out"
                    className={iconBtn}
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => openAuthDrawer("signin")}
                  className={cn("pill min-h-[min(2.75rem,52px)] text-[min(var(--text-footnote),16px)]", dark ? "pill-ivory" : "pill-forest")}
                >
                  <span>Sign In</span>
                </button>
              )}
            </div>

            {/* Two-line menu glyph — morphs to a cross */}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className={cn(iconBtn, "lg:hidden")}
            >
              <span className="relative block h-3 w-6">
                <span
                  className={cn(
                    "absolute left-0 h-px w-6 bg-current transition-transform duration-300",
                    open ? "top-1/2 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 h-px w-6 bg-current transition-transform duration-300",
                    open ? "top-1/2 -rotate-45" : "top-full",
                  )}
                />
              </span>
            </button>
          </div>

          {/* Hairline under the bar, drawn on load (hidden once it turns to glass) */}
          <motion.span
            aria-hidden
            className={cn(
              "absolute inset-x-4 bottom-0 h-px origin-left sm:inset-x-6 md:inset-x-8",
              dark || open ? "bg-ivory/20" : "bg-forest-900/12",
            )}
            initial={{ transform: "scaleX(0)" }}
            animate={{ transform: `scaleX(${overHero ? 1 : 0})` }}
            transition={{ duration: reduce ? 0 : 1.1, ease: EASE_EDITORIAL }}
          />
        </div>
      </header>

      {/* Mobile menu — a full-screen forest sheet that grows from the menu
          button (top-right) and retreats back into it. */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="theme-dark fixed inset-0 z-40 flex flex-col overflow-y-auto pt-(--nav-h) lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 2.25rem) 2.25rem)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at calc(100% - 2.25rem) 2.25rem)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 2.25rem) 2.25rem)" }}
            transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE_EDITORIAL }}
          >
            <nav aria-label="Mobile" className="container flex flex-1 flex-col justify-center gap-1 py-10">
              {mobileNavItems.map((item, i) => {
                const active = isActive(pathname, item.path);
                return (
                  <div key={item.path} className="overflow-hidden">
                    <motion.div
                      initial={{ transform: `translateY(${reduce ? 0 : 105}%)` }}
                      animate={{ transform: "translateY(0%)" }}
                      transition={{ duration: 0.7, ease: EASE_EDITORIAL, delay: reduce ? 0 : 0.15 + i * 0.05 }}
                    >
                      <Link
                        href={item.path}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "headline flex items-baseline gap-4 py-1.5",
                          active ? "text-ivory" : "text-ivory/60",
                        )}
                      >
                        <span className="label text-caption text-gold">({String(i + 1).padStart(2, "0")})</span>
                        {item.label}
                      </Link>
                    </motion.div>
                  </div>
                );
              })}
            </nav>
            <motion.div
              className="container flex items-center justify-between gap-4 border-t border-hairline py-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduce ? 0 : 0.5 }}
            >
              {user ? (
                <>
                  <Link href="/profile" className="pill pill-ivory">
                    <User className="h-3.5 w-3.5" /> {getShortName(user) || "My Profile"}
                  </Link>
                  <button
                    onClick={() => {
                      setOpen(false);
                      handleLogout();
                    }}
                    className="ui-caps flex min-h-11 items-center gap-2 text-text-2"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setOpen(false);
                    openAuthDrawer("signin");
                  }}
                  className="pill pill-gold w-full"
                >
                  <span>Sign In</span>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
