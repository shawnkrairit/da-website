/**
 * The photographs of a service page. The opening one is the service's own (data/services.ts) and stands for it
 * everywhere; here is only which part of it shows. `moment` is the second one, behind the firm's own words.
 * Nobody is in any of them: people in a stock photo would read as the firm's own.
 */
type Photos = {
    /** object-position of the opening photo on a wide screen, and on a screen taller than wide */
    wide?: string
    tall?: string
    /** on a wide screen, `zoom` from the point `origin` leaves out what stands on the other side */
    moment: { src: string; wide?: string; tall?: string; zoom?: number; origin?: string }
}

export const SERVICE_PHOTOS: Record<string, Photos> = {
    corporate:   { wide: '50% 60%', tall: '34% 50%', moment: { src: '/images/v3/hero-bangkok.jpg', wide: '50% 60%', tall: '30% 50%' } },
    boi:         { wide: '50% 70%', tall: '76% 50%', moment: { src: '/images/v3/factory.jpg', wide: '50% 70%', tall: '60% 50%' } },
    realestate:  { wide: '50% 62%', tall: '66% 50%', moment: { src: '/images/v3/city-dusk-wide.jpg', tall: '12% 50%' } },
    banking:     { wide: '50% 20%', tall: '58% 50%', moment: { src: '/images/towers.jpg', wide: '50% 70%', tall: '62% 50%' } },
    immigration: { wide: '50% 60%', tall: '50% 50%', moment: { src: '/images/v3/suvarnabhumi-concourse.jpg', wide: '50% 80%', tall: '30% 50%' } },
    employment:  { wide: '50% 40%', tall: '62% 50%', moment: { src: '/images/v3/office-lobby.jpg', wide: '50% 40%', tall: '74% 50%' } },
    ip:          { wide: '50% 30%', tall: '58% 50%', moment: { src: '/images/laboratory.jpg', wide: '50% 45%', tall: '48% 50%' } },
    pdpa:        { wide: '50% 40%', tall: '30% 50%', moment: { src: '/images/v3/chao-phraya-dusk-wide.jpg', wide: '50% 80%', tall: '84% 50%' } },
    tax:         { wide: '50% 60%', tall: '56% 50%', moment: { src: '/images/law-library.jpg', wide: '50% 40%', tall: '14% 50%', zoom: 1.62, origin: '0% 34%' } },
    litigation:  { wide: '0% 50%', tall: '22% 50%', moment: { src: '/images/v3/meeting-chairs.jpg', wide: '50% 70%', tall: '30% 50%' } },
    notarial:    { wide: '50% 66%', tall: '66% 50%', moment: { src: '/images/v3/bangkok-street.jpg', wide: '50% 78%', tall: '46% 50%' } },
}
