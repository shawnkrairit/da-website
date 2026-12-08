import { PrismaClient } from "../app/generated/prisma/client"; 
import { PrismaPg } from "@prisma/adapter-pg"; 
const globalForPrisma = global as unknown as {
  prisma: PrismaClient; 
}; 
// DATABASE_POOL_MAX=1 on localhost: the local database (npx prisma dev) takes one connection at a time
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  ...(Number(process.env.DATABASE_POOL_MAX) > 0 && { max: Number(process.env.DATABASE_POOL_MAX) }),
});
const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter, 
  }); 
// one client (and one pool) for the whole server, also in production: the proxy, pages and routes share it
globalForPrisma.prisma = prisma;
export default prisma; 