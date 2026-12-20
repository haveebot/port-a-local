export interface Category {
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export const categories: Category[] = [
  {
    slug: "eat",
    name: "Eat",
    description: "Restaurants, seafood shacks, cafes & diners vetted by locals",
    icon: "🍽️",
    color: "bg-sunset-500",
  },
  {
    slug: "drink",
    name: "Drink",
    description: "Bars, beach bars & island watering holes worth your time",
    icon: "🍺",
    color: "bg-ocean-500",
  },
  {
    slug: "stay",
    name: "Stay",
    description: "Beach houses, hotels & rentals you can actually trust",
    icon: "🏠",
    color: "bg-seafoam-500",
  },
  {
    slug: "do",
    name: "Do",
    description: "Tours, adventures & experiences worth your time on the island",
    icon: "🌊",
    color: "bg-coral-500",
  },
  {
    slug: "fish",
    name: "Fish",
    description: "Charters, guides & tackle shops for every angler on the island",
    icon: "🎣",
    color: "bg-sand-600",
  },
  {
    slug: "shop",
    name: "Shop",
    description: "Local boutiques, surf shops & markets run by real Port A people",
    icon: "🛍️",
    color: "bg-ocean-500",
  },
];

/**
 * The /services directory's listings use this. It isn't in `categories`, which drives the nav
 * and homepage tiles, so every /services/<slug> page used to answer 404 (fixed 2026-12-20).
 */
const SERVICES_CATEGORY: Category = {
  slug: "services",
  name: "Services",
  description: "Local service companies on the island, vetted by locals",
  icon: "🔧",
  color: "bg-seafoam-500",
};

export function getCategoryBySlug(slug: string): Category | undefined {
  return [...categories, SERVICES_CATEGORY].find((c) => c.slug === slug);
}
