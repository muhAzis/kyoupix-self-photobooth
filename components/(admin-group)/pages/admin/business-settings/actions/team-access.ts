"use server";

import { requireAuth } from "@/lib/auth-guard";
import { T_StaffSchema, staffSchema } from "../TeamAccess.page/StaffForm";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { T_FetcherParams } from "@/components/core/TableData";
import { Prisma, UserStatus } from "@/generated/prisma/client";
import crypto from "crypto";
import { getUniquePairCode } from "@/lib/generate-code";
import { sendEmail } from "@/lib/resend";
import TenantStaffInvitationEmail from "@/components/emails/TenantStaffInvitation";
import { T_StaffRoleType } from "../TeamAccess.page";

export const getAllStaff = async ({
  page = 1,
  pageSize = 10,
  search = "",
  filters = {},
}: T_FetcherParams) => {
  try {
    // 1. Guard akses: Hanya TENANT_OWNER yang dapat melihat daftar stafnya
    const user = await requireAuth(["TENANT_OWNER"]);

    const currentPage = Math.max(1, page);
    const take = Math.max(1, pageSize);
    const skip = (currentPage - 1) * take;

    // 2. Kunci kueri ke id tenant owner yang login
    const whereClause: Prisma.UserWhereInput = {
      tenantId: user.id,
      role: {
        in: ["OPERATOR", "CASHIER"],
      },
      deletedAt: null,
    };

    // 3. Ekstraksi filter dinamis (misal: role atau status)
    Object.entries(filters).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "" || value === "ALL") return;

      if ((key === "createdAt" || key === "invitedAt") && typeof value === "object") {
        whereClause[key] = {
          gte: value.from ? new Date(value.from) : undefined,
          lte: value.to ? new Date(value.to) : undefined,
        };
        return;
      }

      (whereClause as any)[key] = value;
    });

    // 4. Filter pencarian teks
    if (search.trim()) {
      whereClause.OR = [
        { name: { contains: search.trim(), mode: "insensitive" } },
        { email: { contains: search.trim(), mode: "insensitive" } },
      ];
    }

    // 5. Eksekusi kueri paralel
    const [staffList, totalData] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          invitedAt: true,
          lastActiveAt: true,
          verificationTokenExpiry: true
        },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.user.count({ where: whereClause }),
    ]);

    const totalPages = Math.ceil(totalData / take);

    return {
      success: true,
      data: {
        staff: staffList,
        totalData,
        totalPages,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to get team members.",
      data: {
        staff: [],
        totalData: 0,
        totalPages: 1,
      },
    };
  }
}

export interface T_StaffSummaryResult {
  totalStaff: number;
  activeStaff: number;
  invitedStaff: number;
  suspendedStaff: number;
}

export const getStaffSummaryAction = async () => {
  try {
    const sessionUser = await requireAuth(["TENANT_OWNER"]);

    const [
      totalStaff,
      activeStaff,
      invitedStaff,
      suspendedStaff,
    ] = await Promise.all([
      prisma.user.count({
        where: { tenantId: sessionUser.id, role: {in: ["OPERATOR", "CASHIER"]}, deletedAt: null },
      }),
      prisma.user.count({
        where: { tenantId: sessionUser.id, role: {in: ["OPERATOR", "CASHIER"]}, status: "ACTIVE", deletedAt: null },
      }),
      prisma.user.count({
        where: { tenantId: sessionUser.id, role: {in: ["OPERATOR", "CASHIER"]}, status: "INVITED", deletedAt: null },
      }),
      prisma.user.count({
        where: { tenantId: sessionUser.id, role: {in: ["OPERATOR", "CASHIER"]}, status: "SUSPENDED", deletedAt: null },
      }),
    ]);

    const data: T_StaffSummaryResult = {
      totalStaff,
      activeStaff,
      invitedStaff,
      suspendedStaff,
    };

    return {
      success: true,
      data,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to fetch tenant summary.",
      data: {
        totalStaff: 0,
        activeStaff: 0,
        invitedStaff: 0,
        suspendedStaff: 0,
      },
    };
  }
}

export const inviteStaff = async (payload: T_StaffSchema) => {
  try {
    const sessionUser = await requireAuth(["TENANT_OWNER"]);

    const existing = await prisma.user.findFirst({
      where: { email: payload.email.trim().toLowerCase() },
      select: { id: true },
    });

    if (existing) {
      return {
        success: false,
        error: "Email already registered in Kyoupix system.",
      };
    }

    const ownerData = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { businessName: true },
    });

    const businessName = ownerData?.businessName || "Kyoupix Partner";
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const newStaff = await prisma.user.create({
      data: {
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone?.trim() || null,
        role: payload.role,
        status: "INVITED",
        passwordHash: "",
        tenantId: sessionUser.id, // Kunci isolasi multi-tenant
        businessName,
        invitedAt: new Date(),
        verificationToken,
        verificationTokenExpiry,
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const inviteLink = `${baseUrl}/activate/${verificationToken}`;

    const { error } = await sendEmail({
      to: [newStaff.email],
      subject: `Undangan Bergabung sebagai Tim ${businessName} di Kyoupix`,
      react: TenantStaffInvitationEmail({
        name: newStaff.name,
        businessName,
        inviteLink,
        role: payload.role,
      }),
    });

    if (error) {
      return {
        success: false,
        error: "Staff account has been created, but failed to send invitation email.",
      };
    }

    return { success: true, data: newStaff };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to invite team member.",
    };
  }
}

export const resendInvitation = async ({staffId}: {staffId: string}) => {
  try {
    const sessionUser = await requireAuth(["TENANT_OWNER"]);

    const staff = await prisma.user.findUnique({
      where: {
        id: staffId,
        tenantId: sessionUser.id,
        status: "INVITED",
      },
    });

    if (!staff) {
      return {
        success: false,
        error: "Staff not found.",
      };
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: staffId },
      data: {
        verificationToken,
        verificationTokenExpiry,
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const inviteLink = `${baseUrl}/activate/${verificationToken}`;

    let emailSent = false;
    let emailError: string | null = null;

    try {
      const { error } = await sendEmail({
        to: [staff.email],
        subject: `Undangan Bergabung sebagai Tim ${staff.businessName} di Kyoupix`,
        react: TenantStaffInvitationEmail({
          name: staff.name,
          businessName: staff.businessName as string,
          inviteLink,
          role: staff.role as T_StaffRoleType,
        }),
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

    return { success: true, data: staff };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to resend invitation.",
    };
  }
}

export const updateStaff = async (payload: { id: string; data: Partial<T_StaffSchema> }) => {
  try {
    const sessionUser = await requireAuth(["TENANT_OWNER"]);
    
    const existingStaff = await prisma.user.findUnique({
      where: {
        id: payload.id,
        tenantId: sessionUser.id,
      },
    });
    
    if (!existingStaff) {
      return {
        success: false,
        error: "Staff member not found."
      };
    }
    
    const data = payload.data;

    const updatedStaff = await prisma.user.update({
      where: { id: payload.id },
      data: {
        name: data.name ? data.name.trim() : undefined,
        phone: data.phone ? data.phone.trim() : undefined,
        role: data.role ?? undefined,
      },
      select: { id: true }
    });

    return { success: true, data: updatedStaff };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to update staff member.",
    };
  }
}

export const toggleStaffStatusAction = async (staffId: string, targetStatus: Exclude<UserStatus, "INVITED">) => {
  try {
    await requireAuth(["TENANT_OWNER"]);

    const { name, status, ...user} = await prisma.user.update({
      where: { id: staffId },
      data: { status: targetStatus },
    });

    revalidatePath("/admin/team-access");
    return { success: true, data: { name, status } };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update staff status." };
  }
}

export const deleteStaffAction = async (staffId: string) => {
  try {
    const sessionUser = await requireAuth(["TENANT_OWNER"]);

    const staff = await prisma.user.findFirst({
      where: {
        id: staffId,
        tenantId: sessionUser.id,
        role: { in: ["OPERATOR", "CASHIER"] },
        deletedAt: null,
      },
      select: { id: true, email: true },
    });

    if (!staff) {
      return { success: false, error: "Staff member not found." };
    }
    
    const now = new Date();
    const timestamp = now.getTime();
    
    await prisma.user.update({
      where: { id: staffId },
      data: {
        deletedAt: now,
        deletedBy: sessionUser.id,
        status: "SUSPENDED",
        verificationToken: null,
        verificationTokenExpiry: null,
        email: `deleted_${timestamp}_${staff.email}`,
      },
    });

    revalidatePath("/admin/team-access");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to delete staff." };
  }
}