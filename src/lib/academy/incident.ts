// Each row is one simulated minute. No clock, shell, URL or network dependency.
export type Scenario = "surge" | "worker" | "release" | "storage";
export type Intervention =
  | "start"
  | "wait"
  | "limit"
  | "restore"
  | "rollback"
  | "archive";
export type Sample = {
  minute: number;
  action: Intervention;
  limited: boolean;
  worker: boolean;
  version: 8 | 9;
  disk: number;
  arrivals: number;
  accepted: number;
  capacity: number;
  served: number;
  queued: number;
  rejected: number;
  errors: number;
  status: number;
  stable: number;
};
export const isServer = (scenario: Scenario) =>
  scenario === "release" || scenario === "storage";
export const scenarios: Record<Scenario, [string, string]> = {
  surge: ["Lưu lượng tăng", "Traffic spike"],
  worker: ["Mất tiến trình", "Worker offline"],
  release: ["Sau khi cập nhật", "After deployment"],
  storage: ["Đĩa đầy", "Full disk"],
};
export const actions: Record<Intervention, [string, string]> = {
  start: ["Bắt đầu ca", "Shift start"],
  wait: ["Đo thêm 1 phút", "Measure one minute"],
  limit: ["Lọc yêu cầu lặp", "Filter repeats"],
  restore: ["Khôi phục tiến trình", "Restore worker"],
  rollback: ["Quay về v8", "Roll back to v8"],
  archive: ["Lưu trữ log cũ", "Archive old logs"],
};
export function baseline(server: boolean): Sample {
  const load = server ? 2000 : 30;
  return {
    minute: 0,
    action: "start",
    limited: false,
    worker: true,
    version: 8,
    disk: server ? 96 : 70,
    arrivals: load,
    accepted: load,
    capacity: server ? 2000 : 60,
    served: load,
    queued: 0,
    rejected: 0,
    errors: server ? 4 : 0,
    status: 200,
    stable: 0,
  };
}
export function tick(
  scenario: Scenario,
  last: Sample,
  action: Intervention,
): Sample {
  const first = last.minute === 0;
  const state = { ...last, minute: last.minute + 1, action };
  if (isServer(scenario)) {
    if (first) {
      state.version = 9;
      if (scenario === "storage") state.disk = 100;
    }
    if (action === "rollback") state.version = 8;
    if (action === "archive") state.disk = 74;
    state.errors =
      state.disk === 100
        ? 360
        : scenario === "release" && state.version === 9
          ? 240
          : 6;
    state.status = state.errors >= 20 ? 503 : 200;
  } else {
    if (first && scenario === "worker") state.worker = false;
    if (action === "restore") state.worker = true;
    if (action === "limit") state.limited = true;
    state.arrivals = scenario === "surge" ? 90 : 30;
    state.accepted = state.limited ? 30 : state.arrivals;
    state.capacity = state.worker ? 60 : 10;
    const work = last.queued + state.accepted;
    state.served = Math.min(work, state.capacity);
    const pending = work - state.served;
    state.queued = Math.min(60, pending);
    state.rejected = pending - state.queued;
    // A fresh, separate visitor probe is refused at the queue boundary.
    state.status = state.queued === 60 ? 503 : 200;
    state.errors = state.rejected;
  }
  const good =
    state.queued === 0 &&
    state.errors * 100 < state.arrivals &&
    (!isServer(scenario) || state.disk < 95);
  state.stable = good ? last.stable + 1 : 0;
  return state;
}
export function terminalOutput(
  s: Sample,
  log: Sample[],
  scenario: Scenario,
  command: string,
) {
  const time = (t: number) => "09:" + String(t).padStart(2, "0");
  const commands = new Map([
    ["whoami", "student"],
    [
      "systemctl status travel",
      "● travel.service   active (running)\n  release=v" +
        s.version +
        "   errors=" +
        s.errors +
        "/" +
        s.arrivals,
    ],
    [
      "df -h /",
      "Filesystem   Size   Used   Use%\n/dev/vda1    100G   " +
        s.disk +
        "G   " +
        s.disk +
        "%",
    ],
    [
      "journalctl -u travel -n 3",
      log
        .slice(-3)
        .map(
          (r) =>
            time(r.minute) +
            " v" +
            r.version +
            " 5xx=" +
            r.errors +
            " " +
            (r.disk === 100
              ? "ENOSPC"
              : r.version === 9 && scenario === "release"
                ? "timeout"
                : "ok"),
        )
        .join("\n"),
    ],
    ["uptime", time(s.minute) + "   up 12 days"],
  ]);
  if (command === "help") return Array.from(commands.keys()).join("\n");
  return commands.get(command);
}
