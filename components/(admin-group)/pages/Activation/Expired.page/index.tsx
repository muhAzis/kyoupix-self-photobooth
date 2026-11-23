"use client";

import Icon from "@/components/core/Icon";
import IconBlock from "@/components/core/IconBlock";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const ActivationExpired = () => {
  const router = useRouter();

  const handleSignIn = () => {
    router.push('/login');
  }
  
  return (
    <section className="admin-activate relative max-w-3xl p-5 sm:p-7 lg:p-8 rounded-3xl overflow-hidden" aria-label="Activation status">
      <IconBlock icon="ShieldX" isLight size={40} variant="primary" className="w-fit" />
      <h2 className="relative z-10 mt-4 text-lg font-semibold leading-snug sm:text-2xl">This activation link has expired</h2>
      <p className="relative z-10 mt-1 text-xs leading-relaxed sm:text-sm">Activation links stay valid for 24 hours. Ask your administrator to send you a fresh invitation.</p>
      <Button
        size="lg"
        type="submit"
        className="relative z-10 w-full my-4"
        variant="admin_special"
        onClick={handleSignIn}
      >
        Continue to sign in
        <Icon icon="ArrowRight" />
      </Button>
      <p className="relative z-10 mt-1 text-xs leading-relaxed">Think this is a mistake? Contact your administrator.</p>
    </section>
  );
}

export default ActivationExpired;