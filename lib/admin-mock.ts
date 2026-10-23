import type { T_AdminRole } from "./navigation";

/** Display-only identity; never use this as authorization for live data. */
export const ADMIN_MOCK_ACCOUNT = Object.freeze({
  name: "Kyoupix Studio",
  email: "studio@example.com",
});

export type T_MockFleet = {
  online: number;
  total: number;
  sessionsToday: string;
  printersLow: number;
  healthSlug: string;
  healthLabel: string;
};

/** Sample operational numbers shown in the sidebar footer; replace with live data later. */
export const ADMIN_MOCK_FLEET: Record<T_AdminRole, T_MockFleet> = Object.freeze({
  SUPERADMIN: Object.freeze({
    online: 118,
    total: 128,
    sessionsToday: "1,204",
    printersLow: 6,
    healthSlug: "device-health",
    healthLabel: "Printer & Device Health",
  }),
  TENANT: Object.freeze({
    online: 4,
    total: 5,
    sessionsToday: "38",
    printersLow: 1,
    healthSlug: "device-fleet",
    healthLabel: "Device Fleet",
  }),
});
