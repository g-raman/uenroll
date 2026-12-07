import { useCourseQueries } from "@/hooks/useCourseQueries";
import { useDataParam } from "@/hooks/useDataParam";
import { useTermParam } from "@/hooks/useTermParam";
import {
  useExcluded,
  useGeneratorActions,
  useSchedules,
  useSelectedSchedule,
} from "@/stores/generatorStore";
import {
  courseToCourseWithSectionAlternatives,
  filterExcludedSections,
  filterCourseByProfessor,
} from "@/utils/mappers/course";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { useMode } from "@/stores/modeStore";
import {
  ChangeEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import {
  filterCoursesWithVirutalSessions,
  sortCoursesByNumSubSections,
} from "@/utils/course";
import { toast } from "sonner";
import { useScreenSize } from "@/hooks/useScreenSize";
import { useTranslation } from "react-i18next";
import { SettingsButton } from "../Buttons/SettingsButton";

import type { TimeBlock } from "./types";
import { TimeBlockFilter } from "./TimeBlockFilter";

export function GenerationHeader({
  blocks,
  setBlocks,
}: {
  blocks: TimeBlock[];
  setBlocks: (blocks: TimeBlock[]) => void;
}) {
  const [excludedProfessors, setExcludedProfessors] = useState<
    Record<string, string[]>
  >({});
  const filterChanged = useRef(false);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const [selectedTerm] = useTermParam();
  const [data] = useDataParam();
  const courseCodes = Object.keys(data ? data : {});

  const courseQueries = useCourseQueries(
    selectedTerm,
    courseCodes,
    courseCodes.length > 0,
  );

  const isGenerationMode = useMode();
  const excluded = useExcluded();

  const schedules = useSchedules();
  const selectedSchedule = useSelectedSchedule();
  const noSchedules = schedules.length <= 0;
  const { width } = useScreenSize();

  const { previousSchedule, nextSchedule, setSelectedSchedule, setSchedules } =
    useGeneratorActions();

  // Query result wrappers change on render. Track the underlying course revisions
  // so browsing generated schedules does not restart the worker.
  const courseRevision = JSON.stringify(
    courseQueries.map((query, index) => [
      courseCodes[index],
      query.status,
      query.dataUpdatedAt,
    ]),
  );
  const ready =
    courseQueries.length > 0 && courseQueries.every(query => query.isSuccess);
  const pending = courseQueries.some(query => query.isPending);
  const getCourses = useEffectEvent(() =>
    courseQueries.filter(query => query.isSuccess).map(query => query.data),
  );
  const finishFilterChange = useEffectEvent((empty: boolean) => {
    if (filterChanged.current && empty)
      toast.info(t("scheduleGeneration.noFilterMatches"), {
        id: "no-filter-matches",
      });
    filterChanged.current = false;
  });
  const reportFailure = useEffectEvent(() =>
    toast.error(t("scheduleGeneration.error")),
  );

  useEffect(() => {
    if (!isGenerationMode) return;
    if (!ready) {
      setSchedules([]);
      return;
    }

    let worker: Worker | undefined;
    const timer = window.setTimeout(() => {
      setLoading(true);
      const courses = [];
      for (const course of filterCoursesWithVirutalSessions(getCourses())) {
        const eligible = filterCourseByProfessor(
          filterExcludedSections(course, excluded),
          excludedProfessors[course.courseCode],
        );
        if (!eligible) {
          finishFilterChange(true);
          setSchedules([]);
          setLoading(false);
          return;
        }
        courses.push(courseToCourseWithSectionAlternatives(eligible));
      }
      sortCoursesByNumSubSections(courses);
      worker = new Worker(
        new URL("../../utils/generatorWorker.js", import.meta.url),
        { type: "module" },
      );
      worker.onmessage = ({ data }) => {
        setLoading(false);
        setSchedules(data.ok && data.result[0]?.length ? data.result : []);
        finishFilterChange(data.ok && !data.result[0]?.length);
        if (!data.ok) reportFailure();
      };
      worker.onerror = () => {
        finishFilterChange(false);
        setSchedules([]);
        setLoading(false);
        reportFailure();
      };
      worker.postMessage({ input: courses, blocks });
    }, 120);

    return () => {
      window.clearTimeout(timer);
      worker?.terminate();
    };
  }, [
    isGenerationMode,
    selectedTerm,
    courseRevision,
    ready,
    excluded,
    excludedProfessors,
    blocks,
    setSchedules,
  ]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    // Allow only digits and empty string
    if (/^\d*$/.test(value)) {
      const num = Number(value);

      if (value === "") setSelectedSchedule(null);
      else if (num >= 1 && num <= schedules.length)
        setSelectedSchedule(num - 1);
    }
  };

  const handlePrevious = () => {
    if (noSchedules) return;
    if (selectedSchedule === null) {
      setSelectedSchedule(0);
      return;
    }

    previousSchedule();
  };

  const handleNext = () => {
    if (noSchedules) return;
    if (selectedSchedule === null) {
      setSelectedSchedule(schedules.length - 1);
      return;
    }

    nextSchedule();
  };
  return (
    <div
      className={`${isGenerationMode ? "flex" : "hidden lg:flex"} sticky top-0 z-10 w-full min-w-0 items-center justify-between gap-4 rounded-b-lg border-b bg-background px-4 py-3 lg:rounded-lg lg:border`}
    >
      {width && width >= 1024 && (
        <div className="flex shrink-0 items-center justify-start gap-2 text-4xl">
          <svg
            className="size-12 fill-current text-primary"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 640 640"
          >
            <path d="M335.9 84.2C326.1 78.6 314 78.6 304.1 84.2L80.1 212.2C67.5 219.4 61.3 234.2 65 248.2C68.7 262.2 81.5 272 96 272L128 272L128 480L128 480L76.8 518.4C68.7 524.4 64 533.9 64 544C64 561.7 78.3 576 96 576L544 576C561.7 576 576 561.7 576 544C576 533.9 571.3 524.4 563.2 518.4L512 480L512 272L544 272C558.5 272 571.2 262.2 574.9 248.2C578.6 234.2 572.4 219.4 559.8 212.2L335.8 84.2zM464 272L464 480L400 480L400 272L464 272zM352 272L352 480L288 480L288 272L352 272zM240 272L240 480L176 480L176 272L240 272zM320 160C337.7 160 352 174.3 352 192C352 209.7 337.7 224 320 224C302.3 224 288 209.7 288 192C288 174.3 302.3 160 320 160z" />
          </svg>
          <p>uEnroll</p>
        </div>
      )}

      <div className="flex min-w-0 flex-1 justify-center">
        <div
          aria-hidden={!isGenerationMode}
          className={`flex shrink-0 items-center gap-3 transition-all ${
            isGenerationMode ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          <div
            aria-busy={(ready && loading) || pending}
            className="grid h-11 w-52 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-stretch overflow-hidden rounded-md border bg-background shadow-sm sm:w-64"
          >
            <Button
              disabled={!isGenerationMode || noSchedules}
              size="icon"
              className="size-full rounded-none border-0"
              variant="ghost"
              onClick={handlePrevious}
            >
              <ChevronLeft className="size-4" />
            </Button>

            <div className="flex items-stretch border-x text-sm tabular-nums">
              <Input
                onChange={handleInputChange}
                className="h-full min-w-0 flex-1 rounded-none border-0 text-center text-sm shadow-none focus-visible:ring-inset"
                aria-label={t("scheduleGeneration.number")}
                disabled={!isGenerationMode || noSchedules}
                value={
                  noSchedules
                    ? t(
                        (ready && loading) || pending
                          ? "common.loading"
                          : "scheduleGeneration.noResults",
                      )
                    : selectedSchedule !== null
                      ? selectedSchedule + 1
                      : ""
                }
              />

              {!noSchedules && (
                <span className="flex items-center border-l px-3 whitespace-nowrap">
                  {t("scheduleGeneration.of")} {schedules.length}
                </span>
              )}
            </div>

            <Button
              disabled={!isGenerationMode || noSchedules}
              size="icon"
              className="size-full rounded-none border-0"
              variant="ghost"
              onClick={handleNext}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
          {isGenerationMode && (
            <TimeBlockFilter
              blocks={blocks}
              onChange={next => {
                filterChanged.current = true;
                setBlocks(next);
              }}
              courses={courseQueries.flatMap(query =>
                query.data ? [query.data] : [],
              )}
              excludedProfessors={excludedProfessors}
              onProfessorChange={(code, name, checked) => {
                filterChanged.current = true;
                setExcludedProfessors(previous => {
                  const names = previous[code] ?? [];
                  return {
                    ...previous,
                    [code]: checked
                      ? names.filter(item => item !== name)
                      : [...names, name],
                  };
                });
              }}
            />
          )}
        </div>
      </div>

      <SettingsButton className="hidden size-12 lg:inline-flex" />
    </div>
  );
}
