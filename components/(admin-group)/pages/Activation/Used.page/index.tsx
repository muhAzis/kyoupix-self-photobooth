"use client";

import Icon from "@/components/core/Icon";
import IconBlock from "@/components/core/IconBlock";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const ActivationUsed = () => {
  const router = useRouter();

  const handleSignIn = () => {
    router.push('/login');
  }
  
  return (
    <section className="admin-activate relative max-w-3xl p-5 sm:p-7 lg:p-8 rounded-3xl overflow-hidden" aria-label="Activation status">
      <IconBlock icon="CircleCheck" isLight size={40} variant="primary" className="w-fit" />
      <h2 className="relative z-10 mt-4 text-lg font-semibold leading-snug sm:text-2xl">This link was already used</h2>
      <p className="relative z-10 mt-1 text-xs leading-relaxed sm:text-sm">A password was already set for this invitation, so the link can't be used again. Sign in with your email and password instead.</p>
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

export default ActivationUsed;