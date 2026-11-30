/** Letters only, so "dejudom" finds Dej-Udom; used on the server for the list and in the browser for what is typed. */
export const searchKey = (v: string) => v.toLowerCase().normalize('NFC').replace(/[\s.\-'’]/g, '')
