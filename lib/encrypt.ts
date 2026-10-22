import bcrypt from "bcrypt";

const saltRounds = 13;

export const encrypt = async (plainText: string) => {
  try {
    const hash = await bcrypt.hash(plainText, saltRounds);
    return hash;
  } catch (error) {
    throw error;
  }
}