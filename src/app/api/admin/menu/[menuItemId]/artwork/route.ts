import { requireAdminRole } from "@/lib/auth/require-role";
import { apiError } from "@/lib/http/responses";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export async function POST(request: Request, context: { params: Promise<{ menuItemId: string }> }) {
  const authorization = await requireAdminRole();
  if ("response" in authorization) return authorization.response;
  const { menuItemId } = await context.params;
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(menuItemId)) return apiError(400, "invalid_menu_id", "That drink identifier is invalid.");
  const formData = await request.formData().catch(() => null);
  const artwork = formData?.get("artwork");
  if (!(artwork instanceof File)) return apiError(400, "artwork_required", "Choose an image to upload.");
  const extension = allowedTypes.get(artwork.type);
  if (!extension) return apiError(400, "invalid_artwork_type", "Use a JPG, PNG, or WebP image.");
  if (artwork.size > 5 * 1024 * 1024) return apiError(400, "artwork_too_large", "Artwork must be 5 MB or smaller.");
  const db = createAdminClient();
  const { data: item } = await db.from("menu_items").select("id").eq("id", menuItemId).is("archived_at", null).maybeSingle();
  if (!item) return apiError(404, "menu_not_found", "That drink no longer exists.");
  const path = `${menuItemId}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await db.storage.from("menu-artwork").upload(path, await artwork.arrayBuffer(), { contentType: artwork.type });
  if (uploadError) return apiError(500, "artwork_upload_failed", "Could not upload this image.");
  const { data: publicUrl } = db.storage.from("menu-artwork").getPublicUrl(path);
  const { error: updateError } = await db.from("menu_items").update({ image_path: publicUrl.publicUrl }).eq("id", menuItemId);
  if (updateError) return apiError(500, "artwork_save_failed", "The image uploaded but could not be attached to this drink.");
  return NextResponse.json({ imagePath: publicUrl.publicUrl }, { headers: { "Cache-Control": "no-store" } });
}
