import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors} from '../theme/colors';
import {
  NavCategoryIcon,
  NavHeartIcon,
  NavHomeIcon,
  NavUserIcon,
} from './icons';

export type NavTab = 'home' | 'categories' | 'wishlist' | 'account';

interface BottomNavBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_TABS: Array<{id: NavTab; label: string}> = [
  {id: 'home', label: 'Home'},
  {id: 'categories', label: 'Categories'},
  {id: 'wishlist', label: 'Wishlist'},
  {id: 'account', label: 'Account'},
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const insets = useSafeAreaInsets();

  const renderIcon = (tab: NavTab, active: boolean) => {
    const color = active ? Colors.main : Colors.white;
    switch (tab) {
      case 'home':
        return <NavHomeIcon size={24} color={color} />;
      case 'categories':
        return <NavCategoryIcon size={24} color={color} />;
      case 'wishlist':
        return <NavHeartIcon size={24} color={color} />;
      case 'account':
        return <NavUserIcon size={24} color={color} />;
    }
  };

  return (
    <View
      style={[
        styles.bottomNav,
        {paddingBottom: insets.bottom, height: 56 + insets.bottom},
      ]}>
      {NAV_TABS.map(tab => {
        const active = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{selected: active}}
            onPress={() => onSelectTab(tab.id)}
            style={[styles.navItem, active && styles.navItemActive]}>
            {renderIcon(tab.id, active)}
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNav: {
    backgroundColor: Colors.main,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItemActive: {
    backgroundColor: Colors.white,
  },
});
