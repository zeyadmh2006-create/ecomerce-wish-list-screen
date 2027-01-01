import React, {useMemo} from 'react';
import {
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {CategoryItem, Product} from '../../domain/entities/Product';
import {Colors} from '../theme/colors';
import {AppHeader} from '../components/AppHeader';
import {BottomNavBar, NavTab} from '../components/BottomNavBar';
import {BackArrowIcon} from '../components/icons';
import {ProductCard} from '../components/ProductCard';

interface ProductListScreenProps {
  categories: CategoryItem[];
  products: Product[];
  categoryId?: string;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  wishlistIds: Set<string>;
  cartCount: number;
  onPressCart: () => void;
  onBack: () => void;
  onClearCategoryFilter: () => void;
  onSelectTab: (tab: NavTab) => void;
  onOpenProduct: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductListScreen: React.FC<ProductListScreenProps> = ({
  categories,
  products,
  categoryId,
  searchQuery,
  onChangeSearch,
  wishlistIds,
  cartCount,
  onPressCart,
  onBack,
  onClearCategoryFilter,
  onSelectTab,
  onOpenProduct,
  onToggleWishlist,
  onAddToCart,
}) => {
  const insets = useSafeAreaInsets();

  const categoryLabel = useMemo(
    () => categories.find(c => c.id === categoryId)?.label,
    [categories, categoryId],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter(p => {
      const matchesCat = !categoryId || p.categoryId === categoryId;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, categoryId, searchQuery]);

  const renderProduct = ({item}: {item: Product}) => (
    <ProductCard
      product={item}
      isWishlisted={wishlistIds.has(item.id)}
      onPress={onOpenProduct}
      onToggleWishlist={onToggleWishlist}
      onAddToCart={onAddToCart}
      containerStyle={styles.card}
      imageHeight={128}
    />
  );

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <AppHeader
        searchQuery={searchQuery}
        onChangeSearch={onChangeSearch}
        cartCount={cartCount}
        onPressCart={onPressCart}
        rightSlot={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            style={styles.backPill}>
            <BackArrowIcon size={16} color={Colors.main} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        }
      />

      {categoryLabel ? (
        <View style={styles.filterBar}>
          <Text style={styles.filterTitle}>{categoryLabel}</Text>
          <Pressable onPress={onClearCategoryFilter}>
            <Text style={styles.showAllText}>Show all</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={filteredProducts}
        keyExtractor={item => item.id}
        numColumns={2}
        renderItem={renderProduct}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={styles.emptySub}>
              Try another search term or clear the category filter.
            </Text>
          </View>
        }
      />

      <BottomNavBar activeTab="categories" onSelectTab={onSelectTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: Colors.pillDemoBg,
    borderWidth: 1,
    borderColor: Colors.pillDemoBorder,
  },
  backText: {
    color: Colors.main,
    fontSize: 12,
    fontWeight: '600',
  },
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  filterTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  showAllText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.main,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 14,
  },
  gridRow: {
    gap: 12,
  },
  card: {
    flex: 1,
    maxWidth: '48.5%',
  },
  emptyBox: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 6,
    textAlign: 'center',
  },
});
