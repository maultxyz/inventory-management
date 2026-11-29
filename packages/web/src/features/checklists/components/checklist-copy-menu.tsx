import { HotkeyHint } from "@/components/hotkey-hint";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CHECKLIST_COPY_FORMATS } from "@/lib/constants/checklists";
import type { ChecklistCopyMenuProps } from "@/lib/interfaces/checklists";
import { IconCopy } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function ChecklistCopyMenu({
  label,
  buttonText,
  variant,
  disabled,
  hotkeys,
  onCopy,
}: ChecklistCopyMenuProps) {
  const { t } = useTranslation("inventory");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        render={
          <Button variant={variant} aria-label={label}>
            <IconCopy />
            {buttonText}
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        {CHECKLIST_COPY_FORMATS.map((format) => (
          <DropdownMenuItem key={format} onClick={() => onCopy(format)}>
            {t(`checklists.copy.formats.${format}`)}
            <HotkeyHint
              id={hotkeys[format]}
              className="ml-auto pl-4 touch:hidden"
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
