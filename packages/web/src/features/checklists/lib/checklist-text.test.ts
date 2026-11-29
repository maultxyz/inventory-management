import {
  checklistListOf,
  checklistMarkdownTableOf,
} from "@/features/checklists/lib/checklist-text";
import i18n from "@/lib/i18n";
import type { ModuleChecklist } from "@/lib/interfaces/checklists";
import { describe, expect, it } from "vitest";

const t = i18n.getFixedT(null, "inventory");

const checklist: ModuleChecklist = {
  moduleType: "feederModule",
  entries: [
    {
      itemGuid: "a",
      itemName: "IR sensor | v2",
      location: "Bin 4",
      quantityPerModule: 1,
    },
    {
      itemGuid: "b",
      itemName: "M3 nut",
      location: null,
      quantityPerModule: 12,
    },
  ],
};

describe("checklist text", () => {
  it("writes a Markdown table with escaped cells", () => {
    expect(checklistMarkdownTableOf(checklist, t)).toBe(
      [
        "## Feeder module",
        "",
        "| Qty | Part | Location |",
        "| --: | --- | --- |",
        "| 1 | IR sensor \\| v2 | Bin 4 |",
        "| 12 | M3 nut |  |",
      ].join("\n"),
    );
  });

  it("writes a plain list", () => {
    expect(checklistListOf(checklist, t)).toBe(
      [
        "Feeder module",
        "",
        "- 1 × IR sensor | v2 (Bin 4)",
        "- 12 × M3 nut",
      ].join("\n"),
    );
  });
});
