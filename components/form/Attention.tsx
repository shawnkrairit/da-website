'use client'

import { createContext, useContext, type ReactNode } from 'react'

/** The person an enquiry is meant for, as the visitor's language writes the name, and in English for the firm. */
export type Person = { slug: string; name: string; nameEn: string }

const Attention = createContext<Person | null>(null)

/** Names a person for every enquiry form inside it (see the contact page's ?to=). */
export function AttentionTo({ person, children }: { person: Person | null; children: ReactNode }) {
    return <Attention value={person}>{children}</Attention>
}

export const useAttention = () => useContext(Attention)
