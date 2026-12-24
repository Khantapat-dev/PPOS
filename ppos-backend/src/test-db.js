
import { prisma } from "./config/prisma.js";

async function main() {
  try {
    const result = await prisma.$queryRaw`SELECT current_database() AS database_name`;

    console.log("Database connected successfully!");
    console.log(result);

    const merchantCount = await prisma.merchant.count();

    console.log("Total merchants:", merchantCount);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
