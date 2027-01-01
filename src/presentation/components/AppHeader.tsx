import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {Colors} from '../theme/colors';
import {CartIcon, RouteLogoIcon, SearchIcon} from './icons';

interface AppHeaderProps {
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  onSubmitSearch?: () => void;
  cartCount: number;
  onPressCart: () => void;
  rightSlot?: React.ReactNode;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  searchQuery,
  onChangeSearch,
  onSubmitSearch,
  cartCount,
  onPressCart,
  rightSlot,
}) => {
  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <RouteLogoIcon width={66} height={23} />
        {rightSlot}
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <SearchIcon size={22} color={Colors.main} />
          <TextInput
            style={styles.searchInput}
            placeholder="what do you search for?"
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={onChangeSearch}
            onSubmitEditing={onSubmitSearch}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel="Search products"
          />
          {searchQuery.length > 0 && Platform.OS === 'android' && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => onChangeSearch('')}
              hitSlop={8}>
              <Text style={styles.clearIcon}>×</Text>
            </Pressable>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Shopping cart with ${cartCount} items`}
          onPress={onPressCart}
          style={styles.cartBtn}>
          <CartIcon size={24} color={Colors.main} />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: Colors.white,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchBox: {
    flex: 1,
    height: 46,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: Colors.main,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
    color: Colors.text,
    paddingVertical: 0,
  },
  clearIcon: {
    fontSize: 20,
    color: Colors.textMuted,
    paddingHorizontal: 4,
  },
  cartBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -3,
    right: -4,
    minWidth: 18,
    height: 18,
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
    fontSize: 10,
    fontWeight: '700',
  },
});
