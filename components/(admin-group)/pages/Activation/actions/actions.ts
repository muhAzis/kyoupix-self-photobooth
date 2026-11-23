"use server";

import { encrypt } from "@/lib/encrypt";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { z } from "zod";

export type T_ActivationStatus =
  | "VALID"          // Token ada, belum dipakai, belum expired
  | "ALREADY_USED"   // Token ada, tapi status akun sudah ACTIVE / password sudah diisi
  | "EXPIRED"        // Token ada & belum dipakai, tapi waktu sekarang > verificationTokenExpiry
  | "INVALID";       // Token tidak ditemukan di database / dihapus

export interface T_TokenValidationResult {
  status: T_ActivationStatus;
  user?: {
    name: string;
    businessName: string | null;
    email: string;
  };
}

const statusMessage = {
  VALID: "",
  ALREADY_USED: "Activation token has already been used.",
  EXPIRED: "Activation token has expired.",
  INVALID: "Invalid activation token.",
}

export const validateActivationTokenAction = async (
  token: string
): Promise<T_TokenValidationResult> => {
  try {
    if (!token || token.trim() === "") {
      return { status: "INVALID" };
    }
  
    const user = await prisma.user.findFirst({
      where: {
        verificationToken: token,
        deletedAt: null,
      },
      select: {
        name: true,
        businessName: true,
        email: true,
        status: true,
        passwordHash: true,
        verificationTokenExpiry: true,
      },
    });
  
    // Skema 4: Link tidak valid
    if (!user) {
      return { status: "INVALID" };
    }
  
    // Skema 2: Link valid tetapi sudah digunakan
    if (user.status === "ACTIVE" || (user.passwordHash && user.passwordHash.length > 0)) {
      return {
        status: "ALREADY_USED",
        user: {
          name: user.name,
          businessName: user.businessName,
          email: user.email,
        },
      };
    }
  
    // Skema 3: Link expired
    if (user.verificationTokenExpiry && new Date() > user.verificationTokenExpiry) {
      return {
        status: "EXPIRED",
        user: {
          name: user.name,
          businessName: user.businessName,
          email: user.email,
        },
      };
    }
  
    // Skema 1: Link valid dan belum digunakan
    return {
      status: "VALID",
      user: {
        name: user.name,
        businessName: user.businessName,
        email: user.email,
      },
    };
  } catch (error: any) {
    throw new Error(error.message || "Failed to validate activation token.");
  }
}

const setPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});

export type T_ActivationForm = z.infer<typeof setPasswordSchema>

export const completeAccountActivationAction = async (payload: T_ActivationForm) => {
  try {
    const validated = setPasswordSchema.parse(payload);

    const check = await validateActivationTokenAction(validated.token);
    if (check.status !== "VALID") {
      return {
        success: false,
        error: statusMessage[check.status] ?? "Activation token is no longer valid or has been used.",
      };
    }

    const passwordHash = await encrypt(validated.password);

    await prisma.user.update({
      where: {
        verificationToken: validated.token,
      },
      data: {
        passwordHash,
        isPasswordSet: true,
        status: "ACTIVE",
        verificationTokenExpiry: null,
      },
    });

    return { success: true };
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err?.message };
    }
    return {
      success: false,
      error: err.message || "Failed to complete account activation.",
    };
  }
}