import type {
  BuildCapacity,
  BuildUnit,
  InventoryItem,
  KitContentsEntry,
  KitCounts,
  ModuleChecklistEntry,
  ModuleCounts,
  ModuleType,
  PartNeed,
} from "./interfaces/inventory.interface";

type KitPart = Pick<
  InventoryItem,
  | "guid"
  | "name"
  | "quantity"
  | "purchaseUrl"
  | "feederModuleQuantity"
  | "deviceModuleQuantity"
  | "sortingModuleQuantity"
  | "extraPartsModuleQuantity"
  | "fiveModuleDeviceExtraQuantity"
>;

export const MODULE_COUNTS_BY_BUILD_UNIT: Record<BuildUnit, ModuleCounts> = {
  threeModuleKit: {
    feederModules: 1,
    deviceModules: 1,
    fiveModuleDeviceModules: 0,
    sortingModules: 3,
    extraPartsModules: 0,
  },
  fiveModuleKit: {
    feederModules: 1,
    deviceModules: 1,
    fiveModuleDeviceModules: 1,
    sortingModules: 5,
    extraPartsModules: 0,
  },
  feederModule: {
    feederModules: 1,
    deviceModules: 0,
    fiveModuleDeviceModules: 0,
    sortingModules: 0,
    extraPartsModules: 0,
  },
  threeModuleDeviceModule: {
    feederModules: 0,
    deviceModules: 1,
    fiveModuleDeviceModules: 0,
    sortingModules: 0,
    extraPartsModules: 0,
  },
  fiveModuleDeviceModule: {
    feederModules: 0,
    deviceModules: 1,
    fiveModuleDeviceModules: 1,
    sortingModules: 0,
    extraPartsModules: 0,
  },
  sortingModule: {
    feederModules: 0,
    deviceModules: 0,
    fiveModuleDeviceModules: 0,
    sortingModules: 1,
    extraPartsModules: 0,
  },
  extraPartsModule: {
    feederModules: 0,
    deviceModules: 0,
    fiveModuleDeviceModules: 0,
    sortingModules: 0,
    extraPartsModules: 1,
  },
};

export function moduleCountsOfBuildUnits(
  buildUnit: BuildUnit,
  count: number,
): ModuleCounts {
  const perUnit = MODULE_COUNTS_BY_BUILD_UNIT[buildUnit];
  return {
    feederModules: perUnit.feederModules * count,
    deviceModules: perUnit.deviceModules * count,
    fiveModuleDeviceModules: perUnit.fiveModuleDeviceModules * count,
    sortingModules: perUnit.sortingModules * count,
    extraPartsModules: perUnit.extraPartsModules * count,
  };
}

export const BUILD_UNIT_BY_KIT_COUNT_FIELD: Record<keyof KitCounts, BuildUnit> =
  {
    threeModuleKits: "threeModuleKit",
    fiveModuleKits: "fiveModuleKit",
    extraPartsKits: "extraPartsModule",
  };

export function moduleCountsOfKits(kitCounts: KitCounts): ModuleCounts {
  const kitCountFields = Object.keys(
    BUILD_UNIT_BY_KIT_COUNT_FIELD,
  ) as (keyof KitCounts)[];
  return kitCountFields
    .map((kitCountField) =>
      moduleCountsOfBuildUnits(
        BUILD_UNIT_BY_KIT_COUNT_FIELD[kitCountField],
        kitCounts[kitCountField],
      ),
    )
    .reduce((total, moduleCounts) => ({
      feederModules: total.feederModules + moduleCounts.feederModules,
      deviceModules: total.deviceModules + moduleCounts.deviceModules,
      fiveModuleDeviceModules:
        total.fiveModuleDeviceModules + moduleCounts.fiveModuleDeviceModules,
      sortingModules: total.sortingModules + moduleCounts.sortingModules,
      extraPartsModules:
        total.extraPartsModules + moduleCounts.extraPartsModules,
    }));
}

export function quantityNeededForModules(
  part: KitPart,
  moduleCounts: ModuleCounts,
): number {
  return (
    part.feederModuleQuantity * moduleCounts.feederModules +
    part.deviceModuleQuantity * moduleCounts.deviceModules +
    part.sortingModuleQuantity * moduleCounts.sortingModules +
    part.extraPartsModuleQuantity * moduleCounts.extraPartsModules +
    part.fiveModuleDeviceExtraQuantity * moduleCounts.fiveModuleDeviceModules
  );
}

export function isKitPart(part: KitPart): boolean {
  return (
    part.feederModuleQuantity > 0 ||
    part.deviceModuleQuantity > 0 ||
    part.sortingModuleQuantity > 0 ||
    part.extraPartsModuleQuantity > 0 ||
    part.fiveModuleDeviceExtraQuantity > 0
  );
}

export function partNeedsForModules(
  parts: KitPart[],
  moduleCounts: ModuleCounts,
): PartNeed[] {
  return parts
    .map((part) => {
      const quantityNeeded = quantityNeededForModules(part, moduleCounts);
      return {
        itemGuid: part.guid,
        itemName: part.name,
        purchaseUrl: part.purchaseUrl,
        quantityNeeded,
        quantityInStock: part.quantity,
        quantityMissing: Math.max(0, quantityNeeded - part.quantity),
      };
    })
    .filter((partNeed) => partNeed.quantityNeeded > 0)
    .sort(
      (a, b) =>
        b.quantityMissing - a.quantityMissing ||
        a.itemName.localeCompare(b.itemName),
    );
}

export function buildCapacityOf(
  parts: KitPart[],
  buildUnit: BuildUnit,
): BuildCapacity {
  const perUnit = MODULE_COUNTS_BY_BUILD_UNIT[buildUnit];
  let buildableCount = Infinity;
  let limitingItemNames: string[] = [];
  for (const part of parts) {
    const quantityPerUnit = quantityNeededForModules(part, perUnit);
    if (quantityPerUnit === 0) continue;
    const buildableFromPart = Math.floor(part.quantity / quantityPerUnit);
    if (buildableFromPart < buildableCount) {
      buildableCount = buildableFromPart;
      limitingItemNames = [part.name];
    } else if (buildableFromPart === buildableCount) {
      limitingItemNames.push(part.name);
    }
  }
  const hasAssignedParts = buildableCount !== Infinity;
  return {
    buildUnit,
    hasAssignedParts,
    buildableCount: hasAssignedParts ? buildableCount : 0,
    limitingItemNames: hasAssignedParts ? limitingItemNames.sort() : [],
  };
}

export function moduleChecklistOf(
  parts: (KitPart & Pick<InventoryItem, "location">)[],
  moduleType: ModuleType,
): ModuleChecklistEntry[] {
  const perModule = MODULE_COUNTS_BY_BUILD_UNIT[moduleType];
  return parts
    .map((part) => ({
      itemGuid: part.guid,
      itemName: part.name,
      location: part.location,
      quantityPerModule: quantityNeededForModules(part, perModule),
    }))
    .filter((entry) => entry.quantityPerModule > 0)
    .sort((a, b) => a.itemName.localeCompare(b.itemName));
}

export function kitContentsOf(parts: KitPart[]): KitContentsEntry[] {
  return parts
    .map((part) => ({
      itemGuid: part.guid,
      itemName: part.name,
      threeModuleKitQuantity: quantityNeededForModules(
        part,
        MODULE_COUNTS_BY_BUILD_UNIT.threeModuleKit,
      ),
      fiveModuleKitQuantity: quantityNeededForModules(
        part,
        MODULE_COUNTS_BY_BUILD_UNIT.fiveModuleKit,
      ),
    }))
    .filter(
      (entry) =>
        entry.threeModuleKitQuantity > 0 || entry.fiveModuleKitQuantity > 0,
    )
    .sort((a, b) => a.itemName.localeCompare(b.itemName));
}
