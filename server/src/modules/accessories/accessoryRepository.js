// The only file that imports the Accessory model. Tests replace this file with the seed data.
import Accessory from '../../models/Accessory.js';

const PUBLIC_FIELDS = { _id: 0, createdAt: 0 };

export async function getAllAccessories() {
  return Accessory.find({}, PUBLIC_FIELDS).lean();
}
