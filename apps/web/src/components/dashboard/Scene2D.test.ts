import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DomainEvent } from "@gamified-life/engine";
import { planEffects } from "@/components/three/effects";
import type { DashboardDto } from "@/server/services/player";
import { applyFx, NO_FX, Scene2DView } from "./Scene2D";

const dashboard = {
  avatar: { name: "Hero", primaryColor: "#123456" },
  gold: 42,
  login: { streak: 4 },
  areas: [
    { id: "a1", name: "Sport", level: 2, progress: 0.5, barColor: "#ff0000" },
    { id: "a2", name: "Lecture", level: 1, progress: 0.1, barColor: "#00ff00" },
  ],
} as unknown as DashboardDto;

function render(events: DomainEvent[]): string {
  const fx = applyFx(NO_FX, planEffects(events), 1000);
  return renderToStaticMarkup(createElement(Scene2DView, { dashboard, fx }));
}

describe("Scene2D reacts to engine events", () => {
  it("shows no effect before any event", () => {
    expect(render([])).not.toContain("data-fx");
  });

  it("highlights the ring of the area that gained EXP, with the +n float", () => {
    const html = render([{ type: "EXP_GAINED", amount: 15, areaId: "a1" }]);
    expect(html).toMatch(/<li data-fx="exp"[^>]*>(?:(?!<\/li>).)*Sport/);
    expect(html).toMatch(/fx-float[^>]*>\+15</);
    expect(html.match(/data-fx="exp"/g)).toHaveLength(1);
  });

  it("marks level-ups on the right ring", () => {
    const html = render([{ type: "LEVEL_UP", scope: "area", areaId: "a2", from: 1, to: 2 }]);
    expect(html).toMatch(/<li data-fx="level-up"[^>]*>(?:(?!<\/li>).)*Lecture/);
  });

  it("shows the gold gain and flares the streak", () => {
    const html = render([
      { type: "GOLD_GAINED", amount: 10 },
      { type: "STREAK_UPDATED", kind: "login", streak: 5, bonusPct: 5 },
    ]);
    expect(html).toContain('data-fx="gold"');
    expect(html).toMatch(/fx-float[^>]*>\+10</);
    expect(html).toContain('data-fx="flare"');
  });

  it("shows a lost streak", () => {
    expect(render([{ type: "STREAK_LOST", kind: "login", previous: 5 }])).toContain('data-fx="lost"');
  });
});
