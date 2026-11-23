"use server";

import { requireAuth } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { T_TenantAddSchema } from "../OnboardingProvisioning.page/AddForm";
import crypto from "crypto";
import { getUniquePairCode } from "@/lib/generate-code";
import { sendEmail } from "@/lib/resend";
import TenantInvitationEmail from "@/components/emails/TenantInvitation";

export const createTenantAction = async (payload: T_TenantAddSchema) => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const existingUser = await prisma.user.findFirst({
      where: { email: payload.email.trim().toLowerCase() },
      select: { id: true, deletedAt: true },
    });

    if (existingUser) {
      if (existingUser.deletedAt) {
        return {
          success: false,
          error: "This email has been used by a deleted account. Please contact technical support to recover the account.",
        };
      }
      return {
        success: false,
        error: "This email has been used by another account.",
      };
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // Berlaku 24 jam

    const pairCodeExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Eksekusi transaksi atomik Prisma
    const newTenantWithBooths = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          businessName: payload.businessName.trim(),
          name: payload.name.trim(),
          email: payload.email.trim().toLowerCase(),
          passwordHash: null,
          isPasswordSet: false,
          phone: payload.phone?.trim() || null,
          role: "TENANT_OWNER",
          status: "INVITED",
          verificationToken,
          verificationTokenExpiry,
        },
      });

      if (payload.booths && payload.booths.length > 0) {
        const boothsData = await Promise.all(payload.booths.map(async (booth) => {
          const pairCode = await getUniquePairCode();

          return {
            tenantId: user.id,
            name: booth.name.trim(),
            location: booth.location?.trim() || null,
            licenseType: booth.licenseType,
            status: "OFFLINE" as const,
            isPaired: false,
            pairCode,
            pairCodeExpiry,
          };
        }));

        // Simpan seluruh unit booth sekaligus
        await tx.booth.createMany({
          data: boothsData,
        });
      }

      const createdBooths = await tx.booth.findMany({
        where: { tenantId: user.id },
        select: {
          id: true,
          name: true,
          location: true,
          licenseType: true,
          pairCode: true,
          pairCodeExpiry: true,
          status: true,
        },
      });

      return {
        ...user,
        booths: createdBooths,
      };
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const inviteLink = `${baseUrl}/activate/${verificationToken}`;

    let emailSent = false;
    let emailError: string | null = null;

    try {
      const { error } = await sendEmail({
        to: [payload.email],
        subject: "Invitation to join & activate your Kyoupix account",
        react: TenantInvitationEmail({
          name: payload.name,
          businessName: payload.businessName,
          inviteLink,
        })
      });

      if (error) {
        emailError = error.message;
        console.warn("Resend email warning:", error.message);
      } else {
        emailSent = true;
      }
    } catch (e: any) {
      emailError = e.message || "Failed to send email";
      console.warn("Resend email exception:", emailError);
    }

    return {
      success: true,
      data: {
        ...newTenantWithBooths,
        inviteLink,
        emailSent,
        emailError,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to create tenant and provision unit booth.",
    };
  }
}