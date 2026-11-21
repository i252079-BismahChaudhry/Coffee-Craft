// Seeds the 12 accessories (S-12, from the "Accessories Collection" reference design) into MongoDB
// (collection "accessories"). Upserts by accessoryId, so it can be run again safely (same pattern
// as src/db/seed.js); accessories that are no longer in this list are removed.
// Run from server/: npm run seed:accessories
//
// Photos: free Unsplash photos (Unsplash License), decorative only. Each one is credited below
// with its photographer and Unsplash page; A2, A3, A4, A7, A8, A10 and A12 use team images bundled with the client.
// If a photo does not load, the page shows the empty image area instead.
import { pathToFileURL } from 'node:url';
import { connectToDatabase, disconnectFromDatabase } from './src/db/connection.js';
import Accessory from './src/models/Accessory.js';

const PHOTO = (id) => `https://images.unsplash.com/${id}?w=800&h=560&q=80&auto=format&fit=crop`;

export const seedAccessoryData = [
  {
    accessoryId: 'A1',
    name: 'Premium Ceramic Mug',
    description: 'A sleek ceramic mug for your daily brew.',
    price: 1050,
    category: 'mugs',
    available: true,
    // Nathan Dumlao — https://unsplash.com/photos/black-black-ring-coffee-ceramic-coffee-mug-on-brown-wooden-surface--ZIalHBUCmc
    // Portrait photo: the crop is moved down so the whole mug is in view.
    imageUrl: 'https://images.unsplash.com/photo-1520031473529-2c06dea61853?w=800&h=500&q=80&auto=format&fit=crop&crop=focalpoint&fp-x=0.5&fp-y=0.66',
  },
  {
    accessoryId: 'A2',
    name: 'Rustic Leaf Ceramic Mug',
    description: 'A speckled cream ceramic mug with a hand-drawn leaf design and a warm amber rim.',
    price: 1250,
    category: 'mugs',
    available: true,
    // Team image (not Unsplash), bundled with the client in client/public/images/.
    imageUrl: '/images/rustic-leaf-mug.jpg',
  },
  {
    accessoryId: 'A3',
    name: 'Double-Wall Espresso Cup (Set of 2)',
    description: 'Heat-resistant glasses that keep your espresso hot.',
    price: 1600,
    category: 'mugs',
    available: true,
    // Team image (not Unsplash), bundled with the client in client/public/images/; set on a
    // blurred background of its own colours so the whole cup and the steam fit the card.
    imageUrl: '/images/double-wall-espresso-cup.jpg',
  },
  {
    accessoryId: 'A4',
    name: 'Travel Mug',
    description: 'Leak-proof and insulated for coffee on the go.',
    price: 2200,
    category: 'mugs',
    available: true,
    // Team image (not Unsplash), bundled with the client in client/public/images/; the portrait
    // photo is set on a blurred background of its own colours so the whole mug fits the card.
    imageUrl: '/images/travel-mug.jpg',
  },
  {
    accessoryId: 'A5',
    name: 'French Press (600 ml)',
    description: 'Brew rich and full-bodied coffee at home.',
    price: 3500,
    category: 'brewing',
    available: true,
    // Clay Banks — https://unsplash.com/photos/woman-pouring-coffee-from-french-press-into-cup-KCKksYf6-Y0
    imageUrl: PHOTO('photo-1764088356864-6b8b717d6f88'),
  },
  {
    accessoryId: 'A6',
    name: 'Pour-Over Set',
    description: 'A classic pour-over set for a clean, flavorful brew.',
    price: 4200,
    category: 'brewing',
    available: true,
    // Najib Kalil — https://unsplash.com/photos/black-coffee-brewer-ys0rBJK-k6Q
    imageUrl: PHOTO('photo-1523063308874-cecc260a3171'),
  },
  {
    accessoryId: 'A7',
    name: 'Gooseneck Kettle (900 ml)',
    description: 'Precise pouring for the perfect brew.',
    price: 4800,
    category: 'kettles',
    available: true,
    // Team image (not Unsplash), bundled with the client in client/public/images/.
    imageUrl: '/images/gooseneck-kettle.jpg',
  },
  {
    accessoryId: 'A8',
    name: 'Manual Coffee Grinder',
    description: 'A durable grinder for a fresh, rich grind.',
    price: 4200,
    category: 'grinders',
    available: true,
    // Team image (not Unsplash), bundled with the client in client/public/images/; set on a
    // blurred background of its own colours so the whole grinder fits the card.
    imageUrl: '/images/manual-coffee-grinder.jpg',
  },
  {
    accessoryId: 'A9',
    name: 'Coffee Scale',
    description: 'Digital scale with high precision (0.1g).',
    price: 2900,
    category: 'scales',
    available: true,
    // User_Pascal — https://unsplash.com/photos/coffee-beans-are-being-weighed-on-a-digital-scale-dZAb0Km1ELY
    imageUrl: PHOTO('photo-1753091122032-ddfb454849cc'),
  },
  {
    accessoryId: 'A10',
    name: 'Milk Frother',
    description: 'Create rich, creamy milk foam at home.',
    price: 2600,
    category: 'brewing',
    available: true,
    // Team image (not Unsplash), bundled with the client in client/public/images/; set on a
    // blurred background of its own colours so the whole frother and stand fit the card.
    imageUrl: '/images/milk-frother.jpg',
  },
  {
    accessoryId: 'A11',
    name: 'Reusable Coffee Filter',
    description: 'Eco-friendly and long-lasting coffee filter.',
    price: 650,
    category: 'brewing',
    available: true,
    // Marie G. — https://unsplash.com/photos/hands-holding-a-coffee-filter-with-grounds-T4mbifxcohI
    imageUrl: PHOTO('photo-1758221053605-8fd0619b04e8'),
  },
  {
    accessoryId: 'A12',
    name: 'Coffee Lover Gift Set',
    description: 'A perfect gift for every coffee enthusiast.',
    price: 5900,
    category: 'gift-sets',
    available: true,
    // Team image (not Unsplash), bundled with the client in client/public/images/.
    imageUrl: '/images/coffee-gift-set.jpg',
  },
];

async function seed() {
  await connectToDatabase();
  await Accessory.init(); // make sure the unique accessoryId index exists

  for (const accessory of seedAccessoryData) {
    await Accessory.replaceOne({ accessoryId: accessory.accessoryId }, accessory, {
      upsert: true,
      runValidators: true,
    });
    console.log(`Seeded ${accessory.accessoryId} ${accessory.name}`);
  }

  const ids = seedAccessoryData.map((accessory) => accessory.accessoryId);
  const removed = await Accessory.deleteMany({ accessoryId: { $nin: ids } });
  if (removed.deletedCount > 0) console.log(`Removed ${removed.deletedCount} old accessories.`);

  console.log(`Done: ${seedAccessoryData.length} accessories.`);
}

// Seed only when run as a script, so tests can import the data.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed()
    .catch((error) => {
      console.error('Seeding failed:', error.message);
      process.exitCode = 1;
    })
    .finally(disconnectFromDatabase);
}
