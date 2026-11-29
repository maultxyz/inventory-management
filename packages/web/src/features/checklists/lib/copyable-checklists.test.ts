import {
  copyableKitContentsOf,
  copyableModuleChecklistOf,
} from "@/features/checklists/lib/copyable-checklists";
import {
  htmlTableOf,
  listTextOf,
  markdownTableOf,
} from "@/features/checklists/lib/copyable-table";
import i18n from "@/lib/i18n";
import { describe, expect, it } from "vitest";

const t = i18n.getFixedT(null, "inventory");

const feederChecklist = copyableModuleChecklistOf(
  {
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
  },
  t,
);

const kitContents = copyableKitContentsOf(
  [
    {
      itemGuid: "a",
      itemName: "ESP32 S3",
      threeModuleKitQuantity: 1,
      fiveModuleKitQuantity: 1,
    },
    {
      itemGuid: "b",
      itemName: "SG90 <micro> servo",
      threeModuleKitQuantity: 9,
      fiveModuleKitQuantity: 15,
    },
  ],
  t,
);

describe("module checklist copies", () => {
  it("writes a list", () => {
    expect(listTextOf(feederChecklist)).toBe(
      [
        "Feeder module",
        "",
        "- 1 × IR sensor | v2 (Bin 4)",
        "- 12 × M3 nut",
      ].join("\n"),
    );
  });

  it("writes a Markdown table with escaped cells", () => {
    expect(markdownTableOf(feederChecklist)).toBe(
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

  it("writes an HTML table under a heading", () => {
    const html = htmlTableOf(feederChecklist);
    expect(html).toContain("<h2>Feeder module</h2>");
    expect(html).toContain(
      '<tr><td style="text-align: right">12</td><td>M3 nut</td><td></td></tr>',
    );
  });
});

describe("kit contents copies", () => {
  it("writes a list", () => {
    expect(listTextOf(kitContents)).toBe(
      [
        "- ESP32 S3: 1 in either kit",
        "- SG90 <micro> servo: 9 in a 3-module kit, 15 in a 5-module kit",
      ].join("\n"),
    );
  });

  it("writes a Markdown table with a dash where the 5-module kit needs the same", () => {
    expect(markdownTableOf(kitContents)).toBe(
      [
        "| Item | Quantity 3 | Quantity 5 |",
        "| --- | --: | --: |",
        "| ESP32 S3 | 1 | - |",
        "| SG90 <micro> servo | 9 | 15 |",
      ].join("\n"),
    );
  });

  it("writes an escaped HTML table", () => {
    expect(htmlTableOf(kitContents)).toBe(
      [
        "<table>",
        '<thead><tr><th>Item</th><th style="text-align: right">Quantity 3</th><th style="text-align: right">Quantity 5</th></tr></thead>',
        "<tbody>",
        '<tr><td>ESP32 S3</td><td style="text-align: right">1</td><td style="text-align: right">-</td></tr>',
        '<tr><td>SG90 &lt;micro&gt; servo</td><td style="text-align: right">9</td><td style="text-align: right">15</td></tr>',
        "</tbody>",
        "</table>",
      ].join("\n"),
    );
  });
});
