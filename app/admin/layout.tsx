import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: { default: 'Back office · Dej-Udom & Associates', template: '%s · Back office' },
    robots: { index: false, follow: false, nocache: true },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return <div className="min-h-svh bg-tint text-ink">{children}</div>
}
