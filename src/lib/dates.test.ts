import { describe, expect, it } from "vitest";
import { formatAgo } from "./dates";

describe("formatAgo", () => {
  const now = new Date("2026-12-08T15:00:00-03:00");
  const ago = (ms: number) => formatAgo(new Date(now.getTime() - ms), now);
  const MIN = 60_000;
  const H = 60 * MIN;

  it("minutos y horas", () => {
    expect(ago(20_000)).toBe("recién");
    expect(ago(5 * MIN)).toBe("hace 5 min");
    expect(ago(3 * H)).toBe("hace 3 h");
  });

  it("ayer y días según el calendario de Buenos Aires", () => {
    expect(formatAgo(new Date("2026-12-07T23:30:00-03:00"), now)).toBe("hace 15 h");
    expect(formatAgo(new Date("2026-12-07T09:00:00-03:00"), now)).toBe("ayer");
    expect(formatAgo(new Date("2026-12-04T09:00:00-03:00"), now)).toBe("hace 4 días");
  });

  it("más de una semana: la fecha corta", () => {
    expect(formatAgo(new Date("2026-11-12T10:00:00-03:00"), now)).toBe("12 nov");
    expect(formatAgo(new Date("2025-11-12T10:00:00-03:00"), now)).toBe("12 nov 2025");
  });
});
