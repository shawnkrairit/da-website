import type { ReactNode } from 'react'

type Props = {
    /** Kept for existing call sites; small labels above headings are no longer rendered. */
    eyebrow?: string
    title: ReactNode
    description?: ReactNode
    as?: 'h1' | 'h2'
}

function SectionHeader({ title, description, as: Heading = 'h2' }: Props) {
    return (
        <div className="flex flex-col gap-5">
            <Heading
                className={
                    Heading === 'h1'
                        ? 'text-display'
                        : 'text-h2'
                }
            >
                {title}
            </Heading>

            {description && (
                <p className="max-w-[40ch] text-lead text-ink-soft [.on-dark_&]:text-on-dark-soft">
                    {description}
                </p>
            )}
        </div>
    )
}

export default SectionHeader
