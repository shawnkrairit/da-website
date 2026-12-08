import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import PasswordForm from '@/components/desk/PasswordForm'
import { signedInUser } from '@/lib/desk-session'

export const metadata = { title: 'Your password' }
export const dynamic = 'force-dynamic'

/** Choose your own password: at the first sign-in with a temporary one (nothing else opens until then), or any time. */
export default async function PasswordPage() {
    const me = await signedInUser()
    if (!me) redirect('/admin/login')
    const forced = me.mustChangePassword
    return (
        <main className="flex min-h-svh items-center justify-center bg-tint px-5 py-12">
            <div className="w-full max-w-md border border-rule bg-paper px-6 py-10 sm:px-10">
                <Image src="/dejudom-associates-logo-ink.png" alt="Dej-Udom & Associates" width={260} height={53} className="h-auto w-[170px]" />
                <h1 className="mt-8 text-[1.75rem] leading-tight font-medium">{forced ? `Welcome, ${me.name}` : 'Change my password'}</h1>
                <p className="mt-2 text-ink-soft">{forced ? 'You signed in with a temporary password. Choose your own to continue: only you will know it.' : 'Other computers and phones you are signed in on are signed out.'}</p>
                <PasswordForm forced={forced} />
                {!forced && <p className="mt-8 border-t border-rule pt-5 text-sm"><Link href="/admin" className="text-ink-soft underline underline-offset-4 hover:text-ink">Back to the back office</Link></p>}
            </div>
        </main>
    )
}
