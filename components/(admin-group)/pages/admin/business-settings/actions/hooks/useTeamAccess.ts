"use client";

import { T_FetcherParams } from "@/components/core/TableData";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteStaffAction, getAllStaff, getStaffSummaryAction, inviteStaff, resendInvitation, toggleStaffStatusAction, updateStaff } from "../team-access";
import { T_StaffSchema } from "../../TeamAccess.page/StaffForm";
import { toast } from "@/components/ui/toast";
import { UserStatus } from "@/generated/prisma/enums";

export const useAllStaff = (params: T_FetcherParams) => {
  return useQuery({
    queryKey: ["superadmin-tenants", params.page, params.filters, params.pageSize, params.search],
    queryFn: async () => {
      const res = await getAllStaff(params);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export const useStaffSummary = () => {
  return useQuery({
    queryKey: ["staff-summary"],
    queryFn: async () => {
      const res = await getStaffSummaryAction();
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });
}

export const useInviteStaff = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (payload: T_StaffSchema) => {
      const res = await inviteStaff(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-members"] });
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

export const useResendInvitation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (payload: { staffId: string }) => {
      const res = await resendInvitation(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-members"] });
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

export const useUpdateStaff = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (payload: { id: string; data: Partial<T_StaffSchema> }) => {
      const res = await updateStaff(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-members"] });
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

export const useToggleStaffStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (payload: { staffId: string; targetStatus: Exclude<UserStatus, "INVITED"> }) => {
      const res = await toggleStaffStatusAction(payload.staffId, payload.targetStatus);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-members"] });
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

export const useDeleteStaff = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (staffId: string) => {
      const res = await deleteStaffAction(staffId);
      if (!res.success) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-members"] });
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