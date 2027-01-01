import type {ImageSourcePropType} from 'react-native';

export interface ProductColorOption {
  label: string;
  hex: string;
}

export interface Product {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  categoryId: string;
  subcategoryId?: string;
  homeSection?: 'appliances' | 'newArrival' | 'smartWatch';
  price: number;
  oldPrice?: number;
  currency: string;
  rating: number;
  reviewCount: number;
  soldCount: number;
  images: ImageSourcePropType[];
  sizes?: string[];
  colors: ProductColorOption[];
  inStock: boolean;
}

export interface SubcategoryItem {
  id: string;
  label: string;
  imageSource: ImageSourcePropType;
}

export interface CategoryItem {
  id: string;
  label: string;
  shortLabel: string;
  imageSource: ImageSourcePropType;
  bannerTitle: string;
  bannerImage: ImageSourcePropType;
  row: 1 | 2;
  subcategories: SubcategoryItem[];
}
