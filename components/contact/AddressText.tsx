import { Fragment } from 'react'
import { CONTACT } from '@/data/contact'

/** The office address. In Thai it breaks only where it has a space, never inside a name. */
function AddressText({ locale }: { locale: 'en' | 'th' | 'cn' }) {
    if (locale !== 'th') return <span>{CONTACT.address[locale]}</span>
    return (
        <span>
            {CONTACT.address.th.split(' ').map((word, i) => <Fragment key={i}>{i > 0 && ' '}<span className="whitespace-nowrap">{word}</span></Fragment>)}
        </span>
    )
}

export default AddressText
