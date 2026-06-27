import LegacyAppMount from "../LegacyAppMount";

/**
 * Catch-all route — mounts the legacy React Router SPA on every URL.
 * This is the safest 1:1 port: every existing route (`/`, `/event-venues`,
 * `/vendors/:category/:id`, `/admin/dashboard`, etc.) continues to work
 * because the legacy router handles client-side navigation as before.
 */
export const dynamicParams = true;

export default function CatchAllPage() {
  return <LegacyAppMount />;
}
