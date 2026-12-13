import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createKioskAction, deleteKioskAction, getActiveTenantsDropdownAction, getKioskFleetSummaryAction, resetKioskPairCodeAction, unpairKioskDeviceAction, updateKioskAction } from "../all-kiosk-units";
import { T_CreateKioskInput, T_UpdateKioskInput } from "../../AllKioskUnits.page/KioskForm";

export const useKioskSummary = () => (
  useQuery({
    queryKey: ["kiosk-summary"],
    queryFn: async () => {
      const res = await getKioskFleetSummaryAction();
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  })
);

export const useTenantsDropdown = () => (
  useQuery({
    queryKey: ["tenants-dropdown"],
    queryFn: async () => {
      const res = await getActiveTenantsDropdownAction();
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  })
);

const useInvalidateKioskQueries = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["kiosk-summary"] });
    queryClient.invalidateQueries({ queryKey: ["all-kiosks"] });
  };
};

export const useCreateKiosk = () => {
  const invalidate = useInvalidateKioskQueries();
  return useMutation({
    mutationFn: async (payload: T_CreateKioskInput) => {
      const res = await createKioskAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: invalidate,
  });
};

export const useUpdateKiosk = () => {
  const invalidate = useInvalidateKioskQueries();
  return useMutation({
    mutationFn: async (payload: T_UpdateKioskInput) => {
      const res = await updateKioskAction(payload);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: invalidate,
  });
};

export const useResetKioskPairCode = () => {
  const invalidate = useInvalidateKioskQueries();
  return useMutation({
    mutationFn: async (boothId: string) => {
      const res = await resetKioskPairCodeAction(boothId);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: invalidate,
  });
};

export const useUnpairKioskDevice = () => {
  const invalidate = useInvalidateKioskQueries();
  return useMutation({
    mutationFn: async (boothId: string) => {
      const res = await unpairKioskDeviceAction(boothId);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: invalidate,
  });
};

export const useDeleteKiosk = () => {
  const invalidate = useInvalidateKioskQueries();
  return useMutation({
    mutationFn: async (boothId: string) => {
      const res = await deleteKioskAction(boothId);
      if (!res.success) throw new Error(res.error);
      return true;
    },
    onSuccess: invalidate,
  });
};