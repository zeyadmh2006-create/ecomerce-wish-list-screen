import React, {useMemo, useState} from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {CartItem} from '../../domain/entities/CartItem';
import {Colors} from '../theme/colors';
import {formatPrice} from '../utils/formatPrice';
import {
  ArrowRightIcon,
  BackArrowIcon,
  CartIcon,
  SearchIcon,
  TrashIcon,
} from '../components/icons';
import {QuantityStepper} from '../components/QuantityStepper';

interface CartScreenProps {
  items: CartItem[];
  onBack: () => void;
  onPressSearch: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
}

export const CartScreen: React.FC<CartScreenProps> = ({
  items,
  onBack,
  onPressSearch,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  const insets = useSafeAreaInsets();
  const [checkedOut, setCheckedOut] = useState(false);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const handleCheckout = () => {
    setCheckedOut(true);
    onCheckout();
  };

  const renderCartItem = ({item}: {item: CartItem}) => (
    <View style={styles.card}>
      <View style={styles.thumbWrap}>
        <Image
          source={item.imageSource}
          style={styles.thumb}
          resizeMode="cover"
        />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.cardTopRow}>
          <Text style={styles.itemTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.title} from cart`}
            onPress={() => onRemoveItem(item.id)}
            hitSlop={8}>
            <TrashIcon size={19} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.variantRow}>
          <View
            style={[styles.colorDot, {backgroundColor: item.colorHex}]}
          />
          <Text style={styles.variantText}>
            {item.colorLabel}
            {item.size ? ` | Size: ${item.size}` : ''}
          </Text>
        </View>

        <View style={styles.cardBottomRow}>
          <Text style={styles.itemPrice}>
            {formatPrice(item.price * item.quantity, item.currency)}
          </Text>

          <QuantityStepper
            quantity={item.quantity}
            onDecrement={() => onUpdateQuantity(item.id, -1)}
            onIncrement={() => onUpdateQuantity(item.id, 1)}
            itemLabel={item.title}
          />
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={8}>
          <BackArrowIcon size={24} color={Colors.main} />
        </Pressable>

        <Text style={styles.headerTitle}>Cart</Text>

        <View style={styles.topRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search products"
            onPress={onPressSearch}
            hitSlop={8}>
            <SearchIcon size={22} color={Colors.main} />
          </Pressable>
          <View style={styles.cartIconWrap}>
            <CartIcon size={22} color={Colors.main} />
            {totalItems > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{totalItems}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {checkedOut && items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.successBadge}>
            <Text style={styles.successBadgeText}>Order Placed</Text>
          </View>
          <Text style={styles.emptyTitle}>Thank you for your order!</Text>
          <Text style={styles.emptySub}>
            Your Route order has been confirmed and is being prepared.
          </Text>
          <Pressable style={styles.browseBtn} onPress={onBack}>
            <Text style={styles.browseBtnText}>Continue Shopping</Text>
          </Pressable>
        </View>
      ) : items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>
            Add items from Home, Categories, or your Wishlist to see them here.
          </Text>
          <Pressable style={styles.browseBtn} onPress={onBack}>
            <Text style={styles.browseBtnText}>Browse Products</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={item => item.id}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          <View
            style={[
              styles.bottomBar,
              {paddingBottom: Math.max(insets.bottom, 16)},
            ]}>
            <View>
              <Text style={styles.totalLabel}>Total price</Text>
              <Text style={styles.totalValue}>
                {formatPrice(totalPrice, items[0]?.currency ?? 'EGP')}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Check Out"
              onPress={handleCheckout}
              style={({pressed}) => [
                styles.checkoutBtn,
                pressed && styles.checkoutBtnPressed,
              ]}>
              <Text style={styles.checkoutText}>Check Out</Text>
              <ArrowRightIcon size={20} color={Colors.white} />
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  topBar: {
    height: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cartIconWrap: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: Colors.main,
    borderWidth: 1.5,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  cartBadgeText: {
    color: Colors.white,
    fontSize: 9.5,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 14,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.white,
    padding: 8,
    gap: 12,
  },
  thumbWrap: {
    width: 104,
    height: 104,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceLight,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  variantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  variantText: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceMuted,
  },
  totalLabel: {
    fontSize: 15,
    color: Colors.textMuted,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 2,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: Colors.main,
    height: 48,
    paddingHorizontal: 40,
    borderRadius: 24,
  },
  checkoutBtnPressed: {
    backgroundColor: Colors.mainDark,
  },
  checkoutText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  successBadge: {
    backgroundColor: Colors.pillLiveBg,
    borderWidth: 1,
    borderColor: Colors.pillLiveBorder,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 12,
  },
  successBadgeText: {
    color: Colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  browseBtn: {
    marginTop: 20,
    backgroundColor: Colors.main,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  browseBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
