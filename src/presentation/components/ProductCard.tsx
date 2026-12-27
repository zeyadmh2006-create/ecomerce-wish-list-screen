import React from 'react';
import {
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import type {Product} from '../../domain/entities/Product';
import {Colors} from '../theme/colors';
import {formatPrice} from '../utils/formatPrice';
import {
  FilledHeartIcon,
  OutlineHeartIcon,
  PlusIcon,
  StarIcon,
} from './icons';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onPress: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  containerStyle?: StyleProp<ViewStyle>;
  imageHeight?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onPress,
  onToggleWishlist,
  onAddToCart,
  containerStyle,
  imageHeight = 120,
}) => (
  <Pressable
    style={[styles.card, containerStyle]}
    onPress={() => onPress(product)}
    accessibilityRole="button"
    accessibilityLabel={product.title}>
    <View style={[styles.imageWrap, {height: imageHeight}]}>
      <Image
        source={product.images[0]}
        style={styles.image}
        resizeMode="cover"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isWishlisted
            ? `Remove ${product.title} from wishlist`
            : `Add ${product.title} to wishlist`
        }
        onPress={() => onToggleWishlist(product)}
        style={styles.heartBtn}
        hitSlop={6}>
        {isWishlisted ? (
          <FilledHeartIcon size={17} color={Colors.main} />
        ) : (
          <OutlineHeartIcon size={17} color={Colors.main} />
        )}
      </Pressable>
    </View>

    <View style={styles.body}>
      <Text style={styles.title} numberOfLines={1}>
        {product.title}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
        {product.subtitle}
      </Text>

      <View style={styles.priceRow}>
        <Text style={styles.price}>
          {formatPrice(product.price, product.currency)}
        </Text>
        {product.oldPrice ? (
          <Text style={styles.oldPrice}>
            {formatPrice(product.oldPrice, product.currency)}
          </Text>
        ) : null}
      </View>

      <View style={styles.footerRow}>
        <View style={styles.ratingRow}>
          <Text style={styles.ratingText}>Review ({product.rating})</Text>
          <StarIcon size={13} color={Colors.starYellow} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.title} to cart`}
          onPress={() => onAddToCart(product)}
          style={styles.addBtn}
          hitSlop={6}>
          <PlusIcon size={15} color={Colors.white} />
        </Pressable>
      </View>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.white,
    overflow: 'hidden',
  },
  imageWrap: {
    backgroundColor: Colors.surfaceLight,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.14,
    shadowRadius: 3,
    elevation: 2,
  },
  body: {
    padding: 8,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 11.5,
    color: Colors.textMuted,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  price: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  oldPrice: {
    fontSize: 10.5,
    color: Colors.oldPriceBlue,
    textDecorationLine: 'line-through',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    color: Colors.text,
  },
  addBtn: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: Colors.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
