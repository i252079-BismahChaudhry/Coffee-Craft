// Accessories (S-12): the list for the Accessories page, in A1 to A13 order.
import { getAllAccessories } from './accessoryRepository.js';

function idNumber(accessoryId) {
  return Number.parseInt(String(accessoryId).replace(/\D/g, ''), 10) || 0;
}

export async function listAccessories() {
  const accessories = await getAllAccessories();
  return [...accessories].sort((a, b) => idNumber(a.accessoryId) - idNumber(b.accessoryId));
}
