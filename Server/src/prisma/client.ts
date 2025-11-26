import { PrismaClient } from "@prisma/client"; // v7 ke liye correct
export const prisma = new PrismaClient({
  adapter: process.env.DATABASE_URL, // ya Accelerate URL agar use kar rahe ho
});
