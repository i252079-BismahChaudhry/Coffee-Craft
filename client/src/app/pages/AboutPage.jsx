// About Us (/about), S-13. A static page in the Coffee Craft theme. Every statement comes from
// the PRD (1.1 to 1.3, BR-19, BR-20, 6.8) and the team list in PRD / final report; nothing is
// invented. No API call, no state. The hero photo is the bundled team image (ADR-002 Amendment 6).
import { Link } from 'react-router';
import {
  ArrowRight,
  BadgeCheck,
  Coffee,
  Filter,
  Leaf,
  Lock,
  ReceiptText,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  UserX,
} from 'lucide-react';
import heroImage from './home-hero.jpeg';
import './AboutPage.css';

const FEATURES = [
  {
    Icon: Filter,
    title: 'Browse and filter',
    text: 'Narrow the coffees down by Bean Type, Roast Level, Strength, or show only what is available.',
  },
  {
    Icon: Sparkles,
    title: 'Understand every coffee',
    text: 'Taste Information and Product Details explain taste, strength, Bean Type and Roast Level in plain words.',
  },
  {
    Icon: SlidersHorizontal,
    title: 'Make it yours',
    text: 'Choose the Bean Type, Roast Level, grind and Amount, and see the price of your choice before you add it.',
  },
  {
    Icon: ShoppingBag,
    title: 'Coffee and accessories',
    text: 'Add coffee and accessories — mugs, brewing tools, grinders and more — to one Cart.',
  },
];

const PROMISES = [
  { Icon: UserX, title: 'No account needed', text: 'There is no sign-up and no login. Just browse and choose.' },
  { Icon: Lock, title: 'No personal data', text: 'We collect no personal data and use no tracking.' },
  {
    Icon: ReceiptText,
    title: 'Clear prices',
    text: 'You see the price before you add an item, and the Cart tells you if a price has changed.',
  },
  {
    Icon: BadgeCheck,
    title: 'Honest availability',
    text: 'Unavailable coffees and options are clearly marked, and your Cart is checked again before you go on.',
  },
];

const TEAM = [
  { name: 'Rabbia Akhtar', id: '25i-2523' },
  { name: 'Bismah Chaudhry', id: '25i-2079' },
  { name: 'Hafza Naz', id: '25i-2086' },
];

export default function AboutPage() {
  return (
    <main className="about-page">
      {/* Hero. The photo is decorative (alt=""); the text carries the meaning. */}
      <header className="hero about-hero">
        <img className="hero__image" src={heroImage} alt="" width="673" height="354" />
        <div className="hero__content">
          <p className="eyebrow eyebrow--rule">About Coffee Craft</p>
          <h1 className="hero__title about-hero__title">
            Coffee, made <em>easy to choose.</em>
          </h1>
          <p className="hero__text">
            Coffee Craft is an online coffee store that helps coffee drinkers understand the differences between
            coffees and choose one that matches their taste.
          </p>
          <div className="hero__actions">
            <Link to="/" className="button">
              <Coffee className="icon" aria-hidden="true" />
              Explore Coffee
              <ArrowRight className="icon" aria-hidden="true" />
            </Link>
            <Link to="/accessories" className="button button--secondary">
              <ShoppingBag className="icon" aria-hidden="true" />
              Shop Accessories
            </Link>
          </div>
        </div>
      </header>

      {/* Our story: the problem and what Coffee Craft does about it (PRD 1.2, 1.3). */}
      <section className="about-story" aria-labelledby="about-story-heading">
        <div className="about-story__intro">
          <p className="eyebrow eyebrow--rule">Our Story</p>
          <h2 id="about-story-heading" className="collection-intro__title">
            Why we built <em>Coffee Craft</em>
          </h2>
        </div>
        <div className="about-story__cards">
          <article className="card about-card">
            <Leaf className="icon about-card__icon" aria-hidden="true" />
            <h3 className="card__title">The problem</h3>
            <p>
              Many coffee drinkers find it hard to tell coffees apart. Bean Type, Roast Level, taste and strength are
              not easy to understand, so choosing well is difficult.
            </p>
          </article>
          <article className="card about-card">
            <Coffee className="icon about-card__icon" aria-hidden="true" />
            <h3 className="card__title">Our answer</h3>
            <p>
              Coffee Craft lets you browse and filter coffees, understand what makes each one different, set the
              options you like, see the price, and add your coffee to the Cart.
            </p>
          </article>
        </div>
      </section>

      {/* What you can do here. */}
      <section className="about-section" aria-labelledby="about-features-heading">
        <p className="eyebrow eyebrow--rule">What You Can Do</p>
        <h2 id="about-features-heading" className="about-section__title">
          Everything in one place
        </h2>
        <ul className="about-grid">
          {FEATURES.map(({ Icon, title, text }) => (
            <li key={title} className="card about-card">
              <Icon className="icon about-card__icon" aria-hidden="true" />
              <h3 className="card__title">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Our promise (PRD BR-19, BR-20, BR-12, BR-17). */}
      <section className="about-section" aria-labelledby="about-promise-heading">
        <p className="eyebrow eyebrow--rule">Our Promise</p>
        <h2 id="about-promise-heading" className="about-section__title">
          Simple, clear and honest
        </h2>
        <ul className="about-grid">
          {PROMISES.map(({ Icon, title, text }) => (
            <li key={title} className="card about-card about-card--promise">
              <Icon className="icon about-card__icon" aria-hidden="true" />
              <h3 className="card__title">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* The team (PRD header; Section SE-3C). */}
      <section className="about-section" aria-labelledby="about-team-heading">
        <p className="eyebrow eyebrow--rule">Our Team</p>
        <h2 id="about-team-heading" className="about-section__title">
          The people behind Coffee Craft
        </h2>
        <p className="about-section__lead">
          Coffee Craft was designed and built by a team of three students, Section SE-3C.
        </p>
        <ul className="about-team">
          {TEAM.map(({ name, id }) => (
            <li key={id} className="card about-member">
              <span className="about-member__avatar" aria-hidden="true">
                <UserRound className="icon" />
              </span>
              <h3 className="card__title">{name}</h3>
              <p className="about-member__id">{id}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
