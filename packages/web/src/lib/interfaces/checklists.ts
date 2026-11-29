import type { HotkeyId } from "@/lib/interfaces/hotkeys";
import type { ModuleChecklistEntry, ModuleType } from "@inventory/shared";

export interface ChecklistSheetLayout {
  pageWidthIn: number;
  pageHeightIn: number;
  columns: number;
  rows: number;
  pageMarginIn: number;
  checklistPaddingIn: number;
}

export type ChecklistCopyFormat = "list" | "markdownTable" | "htmlTable";

export type ChecklistCopyTarget = ModuleType | "kitContents";

export interface CopyableTableColumn {
  label: string;
  alignsRight: boolean;
}

export interface CopyableTable {
  name: string;
  title: string | null;
  columns: CopyableTableColumn[];
  rows: string[][];
  listItems: string[];
}

export interface ChecklistCopyMenuProps {
  label: string;
  buttonText: string;
  variant: "default" | "outline";
  disabled: boolean;
  hotkeys: Record<ChecklistCopyFormat, HotkeyId>;
  onCopy: (format: ChecklistCopyFormat) => void;
}

export interface ModuleChecklist {
  moduleType: ModuleType;
  entries: ModuleChecklistEntry[];
}

export interface ChecklistPrintJob extends ModuleChecklist {
  id: number;
}

export interface ModuleChecklistCardProps {
  checklist: ModuleChecklist;
  onPrint: (checklist: ModuleChecklist) => void;
  onCopy: (checklist: ModuleChecklist, format: ChecklistCopyFormat) => void;
}

export interface PrintedModuleChecklistProps {
  checklist: ModuleChecklist;
  cutLineSides: { right: boolean; bottom: boolean };
}

export interface ChecklistPrintSheetProps {
  printJob: ChecklistPrintJob;
  onPrinted: () => void;
}
