// app/api/test-db/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Sesuaikan path alias Anda jika berbeda
import { getUniquePairCode } from '@/lib/generate-code';
import { encrypt } from '@/lib/encrypt';

export async function GET() {
  try {
    // [OPSIONAL] Bersihkan data lama agar tidak duplikat saat endpoint di-refresh
    await prisma.session.deleteMany();
    await prisma.booth.deleteMany();
    await prisma.clientLayout.deleteMany();
    await prisma.layoutTemplate.deleteMany();
    await prisma.user.deleteMany({ where: { tenantId: { not: null } } });
    await prisma.user.deleteMany();

    // 1. SIMULASI SUPERADMIN: Membuat Template Dasar
    const templateStrip = await prisma.layoutTemplate.create({
      data: {
        name: 'Classic Strip 2x6',
        photoCount: 4,
        baseOverlayUrl: 'https://dummyimage.com/600x1800/000/fff&text=Base+Strip',
        baseElements: [
          {
            id: 'text-title',
            type: 'text',
            x: 300,
            y: 1700,
            fontSize: 32,
            color: '#FFFFFF',
            defaultText: 'Kyoupix Template',
          },
        ],
      },
    });

    const templateGrid = await prisma.layoutTemplate.create({
      data: {
        name: 'Grid 4x6',
        photoCount: 4,
        baseOverlayUrl: 'https://dummyimage.com/1200x1800/000/fff&text=Base+Grid',
      },
    });

    // 1. Generate Akun Pengguna (Superadmin, Tenant Owner, & Staff)
    const superadmin = await prisma.user.create({
      data: {
        name: "Kyoupix Superadmin",
        email: "kyoumehome@gmail.com",
        phone: "087734900348",
        role: "SUPERADMIN",
        status: "ACTIVE",
        passwordHash: await encrypt("kyoupix"),
        isPasswordSet: true,

        businessName: "Kyoupix Self Photobooth",
        
        lastActiveAt: new Date(),
      },
    });

    // Akun Tenant Owner (Pemilik bisnis penyewa SaaS)
    const tenantOwner = await prisma.user.create({
      data: {
        name: "Kenangan Owner",
        email: "owner@kenangan.com",
        phone: "081234567890",
        businessName: "Kopi Kenangan",
        role: "TENANT_OWNER",
        status: "ACTIVE",
        passwordHash: await encrypt("kenangan123"),
        lastActiveAt: new Date(),
      },
    });

    // Akun Staf Operator (Staf teknis booth di bawah Tenant)
    const operator = await prisma.user.create({
      data: {
        name: "Dimas Pratama",
        email: "dimas@kenangan.com",
        phone: "081298765432",
        role: "OPERATOR",
        status: "ACTIVE",
        tenantId: tenantOwner.id,
        passwordHash: await encrypt("operator123"),
        lastActiveAt: new Date(),
      },
    });

    // Akun Staf Kasir (Status: Invited / menunggu aktivasi)
    const cashier1 = await prisma.user.create({
      data: {
        name: "Bondan Prakoso",
        email: "bondan@kenangan.com",
        role: "CASHIER",
        status: "ACTIVE",
        tenantId: tenantOwner.id,
        passwordHash: await encrypt("cashier123"),
        lastActiveAt: new Date(),
      },
    });

    // Akun Staf Kasir (Status: Invited / menunggu aktivasi)
    const cashier2 = await prisma.user.create({
      data: {
        name: "Rina Putri",
        email: "rina@kenangan.com",
        role: "CASHIER",
        status: "INVITED",
        tenantId: tenantOwner.id,
        invitedAt: new Date(),
      },
    });

    // 2. SIMULASI KLIEN: Klien membuat layout khusus (ClientLayout) dari Template
    const promoLayout = await prisma.clientLayout.create({
      data: {
        // tenantId: account.id,
        templateId: templateStrip.id,
        name: 'Promo Akhir Tahun Kenangan',
        price: 35000,
        isActive: true,
        customOverlayUrl: 'https://dummyimage.com/600x1800/ff0000/fff&text=Promo+Kopi',
        customElements: [
          {
            id: 'text-title', // Menimpa teks default dari template
            type: 'text',
            x: 300,
            y: 1700,
            fontSize: 32,
            color: '#FFFFFF',
            defaultText: 'Kopi Kenangan x Kyoupix', 
          },
        ],
      },
    });

    // 3. SIMULASI DISTRIBUSI: Mendaftarkan mesin dan memasukkan layout ke mesin
    const booth = await prisma.booth.create({
      data: {
        tenantId: tenantOwner.id,
        name: 'Kiosk Senayan City',
        location: 'Lantai 1, Senayan City',
        pairCode: await getUniquePairCode(),
        isPaired: false,
        clientLayouts: {
          connect: [{ id: promoLayout.id }], // Mengikat layout promo ke mesin ini
        },
      },
    });

    return NextResponse.json({
      message: 'Database berhasil di-seed dengan skema SaaS Multi-Tenant!',
      data: {
        tenant: tenantOwner.name,
        templates: [templateStrip.name, templateGrid.name],
        clientLayout: promoLayout.name,
        booth: booth.name,
        users: {
          superadmin: superadmin.email,
          tenantOwner: tenantOwner.email,
          staff: [operator.email, cashier1.email, cashier2.email],
        },
      },
    }, { status: 200 });
  } catch (error) {
    console.error("Database connection error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal terhubung ke database", detail: String(error) },
      { status: 500 }
    );
  }
}