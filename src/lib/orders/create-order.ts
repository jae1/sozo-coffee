import { createAdminClient } from "@/lib/supabase/admin";
import type { CreateOrderInput } from "@/lib/validation/schemas";

export async function createOrder(
  input: CreateOrderInput,
  owner?: { authUserId: string; memberId: string; displayName: string },
) {
  const db = createAdminClient();
  const { data: existing } = await db.from("orders").select("id").eq("request_id", input.requestId).maybeSingle();
  if (existing) return { kind: "duplicate" as const };

  const { data: session } = await db.from("coffee_sessions").select("id").eq("status", "open").maybeSingle();
  if (!session) return { kind: "closed" as const };

  let memberId: string | null = owner?.memberId ?? null;
  let customerName: string;
  if (owner) {
    customerName = owner.displayName;
  } else if (input.identity.type === "member") {
    const { data: member } = await db
      .from("members")
      .select("id,display_name,disambiguator")
      .eq("id", input.identity.memberId)
      .eq("is_active", true)
      .maybeSingle();
    if (!member) return { kind: "invalid_identity" as const };
    memberId = member.id;
    customerName = [member.display_name, member.disambiguator].filter(Boolean).join(" · ");
  } else {
    customerName = input.identity.name;
  }

  const { data: menu } = await db
    .from("menu_items")
    .select("id,uses_dairy_milk,allow_hot,allow_iced,menu_item_sizes(size)")
    .eq("id", input.menuItemId)
    .eq("is_active", true)
    .maybeSingle();
  if (!menu) return { kind: "invalid_menu" as const };
  if ((input.temperature === "hot" && !menu.allow_hot) || (input.temperature === "iced" && !menu.allow_iced)) {
    return { kind: "invalid_temperature" as const };
  }
  if (!(menu.menu_item_sizes ?? []).some((option) => option.size === input.size)) {
    return { kind: "invalid_size" as const };
  }

  const { data: size } = await db
    .from("drink_sizes")
    .select("display_name")
    .eq("id", input.size)
    .maybeSingle();
  if (!size) return { kind: "invalid_size" as const };

  const { data, error } = await db
    .from("orders")
    .insert({
      request_id: input.requestId,
      session_id: session.id,
      member_id: memberId,
      customer_name: customerName,
      is_guest: input.identity.type === "guest",
      menu_item_id: menu.id,
      temperature: input.temperature,
      size: input.size,
      size_name: size.display_name,
      milk: menu.uses_dairy_milk ? "dairy" : null,
      note: input.note || null,
      push_subscription: input.pushSubscription ?? null,
      auth_user_id: owner?.authUserId ?? null,
    })
    .select("id,status")
    .single();
  if (error) throw error;
  return { kind: "created" as const, order: data };
}
