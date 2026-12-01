import { KIT_PART_QUANTITY_FIELDS } from "@/lib/constants/kits";
import type { KitPartUsageProps } from "@/lib/interfaces/inventory";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export function KitPartUsage({ item, className }: KitPartUsageProps) {
  const { t } = useTranslation("inventory");
  const usedFields = KIT_PART_QUANTITY_FIELDS.filter(
    (field) => item[field] > 0,
  );
  if (usedFields.length === 0) return null;
  return (
    <ul
      aria-label={t("items.kitUsage.label", { name: item.name })}
      className={cn("flex flex-wrap gap-x-2.5 gap-y-0.5", className)}
    >
      {usedFields.map((field) => (
        <li key={field} className="whitespace-nowrap">
          {t(`items.kitUsage.${field}`, { count: item[field] })}
        </li>
      ))}
    </ul>
  );
}
