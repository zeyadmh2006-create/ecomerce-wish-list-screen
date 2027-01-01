import React, {useMemo, useState} from 'react';
import {
  Dimensions,
  FlatList,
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
import {PROMO_SLIDES} from '../../data/catalog';
import type {CategoryItem, Product} from '../../domain/entities/Product';
import {Colors} from '../theme/colors';
import {AppHeader} from '../components/AppHeader';
import {BottomNavBar, NavTab} from '../components/BottomNavBar';
import {ProductCard} from '../components/ProductCard';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BANNER_WIDTH = SCREEN_WIDTH - 32;

const SLIDE_BG_COLORS = ['#F6D01B', '#84BFE1', '#DCE7F3'];

interface HomeScreenProps {
  categories: CategoryItem[];
  products: Product[];
  wishlistIds: Set<string>;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  onSubmitSearch: () => void;
  cartCount: number;
  onPressCart: () => void;
  onSelectTab: (tab: NavTab) => void;
  onSelectCategory: (categoryId: string) => void;
  onViewAllCategories: () => void;
  onOpenProduct: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  categories,
  products,
  wishlistIds,
  searchQuery,
  onChangeSearch,
  onSubmitSearch,
  cartCount,
  onPressCart,
  onSelectTab,
  onSelectCategory,
  onViewAllCategories,
  onOpenProduct,
  onToggleWishlist,
  onAddToCart,
}) => {
  const insets = useSafeAreaInsets();
  const [activeSlide, setActiveSlide] = useState(0);

  const row1Categories = useMemo(
    () => categories.filter(c => c.row === 1),
    [categories],
  );
  const row2Categories = useMemo(
    () => categories.filter(c => c.row === 2),
    [categories],
  );

  const appliances = useMemo(
    () => products.filter(p => p.homeSection === 'appliances'),
    [products],
  );
  const newArrivals = useMemo(
    () => products.filter(p => p.homeSection === 'newArrival'),
    [products],
  );
  const smartWatches = useMemo(
    () => products.filter(p => p.homeSection === 'smartWatch'),
    [products],
  );

  const handlePromoScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / BANNER_WIDTH);
    if (idx !== activeSlide && idx >= 0 && idx < PROMO_SLIDES.length) {
      setActiveSlide(idx);
    }
  };

  const renderCategoryCircle = (cat: CategoryItem) => (
    <Pressable
      key={cat.id}
      style={styles.categoryItem}
      onPress={() => onSelectCategory(cat.id)}
      accessibilityRole="button"
      accessibilityLabel={cat.label}>
      <View style={styles.categoryCircle}>
        <Image source={cat.imageSource} style={styles.categoryImg} />
      </View>
      <Text style={styles.categoryLabel} numberOfLines={2}>
        {cat.shortLabel}
      </Text>
    </Pressable>
  );

  const renderProductCard = ({item}: {item: Product}) => (
    <ProductCard
      product={item}
      isWishlisted={wishlistIds.has(item.id)}
      onPress={onOpenProduct}
      onToggleWishlist={onToggleWishlist}
      onAddToCart={onAddToCart}
      containerStyle={styles.productCard}
      imageHeight={112}
    />
  );

  const renderSection = (title: string, data: Product[]) => (
    <View style={styles.sectionBlock}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <FlatList
        horizontal
        data={data}
        keyExtractor={item => item.id}
        renderItem={renderProductCard}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      />
    </View>
  );

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <AppHeader
        searchQuery={searchQuery}
        onChangeSearch={onChangeSearch}
        onSubmitSearch={onSubmitSearch}
        cartCount={cartCount}
        onPressCart={onPressCart}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Promo Carousel */}
        <View style={styles.carouselWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handlePromoScroll}
            decelerationRate="fast"
            snapToInterval={BANNER_WIDTH}>
            {PROMO_SLIDES.map((slide, index) => (
              <View
                key={slide.id}
                style={[
                  styles.promoSlide,
                  {
                    width: BANNER_WIDTH,
                    backgroundColor:
                      SLIDE_BG_COLORS[index % SLIDE_BG_COLORS.length],
                  },
                ]}>
                <View style={styles.promoLeft}>
                  <Text style={styles.promoKicker}>{slide.kicker}</Text>
                  <Text style={styles.promoDiscount}>
                    {slide.discountValue}{' '}
                    <Text style={styles.promoSuffix}>{slide.discountSuffix}</Text>
                  </Text>
                  <Text style={styles.promoDesc}>{slide.description}</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={onViewAllCategories}
                    style={styles.promoCta}>
                    <Text style={styles.promoCtaText}>{slide.ctaLabel}</Text>
                  </Pressable>
                </View>
                <Image
                  source={slide.imageSource}
                  style={styles.promoImg}
                  resizeMode="contain"
                />
              </View>
            ))}
          </ScrollView>

          <View style={styles.dotsRow}>
            {PROMO_SLIDES.map((slide, idx) => (
              <View
                key={slide.id}
                style={[
                  styles.dot,
                  idx === activeSlide ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <Pressable accessibilityRole="button" onPress={onViewAllCategories}>
            <Text style={styles.viewAllText}>view all</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesGrid}>
          <View>
            <View style={styles.categoriesRow}>
              {row1Categories.map(renderCategoryCircle)}
            </View>
            <View style={styles.categoriesRow}>
              {row2Categories.map(renderCategoryCircle)}
            </View>
          </View>
        </ScrollView>

        {renderSection('Home Appliance', appliances)}
        {renderSection('New Arrival', newArrivals)}
        {renderSection('Smart Watch', smartWatches)}
      </ScrollView>

      <BottomNavBar activeTab="home" onSelectTab={onSelectTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  carouselWrap: {
    marginHorizontal: 16,
    marginBottom: 20,
    position: 'relative',
  },
  promoSlide: {
    height: 175,
    borderRadius: 15,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  promoLeft: {
    flex: 1,
    paddingRight: 8,
  },
  promoKicker: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.main,
  },
  promoDiscount: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.main,
    lineHeight: 34,
  },
  promoSuffix: {
    fontSize: 18,
    fontWeight: '700',
  },
  promoDesc: {
    fontSize: 13,
    color: Colors.main,
    marginTop: 4,
    marginBottom: 12,
  },
  promoCta: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.main,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
  },
  promoCtaText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  promoImg: {
    width: 135,
    height: 135,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: Colors.main,
  },
  dotInactive: {
    backgroundColor: Colors.white,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  viewAllText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '400',
  },
  categoriesGrid: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoriesRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
  },
  categoryItem: {
    width: 82,
    alignItems: 'center',
  },
  categoryCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceLight,
    marginBottom: 6,
  },
  categoryImg: {
    width: '100%',
    height: '100%',
  },
  categoryLabel: {
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 15,
  },
  sectionBlock: {
    marginTop: 8,
    marginBottom: 14,
    paddingLeft: 16,
  },
  horizontalList: {
    paddingTop: 10,
    paddingRight: 16,
    gap: 12,
  },
  productCard: {
    width: 166,
  },
});
