import { formatQuantity } from "@/lib/format";
import type {
  CopyableTable,
  ModuleChecklist,
} from "@/lib/interfaces/checklists";
import type { KitContentsEntry } from "@inventory/shared";
import type { TFunction } from "i18next";

export function copyableModuleChecklistOf(
  checklist: ModuleChecklist,
  t: TFunction<"inventory">,
): CopyableTable {
  const moduleName = t(`kits.unitNames.${checklist.moduleType}`);
  return {
    name: t("checklists.copy.checklistName", { module: moduleName }),
    title: moduleName,
    columns: [
      { label: t("checklists.copy.columns.quantity"), alignsRight: true },
      { label: t("checklists.copy.columns.part"), alignsRight: false },
      { label: t("checklists.copy.columns.location"), alignsRight: false },
    ],
    rows: checklist.entries.map((entry) => [
      formatQuantity(entry.quantityPerModule),
      entry.itemName,
      entry.location ?? "",
    ]),
    listItems: checklist.entries.map((entry) => {
      const quantity = t("checklists.quantity", {
        quantity: formatQuantity(entry.quantityPerModule),
      });
      const location = entry.location
        ? t("checklists.printedLocation", { location: entry.location })
        : "";
      return `${quantity} ${entry.itemName}${location}`;
    }),
  };
}

function isSameInBothKits(entry: KitContentsEntry) {
  return entry.fiveModuleKitQuantity === entry.threeModuleKitQuantity;
}

export function copyableKitContentsOf(
  entries: KitContentsEntry[],
  t: TFunction<"inventory">,
): CopyableTable {
  return {
    name: t("checklists.kitContents.name"),
    title: null,
    columns: [
      { label: t("checklists.kitContents.columns.item"), alignsRight: false },
      {
        label: t("checklists.kitContents.columns.threeModuleKit"),
        alignsRight: true,
      },
      {
        label: t("checklists.kitContents.columns.fiveModuleKit"),
        alignsRight: true,
      },
    ],
    rows: entries.map((entry) => [
      entry.itemName,
      formatQuantity(entry.threeModuleKitQuantity),
      isSameInBothKits(entry)
        ? t("checklists.kitContents.sameAsThreeModuleKit")
        : formatQuantity(entry.fiveModuleKitQuantity),
    ]),
    listItems: entries.map((entry) =>
      isSameInBothKits(entry)
        ? t("checklists.kitContents.listItemSameInBothKits", {
            item: entry.itemName,
            quantity: formatQuantity(entry.threeModuleKitQuantity),
          })
        : t("checklists.kitContents.listItem", {
            item: entry.itemName,
            threeModuleKitQuantity: formatQuantity(
              entry.threeModuleKitQuantity,
            ),
            fiveModuleKitQuantity: formatQuantity(entry.fiveModuleKitQuantity),
          }),
    ),
  };
}
