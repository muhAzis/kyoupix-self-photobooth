import TeamAccess from "@/components/(admin-group)/pages/admin/business-settings/TeamAccess.page";
import AllKioskUnits from "@/components/(admin-group)/pages/superadmin/hardware-fleet-regs/AllKioskUnits.page";
import AllTenants from "@/components/(admin-group)/pages/superadmin/tenant-operations/AllTenants.page";
import OnboardingProvisioning from "@/components/(admin-group)/pages/superadmin/tenant-operations/OnboardingProvisioning.page";
import { T_IconList } from "@/components/core/Icon";
import { JSX } from "react/jsx-runtime";

export type T_AdminRole = "SUPERADMIN" | "TENANT_OWNER" | "OPERATOR" | "CASHIER";
export type T_BadgeTone = "live" | "warning" | "info" | "new";
export type T_AdminSection = {
  slug: string;
  title: string;
  description: string;
  badge: { label: string; tone: T_BadgeTone } | null;
  component: JSX.Element | null;
};
export type T_AdminGroup = {
  label: string;
  icon: T_IconList;
  items: readonly T_AdminSection[];
};
export type T_Section = {
    role: T_AdminRole;
    group: T_AdminGroup;
    slug: string;
    title: string;
    description: string;
    badge: {
        label: string;
        tone: T_BadgeTone;
    } | null;
    component: React.ReactNode | null;
} | undefined;

export const ROLE_INFO: Record<
  T_AdminRole,
  {
    label: string;
    scope: string;
    name: string;
    email: string;
    plan: string
  }
> = {
  SUPERADMIN: { label: "Superadmin", scope: "Platform-wide access", name: "Kyoupix HQ", email: "ops@kyoupix.id", plan: "Platform owner" },
  TENANT_OWNER: { label: "Tenant admin", scope: "Kyoupix Studio · 5 kiosks", name: "Kyoupix Studio", email: "studio@example.com", plan: "Pro plan · renews 12 Nov" },
  OPERATOR: { label: "Field operator", scope: "Kyoupix Studio · 5 kiosks", name: "Kyoupix Studio", email: "studio@example.com", plan: "Pro plan · renews 12 Nov" },
  CASHIER: { label: "Cashier", scope: "Kyoupix Studio · 5 kiosks", name: "Kyoupix Studio", email: "studio@example.com", plan: "Pro plan · renews 12 Nov" },
};

const MENUS = [
  // SUPERADMIN Menus
  { label: "Overview", icon: "LuLayoutDashboard", items: [
    { slug: "live-operations", title: "Live Operations", description: "Real-time activity across every tenant and kiosk.", badge: { label: "Live", tone: "live" }, component: null },
    { slug: "revenue-aggregate", title: "Revenue Aggregate", description: "Platform-wide gross volume and fees.", badge: null, component: null },
  ] },
  { label: "Tenant Operations", icon: "LuBuilding2", items: [
    { slug: "tenants", title: "All Tenants", description: "Every business running Kyoupix booths.", badge: { label: "128", tone: "info" }, component: <AllTenants /> },
    { slug: "onboarding", title: "Onboarding & Provisioning", description: "New tenant setup and kiosk allocation.", badge: { label: "3", tone: "new" }, component: <OnboardingProvisioning/> },
    { slug: "billing", title: "Subscription & Billing", description: "Plans, invoices and renewals.", badge: null, component: null },
  ] },
  { label: "Hardware & Fleet Registry", icon: "LuCpu", items: [
    { slug: "kiosk-units", title: "All Kiosk Units", description: "Global inventory of registered photobooth units, license tiers, and hardware pairing status across all tenants.", badge: null, component: <AllKioskUnits /> },
    { slug: "pairing-terminal", title: "Pairing Terminal", description: "Issue and revoke kiosk pairing codes.", badge: null, component: null },
    { slug: "device-health", title: "Printer & Device Health", description: "Paper, ink and device diagnostics.", badge: { label: "Low", tone: "warning" }, component: null },
  ] },
  { label: "Master Design & Engine", icon: "LuPalette", items: [
    { slug: "canvas-engine", title: "Preset Canvas Engine", description: "Master layout presets for all tenants.", badge: null, component: null },
    { slug: "global-assets", title: "Global Assets", description: "Shared frames, stickers and fonts.", badge: null, component: null },
  ] },
  { label: "System & Governance", icon: "LuFingerprint", items: [
    { slug: "audit-trail", title: "Audit Trail", description: "Who changed what, and when.", badge: null, component: null },
    { slug: "webhook-logs", title: "Webhook & Gateway Logs", description: "Midtrans callbacks and delivery status.", badge: { label: "2 failed", tone: "warning" }, component: null },
    { slug: "platform-settings", title: "Platform Settings", description: "Global configuration and feature flags.", badge: null, component: null },
  ] },

  // TENANT Menus
  { label: "Dashboard", icon: "LuActivity", items: [
    { slug: "live-sales", title: "Live Sales", description: "Today's sales as they happen.", badge: { label: "Live", tone: "live" }, component: null },
    { slug: "kiosk-status", title: "Kiosk Status", description: "Online state of every booth.", badge: null, component: null },
  ] },
  { label: "Kiosk Management", icon: "LuStore", items: [
    { slug: "device-fleet", title: "Device Fleet", description: "Your paired kiosks and printers.", badge: { label: "Low", tone: "warning" }, component: null },
    { slug: "pairing-kiosk", title: "Pairing Kiosk", description: "Pair a new booth with its code.", badge: null, component: null },
    { slug: "display-branding", title: "Display & Branding", description: "Attract screen, colors and logo.", badge: null, component: null },
  ] },
  { label: "Layouts & Catalog", icon: "LuPalette", items: [
    { slug: "active-layouts", title: "Active Layouts", description: "Packages and layouts offered at booths.", badge: null, component: null },
    { slug: "custom-frames", title: "Custom Frames", description: "Your branded photo frames.", badge: { label: "New", tone: "new" }, component: null },
    { slug: "filter-profiles", title: "Filter Profiles", description: "Filters and print styles customers can pick.", badge: null, component: null },
  ] },
  { label: "Sales & Customers", icon: "LuReceipt", items: [
    { slug: "transactions", title: "Transaction Logs", description: "QRIS payments settled through Midtrans.", badge: null, component: null },
    { slug: "photo-sessions", title: "Photo Sessions & Vault", description: "Every session and its gallery.", badge: null, component: null },
  ] },
  { label: "Business Settings", icon: "LuSettings2", items: [
    { slug: "business-profile", title: "Profile & Venue", description: "Business details and venues.", badge: null, component: null },
    { slug: "payouts", title: "Payout & Settlement", description: "Bank account and settlement schedule.", badge: null, component: null },
    { slug: "team-access", title: "Team Access", description: "Staff who can manage your booths.", badge: null, component: <TeamAccess/> },
  ] },
] as const;

export type T_MenuSlug = typeof MENUS[number]["items"][number]["slug"];

export const ROLE_NAV: Record<T_AdminRole, T_MenuSlug[]> = {
  SUPERADMIN: [
    "live-operations",
    "revenue-aggregate",
    "tenants",
    "onboarding",
    "billing",
    "kiosk-units",
    "pairing-terminal",
    "device-health",
    "canvas-engine",
    "global-assets",
    "audit-trail",
    "webhook-logs",
    "platform-settings",
  ],
  TENANT_OWNER: [
    "live-sales",
    "kiosk-status",
    "device-fleet",
    "pairing-kiosk",
    "display-branding",
    "active-layouts",
    "custom-frames",
    "filter-profiles",
    "transactions",
    "photo-sessions",
    "business-profile",
    "payouts",
    "team-access",
  ],
  CASHIER: [
    "live-sales",
    "kiosk-status",
    "transactions",
    "photo-sessions"
  ],
  OPERATOR: [
    "kiosk-status",
    "device-fleet",
    "pairing-kiosk",
    "display-branding",
    "active-layouts",
    "custom-frames",
    "filter-profiles",
    "transactions",
    "photo-sessions"
  ]
}

export const NAV = (role: T_AdminRole) => {
  const roleNavs = ROLE_NAV[role];
  const menus = MENUS.map((group) => ({
    ...group,
    items: group.items.filter((item) => roleNavs.includes(item.slug)),
  })).filter((group) => group.items.length > 0);

  return menus;
}

export const DASHBOARD_ICON = "LuWallet";
export const findSection = (slug: string): T_Section => {
  for (const role of ["SUPERADMIN", "TENANT_OWNER", "CASHIER", "OPERATOR"] as T_AdminRole[])
    for (const g of NAV(role)) {
      const item = g.items.find((i) => i.slug === slug);
      if (item) return { ...item, role, group: g };
    }
  return undefined;
};
