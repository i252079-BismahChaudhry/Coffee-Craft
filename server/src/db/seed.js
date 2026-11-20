// Seeds the six-Product catalogue into MongoDB (collection "products").
// Upserts by productId, so it can be run again safely (ADR-002 Amendment 3).
// Run from server/: npm run seed
import { connectToDatabase, disconnectFromDatabase } from './connection.js';
import Product from './productModel.js';
import seedProducts from './seedProducts.js';

async function seed() {
  await connectToDatabase();
  await Product.init(); // make sure the unique productId index exists

  for (const product of seedProducts) {
    await Product.replaceOne({ productId: product.productId }, product, {
      upsert: true,
      runValidators: true,
    });
    console.log(`Seeded ${product.productId} ${product.name}`);
  }

  console.log(`Done: ${seedProducts.length} Products in the catalogue.`);
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(disconnectFromDatabase);
