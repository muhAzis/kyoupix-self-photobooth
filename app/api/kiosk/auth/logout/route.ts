import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const boothId = cookieStore.get('booth_id')?.value;

    if (boothId) {
      await prisma.booth.update({
        where: { id: boothId },
        data: { 
          isPaired: false,
        }
      });

      cookieStore.delete('booth_id');
    }

    return NextResponse.json({ status: "success", message: "Sesi diakhiri" });
  } catch (error) {
    console.error("[UNPAIR_ERROR]", error);
    return NextResponse.json({ error: "Gagal mengakhiri sesi" }, { status: 500 });
  }
}