import { T_IconList } from "@/components/core/Icon";

export type T_AdminRole = "SUPERADMIN" | "TENANT";
export type T_BadgeTone = "live" | "warning" | "info" | "new";
export type T_AdminSection = {
  slug: string;
  title: string;
  description: string;
  badge?: { label: string; tone: T_BadgeTone };
};
export type T_AdminGroup = {
  label: string;
  icon: T_IconList;
  items: T_AdminSection[]
};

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
  TENANT: { label: "Tenant admin", scope: "Kyoupix Studio · 5 kiosks", name: "Kyoupix Studio", email: "studio@example.com", plan: "Pro plan · renews 12 Nov" },
};

export const NAV: Record<T_AdminRole, T_AdminGroup[]> = {
  SUPERADMIN: [
    { label: "Overview", icon: "LuLayoutDashboard", items: [
      { slug: "live-operations", title: "Live Operations", description: "Real-time activity across every tenant and kiosk.", badge: { label: "Live", tone: "live" } },
      { slug: "revenue-aggregate", title: "Revenue Aggregate", description: "Platform-wide gross volume and fees." },
    ] },
    { label: "Tenant Operations", icon: "LuBuilding2", items: [
      { slug: "tenants", title: "All Tenants", description: "Every business running Kyoupix booths.", badge: { label: "128", tone: "info" } },
      { slug: "onboarding", title: "Onboarding & Provisioning", description: "New tenant setup and kiosk allocation.", badge: { label: "3", tone: "new" } },
      { slug: "billing", title: "Subscription & Billing", description: "Plans, invoices and renewals." },
    ] },
    { label: "Hardware & Fleet Registry", icon: "LuCpu", items: [
      { slug: "kiosk-units", title: "All Kiosk Units", description: "Registered kiosk hardware across tenants." },
      { slug: "pairing-terminal", title: "Pairing Terminal", description: "Issue and revoke kiosk pairing codes." },
      { slug: "device-health", title: "Printer & Device Health", description: "Paper, ink and device diagnostics.", badge: { label: "Low", tone: "warning" } },
    ] },
    { label: "Master Design & Engine", icon: "LuPalette", items: [
      { slug: "canvas-engine", title: "Preset Canvas Engine", description: "Master layout presets for all tenants." },
      { slug: "global-assets", title: "Global Assets", description: "Shared frames, stickers and fonts." },
    ] },
    { label: "System & Governance", icon: "LuFingerprint", items: [
      { slug: "audit-trail", title: "Audit Trail", description: "Who changed what, and when." },
      { slug: "webhook-logs", title: "Webhook & Gateway Logs", description: "Midtrans callbacks and delivery status.", badge: { label: "2 failed", tone: "warning" } },
      { slug: "platform-settings", title: "Platform Settings", description: "Global configuration and feature flags." },
    ] },
  ],
  TENANT: [
    { label: "Dashboard", icon: "LuActivity", items: [
      { slug: "live-sales", title: "Live Sales", description: "Today's sales as they happen.", badge: { label: "Live", tone: "live" } },
      { slug: "kiosk-status", title: "Kiosk Status", description: "Online state of every booth." },
    ] },
    { label: "Kiosk Management", icon: "LuStore", items: [
      { slug: "device-fleet", title: "Device Fleet", description: "Your paired kiosks and printers.", badge: { label: "Low", tone: "warning" } },
      { slug: "pairing-kiosk", title: "Pairing Kiosk", description: "Pair a new booth with its code." },
      { slug: "display-branding", title: "Display & Branding", description: "Attract screen, colors and logo." },
    ] },
    { label: "Layouts & Catalog", icon: "LuPalette", items: [
      { slug: "active-layouts", title: "Active Layouts", description: "Packages and layouts offered at booths." },
      { slug: "custom-frames", title: "Custom Frames", description: "Your branded photo frames.", badge: { label: "New", tone: "new" } },
      { slug: "filter-profiles", title: "Filter Profiles", description: "Filters and print styles customers can pick." },
    ] },
    { label: "Sales & Customers", icon: "LuReceipt", items: [
      { slug: "transactions", title: "Transaction Logs", description: "QRIS payments settled through Midtrans." },
      { slug: "photo-sessions", title: "Photo Sessions & Vault", description: "Every session and its gallery." },
    ] },
    { label: "Business Settings", icon: "LuSettings2", items: [
      { slug: "business-profile", title: "Profile & Venue", description: "Business details and venues." },
      { slug: "payouts", title: "Payout & Settlement", description: "Bank account and settlement schedule." },
      { slug: "team-access", title: "Team Access", description: "Staff who can manage your booths." },
    ] },
  ],
};

export const DASHBOARD_ICON = "LuWallet";
export const findSection = (slug: string) => {
  for (const role of ["SUPERADMIN", "TENANT"] as T_AdminRole[])
    for (const g of NAV[role]) {
      const item = g.items.find((i) => i.slug === slug);
      if (item) return { ...item, role, group: g };
    }
  return undefined;
};
