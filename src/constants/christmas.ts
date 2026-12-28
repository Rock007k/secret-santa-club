import type { WishCategory } from "@/types";

export const WISH_CATEGORIES: WishCategory[] = [
  "Electronics",
  "Fashion",
  "Books",
  "Gaming",
  "Home & Lifestyle",
  "Accessories",
  "Beauty & Personal Care",
  "Experiences",
  "Other",
];

export const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "INR", symbol: "₹", label: "INR (₹)" },
  { code: "CAD", symbol: "CA$", label: "CAD (CA$)" },
  { code: "AUD", symbol: "A$", label: "AUD (A$)" },
  { code: "JPY", symbol: "¥", label: "JPY (¥)" },
] as const;

export const FESTIVE_AVATARS = [
  "🎄",
  "🎅",
  "🤶",
  "🦌",
  "⛄",
  "🎁",
  "❄️",
  "⭐",
  "🕯️",
  "🧦",
  "🍪",
  "🔔",
  "🛷",
  "🧣",
  "🦊",
  "🐻‍❄️",
] as const;

export const CHRISTMAS_QUOTES = [
  {
    quote: "Christmas isn't a season. It's a feeling.",
    author: "Edna Ferber",
  },
  {
    quote: "The best of all gifts around any Christmas tree: the presence of a happy family all wrapped up in each other.",
    author: "Burton Hills",
  },
  {
    quote: "Gifts of time and love are surely the basic ingredients of a truly merry Christmas.",
    author: "Peg Bracken",
  },
  {
    quote: "Christmas waves a magic wand over this world, and behold, everything is softer and more beautiful.",
    author: "Norman Vincent Peale",
  },
  {
    quote: "It is not how much we give, but how much love we put into giving.",
    author: "Mother Teresa",
  },
  {
    quote: "Blessed is the season which engages the whole world in a conspiracy of love.",
    author: "Hamilton Wright Mabie",
  },
] as const;

export const DEFAULT_WELCOME_MESSAGE =
  "Ho Ho Ho! Welcome to The Secret Santa Club. Your Christmas adventure starts here — share your wishes and bring magic to someone's holiday!";
