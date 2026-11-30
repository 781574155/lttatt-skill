import { cn } from "cn";
import type { ReactNode } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { APP_HEADER_BUTTON_CLASS } from "./appHeaderStyles";

type HelpLinks = {
  communityUrl?: string;
  showCommunity?: boolean;
  onUnavailable: () => void;
  tabIndex?: number;
};

type AppHeaderActionsProps = {
  help?: HelpLinks;
  notification?: ReactNode;
  credits?: ReactNode;
  accountMenu?: ReactNode;
  inert?: boolean;
};

const HELP_BUTTON_CLASS = cn(APP_HEADER_BUTTON_CLASS, "h-8 px-3");

const tutorialConfig = z
  .object({ navigation: z.object({ tutorial_url: z.url({ protocol: /^https?$/ }).optional() }).optional() })
  .safeParse(window._config);
const tutorialUrl = tutorialConfig.data?.navigation?.tutorial_url;

type HelpButtonProps = Pick<HelpLinks, "tabIndex"> & {
  url?: string;
  onUnavailable?: () => void;
  children: string;
};

function AppHeaderHelpButton({ url, onUnavailable, tabIndex, children }: Readonly<HelpButtonProps>) {
  return (
    <Button
      variant="secondary"
      className={HELP_BUTTON_CLASS}
      render={url ? <a href={url} target="_blank" rel="noopener noreferrer" /> : undefined}
      nativeButton={!url}
      onClick={url ? undefined : onUnavailable}
      tabIndex={tabIndex}
    >
      {children}
    </Button>
  );
}

function AppHeaderHelpLinks({ help }: Readonly<{ help?: HelpLinks }>) {
  return (
    <div className="flex items-center gap-2">
      {help && help.showCommunity !== false && (
        <AppHeaderHelpButton url={help.communityUrl} onUnavailable={help.onUnavailable} tabIndex={help.tabIndex}>
          社区
        </AppHeaderHelpButton>
      )}
      <AppHeaderHelpButton url={tutorialUrl} onUnavailable={help?.onUnavailable} tabIndex={help?.tabIndex}>
        使用手册
      </AppHeaderHelpButton>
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
      {(help || tutorialUrl) && <AppHeaderHelpLinks help={help} />}
      {notification}
      {credits}
      {accountMenu}
    </div>
  );
}
