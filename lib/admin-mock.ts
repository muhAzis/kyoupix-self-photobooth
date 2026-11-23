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
  TENANT_OWNER: Object.freeze({
    online: 4,
    total: 5,
    sessionsToday: "38",
    printersLow: 1,
    healthSlug: "device-fleet",
    healthLabel: "Device Fleet",
  }),
  CASHIER: Object.freeze({
    online: 1,
    total: 2,
    sessionsToday: "12",
    printersLow: 0,
    healthSlug: "device-health",
    healthLabel: "Printer & Device Health",
  }),
  OPERATOR: Object.freeze({
    online: 3,
    total: 4,
    sessionsToday: "26",
    printersLow: 1,
    healthSlug: "device-fleet",
    healthLabel: "Device Fleet",
  }),
});
