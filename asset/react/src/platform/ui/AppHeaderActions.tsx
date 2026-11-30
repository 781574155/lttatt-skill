import { cn } from "cn";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { APP_HEADER_BUTTON_CLASS } from "./appHeaderStyles";

type HelpLinks = {
  communityUrl?: string;
  showCommunity?: boolean;
  onUnavailable: () => void;
};

type AppHeaderActionsProps = {
  help?: HelpLinks;
  notification?: ReactNode;
  credits?: ReactNode;
  accountMenu?: ReactNode;
  inert?: boolean;
};

const HELP_BUTTON_CLASS = cn(APP_HEADER_BUTTON_CLASS, "h-8 px-3");

function AppHeaderHelpLinks({ communityUrl, showCommunity = true, onUnavailable }: Readonly<HelpLinks>) {
  return (
    <div className="flex items-center gap-2">
      {showCommunity && (
        <Button
          variant="secondary"
          className={HELP_BUTTON_CLASS}
          render={communityUrl ? <a href={communityUrl} target="_blank" rel="noopener noreferrer" /> : undefined}
          nativeButton={!communityUrl}
          onClick={communityUrl ? undefined : onUnavailable}
        >
          社区
        </Button>
      )}
      <Button variant="secondary" className={HELP_BUTTON_CLASS} onClick={onUnavailable}>
        使用手册
      </Button>
    </div>
  );
}

export default function AppHeaderActions({
  help,
  notification,
  credits,
  accountMenu,
  inert,
}: Readonly<AppHeaderActionsProps>) {
  return (
    <div inert={inert} className="flex shrink-0 items-center gap-4">
      {help && <AppHeaderHelpLinks {...help} />}
      {notification}
      {credits}
      {accountMenu}
    </div>
  );
}
