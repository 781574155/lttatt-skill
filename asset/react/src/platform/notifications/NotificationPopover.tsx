import { Popover } from "@base-ui/react/popover";
import { cn } from "cn";
import { Bell } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function NotificationPopover({
  children,
  hasUnread = false,
}: Readonly<{ children: ReactNode; hasUnread?: boolean }>) {
  return (
    <>
      <Popover.Trigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative focus-visible:ring-2 focus-visible:ring-ring"
            title="消息通知"
          />
        }
      >
        <Bell className="size-5" />
        <span className="sr-only">{hasUnread ? "消息通知，有未读消息" : "消息通知"}</span>
        {hasUnread && <span className="pointer-events-none absolute top-1 right-1 size-2 rounded-full bg-destructive" />}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={12} className="z-40">
          <Popover.Popup
            initialFocus={false}
            className="w-88 rounded-2xl border border-border bg-popover text-popover-foreground shadow-popover outline-none"
          >
            <Popover.Title className="sr-only">消息通知</Popover.Title>
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </>
  );
}

export function NotificationStatus({ children, error = false }: Readonly<{ children: ReactNode; error?: boolean }>) {
  return (
    <NotificationPopover>
      <p className={cn("p-5 text-center text-sm", error ? "text-destructive" : "text-muted-foreground")}>{children}</p>
    </NotificationPopover>
  );
}
