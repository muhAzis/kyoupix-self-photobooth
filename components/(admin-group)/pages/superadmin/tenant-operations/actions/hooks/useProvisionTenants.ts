"use client";

import { useMutation } from "@tanstack/react-query";
import { T_TenantAddSchema } from "../../OnboardingProvisioning.page/AddForm";
import { createTenantAction } from "../provision-tenant";
import { toast } from "@/components/ui/toast";

export const useCreateTenant = () => {
  return useMutation({
    mutationFn: async (payload: T_TenantAddSchema) => {
      const res = await createTenantAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onError: (error) => {
      toast.add({
        type: "error",
        description: error.message,
        priority: "high"
      })
    }
  });
}