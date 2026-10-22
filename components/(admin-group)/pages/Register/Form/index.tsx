"use client";

import Form from "@/components/core/Form";
import Icon from "@/components/core/Icon";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import z from "zod";
import GoogleIcon from "@/public/images/google.png";

const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Name is required!')
      .max(255, 'Name must be less than 255 characters!'),
    email: z
      .string()
      .min(1, 'Email is required!')
      .email('Invalid email address!'),
    password: z
      .string()
      .min(1, 'Password is required!')
      .max(255, 'Password must be less than 255 characters!')
      .min(8, 'Password must be at least 8 characters!')
      .max(32, 'Password must be less than 32 characters!')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter!')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter!')
      .regex(/[0-9]/, 'Password must contain at least one number!')
      .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character!'),
      // .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character!'),
    confirm: z
      .string()
      .min(1, 'Confirm password is required!')
  })
  .refine((data) => data.password === data.confirm, {
    error: "Passwords do not match!",
    path: ["confirm"]
  });

type T_RegisterSchema = z.infer<typeof registerSchema>;

const RegisterForm = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  
  return !isSuccess
  ? <div>
      <p className="text-2xl font-bold">Create your account</p>
      <p className="mb-4 text-muted-foreground">Your next photo booth starts here.</p>
    
      <Form
        onSubmit={() => {}}
        schema={registerSchema}
        fields={[
          {name: "name", type: "text", placeholder: "Fullname", label: "Name", icon: "LuUser"},
          {name: "email", type: "text", placeholder: "email@google.com", label: "Email", icon: "LuMail"},
          {name: "password", type: "password", placeholder: "••••••••", label: "Password", icon: "LuLock"},
          {name: "confirm", type: "password", placeholder: "••••••••", label: "Confirm Password", icon: "LuLock"},
        ]}
        defaultValues={{
          email: "",
          password: ""
        }}
        customSubmitButton={(formState) => (
          <div className="flex w-full items-center justify-center gap-2">
            <Button
              type="submit"
              disabled={isLoading || (formState && !formState.isDirty)}
              className="py-6 w-full bg-foreground text-background"
              size="lg"
            >
              {isLoading ? <Icon icon="LuLoader" className="animate-spin" /> : null}
              {isLoading ? "Processing..." : "Create Account"}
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
        className="relative w-full py-6 overflow-hidden"
      >
        <img src={GoogleIcon.src} alt="Google" className="absolute top-1/2 -translate-y-1/2 -left-2 w-18 aspect-square blur-sm" />
        <img src={GoogleIcon.src} alt="Google" className="w-5 h-5" />
        Continue with Google
      </Button>
    </div>
  : <div className="space-y-4">
      <div className="grid w-16 aspect-square bg-teal-500/20 rounded-full place-items-center">
        <Icon icon="LuCheck" size={32} className="text-teal-500"/>
      </div>
      <p className="text-2xl font-bold">Check your email</p>
      <p className="text-muted-foreground">We've sent a confirmation link to <span className="text-twilight-500">kyoupix@yopmail.com</span>. Confirm your email before signing in.</p>
      <Button
        className="py-6 w-full bg-foreground text-background"
        size="lg"
      >
        Back to sign in
        <Icon icon="LuArrowRight" />
      </Button>
      <Button
        variant="outline"
        className="py-6 w-full"
        size="lg"
      >
        Use a different email
      </Button>
    </div>
}

export default RegisterForm;