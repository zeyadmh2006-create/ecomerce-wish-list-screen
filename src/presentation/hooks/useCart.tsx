import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  addToCartApi,
  clearCartApi,
  fetchCartApi,
  removeCartItemApi,
  updateCartItemCountApi,
} from '../../data/datasources/RouteApiClient';
import type {CartItem} from '../../domain/entities/CartItem';
import type {Product} from '../../domain/entities/Product';
import type {WishlistItem} from '../../domain/entities/WishlistItem';

export function useCart(token: string) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!token) {
      setCartItems([]);
      return;
    }
    let active = true;
    fetchCartApi(token)
      .then(items => {
        if (active) {
          setCartItems(items);
        }
      })
      .catch(() => {
        // Ignore initial cart fetch errors when cart hasn't been created yet
      });
    return () => {
      active = false;
    };
  }, [token]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const addProductToCart = useCallback(
    async (
      product: Product,
      options?: {quantity: number; size?: string; colorIndex: number},
    ) => {
      const qty = options?.quantity ?? 1;
      const color = product.colors[options?.colorIndex ?? 0] ?? {
        label: 'Default',
        hex: '#2F2929',
      };
      const size = options?.size ?? product.sizes?.[0];
      const itemId = token
        ? product.id
        : `cart-${product.id}-${size ?? 'std'}-${color.label}`;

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

      if (token) {
        try {
          const updated = await addToCartApi(token, product.id);
          if (qty > 1) {
            const added = updated.find(i => i.productId === product.id);
            const targetCount = (added?.quantity ?? 1) + (qty - 1);
            const synced = await updateCartItemCountApi(
              token,
              product.id,
              targetCount,
            );
            setCartItems(synced);
          } else {
            setCartItems(updated);
          }
        } catch {
          // Keep optimistic cart state if network fails
        }
      }
    },
    [token],
  );

  const addWishlistItemToCart = useCallback(
    async (item: WishlistItem) => {
      const itemId = token
        ? item.productId
        : `cart-${item.productId}-std-${item.colorLabel}`;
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

      if (token) {
        try {
          const updated = await addToCartApi(token, item.productId);
          setCartItems(updated);
        } catch {
          // Keep optimistic state
        }
      }
    },
    [token],
  );

  const updateCartQuantity = useCallback(
    async (id: string, delta: number) => {
      let targetProductId = id;
      let nextQty = 0;

      setCartItems(prev =>
        prev
          .map(item => {
            if (item.id === id) {
              targetProductId = item.productId;
              nextQty = item.quantity + delta;
              return {...item, quantity: nextQty};
            }
            return item;
          })
          .filter(item => item.quantity > 0),
      );

      if (token) {
        try {
          const updated =
            nextQty <= 0
              ? await removeCartItemApi(token, targetProductId)
              : await updateCartItemCountApi(token, targetProductId, nextQty);
          setCartItems(updated);
        } catch {
          // Keep optimistic state
        }
      }
    },
    [token],
  );

  const removeCartItem = useCallback(
    async (id: string) => {
      let targetProductId = id;
      setCartItems(prev => {
        const found = prev.find(i => i.id === id);
        if (found) {
          targetProductId = found.productId;
        }
        return prev.filter(item => item.id !== id);
      });

      if (token) {
        try {
          const updated = await removeCartItemApi(token, targetProductId);
          setCartItems(updated);
        } catch {
          // Keep optimistic state
        }
      }
    },
    [token],
  );

  const clearCart = useCallback(async () => {
    setCartItems([]);
    if (token) {
      try {
        await clearCartApi(token);
      } catch {
        // Ignore if already empty
      }
    }
  }, [token]);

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
