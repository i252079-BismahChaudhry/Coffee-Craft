// Decorative Unsplash photos (ADR-005 Amendment 3 and its 21 Nov 2026 extension). Display data only.
// They are NOT Product information: PRD 13.1 has no product images, so a photo never claims to
// show the Product. The URLs stay here; they are never stored in MongoDB or sent through the API.
// Used in four places only: the browse cards, the Product Details image column, the Cart line
// thumbnails and the Taste Information hero. (The Home hero uses a bundled team image.) Unsplash License.
// Each entry gives the photo ID; its Unsplash page is still to be recorded (see the ADR-005
// Amendment 3 rule).

// Every card photo shows roasted coffee beans, so the same alt text fits each one.
export const CARD_IMAGE_ALT = 'Roasted coffee beans';

const UNSPLASH = 'https://images.unsplash.com/';
// High quality; the browser picks the width that matches the screen (srcset), so a photo is
// never stretched beyond its pixels and stays sharp on high-density screens.
const QUALITY = 'q=90&auto=format&fit=crop';
const WIDTHS = [600, 1000, 1600];

const CARD_PHOTOS = [
  'photo-1447933601403-0c6688de566e', // dark roasted beans, full frame
  'photo-1580933073521-dc49ac0d4e6a', // medium roasted beans, full frame
  'photo-1587734195503-904fca47e0e9', // roasted beans in a white bowl
];

// Photo in a 10:7 crop at a given width.
function photoUrl(photo, width) {
  return `${UNSPLASH}${photo}?w=${width}&h=${Math.round((width * 7) / 10)}&${QUALITY}`;
}

// The same photo for the same Product every time; the choice says nothing about the Product.
function photoFor(productId) {
  const text = String(productId);
  let sum = 0;
  for (let index = 0; index < text.length; index += 1) sum += text.charCodeAt(index);
  return CARD_PHOTOS[sum % CARD_PHOTOS.length];
}

// Default source (1000px wide).
export function cardImageFor(productId) {
  return photoUrl(photoFor(productId), 1000);
}

// All sizes, for <img srcSet>; the browser downloads only the one it needs.
export function cardImageSrcSetFor(productId) {
  const photo = photoFor(productId);
  return WIDTHS.map((width) => `${photoUrl(photo, width)} ${width}w`).join(', ');
}
