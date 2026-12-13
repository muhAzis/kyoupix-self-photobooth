import { z } from "zod";

const baseKioskFields = {
  tenantId: z.string().min(1, "Tenant is required"),
  name: z.string().trim().min(2, "Name is required").max(100),
  location: z.string().trim().max(150).optional().or(z.literal("")),
  licenseType: z.enum(["LITE", "PRO"]),
  billingType: z.enum(["PAID", "TRIAL", "BONUS", "FREE"]),
  licenseExpiresAt: z.date().nullable().optional(),
  billingNotes: z.string().trim().max(500).optional().or(z.literal("")),
};

export const createKioskSchema = z.object(baseKioskFields);

export const updateKioskSchema = z.object({
  id: z.string().min(1),
  ...baseKioskFields,
  status: z.enum(["ONLINE", "OFFLINE", "UNPAIRED", "MAINTENANCE"]),
});

export type T_CreateKioskInput = z.infer<typeof createKioskSchema>;
export type T_UpdateKioskInput = z.infer<typeof updateKioskSchema>;

const KioskForm = () => {
  return (
    <div>KioskForm</div>
  );
}

export default KioskForm;