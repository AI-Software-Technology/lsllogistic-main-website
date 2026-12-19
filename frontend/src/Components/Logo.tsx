import { Link } from "react-router-dom";
import { LSL_LOGO_URL } from "@/Assets/branding";

interface LogoProps {
  dark?: boolean;
  compact?: boolean;
  drawer?: boolean;
  onNavigate?: () => void;
}

export default function Logo({
  dark = false,
  compact = false,
  drawer = false,
  onNavigate,
}: LogoProps) {
  const imageSizeClass = drawer
    ? "h-10 w-auto max-w-[160px]"
    : dark
      ? "h-11 w-auto"
      : compact
        ? "h-10 w-auto sm:h-12 md:h-14"
        : "h-11 w-auto sm:h-14 md:h-16 lg:h-[72px]";

  const containerClass = drawer
    ? "inline-flex items-center justify-center rounded-md bg-white px-2.5 py-1.5 shadow-sm"
    : dark
      ? "inline-flex items-center justify-center rounded-md bg-white px-3 py-2 shadow-sm"
      : compact
        ? "inline-flex items-center justify-center rounded-md bg-white/95 px-2 py-1 shadow-sm ring-1 ring-foreground-950/5"
        : "inline-flex items-center justify-center rounded-md bg-white/95 px-2 py-1 sm:px-2.5 shadow-sm ring-1 ring-foreground-950/5";

  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="inline-flex max-w-full shrink-0 items-center whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
      aria-label="LSL Logistics Network — Home"
    >
      <span className={containerClass}>
        <img
          src={LSL_LOGO_URL}
          alt="LSL Logistics Network logo"
          width={720}
          height={250}
          decoding="async"
          className={`block shrink-0 object-contain ${imageSizeClass}`}
        />
      </span>
    </Link>
  );
}
