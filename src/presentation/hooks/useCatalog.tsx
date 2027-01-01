import {useCallback, useEffect, useState} from 'react';
import {CATEGORIES as FALLBACK_CATEGORIES, CATALOG_PRODUCTS as FALLBACK_PRODUCTS} from '../../data/catalog';
import {
  fetchCategoriesApi,
  fetchProductsApi,
  fetchSubcategoriesApi,
} from '../../data/datasources/RouteApiClient';
import type {
  CategoryItem,
  Product,
  SubcategoryItem,
} from '../../domain/entities/Product';

export function useCatalog() {
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [subcategoriesByCat, setSubcategoriesByCat] = useState<
    Record<string, SubcategoryItem[]>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [liveCategories, liveProducts] = await Promise.all([
        fetchCategoriesApi(),
        fetchProductsApi(40),
      ]);
      if (liveCategories.length > 0) {
        setCategories(liveCategories);
      }
      if (liveProducts.length > 0) {
        setProducts(liveProducts);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load live catalog',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const loadSubcategories = useCallback(
    async (categoryId: string) => {
      if (subcategoriesByCat[categoryId]) {
        return;
      }
      const cat = categories.find(c => c.id === categoryId);
      if (!cat) {
        return;
      }
      try {
        const subs = await fetchSubcategoriesApi(categoryId, cat.imageSource);
        setSubcategoriesByCat(prev => ({...prev, [categoryId]: subs}));
      } catch {
        // Keep existing fallback subcategories if offline
      }
    },
    [categories, subcategoriesByCat],
  );

  return {
    categories,
    products,
    subcategoriesByCat,
    isLoading,
    error,
    reloadCatalog: loadCatalog,
    loadSubcategories,
  };
}
