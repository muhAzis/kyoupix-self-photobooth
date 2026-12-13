"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { z } from "zod";
import { BoothBillingType, BoothLicenseType, BoothStatus, Prisma } from "@/generated/prisma/client";
import { getUniquePairCode, getPairCodeExpiry } from "@/lib/booth-utils";
import { T_FetcherParams } from "@/components/core/TableData";
import { T_CreateKioskInput, T_UpdateKioskInput, createKioskSchema, updateKioskSchema } from "../AllKioskUnits.page/KioskForm";

export interface T_GetAllKiosksParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: BoothStatus | "ALL";
  licenseType?: BoothLicenseType | "ALL";
  tenantId?: string | "ALL";
}

// ==========================================
// 2. QUERY: SUMMARY KPI & LIST KIOSKS
// ==========================================

export const getKioskFleetSummaryAction = async () => {
  try {
    await requireAuth(["SUPERADMIN"]);

    const baseWhere: Prisma.BoothWhereInput = {
      deletedAt: null,
      tenant: { deletedAt: null },
    };

    const [totalKiosks, proCount, liteCount, onlineCount, offlineCount, maintenanceCount, unpairedCount] =
      await Promise.all([
        prisma.booth.count({ where: baseWhere }),
        prisma.booth.count({ where: { ...baseWhere, licenseType: "PRO" } }),
        prisma.booth.count({ where: { ...baseWhere, licenseType: "LITE" } }),
        prisma.booth.count({ where: { ...baseWhere, status: "ONLINE" } }),
        prisma.booth.count({
          where: { ...baseWhere, status: "OFFLINE" },
        }),
        prisma.booth.count({
          where: { ...baseWhere, status: "MAINTENANCE" },
        }),
        prisma.booth.count({
          where: { ...baseWhere, OR: [{ status: "UNPAIRED" }, { isPaired: false }] },
        }),
      ]);

    return {
      success: true,
      data: {
        totalKiosks,
        proCount,
        liteCount,
        onlineCount,
        offlineCount,
        maintenanceCount,
        unpairedCount,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to load kiosk fleet summary.",
    };
  }
}

export const getAllKiosksAction = async ({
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

    const baseWhere: Prisma.BoothWhereInput = {
      deletedAt: null,
      tenant: { deletedAt: null },
    };

    const whereClause: any = {
      ...baseWhere,
    };

    // Dynamic filters (status, licenseType, tenantId, createdAt range, isPaired)
    Object.entries(filters).forEach(([key, val]) => {
      if (val === undefined || val === null || val === "" || val === "ALL") return;

      if (key === "createdAt" && typeof val === "object") {
        whereClause[key] = {
          gte: val.from ? new Date(val.from) : undefined,
          lte: val.to ? new Date(val.to) : undefined,
        };
        return;
      }

      if (key === "isPaired") {
        whereClause[key] = val === "true" || val === true;
        return;
      }

      whereClause[key] = val;
    });

    if (search.trim()) {
      const keyword = search.trim();
      whereClause.OR = [
        { name: { contains: keyword, mode: "insensitive" } },
        { location: { contains: keyword, mode: "insensitive" } },
        { pairCode: { contains: keyword, mode: "insensitive" } },
        { pairedDeviceInfo: { contains: keyword, mode: "insensitive" } },
        { tenant: { businessName: { contains: keyword, mode: "insensitive" } } },
        { tenant: { email: { contains: keyword, mode: "insensitive" } } },
      ];
    }

    const [
      kiosks,
      totalFiltered,
      totalKiosks,
      proCount,
      liteCount,
      onlineCount,
      offlineOrMaintCount,
      unpairedCount,
    ] = await Promise.all([
      prisma.booth.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          location: true,
          licenseType: true,
          status: true,
          pairCode: true,
          pairCodeExpiry: true,
          isPaired: true,
          pairedAt: true,
          pairedDeviceInfo: true,
          lastPingAt: true,
          sessionSequence: true,
          tenantId: true,
          createdAt: true,
          updatedAt: true,
          tenant: {
            select: {
              id: true,
              businessName: true,
              name: true,
              email: true,
              status: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.booth.count({ where: whereClause }),
      prisma.booth.count({ where: baseWhere }),
      prisma.booth.count({ where: { ...baseWhere, licenseType: "PRO" } }),
      prisma.booth.count({ where: { ...baseWhere, licenseType: "LITE" } }),
      prisma.booth.count({ where: { ...baseWhere, status: "ONLINE" } }),
      prisma.booth.count({
        where: { ...baseWhere, status: { in: ["OFFLINE", "MAINTENANCE"] } },
      }),
      prisma.booth.count({
        where: { ...baseWhere, OR: [{ status: "UNPAIRED" }, { isPaired: false }] },
      }),
    ]);

    const totalPages = Math.ceil(totalFiltered / limit);

    return {
      success: true,
      data: {
        kiosks,
        pagination: {
          currentPage,
          pageSize: limit,
          totalItems: totalFiltered,
          totalPages,
          hasNextPage: currentPage < totalPages,
          hasPrevPage: currentPage > 1,
        },
        stats: {
          totalKiosks,
          proCount,
          liteCount,
          onlineCount,
          offlineOrMaintCount,
          unpairedCount,
        },
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to get list kiosk data.",
    };
  }
};

// Helper untuk dropdown pilihan Tenant di Filter Bar & Modal Add/Edit Kiosk
export async function getActiveTenantsDropdownAction() {
  try {
    await requireAuth(["SUPERADMIN"]);

    const tenants = await prisma.user.findMany({
      where: {
        role: "TENANT_OWNER",
        deletedAt: null,
      },
      orderBy: { businessName: "asc" },
      select: {
        id: true,
        name: true,
        businessName: true,
        email: true,
        status: true,
      },
    });

    return { success: true, data: tenants };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to get tenant list.",
    };
  }
}

// ==========================================
// 3. MUTATIONS: CREATE, UPDATE, PAIRING, DELETE
// ==========================================

export async function createKioskAction(payload: T_CreateKioskInput) {
  try {
    await requireAuth(["SUPERADMIN"]);
    const validated = createKioskSchema.parse(payload);

    if (["PAID", "TRIAL"].includes(validated.billingType) && !validated.licenseExpiresAt) {
      return {
        success: false,
        error: `Expiration date is required for ${validated.billingType} units.`,
      };
    }

    // Pastikan tenant valid & aktif
    const tenant = await prisma.user.findFirst({
      where: {
        id: validated.tenantId,
        role: "TENANT_OWNER",
        deletedAt: null,
      },
      select: { id: true },
    });

    if (!tenant) {
      return { success: false, error: "Tenant not found or deleted." };
    }

    const pairCode = await getUniquePairCode();
    const pairCodeExpiry = getPairCodeExpiry(24);

    const newBooth = await prisma.booth.create({
      data: {
        tenantId: validated.tenantId,
        name: validated.name,
        location: validated.location || null,
        licenseType: validated.licenseType,
        billingType: validated.billingType,
        licenseExpiresAt:
          validated.billingType === "FREE"
            ? null
            : validated.licenseExpiresAt || null,
        billingNotes: validated.billingNotes || null,
        status: "UNPAIRED",
        isPaired: false,
        pairCode,
        pairCodeExpiry,
      },
    });

    return { success: true, data: newBooth };
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.message };
    }
    return { success: false, error: err.message || "Failed to add new kiosk." };
  }
}

export async function updateKioskAction(payload: T_UpdateKioskInput) {
  try {
    await requireAuth(["SUPERADMIN"]);
    const validated = updateKioskSchema.parse(payload);

    if (["PAID", "TRIAL"].includes(validated.billingType) && !validated.licenseExpiresAt) {
      return {
        success: false,
        error: `Expiration date is required for ${validated.billingType} units.`,
      };
    }

    const existing = await prisma.booth.findFirst({
      where: { id: validated.id, deletedAt: null },
      select: { id: true },
    });

    if (!existing) {
      return { success: false, error: "Kiosk not found." };
    }

    const updatedBooth = await prisma.booth.update({
      where: { id: validated.id },
      data: {
        tenantId: validated.tenantId,
        name: validated.name,
        location: validated.location || null,
        licenseType: validated.licenseType,
        status: validated.status,
        billingType: validated.billingType,
        licenseExpiresAt:
          validated.billingType === "FREE"
            ? null
            : validated.licenseExpiresAt || null,
        billingNotes: validated.billingNotes || null,
      },
    });

    return { success: true, data: updatedBooth };
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.message };
    }
    return { success: false, error: err.message || "Failed to update kiosk data." };
  }
}

// Generate / Reset Pair Code baru (misal saat kode kedaluwarsa atau ganti perangkat PC/iPad)
export async function resetKioskPairCodeAction(boothId: string) {
  try {
    await requireAuth(["SUPERADMIN"]);

    const booth = await prisma.booth.findFirst({
      where: { id: boothId, deletedAt: null },
      select: { id: true },
    });

    if (!booth) {
      return { success: false, error: "Kiosk not found." };
    }

    const newPairCode = await getUniquePairCode();
    const newExpiry = getPairCodeExpiry(24);

    const updated = await prisma.booth.update({
      where: { id: booth.id },
      data: {
        pairCode: newPairCode,
        pairCodeExpiry: newExpiry,
        isPaired: false,
        pairedAt: null,
        pairedDeviceInfo: null,
        status: "UNPAIRED",
      },
    });

    return { success: true, data: updated };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to regenerate pair code." };
  }
}

// Memutuskan koneksi perangkat saat ini tanpa menghapus unit booth
export async function unpairKioskDeviceAction(boothId: string) {
  try {
    await requireAuth(["SUPERADMIN"]);

    const booth = await prisma.booth.findFirst({
      where: { id: boothId, deletedAt: null },
      select: { id: true },
    });

    if (!booth) {
      return { success: false, error: "Kiosk not found." };
    }

    const newPairCode = await getUniquePairCode();

    const updated = await prisma.booth.update({
      where: { id: booth.id },
      data: {
        isPaired: false,
        pairedAt: null,
        pairedDeviceInfo: null,
        pairCode: newPairCode,
        pairCodeExpiry: getPairCodeExpiry(24),
        status: "UNPAIRED",
      },
    });

    return { success: true, data: updated };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to unpair device." };
  }
}

// Soft Delete Kiosk dengan mencatat deletedAt & deletedBy
export async function deleteKioskAction(boothId: string) {
  try {
    const sessionUser = await requireAuth(["SUPERADMIN"]);

    const booth = await prisma.booth.findFirst({
      where: { id: boothId, deletedAt: null },
      select: { id: true },
    });

    if (!booth) {
      return { success: false, error: "Kiosk not found." };
    }

    await prisma.booth.update({
      where: { id: booth.id },
      data: {
        deletedAt: new Date(),
        deletedBy: sessionUser.id,
        status: "OFFLINE",
        isPaired: false,
        pairCode: null,
        pairCodeExpiry: null,
      },
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to delete kiosk." };
  }
}