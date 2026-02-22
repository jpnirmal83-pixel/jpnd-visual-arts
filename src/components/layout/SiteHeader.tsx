"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useEffect, useState } from "react";
import {
  ShoppingBag,
  User,
  Heart,
  Palette,
  LogOut,
  LayoutDashboard,
  CreditCard,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { clsx } from "clsx";
import { ThemeToggleButton } from "../ThemeProvider";
import { useAuth } from "../../app/providers";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse Art" },
  { href: "/artists", label: "Artists" },
  { href: "/payment", label: "Payment" },
];

const CONTACT = {
  emails: ["sample@gmail.com", "sample1@gmail.com"],
  phones: ["4444789222", "5940109777"],
  address: "No:007 rocky garden 01 Street, randy city-123456",
  whatsapp: "https://wa.me/4444789222",
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
  location: "https://maps.google.com/?q=No:007+rocky+garden+01+Street+randy+city-123456",
};

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [contactOpen, setContactOpen] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (contactRef.current && !contactRef.current.contains(e.target as Node)) {
        setContactOpen(false);
      }
    }
    if (contactOpen) document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [contactOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-black/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 via-pink-500 to-amber-400 text-white shadow-sm">
              <Palette className="h-5 w-5" />
            </span>
            <span className="hidden text-sm font-semibold tracking-tight sm:inline">
              JPND Visual Art
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-300 sm:flex">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "transition-colors hover:text-zinc-900 dark:hover:text-white",
                  isActive &&
                    "text-zinc-900 dark:text-white underline underline-offset-4"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="relative" ref={contactRef}>
            <button
              type="button"
              onClick={() => setContactOpen((o) => !o)}
              className="transition-colors hover:text-zinc-900 dark:hover:text-white"
            >
              Contact us
            </button>
            {contactOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-950">
                <div className="space-y-3 text-xs text-zinc-700 dark:text-zinc-300">
                  <div>
                    <p className="mb-1 flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </p>
                    {CONTACT.emails.map((e) => (
                      <a
                        key={e}
                        href={`mailto:${e}`}
                        className="block truncate text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {e}
                      </a>
                    ))}
                  </div>
                  <div>
                    <p className="mb-1 flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                      <Phone className="h-3.5 w-3.5" />
                      Phone
                    </p>
                    {CONTACT.phones.map((p) => (
                      <a
                        key={p}
                        href={`tel:${p}`}
                        className="block text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {p}
                      </a>
                    ))}
                  </div>
                  <div>
                    <p className="mb-1 flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                      <MapPin className="h-3.5 w-3.5" />
                      Address
                    </p>
                    <a
                      href={CONTACT.location}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {CONTACT.address}
                    </a>
                  </div>
                  <div>
                    <p className="mb-2 font-semibold text-zinc-900 dark:text-zinc-100">
                      Follow us
                    </p>
                    <div className="flex gap-3">
                      <a
                        href={CONTACT.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline dark:text-indigo-400"
                        aria-label="Facebook"
                      >
                        Facebook
                      </a>
                      <a
                        href={CONTACT.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline dark:text-indigo-400"
                        aria-label="Instagram"
                      >
                        Instagram
                      </a>
                      <a
                        href={CONTACT.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                        aria-label="WhatsApp"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/payment"
            className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 sm:hidden"
            aria-label="Payment"
          >
            <CreditCard className="h-5 w-5" />
          </Link>
          <Link
            href="/wishlist"
            className="hidden rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 sm:inline-flex"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            href="/cart"
            className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
          </Link>
          {!user ? (
            <Link
              href="/auth/sign-in"
              className="hidden items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900 sm:inline-flex"
            >
              <User className="h-4 w-4" />
              <span>Sign in</span>
            </Link>
          ) : (
            <div className="hidden items-center gap-2 text-xs sm:flex">
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 font-medium text-zinc-800 shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
              >
                <User className="h-4 w-4" />
                <span>Profile</span>
              </Link>
              {user.role !== "customer" && (
                <Link
                  href={
                    user.role === "artist"
                      ? "/dashboard/artist"
                      : "/dashboard/admin"
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700 shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{user.role === "artist" ? "Artist" : "Admin"}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  signOut();
                  router.push("/");
                }}
                className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700 shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          )}
          <ThemeToggleButton />
        </div>
      </div>
    </header>
  );
}

