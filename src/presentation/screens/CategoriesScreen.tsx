import React, {useEffect, useMemo} from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {CategoryItem, SubcategoryItem} from '../../domain/entities/Product';
import {Colors} from '../theme/colors';
import {AppHeader} from '../components/AppHeader';
import {BottomNavBar, NavTab} from '../components/BottomNavBar';

interface CategoriesScreenProps {
  categories: CategoryItem[];
  subcategoriesByCat: Record<string, SubcategoryItem[]>;
  onLoadSubcategories: (categoryId: string) => void;
  selectedCategoryId: string;
  onSelectCategoryId: (id: string) => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  onSubmitSearch: () => void;
  cartCount: number;
  onPressCart: () => void;
  onSelectTab: (tab: NavTab) => void;
  onOpenProductList: (categoryId: string, subcategoryId?: string) => void;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  categories,
  subcategoriesByCat,
  onLoadSubcategories,
  selectedCategoryId,
  onSelectCategoryId,
  searchQuery,
  onChangeSearch,
  onSubmitSearch,
  cartCount,
  onPressCart,
  onSelectTab,
  onOpenProductList,
}) => {
  const insets = useSafeAreaInsets();

  const activeCategory = useMemo(
    () =>
      categories.find(c => c.id === selectedCategoryId) ?? categories[0],
    [categories, selectedCategoryId],
  );

  useEffect(() => {
    if (activeCategory) {
      onLoadSubcategories(activeCategory.id);
    }
  }, [activeCategory, onLoadSubcategories]);

  const activeSubcategories = useMemo(() => {
    if (!activeCategory) {
      return [];
    }
    const live = subcategoriesByCat[activeCategory.id];
    return live && live.length > 0 ? live : activeCategory.subcategories;
  }, [activeCategory, subcategoriesByCat]);

  const renderSubcategory = ({item}: {item: SubcategoryItem}) => (
    <Pressable
      style={styles.subCard}
      onPress={() => onOpenProductList(activeCategory.id, item.id)}
      accessibilityRole="button"
      accessibilityLabel={item.label}>
      <View style={styles.subImgWrap}>
        <Image source={item.imageSource} style={styles.subImg} />
      </View>
      <Text style={styles.subLabel} numberOfLines={2}>
        {item.label}
      </Text>
    </Pressable>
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

      <View style={styles.splitBody}>
        {/* Left Sidebar */}
        <ScrollView
          style={styles.sidebar}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sidebarContent}>
          {categories.map(cat => {
            const active = cat.id === activeCategory.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => onSelectCategoryId(cat.id)}
                accessibilityRole="button"
                accessibilityState={{selected: active}}
                style={[styles.sideItem, active && styles.sideItemActive]}>
                {active ? <View style={styles.activeIndicator} /> : null}
                <Text
                  style={[styles.sideText, active && styles.sideTextActive]}
                  numberOfLines={2}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Right Content */}
        <View style={styles.rightPane}>
          <Text style={styles.categoryHeading}>{activeCategory.label}</Text>

          <Pressable
            style={styles.bannerCard}
            onPress={() => onOpenProductList(activeCategory.id)}
            accessibilityRole="button">
            <Image
              source={activeCategory.bannerImage}
              style={styles.bannerBg}
              resizeMode="cover"
            />
            <View style={styles.bannerOverlay}>
              <Text style={styles.bannerTitle}>{activeCategory.bannerTitle}</Text>
              <View style={styles.shopNowBtn}>
                <Text style={styles.shopNowText}>Shop Now</Text>
              </View>
            </View>
          </Pressable>

          <FlatList
            data={activeSubcategories}
            keyExtractor={item => item.id}
            numColumns={3}
            renderItem={renderSubcategory}
            columnWrapperStyle={styles.subGridRow}
            contentContainerStyle={styles.subGridContent}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>

      <BottomNavBar activeTab="categories" onSelectTab={onSelectTab} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  splitBody: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 124,
    maxWidth: 124,
    backgroundColor: '#EDF1F5',
    borderTopLeftRadius: 12,
  },
  sidebarContent: {
    paddingVertical: 6,
  },
  sideItem: {
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    position: 'relative',
  },
  sideItemActive: {
    backgroundColor: Colors.white,
  },
  activeIndicator: {
    position: 'absolute',
    left: 4,
    top: 8,
    bottom: 8,
    width: 5,
    borderRadius: 4,
    backgroundColor: Colors.main,
  },
  sideText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
    lineHeight: 17,
  },
  sideTextActive: {
    fontWeight: '700',
  },
  rightPane: {
    flex: 1,
    paddingHorizontal: 12,
  },
  categoryHeading: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 10,
  },
  bannerCard: {
    height: 100,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
    backgroundColor: Colors.surfaceLight,
  },
  bannerBg: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(6, 0, 79, 0.35)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  bannerTitle: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  shopNowBtn: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.main,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  shopNowText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  subGridContent: {
    paddingBottom: 16,
  },
  subGridRow: {
    gap: 10,
    marginBottom: 14,
  },
  subCard: {
    flex: 1,
    maxWidth: '31.5%',
    alignItems: 'center',
  },
  subImgWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceLight,
    marginBottom: 5,
  },
  subImg: {
    width: '100%',
    height: '100%',
  },
  subLabel: {
    fontSize: 11.5,
    color: Colors.text,
    textAlign: 'center',
  },
});
