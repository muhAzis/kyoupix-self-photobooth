// lib/validateKiosk.ts
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function validateKioskAuth(clientSequence?: number) {
  const cookieStore = await cookies();
  const boothId = cookieStore.get('booth_id')?.value;

  if (!boothId) {
    return { authorized: false, response: NextResponse.json({ error: "No cookie" }, { status: 401 }) };
  }

  const booth = await prisma.booth.findUnique({
    where: { id: boothId },
    select: { id: true, isPaired: true, sessionSequence: true }
  });

  if (!booth || !booth.isPaired) {
    cookieStore.delete('booth_id');
    return { authorized: false, response: NextResponse.json({ error: "Booth unpaired" }, { status: 401 }) };
  }

  // LOGIKA HEARTBEAT/SEQUENCE
  if (clientSequence !== undefined) {
    if (clientSequence !== booth.sessionSequence) {
      await prisma.booth.update({
        where: { id: boothId },
        data: { 
          isPaired: false, 
          pairedDeviceInfo: null,
          status: 'OFFLINE'
        }
      });
      cookieStore.delete('booth_id');
      console.warn(`[KEAMANAN] Terdeteksi kloning pada Booth ${boothId}. Sistem diputus.`);
      return { authorized: false, response: NextResponse.json({ error: "Sequence mismatch! Force Unpaired." }, { status: 403 }) };
    }

    // 2. Jika lolos, naikkan sekuens di database +1
    const newSequence = booth.sessionSequence + 1;
    await prisma.booth.update({
      where: { id: boothId },
      data: { 
        sessionSequence: newSequence,
        lastPingAt: new Date()
      }
    });

    return { authorized: true, boothId, nextSequence: newSequence };
  }

  return { authorized: true, boothId };
}