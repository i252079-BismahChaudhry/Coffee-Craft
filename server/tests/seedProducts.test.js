// Checks the seed catalogue against PRD section 6.5 and the Product model (no database needed).
import { describe, it, expect } from 'vitest';
import Product from '../src/db/productModel.js';
import seedProducts from '../src/db/seedProducts.js';

const byId = Object.fromEntries(seedProducts.map((product) => [product.productId, product]));
const names = (list) => list.map((option) => option.name);
const defaultOf = (list) => list.find((option) => option.isDefault).name;

describe('seed catalogue (PRD 6.5)', () => {
  it('has the six Products P1 to P6 with the PRD names, prices and strengths', () => {
    expect(seedProducts.map((p) => [p.productId, p.name, p.basePrice, p.strength])).toEqual([
      ['P1', 'Classic Blend', 1200, 3],
      ['P2', 'Espresso Blend', 1400, 4],
      ['P3', 'Morning Sunrise', 1100, 2],
      ['P4', 'Midnight Dark', 1300, 5],
      ['P5', 'Highland Single Origin', 1800, 3],
      ['P6', 'Decaf Smooth', 1500, 2],
    ]);
  });

  it('passes the Product model validation for every record', async () => {
    for (const product of seedProducts) {
      await expect(new Product(product).validate()).resolves.toBeUndefined();
    }
  });

  it('has the PRD defaults (AC-05: Classic Blend)', () => {
    const { options } = byId.P1;
    expect(defaultOf(options.beanType)).toBe('Arabica');
    expect(defaultOf(options.roastLevel)).toBe('Medium');
    expect(defaultOf(options.grind)).toBe('Whole Bean');
    expect(defaultOf(options.amount)).toBe('250g');
  });

  it('has the PRD Bean Type surcharges', () => {
    const surcharges = (id) =>
      Object.fromEntries(byId[id].options.beanType.map((o) => [o.name, o.surcharge]));
    expect(surcharges('P1')).toEqual({ Arabica: 0, 'Arabica–Robusta': 100 });
    expect(surcharges('P2')).toEqual({ 'Arabica–Robusta': 0, Arabica: 200 });
    expect(surcharges('P3')).toEqual({ Arabica: 0, 'Arabica–Robusta': 100 });
    expect(surcharges('P4')).toEqual({ 'Arabica–Robusta': 0, Robusta: 0, Arabica: 150 });
    expect(surcharges('P5')).toEqual({ Arabica: 0 });
    expect(surcharges('P6')).toEqual({ Arabica: 0 });
  });

  it('does not list the PRD invalid examples (BR-14)', () => {
    expect(names(byId.P2.options.roastLevel)).not.toContain('Light');
    expect(names(byId.P2.options.grind)).not.toContain('French Press');
    expect(names(byId.P5.options.amount)).not.toContain('1kg');
    expect(names(byId.P6.options.roastLevel)).not.toContain('Dark');
  });

  it('has fixed fields where the PRD says so (single option)', () => {
    expect(names(byId.P4.options.roastLevel)).toEqual(['Dark']);
    expect(names(byId.P5.options.beanType)).toEqual(['Arabica']);
    expect(names(byId.P6.options.beanType)).toEqual(['Arabica']);
  });

  it('has the seed availability: only Decaf Smooth and Highland Dark Roast unavailable', () => {
    const unavailable = [];
    for (const product of seedProducts) {
      if (!product.available) unavailable.push(product.name);
      for (const [field, list] of Object.entries(product.options)) {
        for (const option of list) {
          if (!option.available) unavailable.push(`${product.name} ${field} ${option.name}`);
        }
      }
    }
    expect(unavailable).toEqual(['Highland Single Origin roastLevel Dark', 'Decaf Smooth']);
  });
});
