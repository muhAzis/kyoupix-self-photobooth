// app/api/test-db/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Sesuaikan path alias Anda jika berbeda

export async function GET() {
  try {
    // Coba insert dummy data baru
    const newBooth = await prisma.booth.create({
      data: {
        name: "Booth Test - " + Math.random().toString(36).substring(7),
        pairCode: Math.random().toString(36).substring(2, 10).toUpperCase(),
      }
    });

    // Ambil jumlah total data di tabel
    const boothCount = await prisma.booth.count();

    return NextResponse.json({
      status: "success",
      message: "Koneksi operasional Prisma via port 6543 berhasil!",
      boothInserted: newBooth,
      totalBooths: boothCount
    });

  } catch (error) {
    console.error("Database connection error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal terhubung ke database", detail: String(error) },
      { status: 500 }
    );
  }
}