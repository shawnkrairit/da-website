import Image from 'next/image'
import Link from 'next/link'
import SignInForm from '@/components/desk/SignInForm'

export const metadata = { title: 'Sign in' }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
    const { callbackUrl } = await searchParams
    // only a page of the back office itself, never another site
    const next = callbackUrl && /^\/admin(\/|$)/.test(callbackUrl) && !callbackUrl.startsWith('//') ? callbackUrl : '/admin'
    return (
        <main className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
            <div className="relative hidden overflow-hidden bg-brand lg:block">
                <Image src="/images/v3/office-lobby.jpg" alt="" fill priority sizes="55vw" className="object-cover opacity-45" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand via-brand/40 to-transparent" />
                <div className="relative flex h-full flex-col justify-between p-12 text-white">
                    <Image src="/dejudom-associates-logo-white.png" alt="Dej-Udom & Associates" width={260} height={53} className="h-auto w-[220px]" />
                    <div>
                        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gold">Back office</p>
                        <p className="mt-3 max-w-md text-[2rem] leading-tight font-medium">Enquiries, documents and replies in one place.</p>
                    </div>
                </div>
            </div>
            <div className="flex flex-col justify-center bg-paper px-6 py-12 sm:px-12">
                <div className="mx-auto w-full max-w-sm">
                    <Image src="/dejudom-associates-logo-ink.png" alt="Dej-Udom & Associates" width={260} height={53} className="mb-10 h-auto w-[190px] lg:hidden" />
                    <h1 className="text-[2rem] leading-tight font-medium">Sign in</h1>
                    <p className="mt-2 text-ink-soft">For the firm&apos;s team only.</p>
                    <SignInForm next={next} />
                    <p className="mt-10 border-t border-rule pt-5 text-sm text-ink-soft">
                        Accounts are made by the back office admin. <Link href="/" className="underline decoration-gold underline-offset-4">Back to the website</Link>
                    </p>
                </div>
            </div>
        </main>
    )
}
