import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {
  addToWishlistApi,
  ROUTE_API_BASE_URL,
} from './data/datasources/RouteApiClient';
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
import {useCatalog} from './presentation/hooks/useCatalog';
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
  mode: 'live',
  baseUrl: ROUTE_API_BASE_URL,
  token: '',
  simulatedError: 'NONE',
};

function App(): React.JSX.Element {
  const [route, setRoute] = useState<AppRoute>({name: 'splash'});
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(() => new Set());

  const {
    user,
    token,
    isSubmitting,
    authError,
    clearAuthError,
    updateUser,
    login,
    signUp,
    signOut,
  } = useAuth();

  const {
    categories,
    products,
    subcategoriesByCat,
    loadSubcategories,
  } = useCatalog();

  const {
    cartItems,
    cartCount,
    addProductToCart,
    addWishlistItemToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
  } = useCart(token);

  const [apiConfig, setApiConfig] =
    useState<WishlistApiConfig>(INITIAL_CONFIG);
  const [version, setVersion] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftMode, setDraftMode] = useState<DataSourceMode>(apiConfig.mode);
  const [draftToken, setDraftToken] = useState<string>(apiConfig.token ?? '');
  const [draftError, setDraftError] = useState<SimulatedError>(
    apiConfig.simulatedError ?? 'NONE',
  );

  useEffect(() => {
    if (token) {
      setApiConfig(prev => ({
        ...prev,
        mode: 'live',
        token,
      }));
      setVersion(v => v + 1);
    }
  }, [token]);

  useEffect(() => {
    if (!selectedCategoryId && categories.length > 0) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  const {dataSource, repository} = useMemo(() => {
    void version;
    const ds = new WishlistApiDataSource(apiConfig);
    return {
      dataSource: ds,
      repository: new WishlistRepositoryImpl(ds),
    };
  }, [apiConfig, version]);

  useEffect(() => {
    if (apiConfig.mode === 'live' && !apiConfig.token) {
      return;
    }
    let active = true;
    repository
      .getWishlist()
      .then(items => {
        if (active) {
          setWishlistIds(new Set(items.map(i => i.productId)));
        }
      })
      .catch(() => {
        // Ignore background wishlist sync error
      });
    return () => {
      active = false;
    };
  }, [repository, apiConfig.mode, apiConfig.token]);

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

  const handleToggleWishlist = useCallback(
    (product: Product) => {
      const wasFav = wishlistIds.has(product.id);
      setWishlistIds(prev => {
        const next = new Set(prev);
        if (wasFav) {
          next.delete(product.id);
        } else {
          next.add(product.id);
        }
        return next;
      });

      if (apiConfig.mode === 'live' && apiConfig.token) {
        const action = wasFav
          ? repository.removeFromWishlist(product.id)
          : addToWishlistApi(apiConfig.token, product.id);
        action.catch(() => {
          setWishlistIds(prev => {
            const reverted = new Set(prev);
            if (wasFav) {
              reverted.add(product.id);
            } else {
              reverted.delete(product.id);
            }
            return reverted;
          });
        });
      }
    },
    [apiConfig.mode, apiConfig.token, repository, wishlistIds],
  );

  const handleSelectTab = useCallback((tab: NavTab) => {
    setRoute({name: 'tab', tab});
  }, []);

  const handleOpenCart = useCallback(() => {
    setRoute(prev => ({name: 'cart', from: prev}));
  }, []);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      const ok = await login(email, password);
      if (ok) {
        setRoute({name: 'tab', tab: 'home'});
      }
      return ok;
    },
    [login],
  );

  const handleSignUp = useCallback(
    async (payload: SignUpPayload) => {
      const ok = await signUp(payload);
      if (ok) {
        setRoute({name: 'tab', tab: 'home'});
      }
      return ok;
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
            onGoToSignUp={() => {
              clearAuthError();
              setRoute({name: 'signUp'});
            }}
            isSubmitting={isSubmitting}
            authError={authError}
            onClearError={clearAuthError}
          />
        );

      case 'signUp':
        return (
          <SignUpScreen
            onSignUp={handleSignUp}
            onGoToSignIn={() => {
              clearAuthError();
              setRoute({name: 'signIn'});
            }}
            isSubmitting={isSubmitting}
            authError={authError}
            onClearError={clearAuthError}
          />
        );

      case 'productList':
        return (
          <ProductListScreen
            categories={categories}
            products={products}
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
            onAddToCart={product => void addProductToCart(product)}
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
            onAddToCart={(product, opts) => void addProductToCart(product, opts)}
          />
        );

      case 'cart':
        return (
          <CartScreen
            items={cartItems}
            onBack={() => setRoute(route.from)}
            onPressSearch={() => setRoute({name: 'productList'})}
            onUpdateQuantity={(id, delta) => void updateCartQuantity(id, delta)}
            onRemoveItem={id => void removeCartItem(id)}
            onCheckout={() => void clearCart()}
          />
        );

      case 'tab':
        switch (route.tab) {
          case 'home':
            return (
              <HomeScreen
                categories={categories}
                products={products}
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
                onAddToCart={product => void addProductToCart(product)}
              />
            );

          case 'categories':
            return (
              <CategoriesScreen
                categories={categories}
                subcategoriesByCat={subcategoriesByCat}
                onLoadSubcategories={catId => void loadSubcategories(catId)}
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
                onAddWishlistItemToCart={item => void addWishlistItemToCart(item)}
              />
            );

          case 'account':
            return (
              <AccountScreen
                user={user}
                onUpdateUser={next => void updateUser(next)}
                onOpenApiSettings={openApiSettings}
                onSignOut={() => {
                  signOut();
                  setApiConfig(prev => ({...prev, token: ''}));
                  setRoute({name: 'signIn'});
                }}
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
