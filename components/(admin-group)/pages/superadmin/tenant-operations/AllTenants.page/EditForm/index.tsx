import Form from "@/components/core/Form";
import { Button } from "@/components/ui/button";
import { closeDialog } from "@/stores/admin/dialog.store";
import z from "zod";
import { useUpdateTenant } from "../../actions/hooks/useAllTenants";
import { toast } from "@/components/ui/toast";

export const tenantEditSchema = z.object({
  id: z.string().min(1, "ID is required."),
  businessName: z.string().min(2, "Business name is required."),
  name: z.string().min(2, "Owner name is required."),
  email: z.string().email("Email is required."),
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
      { message: "WhatsApp Number is not valid (example: 08123456789 or +628123456789)" }
    ),
  status: z.enum(["ACTIVE", "SUSPENDED", "INVITED"]),
});

export type T_TenantEditSchema = z.infer<typeof tenantEditSchema>;

type T_EditForm = {
  tenant: T_TenantEditSchema;
}

const EditForm = ({ tenant }: T_EditForm) => {
  const { mutateAsync, isPending, isSuccess } = useUpdateTenant();
  
  return (
    <Form
      schema={tenantEditSchema}
      onSubmit={async (data) => {
        await mutateAsync(data, {
          onSuccess: () => {
            closeDialog();
            toast.add({
              type: "success",
              title: "Tenant Updated",
              description: "Tenant updated successfully"
            })
          },
          onError: (error) => {
            toast.add({
              type: "error",
              title: "Failed to Update Tenant",
              description: error.message
            })
          }
        });
      }}
      fields={[
        {
          name: "businessName",
          label: "Business name",
          type: "text",
          placeholder: "Enter business name"
        },
        {
          name: "name",
          label: "Owner Name",
          type: "text",
          placeholder: "Enter owner name"
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          placeholder: "Enter email"
        },
        {
          name: "phone",
          label: "Phone Number",
          type: "tel",
          placeholder: "Enter phone number"
        },
        {
          name: "status",
          label: "Status",
          type: "select",
          placeholder: "Select status",
          options: [
            { label: "Active", value: "ACTIVE" },
            { label: "Suspended", value: "SUSPENDED" },
            { label: "Invited", value: "INVITED" },
          ]
        }
      ]}
      defaultValues={{
        ...tenant,
      }}
      submitText="Save changes"
      isCancelButton
      onCancel={closeDialog}
      isLoading={isPending}
    />
  );
}

export default EditForm;