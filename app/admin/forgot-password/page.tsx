import Link from 'next/link'

export const metadata = { title: 'Forgot your password' }

/** No email is connected yet, so a password is reset by an admin (scripts/desk-user.ts). Later: a reset link by email. */
export default function ForgotPasswordPage() {
    return (
        <main className="grid min-h-svh place-items-center p-6">
            <div className="w-full max-w-md border border-rule bg-paper p-8">
                <h1 className="text-2xl font-medium">Forgot your password?</h1>
                <p className="mt-3 text-ink-soft">Ask the back office admin to give you a new one. You will be signed out everywhere when it changes.</p>
                <p className="mt-3 text-sm text-ink-soft">Once email is connected, this page sends you a reset link instead.</p>
                <Link href="/admin/login" className="mt-6 inline-flex min-h-11 items-center font-medium underline decoration-gold underline-offset-[5px]">Back to sign in</Link>
            </div>
        </main>
    )
}
