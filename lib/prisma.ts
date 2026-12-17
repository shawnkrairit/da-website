import { PrismaClient } from "../app/generated/prisma/client"; 
import { PrismaPg } from "@prisma/adapter-pg"; 
const globalForPrisma = global as unknown as {
  prisma: PrismaClient; 
}; 
// A managed database (DigitalOcean) signs its certificate with its own authority: give that as DATABASE_CA_CERT and
// the connection is encrypted and checked against it. Its sslmode is taken out of the URL, because pg lets the URL
// override the certificate given here.
const ca = process.env.DATABASE_CA_CERT;
const url = process.env.DATABASE_URL;
const connectionString = ca && url ? url.replace(/([?&])sslmode=[^&]*(&|$)/, "$1").replace(/[?&]$/, "") : url;
// DATABASE_POOL_MAX=1 on localhost: the local database (npx prisma dev) takes one connection at a time
const adapter = new PrismaPg({
  connectionString,
  ...(ca && { ssl: { ca, rejectUnauthorized: true } }),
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