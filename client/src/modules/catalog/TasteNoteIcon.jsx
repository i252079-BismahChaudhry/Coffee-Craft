// Decorative icon for a taste tag (the fixed list in PRD 6.5 / OQ-03). The tag text next to it is
// the information; the icon is aria-hidden. Unknown tags get a neutral icon, never a guess.
import { Candy, Cherry, Cookie, Flame, Flower2, Nut, Sparkles } from 'lucide-react';

const ICONS = {
  Nutty: Nut,
  Caramel: Candy,
  Chocolatey: Cookie,
  Smoky: Flame,
  Fruity: Cherry,
  Floral: Flower2,
};

export default function TasteNoteIcon({ tag, className = 'icon' }) {
  const Icon = ICONS[tag] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
