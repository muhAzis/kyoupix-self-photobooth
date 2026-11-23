"use client";

import z from "zod";
import { T_TokenValidationResult } from "../../actions/actions";
import { Card } from "@/components/ui/card";
import Form from "@/components/core/Form";
import { Button } from "@/components/ui/button";
import Icon from "@/components/core/Icon";
import { useIsMobile } from "@/hooks/use-mobile";
import { useActivateAccount } from "../../actions/hooks/useActions";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { cn } from "cn";

const activationFormSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
    confirmPassword: z.string().min(1, "Password confirmation is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password confirmation does not match",
    path: ["confirmPassword"],
  });

type T_ActivationForm = z.infer<typeof activationFormSchema>;

interface T_ActivationClientViewProps {
  token: string;
}

const ActivationForm = ({ token }: T_ActivationClientViewProps) => {
  const isMobile = useIsMobile();
  const router = useRouter();

  const { mutateAsync, isPending } = useActivateAccount();
  
  const handleActivate = async (data: T_ActivationForm) => {
    await mutateAsync(
      {
        token,
        password: data.password
      },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            title: "Account Activated",
            description: "Your account has been activated. You can now login.",
          });

          setTimeout(() => {
            router.push("/login");
          }, 2000);
        },
      }
    );
  }

  const passwordRules = [
    { rule: "length", desc: "At least 8 characters" },
    { rule: "uppercase", desc: "At least one uppercase letter" },
    { rule: "lowercase", desc: "At least one lowercase letter" },
    { rule: "number", desc: "At least one number" },
    { rule: "special", desc: "At least one special character" },
  ];
  
  return (
    <Card className="p-8 gap-0">
      <h1 className="text-2xl font-semibold">Activate your account</h1>
      <p className="mb-8 text-sm text-muted-foreground">Welcome to Kyoupix. Set a password for your account.</p>
      <Form
        schema={activationFormSchema}
        onSubmit={handleActivate}
        fields={[
          {
            name: "password",
            type: "password",
            placeholder: "••••••••",
            label: "New password",
            icon: "LuLock",
            useEyeToggle: true,
            colSpan: isMobile ? 4 : 2,
            description: (watch) => {
              const pass = watch("password");
              const lowerCase = pass.match("[a-z]");
              const upperCase = pass.match("[A-Z]");
              const number = pass.match("[0-9]");
              const special = pass.match("[^A-Za-z0-9]");
              
              let score = 0;
              if (pass.length >= 8) score += 1;
              if (pass.length >= 12) score += 1;
              if (lowerCase) score += 1;
              if (upperCase) score += 1;
              if (number) score += 1;
              if (special) score += 1;
              if (pass.length < 8) {
                score = Math.min(score, 2);
              }
              
              return (
                <>
                  {pass.length
                  ? <div className="grid grid-cols-7 my-1 gap-2 items-center">
                      {Array.from({length: 6}).map((_, idx) => (
                        <div key={`pass-rule-${idx}`} className={cn(
                          "w-full h-2 bg-muted rounded-full",
                          score <= 2 && "bg-scarlet-500",
                          score > 2 && score < 6 && "bg-almond-500",
                          score >= 6 && "bg-teal-500",
                          idx >= score && "bg-muted"
                        )}/>
                      ))}
                      <p className={cn(
                        "font-bold",
                        score <= 2 && "text-scarlet-500",
                        score > 2 && score < 6 && "text-almond-500",
                        score >= 6 && "text-teal-500"
                      )}>
                        {
                          score <= 2 ? "WEAK" :
                          score <= 5 ? "MEDIUM" :
                          "STRONG"
                        }
                      </p>
                      {/* <div className="grid grid-cols-6 flex-1 gap-2">
                      </div> */}
                    </div>
                  : null}
                  <ul>
                    {passwordRules.map((rule, idx) => (
                      <li
                        key={`pass-rule-${rule.rule}`}
                        className={cn(
                          "flex gap-1 items-center",
                          rule.rule === "length" && pass.length >= 8 && "text-muted-foreground line-through",
                          rule.rule === "uppercase" && upperCase && "text-muted-foreground line-through",
                          rule.rule === "lowercase" && lowerCase && "text-muted-foreground line-through",
                          rule.rule === "number" && number && "text-muted-foreground line-through",
                          rule.rule === "special" && special && "text-muted-foreground line-through",
                        )}
                      >
                        <div className="w-1.5 aspect-square bg-white rounded-full"/> {rule.desc}
                      </li>
                    ))}
                  </ul>
                </>
              )
            }
          },
          {
            name: "confirmPassword",
            type: "password",
            placeholder: "••••••••",
            label: "Confirm password",
            icon: "LuLock",
            useEyeToggle: true,
            colSpan: isMobile ? 4 : 2
          },
        ]}
        defaultValues={{
          password: "",
          confirmPassword: "",
        }}
        isLoading={isPending}
        customSubmitButton={(formState) => (
          <Button
            size="lg"
            type="submit"
            className="w-full"
            variant="admin_special"
            disabled={!formState?.isValid || !!formState?.isSubmitting}
          >
            {formState?.isSubmitting ? "Activating..." : "Set password"}
            <Icon icon={formState?.isSubmitting ? "Loader2" : "ArrowRight"} className={formState?.isSubmitting ? "animate-spin" : ""} />
          </Button>
        )}
      />
    </Card>
  );
}

export default ActivationForm;