"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type NavLink = {
  label: string;
  href: string;
};

type NavbarProps = {
  links: NavLink[];
  onLogoClick?: () => void;
};

export default function Navbar({ links, onLogoClick }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogoClick = () => {
    if (pathname === "/") {
      // If already on home page, trigger animation
      onLogoClick?.();
    } else {
      // Navigate to home page (which will trigger animation automatically)
      router.push("/");
    }
  };

  return (
  <header className="relative z-50 w-full shrink-0 bg-[#301728]">
    <nav className="relative flex w-full flex-col items-center gap-4 px-6 py-2 text-[14px] font-[Georgia] font-semibold uppercase tracking-[0.05em] text-white/85 md:flex-row md:items-center md:justify-between md:gap-8 md:px-12 md:py-5">
      {/* FIG wordmark (replaces the circle logo) */}
      <button
        type="button"
        aria-label="Home"
        onClick={handleLogoClick}
        className="relative z-50 cursor-pointer text-2xl font-black tracking-[0.2em] text-white transition hover:text-[#F6E7A6] md:text-3xl"
      >
        FIG
      </button>

      {/* Navigation links, pushed to the right on desktop */}
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 md:justify-end">
        {links.map((link) => {
          const isActive =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.label}
              href={link.href}
              style={{ cursor: "pointer" }}
              className={`relative z-50 transition ${
                isActive
                  ? "border-b border-[#F6E7A6] text-[#F6E7A6]"
                  : "border-b border-transparent hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  </header>
);
}
