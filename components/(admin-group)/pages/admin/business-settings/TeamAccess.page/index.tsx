"use client";

import confirmDialog from "@/components/core/ConfirmationDialog";
import Icon, { T_IconList } from "@/components/core/Icon";
import IconBlock from "@/components/core/IconBlock";
import TableData, { T_FetcherParams } from "@/components/core/TableData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { openDialog } from "@/stores/admin/dialog.store";
import { cn } from "cn";
import AddForm from "./StaffForm";
import { getAllStaff } from "../actions/team-access";
import dayjs from "dayjs";
import { useDeleteStaff, useResendInvitation, useStaffSummary, useToggleStaffStatus } from "../actions/hooks/useTeamAccess";
import { toast } from "@/components/ui/toast";
import StaffForm from "./StaffForm";

export type T_StaffRoleType = "OPERATOR" | "CASHIER";

export interface T_RolePermissionConfig {
  value: T_StaffRoleType;
  label: string;
  permissions: string[];
  restrictions: string;
}

export const STAFF_ROLE_CONFIGS: Record<T_StaffRoleType, T_RolePermissionConfig> = {
  OPERATOR: {
    value: "OPERATOR",
    label: "Operator",
    permissions: [
      "Kiosk status monitoring & devices/printers indicator",
      "Booth session operational support & photo reprint",
      "Live sales daily queue monitoring",
    ],
    restrictions:
      "No access to Payout & Settlement, business settings, or team management.",
  },
  CASHIER: {
    value: "CASHIER",
    label: "Cashier",
    permissions: [
      "Sales list monitoring (Live Sales)",
      "Transaction payment status monitoring",
    ],
    restrictions:
      "No access to Kiosk Management, Layouts, Payout, business settings, or team management.",
  },
};

type T_Summary = {
  label: string;
  value: number | string;
  icon: T_IconList;
}

const TeamAccess = () => {
  const { data: summaryData, isLoading } = useStaffSummary();
  const { mutateAsync: resendInvitation } = useResendInvitation();
  const { mutateAsync: toggleStaffStatus } = useToggleStaffStatus();
  const { mutateAsync: deleteStaff } = useDeleteStaff();
  
  const summary: T_Summary[] = [
    { label: "Team members", value: summaryData?.totalStaff ?? 0, icon: "LuUsers" },
    { label: "Active staff", value: summaryData?.activeStaff ?? 0, icon: "LuShieldCheck" },
    { label: "Pending invitations", value: summaryData?.invitedStaff ?? 0, icon: "LuMail" },
    { label: "Suspended staff", value: summaryData?.suspendedStaff ?? 0, icon: "LuX" }
  ];

  const handleGetStaff = async (params: T_FetcherParams) => {
    const res = await getAllStaff(params);

    if (!res.success || !res.data) {
      return { data: [], totalData: 0, totalPages: 1 };
    }

    const data = res.data.staff;
    const dataRender = data.map((d, idx) => ({
      staff_name: (
        <div className="space-y-1">
          <p className="font-bold">{d.name}</p>
          <div>
            <Badge className={cn(
              "capitalize border-none font-bold",
              {
                "text-teal-500 dark:text-teal-400 bg-teal-500/10": d.status === "ACTIVE",
                "text-scarlet-500 dark:text-scarlet-400 bg-scarlet-500/10": d.status === "SUSPENDED",
                "text-almond-500 dark:text-almond-400 bg-almond-500/10": d.status === "INVITED",
                "text-orange-500 dark:text-orange-400 bg-orange-500/10": d.status === "INVITED" && dayjs().isAfter(d.verificationTokenExpiry)
              }
            )}>
              <span className={cn(
                "w-1.5 aspect-square rounded-full",
                {
                  "bg-teal-500 dark:bg-teal-400": d.status === "ACTIVE",
                  "bg-scarlet-500 dark:bg-scarlet-400": d.status === "SUSPENDED",
                  "bg-almond-500 dark:bg-almond-400": d.status === "INVITED",
                  "bg-orange-500 dark:bg-orange-400": d.status === "INVITED" && dayjs().isAfter(d.verificationTokenExpiry)
                }
              )}/> 
              <span className="capitalize">
                {d.status === "INVITED" && dayjs().isAfter(d.verificationTokenExpiry)
                ? "Invitation Expired"
                : d.status.toLocaleLowerCase()}
              </span>
            </Badge>
            {d.status === "INVITED" && dayjs().isBefore(d.verificationTokenExpiry)
            ? <p className="text-xs text-muted-foreground">Exp: {dayjs(d.verificationTokenExpiry).format("D MMM YYYY, hh:mm")}</p>
            : null}
          </div>
        </div>
      ),
      email: <span className="text-muted-foreground">{d.email ?? "-"}</span>,
      phone: <span className="text-muted-foreground">{d.phone ?? "-"}</span>,
      "Role / Permission Level": (
        <div>
          <p className="font-bold capitalize">{d.role.replace("_", " ")}</p>
          <p className="max-w-sm text-sm text-muted-foreground text-wrap">
            {STAFF_ROLE_CONFIGS[d.role as T_StaffRoleType].permissions.join(" • ")}
          </p>
        </div>
      ),
      action: (
        <div className="flex gap-2 items-center">
          {d.status === "INVITED"
          ? <Button
              variant="ghost"
              size="icon-lg"
              tooltip="Resend invitation"
              onClick={() => {
                confirmDialog({
                  tone: "question",
                  title: "Resend invitation?",
                  description: dayjs().isAfter(d.verificationTokenExpiry)
                    ? <span>Are you sure want to resend invitation to <span className="font-bold">{d.email}</span>?</span>
                    : <span>Are you sure want to resend invitation to <span className="font-bold">{d.email}</span>? The invitation is still valid till <span className="font-bold">{dayjs(d.verificationTokenExpiry).format("D MMM YYYY, hh:mm")}</span>.</span>,
                  confirmText: "Resend invitation",
                  onConfirm: async () => {
                    await resendInvitation(
                      { staffId: d.id },
                      {
                        onSuccess: () => {
                          toast.add({
                            type: "success",
                            title: "Invitation resent",
                            description: "Invitation resent successfully.",
                          });
                        }
                      }
                    );
                  }
                });
              }}
            >
              <Icon icon="MailClock"/>
            </Button>
          : <>
              <Button
                variant="ghost"
                size="icon-lg"
                tooltip="Edit staff"
                onClick={() => {
                  openDialog({
                    title: "Edit staff",
                    description: "Update the business name and owner contact.",
                    children: (
                      <StaffForm
                        id={d.id}
                        staff={{
                          name: d.name,
                          email: d.email,
                          phone: d.phone ?? "",
                          role: d.role as T_StaffRoleType
                        }}
                      />
                    ),
                  })
                }}
              >
                <Icon icon="LuPencil"/>
              </Button>
              <Button
                variant="ghost"
                size="icon-lg"
                tooltip={d.status === "ACTIVE" ? "Suspend staff" : "Activate staff"}
                onClick={() => {
                  confirmDialog({
                    tone: d.status === "ACTIVE" ? "danger" : "info",
                    
                    title: d.status === "ACTIVE" ? "Suspend staff?" : "Activate staff?",
                    description: <span><span className="font-semibold">{d.name}</span>: confirm this account status change.</span>,

                    confirmText: d.status === "ACTIVE" ? "Suspend staff" : "Activate staff",

                    onConfirm: async () => {
                      await toggleStaffStatus({ staffId: d.id, targetStatus: d.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" });
                    }
                  })
                }}
              >
                <Icon icon={d.status === "ACTIVE" ? "LuPause" : "LuPlay"}/>
              </Button>
            </>}
            <Button
              variant="ghost"
              size="icon-lg"
              tooltip="Delete staff"
              onClick={() => {
                confirmDialog({
                  title: "Delete staff?",
                  description: (
                    <span>
                      Are you sure want to delete <span className="font-bold">{d.name}</span>? This removes the staff and its associated staff records.
                      <br/><br/>
                      <span className="text-xs">This action cannot be undone.</span>
                    </span>
                  ),
                  confirmText: "Yes, delete staff",
                  confirmVariant: "danger",
                  onConfirm: async () => {
                    await deleteStaff(d.id, {
                      onSuccess: () => {
                        toast.add({
                          type: "success",
                          title: "Staff deleted",
                          description: "Staff deleted successfully.",
                        });
                      }
                    });
                  }
                })
              }}
            >
              <Icon icon="LuTrash2" className="text-scarlet-500"/>
            </Button>
        </div>
      )
    }));
    
    return {
      data: dataRender,
      totalData: res.data.totalData,
      totalPages: res.data.totalPages,
    };
  }
  
  return (
    <div className="w-full space-y-8">
      <div className="grid lg:grid-cols-4 gap-4">
        {summary.map((s, idx) => (
          <Card key={`summary-card-${idx}`} className={cn("flex-row px-6 py-4", idx === 0 && "admin-soft-gradient")}>
            <div className="flex-1 h-full">
              <p className="text-muted-foreground">{s.label}</p>
              <p className="mt-2 text-4xl font-bold">{s.value}</p>
            </div>
            <IconBlock icon={s.icon} variant="twilight" isLight className="my-auto" />
          </Card>
        ))}
      </div>

      <TableData
        name="staff-members"
        title="Staff members"
        defaultLabels={["staff_name", "email", "action"]}
        fetcher={handleGetStaff}
        filters={[
          {
            type: "search",
            name: "search",
            placeholder: "Search name or email...",
            // defaultValue: "rtes"
          },
          {
            type: "select",
            name: "role",
            placeholder: "Select role",
            options: [
              { label: "All roles", value: null },
              { label: "Cashier", value: "CASHIER" },
              { label: "Local Operator", value: "OPERATOR" }
            ],
            // defaultValue: "active"
          },
        ]}
        actionButtons={[
          {
            variant: "admin_special",
            children: (
              <>
                <Icon icon="LuUserPlus" />
                Invite Staff
              </>
            ),
            onClick: () => openDialog({
              title: "Invite staff",
              description: "Enter the staff email and assign a permission level.",
              children: <AddForm/>,
            })
          }
        ]}
      />
    </div>
  );
}

export default TeamAccess;