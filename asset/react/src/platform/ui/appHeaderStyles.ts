import { cn } from "cn";

export const GLASS_SURFACE_CLASS =
  "rounded-full border-foreground/16 border-t-foreground/32 bg-background/20 bg-linear-to-br from-foreground/18 via-foreground/4 to-foreground/10 bg-clip-padding shadow-sm backdrop-blur-md backdrop-saturate-150";

export const APP_HEADER_BUTTON_CLASS = cn(
  GLASS_SURFACE_CLASS,
  "border bg-foreground/6 text-foreground hover:border-foreground/19 hover:border-t-foreground/36 hover:bg-foreground/9 active:bg-foreground/12 aria-expanded:bg-foreground/10",
);
