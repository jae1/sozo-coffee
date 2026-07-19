import { createAdminClient } from "@/lib/supabase/admin";
import type { DrinkSize, SizeChoice } from "@/types/coffee";

type SizeRow = {
  id: DrinkSize;
  display_name: string;
};

function toSizeChoice(row: SizeRow): SizeChoice {
  return { id: row.id, displayName: row.display_name };
}

export async function getDrinkSizes(): Promise<SizeChoice[]> {
  const { data, error } = await createAdminClient()
    .from("drink_sizes")
    .select("id,display_name")
    .order("sort_order");
  if (error) throw error;
  return ((data ?? []) as SizeRow[]).map(toSizeChoice);
}

export async function updateDrinkSizeName(id: DrinkSize, displayName: string) {
  const { data, error } = await createAdminClient()
    .from("drink_sizes")
    .update({ display_name: displayName.trim() })
    .eq("id", id)
    .select("id,display_name")
    .single();
  if (error) {
    if (error.code === "23505") return { kind: "duplicate" as const };
    throw error;
  }
  return { kind: "updated" as const, size: toSizeChoice(data as SizeRow) };
}
