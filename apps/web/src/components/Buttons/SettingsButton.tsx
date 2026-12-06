import { LanguageSwitcherButton } from "./LanguageSwitcherButton";
import { ThemeSwitchingButton } from "./ThemeSwitchingButton";
import { useHideWeekends, useUserSettingsActions } from "@/stores/modeStore";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";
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
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className={`shrink-0 ${className}`}
            aria-label={t("calendar.settings")}
            title={t("calendar.settings")}
          />
        }
      >
        <Settings aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogTitle>{t("calendar.settings")}</DialogTitle>
        <div className="flex items-center justify-between gap-3">
          <span>{t("calendar.language")}</span>
          <LanguageSwitcherButton className="w-12" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span>{t("calendar.theme")}</span>
          <ThemeSwitchingButton className="w-12" />
        </div>
        <label className="flex cursor-pointer items-center justify-between gap-3">
          {t("calendar.hideWeekends")}
          <Switch checked={hideWeekends} onCheckedChange={toggleHideWeekends} />
        </label>
      </DialogContent>
    </Dialog>
  );
}
