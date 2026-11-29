import {
  checklistListOf,
  checklistMarkdownTableOf,
} from "@/features/checklists/lib/checklist-text";
import type {
  ChecklistCopyFormat,
  ModuleChecklist,
} from "@/lib/interfaces/checklists";
import { toast } from "@/lib/toast";
import { useTranslation } from "react-i18next";

export function useChecklistCopying() {
  const { t } = useTranslation("inventory");

  return async (checklist: ModuleChecklist, format: ChecklistCopyFormat) => {
    const text =
      format === "markdownTable"
        ? checklistMarkdownTableOf(checklist, t)
        : checklistListOf(checklist, t);
    const moduleName = t(`kits.unitNames.${checklist.moduleType}`);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      toast.error(t("checklists.copy.failed"));
      return;
    }
    toast.success(
      t(`checklists.copy.copied.${format}`, { module: moduleName }),
    );
  };
}
