// Product record (PRD 13.1; mandatory fields PRD BR-18; field names ADR-005 Amendment 2).
// Only catalogRepository.js may import this model (AGENTS.md section 3).
//
// Not stored, because the server derives them:
//   - the strength label ("Medium" etc.) comes from the strength number;
//   - a field is "fixed" when it lists exactly one option.
import mongoose from 'mongoose';

export const BEAN_TYPES = ['Arabica', 'Robusta', 'Arabica–Robusta'];
export const ROAST_LEVELS = ['Light', 'Medium', 'Dark'];
export const GRINDS = ['Whole Bean', 'Espresso', 'Filter', 'French Press'];
export const AMOUNTS = ['250g', '500g', '1kg'];
export const TASTE_TAGS = ['Nutty', 'Caramel', 'Chocolatey', 'Smoky', 'Fruity', 'Floral'];

const wholeRupees = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number of rupees',
};

function optionSchema(names, { withSurcharge = false } = {}) {
  const fields = {
    name: { type: String, required: true, enum: names },
    isDefault: { type: Boolean, required: true },
    available: { type: Boolean, required: true },
  };
  if (withSurcharge) {
    // Bean Type surcharge per 250g (PRD BR-15, 6.5).
    fields.surcharge = { type: Number, required: true, min: 0, validate: wholeRupees };
  }
  return new mongoose.Schema(fields, { _id: false });
}

// Each field needs at least one option, exactly one default, and no repeated names.
function optionList(schema) {
  return {
    type: [schema],
    validate: {
      validator: (options) =>
        options.length > 0 &&
        options.filter((option) => option.isDefault).length === 1 &&
        new Set(options.map((option) => option.name)).size === options.length,
      message: '{PATH} needs at least one option, exactly one default, and no repeated option names',
    },
  };
}

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },

    // Optional fields: null when empty; the screen shows "Not available" (BR-18, EC-03).
    description: { type: String, default: null },
    origin: { type: String, default: null },
    brewingSuggestion: { type: String, default: null },

    basePrice: { type: Number, required: true, min: 0, validate: wholeRupees }, // per 250g
    strength: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
    tasteTags: {
      type: [{ type: String, enum: TASTE_TAGS }],
      validate: { validator: (tags) => tags.length > 0, message: 'tasteTags must not be empty' },
    },

    available: { type: Boolean, required: true }, // Product availability status (BR-09)

    options: {
      beanType: optionList(optionSchema(BEAN_TYPES, { withSurcharge: true })),
      roastLevel: optionList(optionSchema(ROAST_LEVELS)),
      grind: optionList(optionSchema(GRINDS)),
      amount: optionList(optionSchema(AMOUNTS)),
    },

    // Stored as text YYYY-MM-DD and shown as stored (ADR-002 Amendment 3).
    lastUpdated: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  },
  { collection: 'products', versionKey: false },
);

const Product = mongoose.model('Product', productSchema);

export default Product;
