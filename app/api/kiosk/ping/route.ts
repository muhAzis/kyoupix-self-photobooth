import { NextResponse } from 'next/server';
import { validateKioskAuth } from '@/lib/validate-kiosk';

export async function POST(request: Request) {
  try {
    const { sequence } = await request.json();
    const auth = await validateKioskAuth(sequence);
    
    if (!auth.authorized) return auth.response;

    return NextResponse.json({ nextSequence: auth.nextSequence }, { status: 200 });    
  } catch (error) {
    return NextResponse.json({ error: "Ping error" }, { status: 500 });
  }
}