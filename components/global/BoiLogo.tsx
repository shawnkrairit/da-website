import Image from 'next/image'

/**
 * The Thailand Board of Investment's mark, shown with the firm's LTR Certified Agency listing and nowhere else: it
 * marks the listing, not a tie to the Board. Hidden from screen readers, because the words beside it always name the
 * Board. It fills the height of its box. Its navy and grey need a light ground, so on a photograph it sits on a white
 * plate.
 */
export default function BoiLogo({ className = '' }: { className?: string }) {
    return (
        <Image src="/images/logos/boi.png" width={752} height={310} alt="" sizes="160px"
            className={`block h-full w-auto max-w-full object-contain object-left ${className}`} />
    )
}
