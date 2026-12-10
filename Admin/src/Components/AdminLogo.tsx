import { LSL_LOGO_URL } from "@/Assets/branding";

interface AdminLogoProps {
  onNavigate?: () => void;
}

export default function AdminLogo({ onNavigate }: AdminLogoProps) {
  return (
    <a
      href="/"
      onClick={onNavigate}
      className="flex items-center whitespace-nowrap"
      aria-label="LSL Logistics Network — Home"
    >
      <img
        src={LSL_LOGO_URL}
        alt="LSL Logistics Network logo"
        className="h-11 w-auto rounded-md bg-white object-contain px-2 py-1"
        width="176"
        height="44"
      />
    </a>
  );
}
