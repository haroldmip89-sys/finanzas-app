import { createElement } from "react";
import {
  Baby,
  Banknote,
  Bike,
  BookOpen,
  Briefcase,
  Bus,
  Camera,
  Car,
  CircleEllipsis,
  Coffee,
  Coins,
  Droplets,
  Dumbbell,
  Film,
  Fuel,
  Gamepad2,
  Gem,
  Gift,
  GraduationCap,
  Heart,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  Music,
  Palette,
  PawPrint,
  Pill,
  PiggyBank,
  Pizza,
  Plane,
  Receipt,
  Scissors,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sofa,
  Sparkles,
  Stethoscope,
  Tag,
  TrendingUp,
  Tv,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

import {
  DEFAULT_CATEGORY_ICON,
  type CategoryIconKey,
} from "@/lib/category-icon-keys";

export const CATEGORY_ICONS: Record<CategoryIconKey, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  house: House,
  zap: Zap,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  gamepad: Gamepad2,
  "shopping-bag": ShoppingBag,
  wallet: Wallet,
  briefcase: Briefcase,
  banknote: Banknote,
  "piggy-bank": PiggyBank,
  gift: Gift,
  plane: Plane,
  shirt: Shirt,
  smartphone: Smartphone,
  dumbbell: Dumbbell,
  landmark: Landmark,
  tag: Tag,
  ellipsis: CircleEllipsis,
  coffee: Coffee,
  pizza: Pizza,
  "shopping-cart": ShoppingCart,
  bus: Bus,
  bike: Bike,
  fuel: Fuel,
  sofa: Sofa,
  wifi: Wifi,
  droplets: Droplets,
  tv: Tv,
  film: Film,
  music: Music,
  camera: Camera,
  "book-open": BookOpen,
  laptop: Laptop,
  stethoscope: Stethoscope,
  pill: Pill,
  baby: Baby,
  "paw-print": PawPrint,
  scissors: Scissors,
  wrench: Wrench,
  heart: Heart,
  gem: Gem,
  palette: Palette,
  sparkles: Sparkles,
  coins: Coins,
  "trending-up": TrendingUp,
  receipt: Receipt,
};

/** Resolves a stored icon key to its component, falling back to the default. */
export function getCategoryIcon(key: string | null | undefined): LucideIcon {
  return CATEGORY_ICONS[(key ?? DEFAULT_CATEGORY_ICON) as CategoryIconKey] ?? Tag;
}

type CategoryIconProps = {
  /** Stored icon key (categories.icon); unknown or empty keys use the default. */
  iconKey: string | null | undefined;
  className?: string;
};

/** Renders the icon of a category from its stored key. */
export function CategoryIcon({ iconKey, className }: CategoryIconProps) {
  return createElement(getCategoryIcon(iconKey), { "aria-hidden": true, className });
}
