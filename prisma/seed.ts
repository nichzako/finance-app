import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const defaultCategories = [
  { name: "เงินเดือน",     icon: "💼", color: "#22c55e", type: "INCOME"  as const, isDefault: true },
  { name: "ธุรกิจ",        icon: "🏪", color: "#16a34a", type: "INCOME"  as const, isDefault: true },
  { name: "ลงทุน",         icon: "📈", color: "#15803d", type: "INCOME"  as const, isDefault: true },
  { name: "รายได้อื่นๆ",   icon: "💰", color: "#4ade80", type: "INCOME"  as const, isDefault: true },
  { name: "อาหาร",         icon: "🍜", color: "#ef4444", type: "EXPENSE" as const, isDefault: true },
  { name: "เดินทาง",       icon: "🚗", color: "#f97316", type: "EXPENSE" as const, isDefault: true },
  { name: "ที่พัก",        icon: "🏠", color: "#eab308", type: "EXPENSE" as const, isDefault: true },
  { name: "สุขภาพ",        icon: "💊", color: "#06b6d4", type: "EXPENSE" as const, isDefault: true },
  { name: "ช้อปปิ้ง",     icon: "🛍️", color: "#8b5cf6", type: "EXPENSE" as const, isDefault: true },
  { name: "บันเทิง",       icon: "🎬", color: "#ec4899", type: "EXPENSE" as const, isDefault: true },
  { name: "การศึกษา",      icon: "📚", color: "#3b82f6", type: "EXPENSE" as const, isDefault: true },
  { name: "ค่าใช้จ่ายอื่นๆ", icon: "📋", color: "#6b7280", type: "EXPENSE" as const, isDefault: true },
];

async function main() {
  console.log("🌱 Seeding default categories...");
  for (const category of defaultCategories) {
    const id = `default_${category.name}`;
    await prisma.category.upsert({
      where: { id },
      update: {},
      create: { id, ...category },
    });
  }
  console.log(`✅ Seeded ${defaultCategories.length} categories.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
