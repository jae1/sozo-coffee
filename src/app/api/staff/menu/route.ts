import { requireStaffRole } from "@/lib/auth/require-role";
import { apiError, validationError } from "@/lib/http/responses";
import { addMenuItem, getManagedMenu, setMenuAvailability } from "@/lib/menu/manage-menu";
import { createMenuItemSchema, updateMenuAvailabilitySchema } from "@/lib/validation/schemas";
import { NextResponse } from "next/server";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  const authorization = await requireStaffRole();
  if ("response" in authorization) return authorization.response;
  try {
    return NextResponse.json({ items: await getManagedMenu() }, { headers: noStore });
  } catch {
    return apiError(500, "menu_load_failed", "Could not load the menu.");
  }
}

export async function POST(request: Request) {
  const authorization = await requireStaffRole();
  if ("response" in authorization) return authorization.response;
  const parsed = createMenuItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  try {
    const result = await addMenuItem(parsed.data);
    if (result.kind === "duplicate") return apiError(409, "duplicate_menu_name", "A drink with that name already exists.");
    return NextResponse.json(result.item, { status: 201, headers: noStore });
  } catch {
    return apiError(500, "menu_create_failed", "Could not add this drink.");
  }
}

export async function PATCH(request: Request) {
  const authorization = await requireStaffRole();
  if ("response" in authorization) return authorization.response;
  const parsed = updateMenuAvailabilitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  try {
    const result = await setMenuAvailability(parsed.data.id, parsed.data.isActive);
    if (result.kind === "not_found") return apiError(404, "menu_not_found", "That drink no longer exists.");
    if (result.kind === "active_required") return apiError(409, "active_menu_required", "At least one drink must remain available.");
    return NextResponse.json(result.item, { headers: noStore });
  } catch {
    return apiError(500, "menu_update_failed", "Could not update this drink.");
  }
}
