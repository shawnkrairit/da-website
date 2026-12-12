import type { Membership } from '@/data/memberships'

/**
 * A membership's logo as uploaded in the back office, in its own colours, scaled to the height of its box. A plain
 * img: the file is the association's mark, so it is shown as it is (no resizing service, no recolouring).
 */
export default function MembershipLogo({ logo, alt, className = '' }: { logo: NonNullable<Membership['logo']>; alt: string; className?: string }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo.src} width={logo.width} height={logo.height} alt={alt} loading="lazy" decoding="async"
            className={`block h-full w-auto max-w-full object-contain object-left ${className}`} />
    )
}
