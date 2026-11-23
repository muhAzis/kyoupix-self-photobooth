"use client";

import Form from "@/components/core/Form";
import Icon from "@/components/core/Icon";
import IconBlock from "@/components/core/IconBlock";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { cn } from "cn";
import z from "zod";
import { useCreateTenant } from "../../actions/hooks/useProvisionTenants";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { closeDialog, openDialog } from "@/stores/admin/dialog.store";
import Copyable, { copyToClipboard } from "@/components/core/Copyable";
import { useEffect, useState } from "react";

export const boothAddSchema = z.object({
  name: z.string().min(2, "Booth name must be at least 2 characters"),
  location: z.string().optional().or(z.literal("")),
  licenseType: z.enum(["LITE", "PRO"]),
});

export type T_CreateBoothItemInput = z.infer<typeof boothAddSchema>;

export const tenantAddSchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email format"),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => {
        if (!val) return true;
        const regex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
        return regex.test(val.replace(/[\s-]/g, ""));
      },
      { message: "Invalid phone or whatsapp number (example: 08123456789)" }
    ),

  // --- Data Provisioning Booth Perdana ---
  booths: z
    .array(boothAddSchema)
    .default([]),
});

export type T_TenantAddSchema = z.infer<typeof tenantAddSchema>;

const AddForm = () => {
  const router = useRouter();
  const { mutateAsync: createTenant, isPending, isSuccess, reset, data: dataResponse } = useCreateTenant();
  const [isCoppied, setIsCoppied] = useState<boolean>(false);
  
  useEffect(() => {
    if (isCoppied) {
      setTimeout(() => setIsCoppied(false), 1500);
    }
  }, [isCoppied])

  const openTenantCredential = (content: typeof dataResponse) => {
    const creds = {
      "Owner name": content?.name ?? "-",
      "Business name": content?.businessName ?? "-",
      "Email": content?.email ?? "-",
      "Phone number": content?.phone ?? "-",
      // "Temporary password": content?.temporaryPassword ?? "-",
      "Activation link": content?.inviteLink ?? "-"
    }
    
    openDialog({
      title: (
        <div className="flex gap-2 items-center">
          <Icon icon="KeyRound" className="text-twilight-500" />
          <span>Tenant credentials</span>
        </div>
      ),
      description: "Copy these details and send them to the owner. The password shown only once.",
      children: (
        <>
          <ul className="space-y-2">
            {Object.entries(creds).map(([key, value]) => {
              return (
                <li key={key}>
                  <Copyable
                    title={key}
                    data={String(value)}
                    className="px-4 py-2 bg-card border rounded-xl"
                  />
                </li>
              );
            })}
            {/* {creds
            ? Object.entries(creds).map(([key, value]) => {
              return (
                <li key={key}>
                  <Copyable
                    title={key}
                    data={String(value)}
                    className="px-4 py-2 bg-card border rounded-xl"
                  />
                </li>
              );
            })
            : null} */}
          </ul>

          <div className="flex w-full mt-4 gap-2 items-center justify-end">
            <Copyable
              asButton
              buttonCopyText="Copy all"
              // clean the object into a fine string without any object formatting
              data={Object.entries(creds).map(([key, value]) => `\n${key}: ${value}`).join()}
              className="px-4 py-2 bg-card border rounded-xl"
            />
            <Button variant="admin_special" size="lg" onClick={closeDialog}>
              Done
            </Button>
          </div>
        </>
      )
    });
  }
  
  if (isSuccess) {
    return (
      <>
        <div className="flex gap-4 items-center">
          <IconBlock icon="CircleCheck" variant="teal" isLight />
          <div>
            <p className="font-bold text-2xl">Tenant workspace created</p>
            <p className="text-muted-foreground">{dataResponse?.businessName} is now in All Tenants</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 p-4 gap-4 bg-card border rounded-2xl">
          <div>
            <p className="text-xs text-muted-foreground">Owner Name</p>
            <p className="font-bold truncate">{dataResponse?.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Business Name</p>
            <p className="font-bold truncate">{dataResponse?.businessName}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Owner Email</p>
            <p className="font-bold truncate">{dataResponse?.email}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Phone number</p>
            <p className="font-bold truncate">{dataResponse?.phone}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Initial Kiosks</p>
            <p className="font-bold truncate">{dataResponse?.booths.length}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Licenses</p>
            <div className="flex gap-2 items-center">
              {dataResponse?.booths && dataResponse?.booths.length > 0
              ? <>
                  {dataResponse?.booths.some((b) => b.licenseType === "PRO")
                  ? <Badge
                      variant="admin_primary"
                      className="admin-gradient font-bold capitalize"
                    >
                      PRO
                    </Badge>
                  : null}
                  {dataResponse?.booths.some((b) => b.licenseType === "PRO") && dataResponse?.booths.some((b) => b.licenseType === "LITE")
                  ? <span className="text-muted-foreground">•</span>
                  : null}
                  {dataResponse?.booths.some((b) => b.licenseType === "LITE")
                  ? <Badge
                      variant="admin_primary"
                      className="admin-soft-gradient font-bold capitalize"
                    >
                      LITE
                    </Badge>
                  : null}
                </>
              : "-"}
            </div>
          </div>
        </div>
        
        <p className="text-muted-foreground">Share the sign-in credentials with the owner. The temporary password should be changed after the first sign-in.</p>

        <div className="flex flex-wrap gap-2 items-center">
          <Button variant="outline" size="lg" onClick={() =>openTenantCredential(dataResponse)}>            
            <Icon icon="KeyRound"/>
            View credentials
          </Button>
          <Button variant="admin_special" size="lg" onClick={() => router.push("/admin/all-tenants")}>
            View all tenants
            <Icon icon="ArrowRight"/>
          </Button>
          <Button variant="outline" size="lg" onClick={reset}>
            <Icon icon="Plus"/>
            Create another tenant
          </Button>
        </div>
      </>
    )
  }
  
  return (
    <Form
      schema={tenantAddSchema}
      onSubmit={async (data) => await createTenant(data, {
        onSuccess: (data) => {
          openTenantCredential(data);
          if (data && !data.emailSent) {
            toast.add({
              type: "warning",
              title: "Email not sent",
              description: data.emailError ?? "Something went wrong, copy the activation link and share it with the owner manually.",
            });
          }
        }
      })}
      fields={[
        {
          name: "title#1",
          type: "component",
          content: (watch) => (
            <div className="flex gap-4 items-center">
              <IconBlock icon="LuUser" variant="twilight" isLight />
              <span className="text-xl font-bold">Owner & business</span>
            </div>
          ),
        },
        {
          name: "name",
          label: "Owner Name",
          type: "text",
          placeholder: "Full name",
          className: "bg-card",
          colSpan: 2,
        },
        {
          name: "businessName",
          label: "Business Name",
          type: "text",
          placeholder: "Business or studio name",
          className: "bg-card",
          colSpan: 2
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          placeholder: "e.g. owner@example.com",
          className: "bg-card",
          colSpan: 2
        },
        {
          name: "phone",
          label: "Phone",
          type: "tel",
          placeholder: "e.g. +62 812-3456-7890",
          className: "bg-card",
          colSpan: 2
        },
        {
          name: "separator#1",
          type: "component",
          content: (watch) => <Separator className="mt-4"/>,
        },
        {
          name: "title#2",
          type: "component",
          content: (watch) => (
            <div className="flex gap-4 items-center">
              <IconBlock icon="Speaker" variant="teal" isLight />
              <span className="text-xl font-bold">Initial kiosks</span>
            </div>
          ),
        },
        {
          name: "booths",
          label: "Kiosk Booths",
          type: "list",
          className: "grid-cols-5 p-4 border border-dashed rounded-2xl",
          emptyListText: (
            <div className="p-8 my-2 text-muted-foreground border border-dashed rounded-2xl">
              No initial kiosks. Kiosks can also be paired later.
            </div>
          ),
          subFields: (watch) => [
            {
              name: "name",
              label: "Kiosk Name",
              type: "text",
              placeholder: "Input kiosk name",
              className: "bg-card",
              colSpan: 2,
            },
            {
              name: "location",
              label: "Kiosk Location",
              type: "text",
              placeholder: "Input kiosk location",
              className: "bg-card",
              colSpan: 2,
            },
            {
              name: "licenseType",
              label: "License",
              className: "bg-card",
              type: "select",
              placeholder: "Choose license type",
              options: [
                { value: "LITE", label: "Lite" },
                { value: "PRO", label: "Pro" },
              ],
              alignItemWithTrigger: false,
              colSpan: 1,
            },
          ]
        },
        {
          name: "desc",
          type: "component",
          content: (watch) => {
            const booths = watch("booths");

            const boothsCount = booths?.length ?? 0;
            const proLicenseCount = booths?.filter((b: T_CreateBoothItemInput) => b.licenseType === "PRO").length ?? 0;
            const liteLicenseCount = booths?.filter((b: T_CreateBoothItemInput) => b.licenseType === "LITE").length ?? 0;
            
            return (
              <div className="admin-soft-gradient flex p-4 gap-2 rounded-2xl items-center">
                <Icon icon="Speaker" size={20} className="text-twilight-500" />
                <span className="font-semibold">{boothsCount} kiosks</span>
                <span className="text-muted-foreground">•</span>
                <Badge
                  variant="admin_primary"
                  className="admin-gradient font-bold capitalize"
                >
                  PRO
                </Badge>
                <span className="text-sm text-muted-foreground">{proLicenseCount} kiosks</span>
                <span className="text-muted-foreground">•</span>
                <Badge
                  variant="admin_primary"
                  className="admin-soft-gradient font-bold capitalize"
                >
                  LITE
                </Badge>
                <span className="text-sm text-muted-foreground">{liteLicenseCount} kiosks</span>
              </div>
            )
          },
        },
        {
          name: "separator#2",
          type: "component",
          content: (watch) => <Separator className="mt-4"/>,
        },
      ]}
      defaultValues={{
        businessName: "",
        name: "",
        email: "",
        phone: "",
        booths: [],
      }}
      submitText={<><Icon icon="LuPlus"/> Create tenant workspace</>}
      submitVariant="admin_special"
      isLoading={isPending}
    />
  );
}

export default AddForm;