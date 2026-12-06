import { SettingsButton } from "@/components/Buttons/SettingsButton";
import { SavedSchedule } from "@/components/Buttons/SavedSchedule";
import { Temporal } from "temporal-polyfill";
import { Button } from "@repo/ui/components/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DownloadCalendarButton from "@/components/Buttons/DownloadCalendarButton";
import { CopyLinkButton } from "@/components/Buttons/CopyLinkButton";
import { formatWeekRange } from "./dateUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@repo/ui/components/tooltip";
import { useTranslation } from "react-i18next";

interface CalendarHeaderProps {
  weekStart: Temporal.PlainDate;
  onNavigate: (direction: "next" | "previous") => void;
  onGoToTermStart: () => void;
}

export function CalendarHeader({
  weekStart,
  onNavigate,
  onGoToTermStart,
}: CalendarHeaderProps) {
  const { t } = useTranslation();

  const monthNamesShort = t("calendar.monthsShort", {
    returnObjects: true,
  }) as string[];
  return (
    <div className="flex flex-col gap-3 border-b px-3 py-3 sm:px-4 @min-[56rem]/calendar:flex-row @min-[56rem]/calendar:items-center @min-[56rem]/calendar:justify-between">
      <div className="flex min-w-0 items-center gap-2 lg:gap-4 @min-[56rem]/calendar:flex-1">
        <Button variant="outline" size="lg" onClick={onGoToTermStart}>
          {t("calendar.termStart")}
        </Button>
        <h2 className="order-first min-w-0 flex-1 truncate text-base font-semibold text-nowrap @min-[56rem]/calendar:order-none">
          {formatWeekRange(weekStart, monthNamesShort)}
        </h2>
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  onClick={() => onNavigate("previous")}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              }
            />

            <TooltipContent>{t("calendar.previousWeek")}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  onClick={() => onNavigate("next")}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              }
            />

            <TooltipContent>{t("calendar.nextWeek")}</TooltipContent>
          </Tooltip>
        </div>
        <SettingsButton className="size-10 lg:hidden" />
      </div>

      <SavedSchedule>
        <div className="flex w-full items-center gap-2 border-t pt-2 sm:ml-auto sm:w-auto sm:border-0 sm:pt-0">
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            <DownloadCalendarButton />
            <CopyLinkButton />
          </div>
        </div>
      </SavedSchedule>
    </div>
  );
}
