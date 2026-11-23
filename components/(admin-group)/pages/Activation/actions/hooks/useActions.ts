import { useMutation } from "@tanstack/react-query";
import { T_ActivationForm, completeAccountActivationAction } from "../actions";
import { toast } from "@/components/ui/toast";

export const useActivateAccount = () => {
  return useMutation({
    mutationFn: async (payload: T_ActivationForm) => {
      const res = await completeAccountActivationAction(payload);
      if (!res.success) throw new Error(res.error);
      return res;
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