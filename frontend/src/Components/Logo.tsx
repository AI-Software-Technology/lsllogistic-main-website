import { Link } from "react-router-dom";
import { LSL_LOGO_URL } from "@/Assets/branding";

interface LogoProps {
  dark?: boolean;
  compact?: boolean;
  onNavigate?: () => void;
}

export default function Logo({ dark = false, compact = false, onNavigate }: LogoProps) {
  const imageSizeClass = dark
    ? "h-11 w-auto"
    : compact
      ? "h-12 w-auto sm:h-14 md:h-14"
      : "h-14 w-auto sm:h-16 md:h-16 lg:h-[72px]";

  const containerClass = dark
    ? "inline-flex items-center justify-center rounded-md bg-white px-3 py-2 shadow-sm"
    : compact
      ? "inline-flex items-center justify-center rounded-md bg-white/95 px-2 py-1 shadow-sm ring-1 ring-foreground-950/5 transition-all duration-300"
      : "inline-flex items-center justify-center rounded-md bg-white/95 px-2.5 py-1 shadow-sm ring-1 ring-foreground-950/5 transition-all duration-300";

  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="inline-flex shrink-0 items-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 rounded-md"
      aria-label="LSL Logistics Network — Home"
    >
      <span className={containerClass}>
        <img
          src={LSL_LOGO_URL}
          alt="LSL Logistics Network logo"
          width={720}
          height={250}
          decoding="async"
          className={`block shrink-0 object-contain transition-all duration-300 ${imageSizeClass}`}
        />
      </span>
    </Link>
  );
}
