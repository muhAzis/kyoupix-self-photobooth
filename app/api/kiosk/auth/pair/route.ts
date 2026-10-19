import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pairCode, deviceInfo } = body;

    if (!pairCode || pairCode.length < 6) {
      return NextResponse.json(
        { error: "Kode pairing tidak valid" }, 
        { status: 400 }
      );
    }

    const booth = await prisma.booth.findUnique({
      where: { pairCode }
    });

    if (!booth) {
      return NextResponse.json(
        { error: "Kode tidak ditemukan atau salah" }, 
        { status: 404 }
      );
    }

    if (booth.isPaired) {
      return NextResponse.json(
        { error: "Booth ini sudah terhubung dengan device lain" }, 
        { status: 400 }
      );
    }

    if (booth.pairCodeExpiry && new Date() > booth.pairCodeExpiry) {
      return NextResponse.json(
        { error: "Kode pairing sudah kedaluwarsa, minta admin generate ulang" }, 
        { status: 400 }
      );
    }

    // 3. Update status mesin menjadi "Online/Paired"
    const updatedBooth = await prisma.booth.update({
      where: { id: booth.id },
      data: {
        isPaired: true,
        pairedAt: new Date(),
        pairedDeviceInfo: deviceInfo?? "Unknown Device",
        status: 'ONLINE',
      },
      select: {
        id: true,
        pairCode: true,
        name: true,
        location: true,
        licenseType: true,
        status: true,
        sessionSequence: true
      }
    });

    // 4. Set Cookie HTTP-Only untuk keperluan Server-Side Guard (proxy.ts)
    const cookieStore = await cookies();
    cookieStore.set('booth_id', updatedBooth.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      // maxAge: 60 * 60 * 24 * 365, // Sesi bertahan 1 tahun untuk kiosk
      // maxAge: 60 * 60 * 24 * 1, // Sesi bertahan 1 hari untuk kiosk
      maxAge: 60 * 60, // Sesi bertahan 1 hari untuk kiosk
    });

    // 5. Kembalikan respons sukses ke Client (untuk disimpan di Zustand)
    return NextResponse.json({
      status: "success",
      message: "Mesin Kiosk berhasil dipasangkan",
      data: {
        boothId: updatedBooth.id,
        pairCode: updatedBooth.pairCode,
        name: updatedBooth.name,
        location: updatedBooth.location,
        licenseType: updatedBooth.licenseType,
        status: updatedBooth.status,
        sequence: updatedBooth.sessionSequence
      }
    });

  } catch (error) {
    console.error("[PAIRING_ERROR]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" }, 
      { status: 500 }
    );
  }
}