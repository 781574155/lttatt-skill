import { ScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "cn";
import type { ComponentProps, ReactNode, Ref } from "react";
import AppHeader from "./AppHeader";
import { GLASS_SURFACE_CLASS } from "./appHeaderStyles";

type AppLayoutSidebar =
  | { placement?: "floating"; children: ReactNode; inert?: boolean; label?: string }
  | { placement: "docked"; children: ReactNode };

type AppLayoutProps = {
  header: ComponentProps<typeof AppHeader>;
  sidebar?: AppLayoutSidebar;
  background?: ReactNode;
  afterHeader?: ReactNode;
  children: ReactNode;
  className?: string;
  scroll?: "viewport" | "document";
  viewportRef?: Ref<HTMLDivElement>;
  viewportClassName?: string;
};

const SIDEBAR_CLASS = cn(
  GLASS_SURFACE_CLASS,
  "fixed top-1/2 left-3 z-20 flex w-15 -translate-y-1/2 flex-col gap-1 border p-1.5",
);

export default function AppLayout({
  header,
  sidebar,
  background,
  afterHeader,
  children,
  className,
  scroll = "viewport",
  viewportRef,
  viewportClassName,
}: Readonly<AppLayoutProps>) {
  const contentClassName = cn("relative flex min-h-dvh flex-col bg-background text-foreground", className);
  const page = (
    <>
      <AppHeader {...header} />
      {afterHeader}
      {sidebar && sidebar.placement !== "docked" && (
        <nav inert={sidebar.inert} aria-label={sidebar.label} className={SIDEBAR_CLASS}>
          {sidebar.children}
        </nav>
      )}
      {children}
    </>
  );
  const content = (
    <>
      {background}
      {sidebar?.placement === "docked" ? (
        <div className="flex flex-1">
          {sidebar.children}
          <div className="min-w-0 flex-1">{page}</div>
        </div>
      ) : (
        page
      )}
    </>
  );

  if (scroll === "document") return <div className={contentClassName}>{content}</div>;

  return (
    <ScrollArea.Root className="relative h-dvh">
      <ScrollArea.Viewport ref={viewportRef} className={cn("size-full", viewportClassName)}>
        <ScrollArea.Content className={contentClassName}>{content}</ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className="group z-30 w-1.5 opacity-0 transition-opacity duration-200 hover:opacity-100 active:opacity-100 data-scrolling:opacity-100">
        <ScrollArea.Thumb className="w-full rounded-full bg-foreground/24 group-hover:bg-foreground/38" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
