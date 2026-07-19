import { createAdminClient } from "@/lib/supabase/admin";
import type { DrinkSize, ManagedMenuItem, Temperature } from "@/types/coffee";

type MenuRow = {
  id: string;
  display_name: string;
  uses_dairy_milk: boolean;
  is_active: boolean;
  sort_order: number;
  image_path: string | null;
  allow_hot: boolean;
  allow_iced: boolean;
  default_temperature: Temperature;
  default_size: DrinkSize;
  menu_item_sizes: { size: DrinkSize }[] | null;
};

function toMenuItem(row: MenuRow): ManagedMenuItem {
  return {
    id: row.id,
    displayName: row.display_name,
    usesDairyMilk: row.uses_dairy_milk,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    imagePath: row.image_path,
    availableSizes: (row.menu_item_sizes ?? []).map((item) => item.size),
    defaultSize: row.default_size,
    availableTemperatures: [row.allow_hot ? "hot" : null, row.allow_iced ? "iced" : null].filter(Boolean) as Temperature[],
    defaultTemperature: row.default_temperature,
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
    .select("id,display_name,uses_dairy_milk,is_active,sort_order,image_path,allow_hot,allow_iced,default_temperature,default_size,menu_item_sizes(size)")
    .is("archived_at", null)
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
    .select("id,display_name,uses_dairy_milk,is_active,sort_order,image_path,allow_hot,allow_iced,default_temperature,default_size,menu_item_sizes(size)")
    .single();
  if (error) {
    if (error.code === "23505") return { kind: "duplicate" as const };
    throw error;
  }
  await db.from("menu_item_sizes").insert((["small", "medium", "large"] as DrinkSize[]).map((size) => ({ menu_item_id: data.id, size })));
  const item = (await getManagedMenu()).find((candidate) => candidate.id === data.id)!;
  return { kind: "created" as const, item };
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
    .select("id,display_name,uses_dairy_milk,is_active,sort_order,image_path,allow_hot,allow_iced,default_temperature,default_size,menu_item_sizes(size)")
    .single();
  if (error) throw error;
  return { kind: "updated" as const, item: toMenuItem(data as MenuRow) };
}

export async function updateMenuItemConfiguration(input: {
  id: string;
  displayName: string;
  usesDairyMilk: boolean;
  availableSizes: DrinkSize[];
  defaultSize: DrinkSize;
  availableTemperatures: Temperature[];
  defaultTemperature: Temperature;
}) {
  const db = createAdminClient();
  const { data: current } = await db.from("menu_items").select("id").eq("id", input.id).is("archived_at", null).maybeSingle();
  if (!current) return { kind: "not_found" as const };
  const { error } = await db.from("menu_items").update({
    display_name: input.displayName.trim(),
    uses_dairy_milk: input.usesDairyMilk,
    allow_hot: input.availableTemperatures.includes("hot"),
    allow_iced: input.availableTemperatures.includes("iced"),
    default_temperature: input.defaultTemperature,
    default_size: input.defaultSize,
  }).eq("id", input.id);
  if (error) {
    if (error.code === "23505") return { kind: "duplicate" as const };
    throw error;
  }
  const { error: deleteError } = await db.from("menu_item_sizes").delete().eq("menu_item_id", input.id);
  if (deleteError) throw deleteError;
  const { error: insertError } = await db.from("menu_item_sizes").insert(input.availableSizes.map((size) => ({ menu_item_id: input.id, size })));
  if (insertError) throw insertError;
  const item = (await getManagedMenu()).find((candidate) => candidate.id === input.id)!;
  return { kind: "updated" as const, item };
}

export async function archiveMenuItem(id: string) {
  const db = createAdminClient();
  const { data: current } = await db
    .from("menu_items")
    .select("id,is_active")
    .eq("id", id)
    .is("archived_at", null)
    .maybeSingle();
  if (!current) return { kind: "not_found" as const };
  if (current.is_active) {
    const { count } = await db
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true)
      .is("archived_at", null);
    if (!canDeactivateMenuItem(count ?? 0)) return { kind: "active_required" as const };
  }
  const { error } = await db
    .from("menu_items")
    .update({ is_active: false, archived_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
  return { kind: "archived" as const };
}
