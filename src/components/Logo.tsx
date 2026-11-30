import type { ImgHTMLAttributes } from "react";

export interface LogoProps {
  showBadge?: boolean;
  alt?: string;
  href?: string;
  asLink?: boolean;
  className?: string;
  imgClassName?: string;
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "className">;
}

const DEFAULT_LOGO_SRC =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAQtgYs-R3Hq7dH6c26sa6iK1OCxUWfRqwKcTOcnDJo-P7ADRbKnmyeH1-ll-PnB6_UMIH2tCbAHnsDBh2yGcMmBxBDGDE_-PxNFt8g4pIsFZx5zsSqYJXWu3vsCxvDPl-lhk384RkbZT8IWLGdIutHhZDPGTVwlQiArPHqBJQaS42lsJezC16QXE8At0YQOsHvZJfbsQvnj4lYOPC2lw1Q8DXPnSyLK-eaMc6bY0s";

export function Logo({
  showBadge = true,
  alt = "Sanad Logo",
  href = "/",
  asLink = true,
  className = "",
  imgClassName = "",
  imgProps,
}: LogoProps) {
  const content = (
    <>
      <img
        src={DEFAULT_LOGO_SRC}
        alt={alt}
        className={`w-14 h-14 object-contain rounded-lg ${imgClassName}`.trim()}
        {...imgProps}
      />

      {showBadge && (
        <span className="absolute top-1 right-1 flex h-3 w-3" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary-soft opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
        </span>
      )}
    </>
  );

  if (!asLink) {
    return (
      <span
        className={`relative inline-flex items-center justify-center p-2 rounded-xl bg-surface-secondary shadow-sm ${className}`.trim()}
      >
        {content}
      </span>
    );
  }

  return (
    <a
      href={href}
      aria-label={alt}
      className={`group relative inline-flex items-center justify-center p-2 rounded-xl bg-surface-secondary shadow-sm transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`.trim()}
    >
      {content}
    </a>
  );
}

export default Logo;