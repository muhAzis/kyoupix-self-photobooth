import Form from "@/components/core/Form";
import { closeDialog } from "@/stores/admin/dialog.store";
import z from "zod";
import { useDeleteTenant } from "../../actions/hooks/useAllTenants";
import { toast } from "@/components/ui/toast";

export const tenantDeleteSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
})

type T_TenantDeleteSchema = z.infer<typeof tenantDeleteSchema>;

type T_DeleteForm = {
  id: string;
  tenant: T_TenantDeleteSchema;
}

const DeleteForm = ({ id, tenant }: T_DeleteForm) => {
  const { mutateAsync: deleteTenant, isPending: isDeleting } = useDeleteTenant();
  
  return (
    <Form
      schema={tenantDeleteSchema}
      onSubmit={async () => deleteTenant({ tenantId: id }, {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Tenant deleted",
            description: "Tenant has been deleted successfully.",
          });
          closeDialog();
        }
      })}
      fields={[
        { name: "businessName", type: "text", label: `Type "${tenant.businessName}" to confirm.` }
      ]}
      defaultValues={{
        businessName: "",
      }}
      isLoading={isDeleting}
      submitText="Delete tenant"
      submitVariant="danger"
      submitDisabled={(_, watch) => watch("businessName") !== tenant.businessName}
      isCancelButton
      onCancel={closeDialog}
    />
  );
}

export default DeleteForm