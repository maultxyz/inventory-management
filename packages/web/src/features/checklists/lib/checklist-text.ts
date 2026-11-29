import { formatQuantity } from "@/lib/format";
import type { ModuleChecklist } from "@/lib/interfaces/checklists";
import type { TFunction } from "i18next";

function markdownTableCellOf(text: string) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/\s+/g, " ")
    .trim();
}

function markdownTableRowOf(cells: string[]) {
  return `| ${cells.map(markdownTableCellOf).join(" | ")} |`;
}

export function checklistMarkdownTableOf(
  checklist: ModuleChecklist,
  t: TFunction<"inventory">,
) {
  const header = markdownTableRowOf([
    t("checklists.copy.columns.quantity"),
    t("checklists.copy.columns.part"),
    t("checklists.copy.columns.location"),
  ]);
  const rows = checklist.entries.map((entry) =>
    markdownTableRowOf([
      formatQuantity(entry.quantityPerModule),
      entry.itemName,
      entry.location ?? "",
    ]),
  );
  return [
    `## ${t(`kits.unitNames.${checklist.moduleType}`)}`,
    "",
    header,
    "| --: | --- | --- |",
    ...rows,
  ].join("\n");
}

export function checklistListOf(
  checklist: ModuleChecklist,
  t: TFunction<"inventory">,
) {
  const lines = checklist.entries.map((entry) => {
    const quantity = t("checklists.quantity", {
      quantity: formatQuantity(entry.quantityPerModule),
    });
    const location = entry.location
      ? t("checklists.printedLocation", { location: entry.location })
      : "";
    return `- ${quantity} ${entry.itemName}${location}`;
  });
  return [t(`kits.unitNames.${checklist.moduleType}`), "", ...lines].join("\n");
}
