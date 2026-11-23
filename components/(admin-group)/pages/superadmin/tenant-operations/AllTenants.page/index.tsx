"use client";

import Icon, { T_IconList } from "@/components/core/Icon";
import IconBlock from "@/components/core/IconBlock";
import TableData, { T_FetcherParams } from "@/components/core/TableData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { openDialog } from "@/stores/admin/dialog.store";
import { cn } from "cn";
import EditForm from "./EditForm";
import confirmDialog from "@/components/core/ConfirmationDialog";
import DeleteForm from "./DeleteForm";
import { useRouter } from "next/navigation";
import { getTenantsAction } from "../actions/all-tenants";
import { useResendInvitationEmail, useTenantSummary, useToggleTenantStatus } from "../actions/hooks/useAllTenants";
import dayjs from "dayjs";
import { toast } from "@/components/ui/toast";

type T_Summary = {
  label: string;
  value: number | string;
  icon: T_IconList;
}

const AllTenants = () => {
  const router = useRouter();
  const { data, isLoading } = useTenantSummary();
  const { mutateAsync: toggleTenant, isPending: isToggling } = useToggleTenantStatus();
  const { mutateAsync: resendInvitation, isPending: isResending, isSuccess: isResendSuccess } = useResendInvitationEmail();
  
  const summary: T_Summary[] = [
    { label: "Total Tenants", value: data?.totalTenants ?? "—", icon: "LuBuilding2" },
    { label: "Active Tenants", value: data?.activeTenants ?? "—", icon: "CheckCircle2" },
    { label: "Suspended Tenants", value: data?.suspendedTenants ?? "—", icon: "AlertOctagon" },
    { label: "Kiosks registered", value: data?.totalBooths ?? "—", icon: "Speaker" }
  ];

  const handleGetTenants = async (params: T_FetcherParams) => {
    const res = await getTenantsAction(params);
    
    // console.log({res});
    
    if (!res.success || !res.data) {
      return { data: [], totalData: 0, totalPages: 1 };
    }

    const data = res.data.tenants;
    const dataRender = data.map((d) => ({
      // ...d,
      business_name: <span className="font-bold">{d.businessName}</span>,
      owner_name: <span className="">{d.name}</span>,
      email: <span className="text-muted-foreground">{d.email}</span>,
      phone: <span className="text-muted-foreground">{d.phone}</span>,
      status: (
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
      ),
      booths: (
        <div className="flex flex-col gap-1">
          {d.booths.length === 0
          ? <span className="text-xs text-muted-foreground">No booths</span>
          : null}
          {d.boothsPro > 0
          ? <Badge
              variant="admin_primary"
              className="admin-gradient font-bold capitalize text-xs"
            >
              {d.boothsPro}x - PRO
            </Badge>
          : null}
          {d.boothsLite > 0
          ? <Badge
              variant="admin_primary"
              className="admin-soft-gradient font-bold capitalize text-xs"
            >
              {d.boothsLite}x - LITE
            </Badge>
          : null}
        </div>
      ),
      action: d.status === "INVITED"
        ? <div className="flex gap-2 items-center">
            <Button
              variant="ghost"
              size="icon-lg"
              tooltip="Resend invitation"
              onClick={() => {
                confirmDialog({
                  tone: "question",
                  title: "Resend invitation?",
                  description: dayjs().isAfter(d.verificationTokenExpiry)
                    ? <span>Are you sure want to resend invitation to <span className="font-bold">{d.businessName}</span>?</span>
                    : <span>Are you sure want to resend invitation to <span className="font-bold">{d.businessName}</span>? The invitation is still valid till <span className="font-bold">{dayjs(d.verificationTokenExpiry).format("D MMM YYYY, hh:mm")}</span>.</span>,
                  confirmText: "Resend invitation",
                  onConfirm: async () => {
                    await resendInvitation(
                      { tenantId: d.id },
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
            <Button
              variant="ghost"
              size="icon-lg"
              tooltip="Delete tenant"
              onClick={() => {
                openDialog({
                  title: "Delete tenant?",
                  description: "This removes the tenant and its associated staff records. This cannot be undone.",
                  children: <DeleteForm id={d.id} tenant={{ businessName: d.businessName ?? "" }}/>,
                })
              }}
            >
              <Icon icon="LuTrash2" className="text-scarlet-500"/>
            </Button>
          </div>
        : <div className="flex gap-2 items-center">
            <Button
              variant="ghost"
              size="icon-lg"
              tooltip="Edit tenant"
              onClick={() => {
                openDialog({
                  title: "Edit tenant",
                  description: "Update the business name and owner contact.",
                  children: (
                    <EditForm tenant={{
                      id: d.id,
                      name: d.name,
                      email: d.email,
                      businessName: d.businessName ?? "",
                      phone: d.phone ?? "",
                      status: d.status,
                    }}/>
                  ),
                })
              }}
            >
              <Icon icon="LuPencil"/>
            </Button>
            <Button
              variant="ghost"
              size="icon-lg"
              tooltip={d.status === "ACTIVE" ? "Suspend tenant" : "Activate tenant"}
              onClick={() => {
                confirmDialog({
                  tone: d.status === "ACTIVE" ? "danger" : "info",
                  
                  title: d.status === "ACTIVE" ? "Suspend tenant?" : "Activate tenant?",
                  description: <span><span className="font-semibold">{d.businessName}</span>: confirm this account status change.</span>,

                  confirmText: d.status === "ACTIVE" ? "Suspend tenant" : "Activate tenant",

                  onConfirm: async () => {
                    await toggleTenant({ tenantId: d.id, status: d.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" });
                  }
                })
              }}
            >
              <Icon icon={d.status === "ACTIVE" ? "LuPause" : "LuPlay"}/>
            </Button>
            <Button
              variant="ghost"
              size="icon-lg"
              tooltip="Delete tenant"
              onClick={() => {
                openDialog({
                  title: "Delete tenant?",
                  description: "This removes the tenant and its associated staff records. This cannot be undone.",
                  // children: <DeleteForm tenant={{ company: d.businessName }}/>,
                })
              }}
            >
              <Icon icon="LuTrash2" className="text-scarlet-500"/>
            </Button>
          </div>
    }))
    
    return {
      data: dataRender,
      totalData: res.data.pagination.totalItems,
      totalPages: res.data.pagination.totalPages,
    };
  }

  // const dummyDataRender = dummyData
  
  return (
    <div className="w-full space-y-8">
      <div className="grid lg:grid-cols-4 gap-4">
        {summary.map((s, idx) => (
          <Card key={`summary-card-${idx}`} className={cn("flex-row px-6 py-4", idx === 0 && "admin-soft-gradient")}>
            <div className="flex-1 h-full">
              <p className="text-muted-foreground">{s.label}</p>
              {isLoading
              ? <div className="skeleton h-10! w-10! mt-2" />
              : <p className="mt-2 text-4xl font-bold">{s.value}</p>}
            </div>
            <IconBlock icon={s.icon} variant="twilight" isLight className="my-auto" />
          </Card>
        ))}
      </div>

      <TableData
        name="all-tenants"
        title="Registered businesses"
        defaultLabels={[
          "business_name",
          "owner_name",
          "owner_email",
          "owner_phone",
          "status",
          "booths",
          "action"
        ]}
        fetcher={handleGetTenants}
        filters={[
          {
            type: "search",
            name: "search",
            placeholder: "Search business or email...",
            // defaultValue: "rtes"
          },
          {
            type: "select",
            name: "status",
            placeholder: "Select status",
            options: [
              { label: "All status", value: null },
              { label: "Active", value: "ACTIVE" },
              { label: "Suspended", value: "SUSPENDED" }
            ],
            // defaultValue: "active"
          },
        ]}
        actionButtons={[
          {
            variant: "admin_special",
            children: (
              <>
                <Icon icon="LuPlus" />
                Add Tenant
              </>
            ),
            onClick: () => router.push('/admin/onboarding')
          }
        ]}
        // numbering={false}
      />
    </div>
  );
}

export default AllTenants;