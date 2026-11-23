import bcrypt from "bcrypt";
import crypto from "crypto";

const saltRounds = 13;

export const encrypt = async (plainText: string) => {
  try {
    const hash = await bcrypt.hash(plainText, saltRounds);
    return hash;
  } catch (error) {
    throw error;
  }
}

export const generateRandomPassword = async () => {
  try {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$";
    const pass = Array.from(crypto.randomFillSync(new Uint8Array(length)))
      .map((x) => chars[x % chars.length])
      .join("");
    const passwordHash = await bcrypt.hash(pass, 10);
    return { password: pass, passwordHash: passwordHash };
  } catch (error) {
    throw error;
  }
}