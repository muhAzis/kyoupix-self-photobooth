"use server";

import { T_FetcherParams } from "@/components/core/TableData";
import { UserStatus } from "@/generated/prisma/enums";
import { requireAuth } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { T_TenantEditSchema } from "../AllTenants.page/EditForm";
import crypto from "crypto";
import { sendEmail } from "@/lib/resend";
import TenantInvitationEmail from "@/components/emails/TenantInvitation";

export const getTenantsAction = async ({
  page = 1,
  pageSize = 10,
  search = "",
  filters = {},
}: T_FetcherParams) => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const currentPage = Math.max(1, page);
    const limit = Math.max(1, pageSize);
    const skip = (currentPage - 1) * limit;

    const whereClause: any = {
      role: "TENANT_OWNER",
      deletedAt: null,
    };

    Object.entries(filters).forEach(([key, val]) => {
      if (val === undefined || val === null || val === "") return;

      if (key === "createdAt" && typeof val === "object") {
        whereClause[key] = {
          gte: val.from ? new Date(val.from) : undefined,
          lte: val.to ? new Date(val.to) : undefined,
        };
        return;
      }

      whereClause[key] = val;
    });

    if (search.trim()) {
      whereClause.OR = [
        { businessName: { contains: search.trim(), mode: "insensitive" } },
        { name: { contains: search.trim(), mode: "insensitive" } },
        { email: { contains: search.trim(), mode: "insensitive" } },
      ];
    }

    const [tenants, totalFiltered, totalRegistered, totalActive] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        select: {
          id: true,
          businessName: true,
          name: true,
          email: true,
          phone: true,
          status: true,
          createdAt: true,
          verificationTokenExpiry: true,
          booths: true,
          _count: {
            select: {
              booths: {
                where: { deletedAt: null }
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.user.count({ where: whereClause }),
      prisma.user.count({ where: { role: "TENANT_OWNER" } }),
      prisma.user.count({ where: { role: "TENANT_OWNER", status: "ACTIVE" } }),
    ]);

    const totalPages = Math.ceil(totalFiltered / limit);

    return {
      success: true,
      data: {
        tenants: tenants.map((tenant, index) => ({
          ...tenant,
          totalBooths: tenant._count.booths,
          boothsPro: tenant.booths.filter((booth) => booth.licenseType === "PRO").length,
          boothsLite: tenant.booths.filter((booth) => booth.licenseType === "LITE").length,
        })),
        pagination: {
          currentPage,
          pageSize: limit,
          totalItems: totalFiltered,
          totalPages,
          hasNextPage: currentPage < totalPages,
          hasPrevPage: currentPage > 1,
        },
        stats: {
          registeredTenants: totalRegistered,
          activeBusinesses: totalActive,
          kiosksRegistered: tenants.reduce((acc, tenant) => acc + tenant._count.booths, 0),
        },
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Gagal mengambil data list tenant.",
    };
  }
}

export type T_Tenants = typeof getTenantsAction;

export const toggleTenantStatusAction = async (tenantId: string, targetStatus: Exclude<UserStatus, "INVITED">) => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const { name, status, ...user} = await prisma.user.update({
      where: { id: tenantId },
      data: { status: targetStatus },
    });

    revalidatePath("/admin/tenants");
    return { success: true, data: { name, status } };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update tenant status." };
  }
}

export interface T_TenantSummaryResult {
  totalTenants: number;
  activeTenants: number;
  suspendedTenants: number;
  totalBooths: number;
  onlineBooths: number;
}

export const getTenantSummaryAction = async () => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const [
      totalTenants,
      activeTenants,
      suspendedTenants,
      totalBooths,    
      onlineBooths,
    ] = await Promise.all([
      prisma.user.count({
        where: { role: "TENANT_OWNER", deletedAt: null },
      }),
      prisma.user.count({
        where: { role: "TENANT_OWNER", status: "ACTIVE", deletedAt: null },
      }),
      prisma.user.count({
        where: { role: "TENANT_OWNER", status: "SUSPENDED", deletedAt: null },
      }),
      prisma.booth.count({
        where: { deletedAt: null }
      }),
      prisma.booth.count({
        where: { status: "ONLINE", deletedAt: null },
      }),
    ]);

    const data: T_TenantSummaryResult = {
      totalTenants,
      activeTenants,
      suspendedTenants,
      totalBooths,
      onlineBooths,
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
        totalTenants: 0,
        activeTenants: 0,
        suspendedTenants: 0,
        totalBooths: 0,
        onlineBooths: 0,
      },
    };
  }
}

export const updateTenantAction = async (payload: T_TenantEditSchema) => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const duplicate = await prisma.user.findFirst({
      where: {
        email: payload.email,
        NOT: { id: payload.id },
      },
      select: { id: true },
    });

    if (duplicate) {
      return { success: false, error: "Email is already used." };
    }

    const updated = await prisma.user.update({
      where: { id: payload.id },
      data: {
        businessName: payload.businessName,
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null,
        status: payload.status,
      },
    });

    return { success: true, data: updated };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update tenant." };
  }
}

export const resendInvitationAction = async (tenantId: string) => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const tenant = await prisma.user.findUnique({
      where: { id: tenantId },
      select: {
        email: true,
        name: true,
        businessName: true,
      },
    });

    if (!tenant) {
      return { success: false, error: "Tenant not found." };
    }

    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const updated = await prisma.user.update({
      where: { id: tenantId },
      data: {
        verificationToken,
        verificationTokenExpiry
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const inviteLink = `${baseUrl}/activate/${verificationToken}`;

    let emailSent = false;
    let emailError: string | null = null;

    try {
      const { error } = await sendEmail({
        to: [tenant.email],
        subject: "Invitation to join & activate your Kyoupix account",
        react: TenantInvitationEmail({
          name: tenant.name ?? "",
          businessName: tenant.businessName ?? "",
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

    return { success: true, data: updated };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to resend invitation." };
  }
}

export const deleteTenantAction = async (tenantId: string) => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const tenant = await prisma.user.findFirst({
      where: {
        id: tenantId,
        role: "TENANT_OWNER",
        deletedAt: null,
      },
      include: {
        staffMembers: {
          where: { deletedAt: null },
          select: { id: true, email: true },
        },
      },
    });

    if (!tenant) {
      return { success: false, error: "Tenant not found." };
    }

    const now = new Date();
    const timestamp = now.getTime();

    await prisma.$transaction(async (tx) => {
      await tx.booth.updateMany({
        where: {
          tenantId: tenant.id,
          deletedAt: null,
        },
        data: {
          deletedAt: now,
          status: "MAINTENANCE",
        },
      });

      for (const staff of tenant.staffMembers) {
        await tx.user.update({
          where: { id: staff.id },
          data: {
            deletedAt: now,
            status: "SUSPENDED",
            verificationToken: null,
            verificationTokenExpiry: null,
            email: `deleted_${timestamp}_${staff.email}`,
          },
        });
      }

      await tx.user.update({
        where: { id: tenant.id },
        data: {
          deletedAt: now,
          status: "SUSPENDED",
          verificationToken: null,
          verificationTokenExpiry: null,
          email: `deleted_${timestamp}_${tenant.email}`,
        },
      });
    });

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to delete tenant and its assets.",
    };
  }
}