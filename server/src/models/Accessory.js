// Accessory record (S-12, instructor-directed addition after D4): mugs, brewing tools and more.
// Separate from the Product catalogue: no options, no customization, no pricing rules.
// Only accessoryRepository.js imports this model.
import mongoose from 'mongoose';

// Category tabs on the Accessories page.
export const ACCESSORY_CATEGORIES = ['mugs', 'brewing', 'grinders', 'kettles', 'scales', 'gift-sets'];

const accessorySchema = new mongoose.Schema(
  {
    accessoryId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    // Whole rupees, like every price in the app.
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: '{PATH} must be a whole number of rupees' },
    },
    category: { type: String, required: true, enum: ACCESSORY_CATEGORIES },
    available: { type: Boolean, default: true },
    // Decorative Unsplash photo; null when no suitable free photo was found.
    imageUrl: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'accessories', versionKey: false },
);

const Accessory = mongoose.model('Accessory', accessorySchema);

export default Accessory;
