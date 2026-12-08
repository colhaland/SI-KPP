import { redirect } from "next/navigation";
import { requirePermission } from "../../server/rbac/require-permission";
import { listSettingVersions } from "./service";

export async function getConfigurationPageData() {
  const access = await requirePermission("configuration.view");
  if (!access.ok) redirect("/sign-in");

  const canUpdate = await requirePermission("configuration.update");
  return {
    entries: await listSettingVersions(),
    canUpdate: canUpdate.ok,
  };
}
