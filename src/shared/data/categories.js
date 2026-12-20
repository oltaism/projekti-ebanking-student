// Transaction categories with the icon name and chart color used by both applications.

export const categories = {
  salary: { icon: 'briefcase', color: '#0b8a6f' },
  interest: { icon: 'percent', color: '#14a37f' },
  groceries: { icon: 'cart', color: '#2f6fde' },
  dining: { icon: 'coffee', color: '#d9822b' },
  transport: { icon: 'bus', color: '#7c5cd6' },
  utilities: { icon: 'bolt', color: '#e0a100' },
  shopping: { icon: 'bag', color: '#d14d72' },
  entertainment: { icon: 'film', color: '#2aa1b8' },
  health: { icon: 'heart', color: '#e25555' },
  subscriptions: { icon: 'repeat', color: '#5b6b7f' },
  transfer: { icon: 'transfer', color: '#3d7d6c' },
};

export const categoryNames = Object.keys(categories);

export function categoryInfo(name) {
  return categories[name] || { icon: 'tag', color: '#8795a1' };
}
