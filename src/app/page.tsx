import { LoginPageExperience } from "@/components/account/login-page-experience";
import { getMemberSession, getRoleLandingPath } from "@/lib/auth/member-session";
import { getActiveMenu } from "@/lib/menu/manage-menu";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getMemberSession();
  if (session) redirect(getRoleLandingPath(session));
  const menu = await getActiveMenu().catch(() => []);
  return <LoginPageExperience menu={menu} />;
}
