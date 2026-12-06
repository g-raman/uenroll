import { LanguageSwitcherButton } from "./LanguageSwitcherButton";
import { ThemeSwitchingButton } from "./ThemeSwitchingButton";
import { useHideWeekends, useUserSettingsActions } from "@/stores/modeStore";
import { Button } from "@repo/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@repo/ui/components/popover";
import { Switch } from "@repo/ui/components/switch";
import { Settings } from "lucide-react";
import { useTranslation } from "react-i18next";

export function SettingsButton({
  className = "size-12",
}: {
  className?: string;
}) {
  const { t } = useTranslation();
  const hideWeekends = useHideWeekends();
  const { toggleHideWeekends } = useUserSettingsActions();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className={`shrink-0 ${className}`}
            aria-label={t("calendar.settings")}
            title={t("calendar.settings")}
          />
        }
      >
        <Settings aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 max-w-[calc(100vw-2rem)]">
        <PopoverTitle>{t("calendar.settings")}</PopoverTitle>
        <div className="flex min-h-8 items-center justify-between gap-3">
          <span>{t("calendar.language")}</span>
          <LanguageSwitcherButton />
        </div>
        <div className="flex min-h-8 items-center justify-between gap-3">
          <span>{t("calendar.theme")}</span>
          <ThemeSwitchingButton />
        </div>
        <label className="flex min-h-8 cursor-pointer items-center justify-between gap-3">
          {t("calendar.hideWeekends")}
          <Switch checked={hideWeekends} onCheckedChange={toggleHideWeekends} />
        </label>
      </PopoverContent>
    </Popover>
  );
}
