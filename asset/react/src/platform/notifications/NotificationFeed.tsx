import { Inbox, Notifications, useCounts } from "@novu/react";
import type { InboxLocalization, NotificationFilter, ReactInboxAppearance } from "@novu/react";
import { inboxDarkTheme } from "@novu/react/themes";
import { useQuery } from "@tanstack/react-query";
import type { QueryKey } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { z } from "zod";
import { NotificationPopover, NotificationStatus } from "./NotificationPopover";

type InboxResource = {
  getReadInboxQueryKey: () => QueryKey;
  readInbox: (options: { signal: AbortSignal; noMessageSuccess: boolean }) => Promise<{ data?: { data?: unknown } }>;
};

export type NotificationFeedProps = {
  config: unknown;
  inboxResource: InboxResource;
  subject: string;
};

const inboxConfigSchema = z.object({ novu: z.object({ backendUrl: z.url(), socketUrl: z.url() }) });

const inboxSignatureSchema = z.object({
  applicationIdentifier: z.string().min(1),
  subscriber: z.string().min(1),
  subscriberHash: z.string().min(1),
});

const unreadFilters: NotificationFilter[] = [{ read: false, archived: false, snoozed: false }];

const localization: InboxLocalization = {
  locale: "zh-CN",
  "inbox.filters.dropdownOptions.unread": "仅看未读",
  "inbox.filters.dropdownOptions.default": "未归档",
  "inbox.filters.dropdownOptions.archived": "已归档",
  "inbox.filters.dropdownOptions.snoozed": "已推迟",
  "inbox.filters.labels.unread": "未读通知",
  "inbox.filters.labels.default": "消息通知",
  "inbox.filters.labels.archived": "已归档",
  "inbox.filters.labels.snoozed": "已推迟",
  "notifications.emptyNotice": "暂无消息",
  "notifications.actions.readAll": "全部标为已读",
  "notifications.actions.archiveAll": "归档全部通知",
  "notifications.actions.archiveRead": "归档已读通知",
  "notifications.newNotifications": ({ notificationCount }) => `${notificationCount} 条新通知`,
  "notification.actions.read.tooltip": "标为已读",
  "notification.actions.unread.tooltip": "标为未读",
  "notification.actions.archive.tooltip": "归档",
  "notification.actions.unarchive.tooltip": "取消归档",
  "notification.actions.snooze.tooltip": "推迟提醒",
  "notification.actions.unsnooze.tooltip": "取消推迟",
  "notification.snoozedUntil": "推迟至",
  "snooze.datePicker.timePickerLabel": "时间",
  "snooze.datePicker.apply": "确定",
  "snooze.datePicker.cancel": "取消",
  "snooze.datePicker.pastDateTooltip": "请选择至少 3 分钟后的时间",
  "snooze.datePicker.noDateSelectedTooltip": "请选择日期",
  "snooze.datePicker.exceedingLimitTooltip": ({ days }) => `最多可推迟 ${days} 天`,
  "snooze.options.anHourFromNow": "一小时后",
  "snooze.options.customTime": "自定义时间…",
  "snooze.options.inOneDay": "明天",
  "snooze.options.inOneWeek": "下周",
};

const notificationMenuClassName =
  "min-w-44! rounded-xl! border! border-border! bg-popover! p-1.5! text-popover-foreground! shadow-popover!";
const notificationMenuItemClassName =
  "min-h-9 w-full cursor-pointer rounded-md! px-2.5! py-2! text-left text-sm! hover:bg-accent! focus-visible:bg-accent!";
const notificationActionButtonClassName =
  "size-6! shrink-0 rounded-md! p-0! text-muted-foreground! hover:bg-foreground/8! hover:text-foreground!";
const notificationActionIconClassName = "block! size-3.5! shrink-0";

const appearance: ReactInboxAppearance = {
  baseTheme: inboxDarkTheme,
  animations: false,
  variables: {
    colorBackground: "var(--popover)",
    colorForeground: "var(--popover-foreground)",
    colorPrimary: "var(--brand, var(--payment-accent))",
    colorNeutral: "var(--muted-foreground)",
    colorRing: "var(--ring)",
    borderRadius: "var(--radius)",
  },
  elements: {
    inboxHeader: "h-12! py-0!",
    inboxStatus__dropdownTrigger: "h-8! w-24! justify-start! gap-1! transition-none!",
    inboxStatus__title: "w-16 shrink-0 text-left text-sm!",
    inboxStatus__dropdownContent: notificationMenuClassName,
    inboxStatus__dropdownItem: notificationMenuItemClassName,
    inboxStatus__dropdownItemLabel: "leading-5!",
    moreActions__dropdownContent: notificationMenuClassName,
    moreActions__dropdownItem: notificationMenuItemClassName,
    moreActions__dropdownItemLabel: "leading-5!",
    notificationListContainer: "z-1 h-84! bg-popover",
    notificationListEmptyNoticeContainer: "min-h-full justify-center",
    notificationList__skeleton:
      "items-center before:text-muted-foreground before:content-['正在加载消息…'] group-has-[[class~='peer/notification-empty']]/notification-feed:hidden!",
    notificationList__skeletonContent: "hidden!",
    notificationListEmptyNoticeOverlay: "hidden!",
    notificationListEmptyNotice: "peer/notification-empty hidden!",
    notification: "gap-2.5! py-3! hover:bg-accent/60!",
    notificationDot: "absolute top-3 left-10 z-1 bg-destructive! ring-2 ring-popover",
    notificationImage: "size-7! shrink-0 opacity-60",
    notificationImageLoadingFallback: "size-7! rounded-full! bg-accent/60",
    notificationContent: "-me-4 grid! min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2! gap-y-1!",
    notificationTextContainer: "contents!",
    notificationSubject: "col-start-1 row-start-1 min-w-0 text-sm! font-semibold! text-foreground!",
    notificationBody: "col-span-full row-start-2 min-w-0 text-copy-13! text-muted-foreground!",
    notificationCustomActions: "col-start-1 row-start-3 self-center",
    notificationDate:
      "col-start-2 row-start-1 max-w-24 flex-wrap justify-end justify-self-end text-right text-xs! leading-5! text-muted-foreground!",
    notificationDefaultActions:
      "static! col-start-2 row-start-3 items-center! self-center justify-self-end gap-1! border-0! bg-transparent! p-0! backdrop-blur-none!",
    notificationRead__button: notificationActionButtonClassName,
    notificationUnread__button: notificationActionButtonClassName,
    notificationArchive__button: notificationActionButtonClassName,
    notificationUnarchive__button: notificationActionButtonClassName,
    notificationSnooze__button: notificationActionButtonClassName,
    notificationUnsnooze__button: notificationActionButtonClassName,
    notificationRead__icon: notificationActionIconClassName,
    notificationUnread__icon: notificationActionIconClassName,
    notificationArchive__icon: notificationActionIconClassName,
    notificationSnooze__icon: notificationActionIconClassName,
    notificationUnsnooze__icon: notificationActionIconClassName,
    notificationPrimaryAction__button:
      "h-6! rounded-md! border-0! bg-foreground/16! px-2! py-0! text-xs! text-foreground! shadow-none! [background-image:none]! before:hidden! after:hidden! hover:bg-foreground/22! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-ring!",
  },
};

function NotificationInbox() {
  const { counts } = useCounts({ filters: unreadFilters });
  const hasUnread = (counts?.[0]?.count ?? 0) > 0;

  return (
    <NotificationPopover hasUnread={hasUnread}>
      <div className="group/notification-feed relative">
        <Notifications />
        <div className="pointer-events-none absolute inset-x-0 top-12 bottom-10 z-2 hidden flex-col items-center justify-center gap-3 text-muted-foreground group-has-[[class~='peer/notification-empty']]/notification-feed:flex">
          <div className="grid size-11 place-items-center rounded-xl border border-border/60 bg-accent/60">
            <Mail className="size-5" />
          </div>
          <p className="text-sm">{localization["notifications.emptyNotice"]}</p>
        </div>
      </div>
    </NotificationPopover>
  );
}

export default function NotificationFeed({ config, inboxResource, subject }: Readonly<NotificationFeedProps>) {
  const inboxConfig = inboxConfigSchema.safeParse(config);
  const signature = useQuery({
    queryKey: [...inboxResource.getReadInboxQueryKey(), { subject }],
    enabled: inboxConfig.success,
    queryFn: async ({ signal }) => {
      const response = await inboxResource.readInbox({ signal, noMessageSuccess: true });
      return inboxSignatureSchema.parse(response.data?.data);
    },
  });

  if (!inboxConfig.success) return <NotificationStatus error>通知服务配置缺失或无效</NotificationStatus>;
  if (signature.isPending) return <NotificationStatus>正在加载通知…</NotificationStatus>;
  if (signature.isError) return <NotificationStatus error>通知加载失败</NotificationStatus>;

  return (
    <Inbox {...signature.data} {...inboxConfig.data.novu} appearance={appearance} localization={localization}>
      <NotificationInbox />
    </Inbox>
  );
}
