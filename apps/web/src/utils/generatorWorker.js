import { loadWasm } from "./wasmClient";

self.onmessage = async e => {
  const { input, blocks = [] } = e.data;
  try {
    const mod = await loadWasm();

    const result = mod.generate_schedules_wasm(JSON.stringify(input));

    const schedules = JSON.parse(result);
    const filtered = blocks.length
      ? schedules.filter(
          schedule =>
            !schedule.some(item =>
              item.sessions.some(session =>
                blocks.some(
                  ({ day, from, to }) =>
                    (day === "all" || day === session.dayOfWeek) &&
                    session.startTime < to + ":00" &&
                    session.endTime > from + ":00",
                ),
              ),
            ),
        )
      : schedules;

    self.postMessage({ ok: true, result: filtered });
  } catch {
    self.postMessage({
      ok: false,
      error: "Something went wrong, Please report this Error.",
    });
  }
};
