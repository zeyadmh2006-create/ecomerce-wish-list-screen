import React, {useState} from 'react';
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {Product} from '../../domain/entities/Product';
import {Colors} from '../theme/colors';
import {formatPrice} from '../utils/formatPrice';
import {
  BackArrowIcon,
  CartIcon,
  CheckIcon,
  FilledHeartIcon,
  OutlineHeartIcon,
  SearchIcon,
  StarIcon,
} from '../components/icons';
import {QuantityStepper} from '../components/QuantityStepper';

const GALLERY_WIDTH = Dimensions.get('window').width - 32;

interface ProductDetailsScreenProps {
  product: Product;
  isWishlisted: boolean;
  cartCount: number;
  onBack: () => void;
  onPressSearch: () => void;
  onPressCart: () => void;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (
    product: Product,
    options: {quantity: number; size?: string; colorIndex: number},
  ) => void;
}

export const ProductDetailsScreen: React.FC<ProductDetailsScreenProps> = ({
  product,
  isWishlisted,
  cartCount,
  onBack,
  onPressSearch,
  onPressCart,
  onToggleWishlist,
  onAddToCart,
}) => {
  const insets = useSafeAreaInsets();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    product.sizes?.[2] ?? product.sizes?.[0],
  );
  const [selectedColorIdx, setSelectedColorIdx] = useState(
    product.colors.length > 1 ? 1 : 0,
  );
  const [expandedDesc, setExpandedDesc] = useState(false);

  const handleGalleryScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / GALLERY_WIDTH);
    if (idx !== activeImage && idx >= 0 && idx < product.images.length) {
      setActiveImage(idx);
    }
  };

  const totalPrice = product.price * quantity;

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={8}
          style={styles.iconBtn}>
          <BackArrowIcon size={24} color={Colors.main} />
        </Pressable>

        <Text style={styles.headerTitle}>Product Details</Text>

        <View style={styles.topRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search products"
            onPress={onPressSearch}
            hitSlop={8}
            style={styles.iconBtn}>
            <SearchIcon size={22} color={Colors.main} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Cart with ${cartCount} items`}
            onPress={onPressCart}
            hitSlop={8}
            style={styles.iconBtn}>
            <CartIcon size={22} color={Colors.main} />
            {cartCount > 0 ? (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        <View style={styles.galleryCard}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleGalleryScroll}>
            {product.images.map((img, idx) => (
              <Image
                key={`${product.id}-img-${idx}`}
                source={img}
                style={styles.galleryImage}
                resizeMode="cover"
              />
            ))}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
            }
            onPress={() => onToggleWishlist(product)}
            style={styles.heartBtn}
            hitSlop={8}>
            {isWishlisted ? (
              <FilledHeartIcon size={20} color={Colors.main} />
            ) : (
              <OutlineHeartIcon size={20} color={Colors.main} />
            )}
          </Pressable>

          {product.images.length > 1 ? (
            <View style={styles.dotsRow}>
              {product.images.map((_, idx) => (
                <View
                  key={`dot-${idx}`}
                  style={[
                    styles.dot,
                    idx === activeImage ? styles.dotActive : styles.dotInactive,
                  ]}
                />
              ))}
            </View>
          ) : null}
        </View>

        {/* Title & Price */}
        <View style={styles.titleRow}>
          <Text style={styles.productTitle}>{product.title}</Text>
          <Text style={styles.productPrice}>
            {formatPrice(product.price, product.currency)}
          </Text>
        </View>

        {/* Sold, Rating & Quantity */}
        <View style={styles.metaRow}>
          <View style={styles.metaLeft}>
            <View style={styles.soldPill}>
              <Text style={styles.soldText}>
                {product.soldCount.toLocaleString('en-US')} Sold
              </Text>
            </View>
            <View style={styles.ratingWrap}>
              <StarIcon size={16} color={Colors.starYellow} />
              <Text style={styles.ratingText}>
                {product.rating} ({product.reviewCount.toLocaleString('en-US')})
              </Text>
            </View>
          </View>

          <QuantityStepper
            quantity={quantity}
            onDecrement={() => setQuantity(q => Math.max(1, q - 1))}
            onIncrement={() => setQuantity(q => q + 1)}
            itemLabel={product.title}
          />
        </View>

        {/* Description */}
        <Text style={styles.sectionLabel}>Description</Text>
        <Text
          style={styles.descText}
          numberOfLines={expandedDesc ? undefined : 2}>
          {product.description}
        </Text>
        <Pressable onPress={() => setExpandedDesc(v => !v)}>
          <Text style={styles.readMore}>
            {expandedDesc ? 'Show Less' : '...Read More'}
          </Text>
        </Pressable>

        {/* Size */}
        {product.sizes && product.sizes.length > 0 ? (
          <View style={styles.optionSection}>
            <Text style={styles.sectionLabel}>Size</Text>
            <View style={styles.sizesRow}>
              {product.sizes.map(size => {
                const active = selectedSize === size;
                return (
                  <Pressable
                    key={size}
                    accessibilityRole="button"
                    accessibilityState={{selected: active}}
                    onPress={() => setSelectedSize(size)}
                    style={[styles.sizeChip, active && styles.sizeChipActive]}>
                    <Text
                      style={[
                        styles.sizeText,
                        active && styles.sizeTextActive,
                      ]}>
                      {size}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* Color */}
        {product.colors.length > 0 ? (
          <View style={styles.optionSection}>
            <Text style={styles.sectionLabel}>Color</Text>
            <View style={styles.colorsRow}>
              {product.colors.map((c, idx) => {
                const active = selectedColorIdx === idx;
                return (
                  <Pressable
                    key={`${c.label}-${idx}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${c.label} color`}
                    accessibilityState={{selected: active}}
                    onPress={() => setSelectedColorIdx(idx)}
                    style={[styles.colorCircle, {backgroundColor: c.hex}]}>
                    {active ? <CheckIcon size={16} color={Colors.white} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Sticky Bar */}
      <View
        style={[
          styles.bottomBar,
          {paddingBottom: Math.max(insets.bottom, 14)},
        ]}>
        <View>
          <Text style={styles.totalLabel}>Total price</Text>
          <Text style={styles.totalValue}>
            {formatPrice(totalPrice, product.currency)}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add to cart"
          onPress={() =>
            onAddToCart(product, {
              quantity,
              size: selectedSize,
              colorIndex: selectedColorIdx,
            })
          }
          style={({pressed}) => [
            styles.addToCartBtn,
            pressed && styles.addToCartBtnPressed,
          ]}>
          <CartIcon size={20} color={Colors.white} />
          <Text style={styles.addToCartText}>Add to cart</Text>
        </Pressable>
      </View>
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
    fontSize: 19,
    fontWeight: '600',
    color: Colors.text,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBtn: {
    position: 'relative',
    padding: 2,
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  galleryCard: {
    height: 270,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceLight,
    position: 'relative',
    marginTop: 6,
  },
  galleryImage: {
    width: GALLERY_WIDTH,
    height: 270,
  },
  heartBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.main,
  },
  dotInactive: {
    width: 7,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.main,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 18,
    gap: 12,
  },
  productTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  soldPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  soldText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
  },
  ratingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13.5,
    color: Colors.text,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 18,
    marginBottom: 8,
  },
  descText: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  readMore: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 4,
  },
  optionSection: {
    marginTop: 4,
  },
  sizesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sizeChip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  sizeChipActive: {
    backgroundColor: Colors.main,
  },
  sizeText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  sizeTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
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
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.main,
    height: 48,
    paddingHorizontal: 36,
    borderRadius: 24,
  },
  addToCartBtnPressed: {
    backgroundColor: Colors.mainDark,
  },
  addToCartText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
  },
});
