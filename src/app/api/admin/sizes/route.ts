import { requireAdminRole } from "@/lib/auth/require-role";
import { apiError, validationError } from "@/lib/http/responses";
import { getDrinkSizes, updateDrinkSizeName } from "@/lib/menu/manage-sizes";
import { updateSizeNameSchema } from "@/lib/validation/schemas";
import { NextResponse } from "next/server";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  const authorization = await requireAdminRole();
  if ("response" in authorization) return authorization.response;
  try {
    return NextResponse.json({ sizes: await getDrinkSizes() }, { headers: noStore });
  } catch {
    return apiError(500, "size_load_failed", "Could not load drink sizes.");
  }
}

export async function PATCH(request: Request) {
  const authorization = await requireAdminRole();
  if ("response" in authorization) return authorization.response;
  const parsed = updateSizeNameSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  try {
    const result = await updateDrinkSizeName(parsed.data.id, parsed.data.displayName);
    if (result.kind === "duplicate") return apiError(409, "duplicate_size_name", "Each size needs a different name.");
    return NextResponse.json(result.size, { headers: noStore });
  } catch {
    return apiError(500, "size_update_failed", "Could not update this size name.");
  }
}
