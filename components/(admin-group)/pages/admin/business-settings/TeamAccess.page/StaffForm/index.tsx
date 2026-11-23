"use client";

import Form from "@/components/core/Form";
import z from "zod";
import { STAFF_ROLE_CONFIGS } from "..";
import { useInviteStaff, useUpdateStaff } from "../../actions/hooks/useTeamAccess";
import { closeDialog } from "@/stores/admin/dialog.store";
import { toast } from "@/components/ui/toast";

export const staffSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email"),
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
  role: z.enum(["OPERATOR", "CASHIER"]),
});

export type T_StaffSchema = z.infer<typeof staffSchema>;

type T_StaffForm = {
  id?: string;
  staff?: T_StaffSchema;
}

const StaffForm = ({ id, staff }: T_StaffForm) => {
  const { mutateAsync: inviteStaff, isPending: isInviting } = useInviteStaff();
  const { mutateAsync: updateStaff, isPending: isUpdating } = useUpdateStaff();
  const isEdit = staff !== undefined && id !== undefined;
  
  return (
    <Form
      schema={staffSchema}
      onSubmit={(data) => isEdit
        ? updateStaff({id, data}, {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Staff updated!",
              description: "Staff information has been updated successfully."
            });
            closeDialog();
          }
        })
        : inviteStaff(data, {
          onSuccess: (res) => {
            toast.add({
              type: "success",
              title: "Staff invited!",
              description: `${res?.email} has been invited to join your team. You can check the invitation status on the Invitation Log tab.`
            });
            closeDialog();
          }
        })
      }
      fields={[
        {
          name: "name",
          label: "Staff Name",
          placeholder: "e.g. Budi Santoso",
          type: "text",
        },
        {
          name: "email",
          label: "Staff Email",
          placeholder: "e.g. budisantoso@gmail.com",
          type: "email",
        },
        {
          name: "phone",
          label: "Phone",
          placeholder: "e.g. +62 812-3456-7890",
          type: "tel",
        },
        {
          name: "role",
          label: "Role / Permission Level",
          type: "select",
          options: [
            { label: "Cashier", value: "CASHIER" },
            { label: "Local Operator", value: "OPERATOR" },
          ],
        },
        {
          name: "permission",
          type: "component",
          content: (watch) => {
            const role = watch("role") as T_StaffSchema["role"];

            if (!role) return null;
            
            return (
              <div className="p-4 space-y-2 bg-muted rounded-xl">
                <p className="font-bold"><span className="capitalize">{STAFF_ROLE_CONFIGS[role].label}</span> permissions</p>
                <ul className="space-y-1 list-disc list-inside text-muted-foreground">
                  {STAFF_ROLE_CONFIGS[role].permissions.map((permit, idx) => (
                    <li key={`role-permission-${role}-${idx}`}>{permit}</li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground">
                  {STAFF_ROLE_CONFIGS[role].restrictions}
                </p>
              </div>
            )
          }
        }
      ]}
      defaultValues={{
        name: staff?.name ?? "",
        email: staff?.email ?? "",
        phone: staff?.phone ?? "",
        role: staff?.role ?? null,
      }}
      submitText={isEdit ? "Update Staff" : "Invite Staff"}
      isCancelButton
      onCancel={closeDialog}
      isLoading={isInviting || isUpdating}
    />
  );
}

export default StaffForm;