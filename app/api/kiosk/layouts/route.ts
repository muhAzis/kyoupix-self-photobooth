import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { validateKioskAuth } from '@/lib/validate-kiosk';

export async function GET() {
  try {
    const auth = await validateKioskAuth();
    if (!auth.authorized) return auth.response;

    const availableLayouts = await prisma.clientLayout.findMany({
      where: {
        isActive: true,
        booths: { some: { id: auth.boothId } }
      },
      select: {
        id: true,
        name: true,
        price: true,
        customOverlayUrl: true,
        template: { select: { photoCount: true } }
      }
    });

    return NextResponse.json({ layouts: availableLayouts }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}