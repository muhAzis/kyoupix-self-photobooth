// app/api/test-db/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Sesuaikan path alias Anda jika berbeda
import { getUniquePairCode } from '@/lib/generate-code';

export async function GET() {
  try {
    // [OPSIONAL] Bersihkan data lama agar tidak duplikat saat endpoint di-refresh
    await prisma.session.deleteMany();
    await prisma.booth.deleteMany();
    await prisma.clientLayout.deleteMany();
    await prisma.layoutTemplate.deleteMany();
    await prisma.account.deleteMany();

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

    // 2. SIMULASI KLIEN (B2B): Membuat Akun
    const account = await prisma.account.create({
      data: {
        name: 'Kopi Kenangan',
      },
    });

    // 3. SIMULASI KLIEN: Klien membuat layout khusus (ClientLayout) dari Template
    const promoLayout = await prisma.clientLayout.create({
      data: {
        accountId: account.id,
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

    // 4. SIMULASI DISTRIBUSI: Mendaftarkan mesin dan memasukkan layout ke mesin
    const booth = await prisma.booth.create({
      data: {
        accountId: account.id,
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
        account: account.name,
        templates: [templateStrip.name, templateGrid.name],
        clientLayout: promoLayout.name,
        booth: booth.name,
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