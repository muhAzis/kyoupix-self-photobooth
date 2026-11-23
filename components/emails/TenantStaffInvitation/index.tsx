import {
  Section,
  Text,
  Heading,
  Button,
} from "@react-email/components";
import BaseLayout from "../layouts/BaseLayout";
import { T_StaffRoleType } from "@/components/(admin-group)/pages/admin/business-settings/TeamAccess.page";

interface T_TenantStaffInvitationEmailProps {
  name: string;
  businessName: string;
  inviteLink: string;
  role: T_StaffRoleType;
}

export function TenantStaffInvitationEmail({
  name = "Partner",
  businessName = "Kyoupix Studio",
  inviteLink = "https://kyoume.my.id/auth/set-password",
  role = "CASHIER",
}: T_TenantStaffInvitationEmailProps) {
  return (
    <BaseLayout>
      <Heading className="text-lg font-bold text-neutral-800 m-0 mb-2">
        Undangan Aktivasi Akun Staff Tenant
      </Heading>

      <Text className="text-sm text-neutral-600 leading-relaxed mb-4">
        Halo <strong>{name}</strong>,
      </Text>

      <Text className="text-sm text-neutral-600 leading-relaxed mb-6">
        Akun staff tenant kamu sebagai <strong>{role}</strong> untuk <strong>{businessName}</strong> telah berhasil dibuat oleh Admin Studio. Silakan lakukan aktivasi dan atur kata sandi akun Anda untuk mulai mengakses dashboard operasional.
      </Text>

      {/* CTA Button */}
      <Section className="text-center my-6">
        <Button
          href={inviteLink}
          className="bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-sm py-3 px-6 rounded-xl no-underline inline-block shadow-sm"
        >
          Aktivasi Akun & Atur Kata Sandi
        </Button>
      </Section>

      <Text className="text-xs text-neutral-500 leading-relaxed mb-4">
        Jika tombol di atas tidak berfungsi, salin dan tempel tautan berikut ke browser Anda:
        <br />
        <span className="text-blue-600 break-all">{inviteLink}</span>
      </Text>

      <Text className="text-xs text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100 mb-6">
        Tautan ini hanya berlaku selama <strong>24 jam</strong>.
      </Text>
    </BaseLayout>
  );
}

export default TenantStaffInvitationEmail;