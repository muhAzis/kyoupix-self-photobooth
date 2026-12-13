"use client";

import Form from "@/components/core/Form";
import Icon from "@/components/core/Icon";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import z from "zod";
import GoogleIcon from "@/public/images/google.png";
import { useMutation } from "@tanstack/react-query";
import { signIn } from "next-auth/react";
import { toast } from "@/components/ui/toast";

const loginSchemas = z.object({
  email: z
    .string()
    .min(1, 'Email is required!')
    .email('Invalid email address!'),
  password: z
    .string()
    .min(1, 'Password is required!')
  // rememberMe: z
  //   .boolean('Required')
});

type T_LoginSchema = z.infer<typeof loginSchemas>;

const LoginForm = () => {  
  const login = useMutation({
    mutationFn: async (data: T_LoginSchema) => {
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
        callbackUrl: '/admin',
      });

      return res;
    },
    onSuccess: (data) => {
      // console.log(data);
      if (data?.error) {
        toast.add({
          type: "error",
          description: "Something went wrong",
          priority: "high"
        });
      } else {
        toast.add({
          type: "success",
          description: "Login successful",
          priority: "low"
        });
        window.location.href = '/admin';
      }
    },
    onError: (error) => {
      console.error(error);
      toast.add({
        type: "error",
        description: `Something went wrong: ${error.message}`,
        priority: "high"
      });
    }
  });
  
  const handleLogin = async (data: T_LoginSchema) => {
    login.mutateAsync(data);
  }

  const isLoading = login.isPending;
  
  return (
    <>
      <Form
        onSubmit={handleLogin}
        schema={loginSchemas}
        fields={[
          {name: "email", type: "text", placeholder: "email@google.com", label: "Email", icon: "LuMail"},
          {name: "password", type: "password", placeholder: "••••••••", label: "Password", icon: "LuLock", showForgotPass: true, forgotPassLabel: "Forgot Password", forgotPassHref: "/forgot-password", useEyeToggle: true},
        ]}
        defaultValues={{
          email: "",
          password: ""
        }}
        customSubmitButton={(formState) => (
          <div className="flex w-full items-center justify-center gap-2">
            <Button
              type="submit"
              variant="special"
              disabled={isLoading || (formState && !formState.isDirty)}
              className="w-full"
              size="lg"
            >
              {isLoading ? <Icon icon="LuLoader" className="animate-spin" /> : null}
              {isLoading ? "Signing in..." : "Sign in"}
              {!isLoading ? <Icon icon="LuArrowRight" /> : null}
            </Button>
          </div>
        )}
      />
      
      <div className="flex w-full my-4 gap-4 items-center">
        <Separator className="flex-1" />
        <span className="text-muted-foreground font-bold">OR</span>
        <Separator className="flex-1" />
      </div>

      <Button
        variant="outline"
        className="relative w-full overflow-hidden"
        size="lg"
      >
        <img src={GoogleIcon.src} alt="Google" className="absolute top-1/2 -translate-y-1/2 -left-2 w-18 aspect-square blur-sm" />
        <img src={GoogleIcon.src} alt="Google" className="w-5 h-5" />
        Continue with Google
      </Button>
    </>
  );
}

export default LoginForm;