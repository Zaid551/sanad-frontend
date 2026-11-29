import type { ImgHTMLAttributes } from "react";

export interface LogoProps {
  /** إظهار مؤشر النبض أعلى يمين الشعار */
  showBadge?: boolean;
  /** نص بديل للصورة لسهولة الوصول */
  alt?: string;
  /** كلاسات إضافية للحاوية الخارجية */
  className?: string;
  /** كلاسات إضافية لصورة الشعار */
  imgClassName?: string;
  /** خصائص إضافية تُمرر إلى وسم img */
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "className">;
}

const DEFAULT_LOGO_SRC =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAQtgYs-R3Hq7dH6c26sa6iK1OCxUWfRqwKcTOcnDJo-P7ADRbKnmyeH1-ll-PnB6_UMIH2tCbAHnsDBh2yGcMmBxBDGDE_-PxNFt8g4pIsFZx5zsSqYJXWu3vsCxvDPl-lhk384RkbZT8IWLGdIutHhZDPGTVwlQiArPHqBJQaS42lsJezC16QXE8At0YQOsHvZJfbsQvnj4lYOPC2lw1Q8DXPnSyLK-eaMc6bY0s";

export function Logo({
  showBadge = true,
  alt = "Sanad Logo",
  className = "",
  imgClassName = "",
  imgProps,
}: LogoProps) {
  return (
    <div
      className={`relative flex items-center justify-center p-2 rounded-xl bg-surface-secondary shadow-sm ${className}`.trim()}
    >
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
    </div>
  );
}

export default Logo;
