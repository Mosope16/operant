import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { InventoryService } from "@/lib/services/inventory.service";
import { InventoryClient } from "@/components/inventory/InventoryClient";

export default async function InventoryPage() {
  const user = await requireModuleAccess("inventory");

  const [itemsData, recentTransactions] = await Promise.all([
    InventoryService.getInventoryItems(),
    InventoryService.getRecentTransactions(40),
  ]);

  const stats =
    itemsData.total <= itemsData.items.length
      ? InventoryService.calculateStatsFromItems(itemsData.items)
      : await InventoryService.getInventoryStats();

  const canManage = ["OWNER", "ADMIN", "MANAGER"].includes(user.role);

  return (
    <div className="w-full">
      <InventoryClient
        initialItems={itemsData.items}
        stats={stats}
        recentTransactions={recentTransactions}
        canManage={canManage}
      />
    </div>
  );
}

