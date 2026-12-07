import { PositionedEvent } from "./types";
import { formatTime } from "./dateUtils";
import { EventPopover } from "./EventPopover";

interface EventBlockProps {
  event: PositionedEvent;
  popoverDisabled?: boolean;
}

export function EventBlock({ event, popoverDisabled }: EventBlockProps) {
  return (
    <EventPopover event={event} disabled={popoverDisabled}>
      <div
        className="absolute cursor-pointer overflow-hidden px-0.5"
        style={{
          top: `${event.top}%`,
          height: `${event.height}%`,
          left: `${event.left}%`,
          width: `${event.width}%`,
        }}
      >
        <CalendarItemCard
          colour={event.backgroundColour}
          title={event.title}
          detail={`- ${event.subSection} (${event.type})`}
          from={formatTime(event.start)}
          to={formatTime(event.end)}
        />
      </div>
    </EventPopover>
  );
}

export function CalendarItemCard({
  colour,
  title,
  detail,
  from,
  to,
}: {
  colour: string;
  title: string;
  detail?: string;
  from: string;
  to: string;
}) {
  return (
    <div
      className={`h-full space-y-1 rounded-md border-l-4 px-1 py-2 text-xs ${colour}`}
    >
      <p className="truncate leading-tight">
        <span className="font-semibold">{title}</span>
        {detail && (
          <>
            &nbsp;<span className="font-normal">{detail}</span>
          </>
        )}
      </p>
      <p className="truncate leading-tight font-light">
        {from} - {to}
      </p>
    </div>
  );
}
