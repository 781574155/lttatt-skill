import { cn } from "cn";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type AppHeaderProps = {
  homeUrl?: string;
  homeTabIndex?: number;
  logoSrc?: string;
  logoAlt?: string;
  homeContent?: ReactNode;
  navigation?: ReactNode;
  actions: ReactNode;
  className?: string;
};

export default function AppHeader({
  homeUrl,
  homeTabIndex,
  logoSrc = "/nassa-logo.png",
  logoAlt = "Nassa 首页",
  homeContent,
  navigation,
  actions,
  className,
}: Readonly<AppHeaderProps>) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 bg-background/80 px-8 backdrop-blur-lg",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-10">
        {homeUrl && (
          <Link
            to={homeUrl}
            tabIndex={homeTabIndex}
            className="flex shrink-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {homeContent ?? (
              <img
                src={logoSrc}
                alt={logoAlt}
                width={2180}
                height={500}
                className="block h-auto max-h-10.5 w-33 object-contain"
              />
            )}
          </Link>
        )}
        {navigation}
      </div>
      {actions}
    </header>
  );
}
