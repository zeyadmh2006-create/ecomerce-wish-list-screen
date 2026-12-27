import type {ImageSourcePropType} from 'react-native';

export interface HomeCategory {
  id: string;
  label: string;
  imageSource: ImageSourcePropType;
  row: 1 | 2;
}

export interface HomeProduct {
  id: string;
  section: 'appliances' | 'newArrival' | 'smartWatch';
  title: string;
  rating: number;
  price: number;
  oldPrice?: number;
  currency: string;
  imageSource: ImageSourcePropType;
  imageFit?: 'cover' | 'iron' | 'rouge' | 'watch2';
  showHeart?: boolean;
}

export interface PromoSlide {
  id: string;
  kicker: string;
  discountValue: string;
  discountSuffix: string;
  description: string;
  ctaLabel: string;
  imageSource: ImageSourcePropType;
}
