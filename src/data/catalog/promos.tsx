import type {PromoSlide} from '../../domain/entities/HomeCatalog';

export const PROMO_SLIDES: PromoSlide[] = [
  {
    id: 'promo-headphones',
    kicker: 'UP TO',
    discountValue: '25%',
    discountSuffix: 'OFF',
    description: 'For all Headphones & AirPods',
    ctaLabel: 'Shop Now',
    imageSource: require('../../assets/hero-headphones.png'),
  },
  {
    id: 'promo-footwear',
    kicker: 'UP TO',
    discountValue: '30%',
    discountSuffix: 'OFF',
    description: 'For all Footwear & Sneakers',
    ctaLabel: 'Shop Now',
    imageSource: require('../../assets/promo-footwear-shoe.png'),
  },
  {
    id: 'promo-watches',
    kicker: 'UP TO',
    discountValue: '20%',
    discountSuffix: 'OFF',
    description: 'For all Smart Watches & Tech',
    ctaLabel: 'Shop Now',
    imageSource: require('../../assets/prod-smart-watch-1.png'),
  },
];
