import { Popover } from "@base-ui/react/popover";
import { lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { NOTIFY_USER_PERMISSION } from "../auth/permissions";
import type { NotificationFeedProps } from "./NotificationFeed";
import { NotificationPopover, NotificationStatus } from "./NotificationPopover";

const NotificationFeed = lazy(() => import("./NotificationFeed"));

type NotificationButtonProps = Omit<NotificationFeedProps, "subject"> & {
  auth: {
    user: { profile: { sub: string } } | null;
    pending: boolean;
    hasPermission: (permission: string) => boolean;
    hasTokenPermission: (permission: string) => boolean;
  };
  authorizePermission: (permission: string) => void;
};

function NotificationPanel({ auth, authorizePermission, config, inboxResource }: Readonly<NotificationButtonProps>) {
  if (!auth.user || !auth.hasPermission(NOTIFY_USER_PERMISSION)) {
    return <NotificationStatus>当前账号没有查看通知的权限</NotificationStatus>;
  }

  if (!auth.hasTokenPermission(NOTIFY_USER_PERMISSION)) {
    return (
      <NotificationPopover>
        <div className="flex justify-center p-5">
          <Button
            variant="ghost"
            className="border-border bg-background focus-visible:ring-2 focus-visible:ring-ring"
            disabled={auth.pending}
            onClick={() => authorizePermission(NOTIFY_USER_PERMISSION)}
          >
            授权查看通知
          </Button>
        </div>
      </NotificationPopover>
    );
  }

  const subject = auth.user.profile.sub;
  return (
    <Suspense fallback={<NotificationStatus>正在加载通知…</NotificationStatus>}>
      <NotificationFeed key={subject} subject={subject} config={config} inboxResource={inboxResource} />
    </Suspense>
  );
}

export default function NotificationButton(props: Readonly<NotificationButtonProps>) {
  return (
    <Popover.Root>
      <NotificationPanel {...props} />
    </Popover.Root>
  );
}
