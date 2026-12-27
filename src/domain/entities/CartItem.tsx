import type {ImageSourcePropType} from 'react-native';

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  currency: string;
  colorLabel: string;
  colorHex: string;
  size?: string;
  quantity: number;
  imageSource: ImageSourcePropType;
}
