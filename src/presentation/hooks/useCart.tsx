import {useCallback, useMemo, useState} from 'react';
import type {CartItem} from '../../domain/entities/CartItem';
import type {Product} from '../../domain/entities/Product';
import type {WishlistItem} from '../../domain/entities/WishlistItem';

const INITIAL_CART: CartItem[] = [
  {
    id: 'cart-prod-nike-jordon-1-40-Orange',
    productId: 'prod-nike-jordon-1',
    title: 'Nike Air Jordon',
    price: 3500,
    currency: 'EGP',
    colorLabel: 'Orange',
    colorHex: '#BC3018',
    size: '40',
    quantity: 1,
    imageSource: require('../../assets/nike-air-jordon.jpg'),
  },
];

export function useCart() {
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const addProductToCart = useCallback(
    (
      product: Product,
      options?: {quantity: number; size?: string; colorIndex: number},
    ) => {
      const qty = options?.quantity ?? 1;
      const color = product.colors[options?.colorIndex ?? 0] ?? {
        label: 'Default',
        hex: '#2F2929',
      };
      const size = options?.size ?? product.sizes?.[0];
      const itemId = `cart-${product.id}-${size ?? 'std'}-${color.label}`;

      setCartItems(prev => {
        const existing = prev.find(i => i.id === itemId);
        if (existing) {
          return prev.map(i =>
            i.id === itemId ? {...i, quantity: i.quantity + qty} : i,
          );
        }
        return [
          ...prev,
          {
            id: itemId,
            productId: product.id,
            title: product.title,
            price: product.price,
            currency: product.currency,
            colorLabel: color.label,
            colorHex: color.hex,
            size,
            quantity: qty,
            imageSource: product.images[0],
          },
        ];
      });
    },
    [],
  );

  const addWishlistItemToCart = useCallback((item: WishlistItem) => {
    const itemId = `cart-${item.productId}-std-${item.colorLabel}`;
    setCartItems(prev => {
      const existing = prev.find(i => i.id === itemId);
      if (existing) {
        return prev.map(i =>
          i.id === itemId ? {...i, quantity: i.quantity + 1} : i,
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: item.productId,
          title: item.title,
          price: item.price,
          currency: item.currency,
          colorLabel: item.colorLabel,
          colorHex: item.colorDotHex,
          quantity: 1,
          imageSource: item.imageSource,
        },
      ];
    });
  }, []);

  const updateCartQuantity = useCallback((id: string, delta: number) => {
    setCartItems(prev =>
      prev
        .map(item =>
          item.id === id ? {...item, quantity: item.quantity + delta} : item,
        )
        .filter(item => item.quantity > 0),
    );
  }, []);

  const removeCartItem = useCallback((id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  return {
    cartItems,
    cartCount,
    addProductToCart,
    addWishlistItemToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
  };
}
