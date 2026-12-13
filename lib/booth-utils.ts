import { prisma } from "./prisma";

const generateRandomCode = (length: number = 8): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Tanpa huruf O, I, angka 0, 1 agar tidak ambigu
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function getUniquePairCode(): Promise<string> {
  let isUnique = false;
  let newCode = '';
  
  while (!isUnique) {
    newCode = generateRandomCode(8);
    const existing = await prisma.booth.findUnique({
      where: { pairCode: newCode }
    });
    
    if (!existing) {
      isUnique = true;
    }
  }
  
  return newCode;
}

export const getPairCodeExpiry = (hours = 24): Date => {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}