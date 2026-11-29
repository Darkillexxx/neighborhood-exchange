// Neighbours who sell in the design. Jonas, Lena and Amira are moving out;
// the dates and streets come from the chats, the seller page and the van route.
// `tint` is a colour token name for the avatar disc. `rating` is out of 5.

export const SELLERS = [
  { id: 'jonas', name: 'Jonas', tint: 'lilac', street: 'Sonnenallee', moveOut: '2026-11-20', handovers: 12, rating: 5 },
  { id: 'lena', name: 'Lena', tint: 'pink', street: 'Weserstraße', moveOut: '2026-11-20', handovers: 7, rating: 5 },
  { id: 'amira', name: 'Amira', tint: 'yellow', street: 'Karl-Marx-Str.', moveOut: '2026-11-22', handovers: 4, rating: 5 },
  { id: 'theo', name: 'Theo', tint: 'sky', street: 'Pannierstraße', moveOut: null, handovers: 9, rating: 4.8 },
  { id: 'ana', name: 'Ana', tint: 'green', street: 'Hobrechtstraße', moveOut: null, handovers: 3, rating: 5 },
  { id: 'ole', name: 'Ole', tint: 'orange', street: 'Reuterstraße', moveOut: null, handovers: 5, rating: 4.6 },
  { id: 'sara', name: 'Sara', tint: 'lilac', street: 'Pflügerstraße', moveOut: null, handovers: 2, rating: 5 },
]

export function getSeller(id) {
  return SELLERS.find((seller) => seller.id === id)
}
