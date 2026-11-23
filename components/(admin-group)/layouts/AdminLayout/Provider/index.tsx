"use client";

import { useTheme } from 'next-themes';
import Icon from "@/components/core/Icon";
import ThemeSwitcher from "@/components/core/ThemeSwitcher";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarHeader, 
  SidebarInset, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarMenuSub, 
  SidebarMenuSubButton, 
  SidebarMenuSubItem, 
  SidebarProvider, 
  SidebarTrigger 
} from "@/components/ui/sidebar";
import { NAV, ROLE_INFO, T_AdminRole, T_BadgeTone, findSection } from "@/lib/navigation";
import { ADMIN_MOCK_FLEET } from "@/lib/admin-mock";
import { cn } from "cn";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Session } from 'next-auth';

const BADGE: Record<T_BadgeTone, string> = {
  live: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  info: "bg-primary/10 text-primary",
  new: "bg-teal-500/15 text-foreground",
};

function NavBadge({ label, tone }: { label: string; tone: T_BadgeTone }) {
  return (
    <span className={`ml-auto flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none ${BADGE[tone]}`}>
      {tone === "live" && <span className="size-1.5 animate-pulse rounded-full bg-success" />}
      {label}
    </span>
  );
}

type T_AdminLayout = {
  children: React.ReactNode;
  user: Session["user"];
};

const AdminLayoutProvider = ({ children, user }: T_AdminLayout) => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted ? resolvedTheme === "dark" : false;
  const path = usePathname();
  const navigate = useRouter();
  const role = user?.role;
  const info = user;
  const fleet = ADMIN_MOCK_FLEET[role!];
  const current = findSection(path.split("/")[2] ?? "")
  const [roleplay, setRoleplay] = useState<T_AdminRole>(current ? current.role : role);
  const groups = NAV(role === "SUPERADMIN" ? roleplay : role!);
  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null);

  // useEffect(() => {
  //   const current = findSection(path.split("/")[2] ?? "");
  //   if (current && current.role !== (role === "SUPERADMIN" ? roleplay : role)) navigate.push("/admin");
  // }, []);

  // console.log({ user, role, roleplay, groups});

  const switchRole = (next: T_AdminRole) => {
    setRoleplay(next);
    localStorage.setItem("kyoupix-admin-role", next);
    // const current = findSection(path.split("/")[2] ?? "");
    // if (current && current.role !== next) navigate.push("/admin");
    navigate.push("/admin")
  };

  return (
    <SidebarProvider ref={setRootEl} className={cn("admin-app", isDark && "admin-dark")}>
      <Sidebar collapsible="icon" variant="floating" className="p-3">
        <SidebarHeader className="gap-4 px-3 pb-2 pt-6">
          <Link href="/admin" className="w-fit px-2 text-2xl font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            Kyou<span className="font-pixel text-twilight-500">pix</span>
          </Link>
          <div className="hidden text-center font-pixel text-lg text-primary group-data-[collapsible=icon]:block">K</div>
          {role === "SUPERADMIN"
          ? <div role="tablist" aria-label="Preview navigation as" className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1 group-data-[collapsible=icon]:hidden">
              {(["SUPERADMIN", "TENANT_OWNER"] as T_AdminRole[]).map((r) => (
                <button
                  key={r}
                  role="tab"
                  aria-selected={roleplay === r}
                  onClick={() => switchRole(r)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide transition-colors",
                    roleplay === r ? "admin-gradient text-snow shadow-soft" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon icon={r === "SUPERADMIN" ? "LuShieldCheck" : "LuStore"} className="size-3.5" />
                  <span>{r === "SUPERADMIN" ? "Superadmin" : "Tenant"}</span>
                </button>
              ))}
            </div>
          : null}
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={path === "/admin"}
                  tooltip="Home"
                  render={
                    <Link className="flex gap-2 items-center" href="/admin"><Icon icon="LuLayoutDashboard" /> <span>Home</span></Link>
                  }
                />
              </SidebarMenuItem>
              {groups.map((g) => {
                const childActive = g.items.some((it) => path === `/admin/${it.slug}`);
                return (
                  <Collapsible key={`${role}-${g.label}`} defaultOpen={childActive || g === groups[0]} className="group/collapsible">
                    <SidebarMenuItem>
                      <CollapsibleTrigger
                        className="w-full"
                        render={
                          <SidebarMenuButton tooltip={g.label} isActive={childActive}>
                            <Icon icon={g.icon} /> <span className="truncate">{g.label}</span>
                            <Icon icon="LuChevronRight" className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
                          </SidebarMenuButton>
                        }
                      />
                      <CollapsibleContent className="overflow-hidden">
                        <SidebarMenuSub>
                          {g.items.map((it) => (
                            <SidebarMenuSubItem key={it.slug}>
                              <SidebarMenuSubButton
                                isActive={path === `/admin/${it.slug}`}
                                render={
                                  <Link className="flex w-full min-h-fit gap-2 items-center justify-between" href={`/admin/${it.slug}`}>
                                    <span className="">{it.title}</span>
                                    {it.badge && <NavBadge {...it.badge} />}
                                  </Link>
                                }
                              />
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="gap-2">
          <div className="admin-soft-gradient rounded-2xl p-3 group-data-[collapsible=icon]:hidden">
            <div className="flex items-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Booth network</p>
              <span className="ml-auto flex items-center gap-1 text-[10px] font-medium text-success">
                <span className="size-1.5 animate-pulse rounded-full bg-success" /> Live
              </span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="admin-gradient h-full rounded-full" style={{ width: `${Math.round((fleet.online / fleet.total) * 100)}%` }} />
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">{fleet.online} of {fleet.total} kiosks</span> online
            </p>
            <div className="mt-2.5 space-y-1 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Sessions today</span>
                <span className="font-medium text-foreground">{fleet.sessionsToday}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Printer paper</span>
                <span className={fleet.printersLow ? "font-medium text-warning" : "font-medium text-success"}>
                  {fleet.printersLow ? `${fleet.printersLow} low` : "All good"}
                </span>
              </div>
            </div>
            <Link href={`/admin/${fleet.healthSlug}`} className="mt-3 flex items-center justify-between gap-2 rounded-full bg-card px-3 py-2 text-[11px] font-medium text-foreground shadow-soft">
              <span className="truncate">{fleet.healthLabel}</span>
              <Icon icon="LuChevronRight" className="size-3 shrink-0 text-muted-foreground" />
            </Link>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex w-full items-center gap-3 bg-background/60 px-4 py-6 backdrop-blur-sm md:px-8">
          <SidebarTrigger />
          {/* <div className="relative hidden max-w-sm flex-1 md:block">
            <Icon icon="LuSearch" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder={role === "SUPERADMIN" ? "Search tenants, kiosks, logs…" : "Search booths, sessions, orders…"} className="h-11 rounded-full border-0 bg-card pl-9 shadow-none" />
          </div> */}
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-card px-3 py-2 text-xs text-muted-foreground sm:flex">
              {role === "SUPERADMIN" ? <Icon icon="LuShieldCheck" className="size-3.5 text-primary" /> : <Icon icon="LuStore" className="size-3.5 text-primary" />}
              {/* {info.scope} */}
              {role === "SUPERADMIN" ? "Platform-wide access" : "Kyoupix Studio · 5 kiosks"}
            </span>
            <ThemeSwitcher/>
            <Button variant="ghost" size="icon" className="relative rounded-full bg-card" aria-label="Notifications"><Icon icon="LuBell"/><span className="absolute right-2 top-2 size-2 rounded-full bg-destructive" /></Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" aria-label="Account menu" className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 data-[state=open]:bg-card lg:pr-3">
                    <span className="admin-gradient flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">{info?.name?.[0]}</span>
                    <span className="hidden max-w-48 text-left lg:block">
                      <span className="block truncate text-sm text-foreground">{info?.email}</span>
                      <span className="block text-[11px] text-muted-foreground">{role}</span>
                    </span>
                    <Icon icon="LuChevronDown" className="hidden size-3 text-muted-foreground lg:block" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className={cn("admin-app", isDark && "admin-dark", "w-72 rounded-2xl p-2")}>
                <div className="admin-soft-gradient rounded-2xl p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="admin-gradient text-snow flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">{info?.name?.[0]}</div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{info?.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{info?.email}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                    <span className="rounded-full bg-twilight-50 dark:bg-twilight-500/20 px-2 py-0.5 font-semibold uppercase text-twilight-500 dark:text-twilight-400">{role}</span>
                    {/* <span className="rounded-full bg-card px-2 py-0.5 text-muted-foreground">{info.plan}</span> */}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-xl" variant='destructive' onClick={() => signOut()}>
                  <Icon icon="LuLogOut" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex-1 px-4 pb-8 md:px-8">
          <main>
            {children}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default AdminLayoutProvider;