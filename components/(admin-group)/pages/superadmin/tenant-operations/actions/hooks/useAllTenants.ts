"use client";

import { useQuery, useMutation, useQueryClient, UseMutationOptions } from "@tanstack/react-query";
import {
  deleteTenantAction,
  getTenantSummaryAction,
  getTenantsAction,
  resendInvitationAction,
  toggleTenantStatusAction,
  updateTenantAction,
} from "../all-tenants";
import { T_FetcherParams } from "@/components/core/TableData";
import { UserStatus } from "@/generated/prisma/enums";
import { T_TenantEditSchema } from "../../AllTenants.page/EditForm";

export const useAllTenants = (params: T_FetcherParams) => {
  return useQuery({
    queryKey: ["superadmin-tenants", params.page, params.filters, params.pageSize, params.search],
    queryFn: async () => {
      const res = await getTenantsAction(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export function useTenantSummary() {
  return useQuery({
    queryKey: ["superadmin-tenant-summary"],
    queryFn: async () => {
      const res = await getTenantSummaryAction();
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export function useToggleTenantStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { tenantId: string, status: Exclude<UserStatus, "INVITED"> }) => {
      const res = await toggleTenantStatusAction(payload.tenantId, payload.status);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenant-summary"] });
    },
  });
}

export const useUpdateTenant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    // ...options,
    mutationFn: async (payload: T_TenantEditSchema) => {
      const res = await updateTenantAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenant-summary"] });
    },
  })
}

export const useResendInvitationEmail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    // ...options,
    mutationFn: async (payload: { tenantId: string }) => {
      const res = await resendInvitationAction(payload.tenantId);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenant-summary"] });
    },
  })
}

export const useDeleteTenant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    // ...options,
    mutationFn: async (payload: { tenantId: string }) => {
      const res = await deleteTenantAction(payload.tenantId);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-tenant-summary"] });
    },
  })
}