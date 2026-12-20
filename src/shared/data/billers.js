// Fictional utility companies that can receive bill payments.

export const billCategories = ['electricity', 'water', 'internet', 'mobile', 'other'];

export const billers = [
  { id: 'biller-energy', category: 'electricity', name: 'Energia Demo Sh.A.' },
  { id: 'biller-water', category: 'water', name: 'Ujësjellësi Demo' },
  { id: 'biller-net', category: 'internet', name: 'NetLink Demo' },
  { id: 'biller-fiber', category: 'internet', name: 'FiberWave Demo' },
  { id: 'biller-mobi', category: 'mobile', name: 'Mobi Demo' },
  { id: 'biller-tel', category: 'mobile', name: 'TeleKosova Demo' },
  { id: 'biller-waste', category: 'other', name: 'Mbeturinat Komunale Demo' },
  { id: 'biller-tv', category: 'other', name: 'TV Kabllor Demo' },
];

export function findBiller(billerId) {
  return billers.find((biller) => biller.id === billerId);
}
