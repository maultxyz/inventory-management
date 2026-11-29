import { EmptyState } from "@/components/empty-state";
import { ListSkeleton } from "@/components/list-skeleton";
import { LoadErrorCallout } from "@/components/load-error-callout";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useChecklistCopying } from "@/features/checklists/api/use-checklist-copying";
import { useChecklistPrinting } from "@/features/checklists/api/use-checklist-printing";
import { ChecklistCopyMenu } from "@/features/checklists/components/checklist-copy-menu";
import { ChecklistPrintSheet } from "@/features/checklists/components/checklist-print-sheet";
import { ModuleChecklistCard } from "@/features/checklists/components/module-checklist-card";
import {
  copyableKitContentsOf,
  copyableModuleChecklistOf,
} from "@/features/checklists/lib/copyable-checklists";
import { useItems } from "@/features/items/api/use-items";
import { useHotkeys } from "@/hooks/use-hotkeys";
import {
  CHECKLIST_COPIES_PER_SHEET,
  CHECKLIST_COPY_FORMATS,
  CHECKLIST_COPY_HOTKEYS,
  CHECKLIST_PRINT_HOTKEYS,
} from "@/lib/constants/checklists";
import { ITEMS_PATH, PAGE_BODY_CLASS } from "@/lib/constants/nav";
import type { HotkeyHandlers, HotkeyId } from "@/lib/interfaces/hotkeys";
import type {
  ChecklistCopyFormat,
  ModuleChecklist,
} from "@/lib/interfaces/checklists";
import {
  isKitPart,
  kitContentsOf,
  MODULE_TYPES,
  moduleChecklistOf,
} from "@inventory/shared";
import { IconTool } from "@tabler/icons-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function ChecklistsPage() {
  const { t } = useTranslation("inventory");
  const items = useItems();
  const { printJob, printChecklist, finishPrinting } = useChecklistPrinting();
  const copyTable = useChecklistCopying();
  const checklists = useMemo<ModuleChecklist[]>(
    () =>
      MODULE_TYPES.map((moduleType) => ({
        moduleType,
        entries: moduleChecklistOf(items.items, moduleType),
      })),
    [items.items],
  );
  const hasKitParts = items.items.some(isKitPart);
  const copyChecklist = (
    checklist: ModuleChecklist,
    format: ChecklistCopyFormat,
  ) => void copyTable(copyableModuleChecklistOf(checklist, t), format);
  const copyKitContents = (format: ChecklistCopyFormat) =>
    void copyTable(
      copyableKitContentsOf(kitContentsOf(items.items), t),
      format,
    );
  const copyHandlersOf = (
    hotkeys: Record<ChecklistCopyFormat, HotkeyId>,
    copy: (format: ChecklistCopyFormat) => void,
  ) =>
    CHECKLIST_COPY_FORMATS.map((format) => [
      hotkeys[format],
      () => copy(format),
    ]);

  useHotkeys(
    Object.fromEntries([
      ...(hasKitParts
        ? copyHandlersOf(CHECKLIST_COPY_HOTKEYS.kitContents, copyKitContents)
        : []),
      ...checklists
        .filter((checklist) => checklist.entries.length > 0)
        .flatMap((checklist) => [
          [
            CHECKLIST_PRINT_HOTKEYS[checklist.moduleType],
            () => printChecklist(checklist),
          ],
          ...copyHandlersOf(
            CHECKLIST_COPY_HOTKEYS[checklist.moduleType],
            (format) => copyChecklist(checklist, format),
          ),
        ]),
    ]) as HotkeyHandlers,
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 w-full flex-1 overflow-y-auto">
        <PageHeader
          title={t("checklists.title")}
          description={t("checklists.description", {
            count: CHECKLIST_COPIES_PER_SHEET,
          })}
          actions={
            hasKitParts && (
              <ChecklistCopyMenu
                label={t("checklists.kitContents.label")}
                buttonText={t("checklists.kitContents.copy")}
                variant="default"
                disabled={false}
                hotkeys={CHECKLIST_COPY_HOTKEYS.kitContents}
                onCopy={copyKitContents}
              />
            )
          }
        />
        <div className={PAGE_BODY_CLASS}>
          {items.isError ? (
            <LoadErrorCallout
              message={t("checklists.loadFailed")}
              onRetry={() => void items.refetch()}
            />
          ) : items.isPending ? (
            <ListSkeleton rows={6} />
          ) : !hasKitParts ? (
            <EmptyState
              icon={IconTool}
              title={t("kits.setup.title")}
              description={t("kits.setup.description")}
              action={
                <Button nativeButton={false} render={<Link to={ITEMS_PATH} />}>
                  {t("kits.setup.action")}
                </Button>
              }
            />
          ) : (
            <div className="grid items-start gap-2 md:gap-1.5 lg:grid-cols-2">
              {checklists.map((checklist) => (
                <ModuleChecklistCard
                  key={checklist.moduleType}
                  checklist={checklist}
                  onPrint={printChecklist}
                  onCopy={copyChecklist}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      {printJob && (
        <ChecklistPrintSheet printJob={printJob} onPrinted={finishPrinting} />
      )}
    </div>
  );
}
