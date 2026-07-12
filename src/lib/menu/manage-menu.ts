import { createAdminClient } from "@/lib/supabase/admin";
import type { ManagedMenuItem } from "@/types/coffee";

type MenuRow = {
  id: string;
  display_name: string;
  uses_dairy_milk: boolean;
  is_active: boolean;
  sort_order: number;
  image_path: string | null;
};

function toMenuItem(row: MenuRow): ManagedMenuItem {
  return {
    id: row.id,
    displayName: row.display_name,
    usesDairyMilk: row.uses_dairy_milk,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    imagePath: row.image_path,
  };
}

export function createMenuItemId(displayName: string) {
  const normalized = displayName
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
  return normalized || `drink-${crypto.randomUUID().slice(0, 8)}`;
}

export function canDeactivateMenuItem(activeCount: number) {
  return activeCount > 1;
}

export async function getManagedMenu(): Promise<ManagedMenuItem[]> {
  const db = createAdminClient();
  const { data, error } = await db
    .from("menu_items")
    .select("id,display_name,uses_dairy_milk,is_active,sort_order,image_path")
    .order("sort_order")
    .order("display_name");
  if (error) throw error;
  return ((data ?? []) as MenuRow[]).map(toMenuItem);
}

export async function getActiveMenu() {
  return (await getManagedMenu()).filter((item) => item.isActive);
}

export async function addMenuItem(input: { displayName: string; usesDairyMilk: boolean }) {
  const db = createAdminClient();
  const displayName = input.displayName.trim();
  const { data: last } = await db
    .from("menu_items")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  let id = createMenuItemId(displayName);
  const { data: idMatch } = await db.from("menu_items").select("id").eq("id", id).maybeSingle();
  if (idMatch) id = `${id.slice(0, 54)}-${crypto.randomUUID().slice(0, 8)}`;

  const { data, error } = await db
    .from("menu_items")
    .insert({
      id,
      display_name: displayName,
      uses_dairy_milk: input.usesDairyMilk,
      is_active: true,
      sort_order: (last?.sort_order ?? 0) + 1,
      image_path: null,
    })
    .select("id,display_name,uses_dairy_milk,is_active,sort_order,image_path")
    .single();
  if (error) {
    if (error.code === "23505") return { kind: "duplicate" as const };
    throw error;
  }
  return { kind: "created" as const, item: toMenuItem(data as MenuRow) };
}

export async function setMenuAvailability(id: string, isActive: boolean) {
  const db = createAdminClient();
  const { data: current } = await db.from("menu_items").select("id,is_active").eq("id", id).maybeSingle();
  if (!current) return { kind: "not_found" as const };
  if (current.is_active === isActive) {
    const items = await getManagedMenu();
    return { kind: "updated" as const, item: items.find((item) => item.id === id)! };
  }
  if (!isActive) {
    const { count } = await db
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);
    if (!canDeactivateMenuItem(count ?? 0)) return { kind: "active_required" as const };
  }
  const { data, error } = await db
    .from("menu_items")
    .update({ is_active: isActive })
    .eq("id", id)
    .select("id,display_name,uses_dairy_milk,is_active,sort_order,image_path")
    .single();
  if (error) throw error;
  return { kind: "updated" as const, item: toMenuItem(data as MenuRow) };
}
