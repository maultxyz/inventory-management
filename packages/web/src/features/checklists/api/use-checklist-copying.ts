import { copyTextOf } from "@/features/checklists/lib/copyable-table";
import type {
  ChecklistCopyFormat,
  CopyableTable,
} from "@/lib/interfaces/checklists";
import { toast } from "@/lib/toast";
import { useTranslation } from "react-i18next";

async function writeToClipboard(text: string, format: ChecklistCopyFormat) {
  if (format !== "htmlTable") {
    await navigator.clipboard.writeText(text);
    return;
  }
  await navigator.clipboard.write([
    new ClipboardItem({
      "text/plain": new Blob([text], { type: "text/plain" }),
      "text/html": new Blob([text], { type: "text/html" }),
    }),
  ]);
}

export function useChecklistCopying() {
  const { t } = useTranslation("inventory");

  return async (table: CopyableTable, format: ChecklistCopyFormat) => {
    try {
      await writeToClipboard(copyTextOf(table, format), format);
    } catch {
      toast.error(t("checklists.copy.failed"));
      return;
    }
    toast.success(t(`checklists.copy.copied.${format}`, { name: table.name }));
  };
}
