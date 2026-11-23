import Icon from "@/components/core/Icon";
import ActivationForm from "./ActivationForm";

type T_ActivationValid = {
  token: string;
  invitationEmail: string | undefined;
}

const ActivationValid = ({ token, invitationEmail }: T_ActivationValid) => {
  const ACTIVATION_STEPS = [
    { title: "Choose a password", detail: "At least 6 characters, you can change it any time after signing in." },
    { title: "Sign in with your email", detail: "Use the same address this invitation was sent to." },
    { title: "Open your console", detail: "Your kiosks, layouts and payment history are already set up." },
  ];
  
  return (
    <div className="relative max-w-3xl space-y-4">
      <section className="admin-activate relative p-5 sm:p-7 lg:p-8 rounded-3xl overflow-hidden" aria-label="Activation status">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 rounded-full border border-admin-on-ink/25 px-3 py-1 text-[11px] font-medium">
            <Icon icon="ShieldCheck" /> Secure activation
          </span>
          <span className="flex items-center gap-1.5 text-[11px]"><span className="size-1.5 rounded-full bg-almond-400" /> Awaiting activation</span>
        </div>
        <h2 className="relative z-10 mt-4 text-lg font-semibold leading-snug sm:text-2xl">Finish setting up your account</h2>
        <p className="relative z-10 mt-1 text-xs leading-relaxed sm:text-sm">One step left before your console opens: pick the password you'll use to sign in.</p>
        <div className="relative z-10 mt-4 flex items-center gap-2.5 rounded-xl border border-admin-on-ink/15 bg-admin-on-ink/10 p-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-admin-on-ink/15"><Icon icon="Mail" /></span>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wide">Invitation sent to</p>
            <p className="truncate text-xs font-medium">{invitationEmail ?? "the address on your invitation"}</p>
          </div>
        </div>
        <ol className="relative z-10 mt-4 space-y-2 border-t border-admin-on-ink/15 pt-4 lg:grid lg:grid-cols-3 lg:gap-5 lg:space-y-0">
          {ACTIVATION_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-2.5">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-admin-on-ink/25 text-[10px] font-semibold">{index + 1}</span>
              <p className="text-xs leading-relaxed sm:text-sm"><span className="font-medium">{step.title}</span> <br/> {step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <ActivationForm token={token}/>
    </div>
  );
}

export default ActivationValid;