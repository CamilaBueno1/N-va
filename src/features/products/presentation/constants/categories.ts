import { Footprints, Headphones, House, Shirt, Sparkles, Volleyball } from 'lucide-react-native';
import type { Product } from '../../domain/entities/Product';
import { lightPalette } from '../../../../core/theme';

export type ProductCategoryKey = Product['category'];

export interface CategoryMeta {
  key: ProductCategoryKey;
  label: string;
  Icon: typeof Headphones;
  tint: string;
  bg: string;
}

const DEFAULT_CATEGORY: CategoryMeta = {
  key: 'technology',
  label: 'Tecnología',
  Icon: Headphones,
  tint: lightPalette.accentText,
  bg: lightPalette.accentSoft,
};

export const PRODUCT_CATEGORIES: readonly CategoryMeta[] = [
  DEFAULT_CATEGORY,
  { key: 'fashion', label: 'Moda', Icon: Shirt, tint: lightPalette.accentText, bg: lightPalette.accentSoft },
  { key: 'footwear', label: 'Calzado', Icon: Footprints, tint: lightPalette.accentText, bg: lightPalette.accentSoft },
  { key: 'accessories', label: 'Accesorios', Icon: Sparkles, tint: lightPalette.accentText, bg: lightPalette.accentSoft },
  { key: 'home', label: 'Hogar', Icon: House, tint: lightPalette.accentText, bg: lightPalette.accentSoft },
  { key: 'sports', label: 'Deportes', Icon: Volleyball, tint: lightPalette.accentText, bg: lightPalette.accentSoft },
] as const;

export function getCategoryMeta(key: ProductCategoryKey): CategoryMeta {
  return PRODUCT_CATEGORIES.find((item) => item.key === key) ?? DEFAULT_CATEGORY;
}
