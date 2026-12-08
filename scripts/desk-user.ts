/**
 * Adds a person to the back office, or gives them a new password. Nobody can sign themselves up.
 *
 *   DATABASE_URL=… npx tsx scripts/desk-user.ts --email someone@dejudom.com --name "Full Name" --role staff --departments immigration,ltr
 *
 * Roles: admin (everything), head (their departments, assigns work), staff (their departments).
 * Departments: lib/desk.ts. A new random password is made and printed once; pass it to the person in person,
 * never by email. An admin can do the same on the Team and sign-in page of the back office.
 */
import { randomBytes } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { routingNow } from '../lib/routing'
import prisma from '../lib/prisma'

const arg = (name: string) => {
    const i = process.argv.indexOf(`--${name}`)
    return i > 0 ? process.argv[i + 1] : undefined
}

async function main() {
    const email = arg('email')?.trim().toLowerCase()
    const name = arg('name')?.trim()
    const role = arg('role') ?? 'staff'
    const departments = (arg('departments') ?? '').split(',').map(s => s.trim()).filter(Boolean)
    if (!email || !name) throw new Error('--email and --name are needed')
    if (!['admin', 'head', 'staff'].includes(role)) throw new Error('--role is admin, head or staff')
    const known = (await routingNow()).departments
    const unknown = departments.filter(d => !known.some(x => x.key === d))
    if (unknown.length) throw new Error(`unknown departments: ${unknown.join(', ')}`)

    // letters and digits only, 20 of them: easy to type, hard to guess
    const password = randomBytes(30).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 20)
    const hash = await hashPassword(password)

    const user = await prisma.user.upsert({
        where: { email },
        update: { name, role, departments },
        create: { email, name, role, departments, emailVerified: true },
    })
    const account = await prisma.account.findFirst({ where: { userId: user.id, providerId: 'credential' } })
    if (account) await prisma.account.update({ where: { id: account.id }, data: { password: hash } })
    else await prisma.account.create({ data: { userId: user.id, accountId: user.id, providerId: 'credential', password: hash } })
    // a new password signs the person out everywhere
    await prisma.session.deleteMany({ where: { userId: user.id } })

    console.log(JSON.stringify({ email, name, role, departments, password }))
}

main().then(() => process.exit(0), e => { console.error(e instanceof Error ? e.message : e); process.exit(1) })
