import type { Tool } from '../navigation/tools';

/**
 * The books the definitions follow, as the designs cite them; pages are the books' own. Each title
 * stays in its book's language, marked so that a screen reader reads it right.
 */
export const BOOKS = {
  shadurdyyew: { title: 'Şadurdyýew G. Geometriýa boýunça başlangyç okuw. Aşgabat, Ylym, 2011', link: 'https://kitaphana.net/book/577', lang: 'tk' },
  axioms: { title: 'Стереометрия: аксиомы и их следствия (школа № 43, Москва)', link: 'https://old.mccme.ru/s43/math/uroki/2012_2013/9mat_1213/geom/9_04.pdf', lang: 'ru' },
  gutlyyew: { title: 'Gutlyýew G. Ýokary matematika. TDU we AI, 2008', link: 'https://kitaphana.net/book/10', lang: 'tk' },
  ashyrow2: { title: 'Aşyrow O. we başg. Ýokary matematika, II kitap. Aşgabat, 2012', link: 'https://kitaphana.net/book/2225', lang: 'tk' },
  gurbanmammedow: { title: 'Gurbanmämmedow N. we başg. Ýokary matematika I. Aşgabat, 2010', link: 'https://kitaphana.net/book/1207', lang: 'tk' },
  komekow: { title: 'Kömekow B. we başg. Ähtimallyklar nazaryýeti we matematiki statistika. TDU, 2010', link: 'https://kitaphana.net/book/1211', lang: 'tk' },
  annayew: { title: 'Annaýew T. Ähtimallyklar teoriýasy we matematiki statistika. 2013', link: 'https://kitaphana.net/book/2223', lang: 'tk' },
} as const;

export type Book = keyof typeof BOOKS;
export type CardKind = 'definition' | 'theorem' | 'axiom' | 'consequence';

/** What each card of a tool is, and where it comes from; the words are in the messages. */
export interface CardSource {
  kind: CardKind;
  /** A consequence is reasoned out on the card itself and has no book. */
  book?: Book;
  /** "sah. 185", "§ 6": as the book numbers it. */
  where?: string;
}

export const CARDS: Record<Tool, readonly CardSource[]> = {
  kesik: [
    { kind: 'definition', book: 'shadurdyyew', where: '115, 133' },
    { kind: 'axiom', book: 'axioms' },
    { kind: 'consequence' },
  ],
  matrisa: [
    { kind: 'definition', book: 'gutlyyew', where: '43–45, 86' },
    { kind: 'consequence' },
    { kind: 'theorem', book: 'gutlyyew', where: '98' },
  ],
  funksiya: [
    { kind: 'definition', book: 'ashyrow2', where: '11' },
    { kind: 'definition', book: 'ashyrow2', where: '16' },
    { kind: 'theorem', book: 'ashyrow2', where: '§ 6' },
  ],
  yzygiderlik: [
    { kind: 'definition', book: 'gurbanmammedow', where: '185' },
    { kind: 'theorem', book: 'gurbanmammedow', where: '186' },
    { kind: 'definition', book: 'gurbanmammedow', where: '188' },
  ],
  ahtimallyk: [
    { kind: 'definition', book: 'annayew', where: '17' },
    { kind: 'definition', book: 'komekow', where: '24' },
    { kind: 'definition', book: 'komekow', where: '24' },
  ],
  aylanma: [
    { kind: 'definition', book: 'shadurdyyew', where: '124–127' },
    { kind: 'definition', book: 'shadurdyyew', where: '86' },
    { kind: 'definition', book: 'shadurdyyew', where: '137–138' },
    { kind: 'theorem', book: 'shadurdyyew', where: '84' },
    { kind: 'consequence' },
  ],
};
