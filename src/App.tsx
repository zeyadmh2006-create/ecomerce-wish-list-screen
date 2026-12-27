import React, {useCallback, useMemo, useState} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {CATALOG_PRODUCTS} from './data/catalog';
import {
  DataSourceMode,
  SimulatedError,
  WishlistApiConfig,
  WishlistApiDataSource,
} from './data/datasources/WishlistApiDataSource';
import {WishlistRepositoryImpl} from './data/repositories/WishlistRepositoryImpl';
import type {Product} from './domain/entities/Product';
import type {WishlistItem} from './domain/entities/WishlistItem';
import {ApiSettingsModal} from './presentation/components/ApiSettingsModal';
import type {NavTab} from './presentation/components/BottomNavBar';
import {SignUpPayload, useAuth} from './presentation/hooks/useAuth';
import {useCart} from './presentation/hooks/useCart';
import type {AppRoute} from './presentation/navigation/types';
import {AccountScreen} from './presentation/screens/AccountScreen';
import {CartScreen} from './presentation/screens/CartScreen';
import {CategoriesScreen} from './presentation/screens/CategoriesScreen';
import {HomeScreen} from './presentation/screens/HomeScreen';
import {ProductDetailsScreen} from './presentation/screens/ProductDetailsScreen';
import {ProductListScreen} from './presentation/screens/ProductListScreen';
import {SignInScreen} from './presentation/screens/SignInScreen';
import {SignUpScreen} from './presentation/screens/SignUpScreen';
import {SplashScreen} from './presentation/screens/SplashScreen';
import {WishlistScreen} from './presentation/screens/WishlistScreen';

const INITIAL_CONFIG: WishlistApiConfig = {
  mode: 'demo',
  baseUrl: 'https://ecommerce.routemisr.com/api/v1',
  token: '',
  simulatedError: 'NONE',
};

function App(): React.JSX.Element {
  const [route, setRoute] = useState<AppRoute>({name: 'splash'});
  const [selectedCategoryId, setSelectedCategoryId] = useState('mens-fashion');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(
    () => new Set(['prod-nike-jordon-2', 'prod-tall-dress', 'prod-guess-watch']),
  );

  const {user, setUser, login, signUp} = useAuth();
  const {
    cartItems,
    cartCount,
    addProductToCart,
    addWishlistItemToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
  } = useCart();

  const [apiConfig, setApiConfig] =
    useState<WishlistApiConfig>(INITIAL_CONFIG);
  const [version, setVersion] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftMode, setDraftMode] = useState<DataSourceMode>(apiConfig.mode);
  const [draftToken, setDraftToken] = useState<string>(apiConfig.token ?? '');
  const [draftError, setDraftError] = useState<SimulatedError>(
    apiConfig.simulatedError ?? 'NONE',
  );

  const {dataSource, repository} = useMemo(() => {
    void version;
    const ds = new WishlistApiDataSource(apiConfig);
    return {
      dataSource: ds,
      repository: new WishlistRepositoryImpl(ds),
    };
  }, [apiConfig, version]);

  const handleApplyConfig = useCallback((next: WishlistApiConfig) => {
    setApiConfig(next);
    setVersion(v => v + 1);
  }, []);

  const handleRestoreDemoItem = useCallback(
    (item: WishlistItem, index: number) => {
      dataSource.restoreLocalItem(item, index);
    },
    [dataSource],
  );

  const handleToggleWishlist = useCallback((product: Product) => {
    setWishlistIds(prev => {
      const next = new Set(prev);
      if (next.has(product.id)) {
        next.delete(product.id);
      } else {
        next.add(product.id);
      }
      return next;
    });
  }, []);

  const handleSelectTab = useCallback((tab: NavTab) => {
    setRoute({name: 'tab', tab});
  }, []);

  const handleOpenCart = useCallback(() => {
    setRoute(prev => ({name: 'cart', from: prev}));
  }, []);

  const handleLogin = useCallback(
    (username: string) => {
      login(username);
      setRoute({name: 'tab', tab: 'home'});
    },
    [login],
  );

  const handleSignUp = useCallback(
    (payload: SignUpPayload) => {
      signUp(payload);
      setRoute({name: 'tab', tab: 'home'});
    },
    [signUp],
  );

  const openApiSettings = useCallback(() => {
    setDraftMode(apiConfig.mode);
    setDraftToken(apiConfig.token ?? '');
    setDraftError(apiConfig.simulatedError ?? 'NONE');
    setSettingsOpen(true);
  }, [apiConfig]);

  const applyApiSettings = useCallback(() => {
    handleApplyConfig({
      mode: draftMode,
      baseUrl: apiConfig.baseUrl,
      token: draftToken.trim(),
      simulatedError: draftMode === 'demo' ? draftError : 'NONE',
    });
    setSettingsOpen(false);
  }, [apiConfig.baseUrl, draftError, draftMode, draftToken, handleApplyConfig]);

  const renderContent = () => {
    switch (route.name) {
      case 'splash':
        return <SplashScreen onFinish={() => setRoute({name: 'signIn'})} />;

      case 'signIn':
        return (
          <SignInScreen
            onLogin={handleLogin}
            onGoToSignUp={() => setRoute({name: 'signUp'})}
          />
        );

      case 'signUp':
        return (
          <SignUpScreen
            onSignUp={handleSignUp}
            onGoToSignIn={() => setRoute({name: 'signIn'})}
          />
        );

      case 'productList':
        return (
          <ProductListScreen
            products={CATALOG_PRODUCTS}
            categoryId={route.categoryId}
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            wishlistIds={wishlistIds}
            cartCount={cartCount}
            onPressCart={handleOpenCart}
            onBack={() => setRoute({name: 'tab', tab: 'categories'})}
            onClearCategoryFilter={() => setRoute({name: 'productList'})}
            onSelectTab={handleSelectTab}
            onOpenProduct={product =>
              setRoute({name: 'productDetails', product, from: route})
            }
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={product => addProductToCart(product)}
          />
        );

      case 'productDetails':
        return (
          <ProductDetailsScreen
            product={route.product}
            isWishlisted={wishlistIds.has(route.product.id)}
            cartCount={cartCount}
            onBack={() => setRoute(route.from)}
            onPressSearch={() => setRoute({name: 'productList'})}
            onPressCart={handleOpenCart}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(product, opts) => addProductToCart(product, opts)}
          />
        );

      case 'cart':
        return (
          <CartScreen
            items={cartItems}
            onBack={() => setRoute(route.from)}
            onPressSearch={() => setRoute({name: 'productList'})}
            onUpdateQuantity={updateCartQuantity}
            onRemoveItem={removeCartItem}
            onCheckout={clearCart}
          />
        );

      case 'tab':
        switch (route.tab) {
          case 'home':
            return (
              <HomeScreen
                products={CATALOG_PRODUCTS}
                wishlistIds={wishlistIds}
                searchQuery={searchQuery}
                onChangeSearch={setSearchQuery}
                onSubmitSearch={() => setRoute({name: 'productList'})}
                cartCount={cartCount}
                onPressCart={handleOpenCart}
                onSelectTab={handleSelectTab}
                onSelectCategory={catId => {
                  setSelectedCategoryId(catId);
                  setRoute({name: 'tab', tab: 'categories'});
                }}
                onViewAllCategories={() =>
                  setRoute({name: 'tab', tab: 'categories'})
                }
                onOpenProduct={product =>
                  setRoute({name: 'productDetails', product, from: route})
                }
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={product => addProductToCart(product)}
              />
            );

          case 'categories':
            return (
              <CategoriesScreen
                selectedCategoryId={selectedCategoryId}
                onSelectCategoryId={setSelectedCategoryId}
                searchQuery={searchQuery}
                onChangeSearch={setSearchQuery}
                onSubmitSearch={() => setRoute({name: 'productList'})}
                cartCount={cartCount}
                onPressCart={handleOpenCart}
                onSelectTab={handleSelectTab}
                onOpenProductList={categoryId =>
                  setRoute({name: 'productList', categoryId})
                }
              />
            );

          case 'wishlist':
            return (
              <WishlistScreen
                repository={repository}
                apiConfig={apiConfig}
                onApplyApiConfig={handleApplyConfig}
                onRestoreDemoItem={handleRestoreDemoItem}
                onSelectTab={handleSelectTab}
                onPressCart={handleOpenCart}
                externalCartCount={cartCount}
                onAddWishlistItemToCart={addWishlistItemToCart}
              />
            );

          case 'account':
            return (
              <AccountScreen
                user={user}
                onUpdateUser={setUser}
                onOpenApiSettings={openApiSettings}
                onSignOut={() => setRoute({name: 'signIn'})}
                onSelectTab={handleSelectTab}
              />
            );
        }
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {renderContent()}
      <ApiSettingsModal
        visible={settingsOpen}
        draftMode={draftMode}
        draftToken={draftToken}
        draftError={draftError}
        onChangeMode={setDraftMode}
        onChangeToken={setDraftToken}
        onChangeError={setDraftError}
        onClose={() => setSettingsOpen(false)}
        onApply={applyApiSettings}
      />
    </SafeAreaProvider>
  );
}

export default App;
