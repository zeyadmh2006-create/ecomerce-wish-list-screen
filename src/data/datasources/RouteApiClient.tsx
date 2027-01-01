import type {CartItem} from '../../domain/entities/CartItem';
import type {
  CategoryItem,
  Product,
  SubcategoryItem,
} from '../../domain/entities/Product';
import {AppError} from '../../domain/errors/AppError';

export const ROUTE_API_BASE_URL = 'https://ecommerce.routemisr.com/api/v1';
const REQUEST_TIMEOUT_MS = 12_000;

interface RouteErrorBody {
  message?: string;
  errors?: {msg?: string};
}

interface AuthResponseDto {
  message?: string;
  token?: string;
  user?: {
    name?: string;
    email?: string;
    role?: string;
  };
}

interface CategoryDto {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
}

interface SubcategoryDto {
  _id: string;
  name: string;
  slug?: string;
  category?: string;
}

interface ProductDto {
  _id?: string;
  id?: string;
  title?: string;
  description?: string;
  price?: number;
  priceAfterDiscount?: number;
  imageCover?: string;
  images?: string[];
  ratingsAverage?: number;
  ratingsQuantity?: number;
  sold?: number;
  quantity?: number;
  category?: {_id?: string; name?: string};
  subcategory?: Array<{_id?: string; name?: string}>;
  brand?: {name?: string};
}

interface CartProductDto {
  count?: number;
  _id?: string;
  price?: number;
  product?: ProductDto;
}

interface CartResponseDto {
  status?: string;
  numOfCartItems?: number;
  data?: {
    _id?: string;
    totalCartPrice?: number;
    products?: CartProductDto[];
  };
}

async function routeRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    token?: string;
    body?: Record<string, unknown>;
  } = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
    if (options.token) {
      headers.token = options.token;
    }

    const res = await fetch(`${ROUTE_API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const json = (await res.json().catch(() => ({}))) as T & RouteErrorBody;

    if (!res.ok) {
      const msg =
        json.errors?.msg ||
        json.message ||
        `Request failed with status ${res.status}`;
      throw AppError.fromStatusCode(res.status, msg);
    }

    return json;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    throw new AppError(
      isTimeout
        ? 'Request timed out. Please check your internet connection.'
        : 'Network error. Please check your internet connection.',
      isTimeout ? 'TIMEOUT_ERROR' : 'NETWORK_ERROR',
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function signInApi(
  email: string,
  password: string,
): Promise<{token: string; name: string; email: string}> {
  const res = await routeRequest<AuthResponseDto>('/auth/signin', {
    method: 'POST',
    body: {email, password},
  });
  if (!res.token) {
    throw new AppError('Missing auth token in response', 'SERVER_ERROR');
  }
  return {
    token: res.token,
    name: res.user?.name ?? email.split('@')[0] ?? 'User',
    email: res.user?.email ?? email,
  };
}

export async function signUpApi(payload: {
  name: string;
  email: string;
  password: string;
  phone: string;
}): Promise<{token: string; name: string; email: string}> {
  const res = await routeRequest<AuthResponseDto>('/auth/signup', {
    method: 'POST',
    body: {
      name: payload.name,
      email: payload.email,
      password: payload.password,
      rePassword: payload.password,
      phone: payload.phone,
    },
  });
  if (!res.token) {
    throw new AppError('Missing auth token in response', 'SERVER_ERROR');
  }
  return {
    token: res.token,
    name: res.user?.name ?? payload.name,
    email: res.user?.email ?? payload.email,
  };
}

export async function updateProfileApi(
  token: string,
  payload: {name?: string; email?: string; phone?: string},
): Promise<void> {
  await routeRequest('/users/updateMe/', {
    method: 'PUT',
    token,
    body: payload,
  });
}

export async function fetchCategoriesApi(): Promise<CategoryItem[]> {
  const res = await routeRequest<{data?: CategoryDto[]}>('/categories?limit=40');
  const list = Array.isArray(res.data) ? res.data : [];

  return list.map((cat, idx) => {
    const imgSource = cat.image
      ? {uri: cat.image}
      : require('../../assets/cat-mens-fashion.png');
    return {
      id: cat._id,
      label: cat.name,
      shortLabel: cat.name.replace(' ', '\n'),
      imageSource: imgSource,
      bannerTitle: cat.name,
      bannerImage: imgSource,
      row: idx % 2 === 0 ? 1 : 2,
      subcategories: [],
    };
  });
}

export async function fetchSubcategoriesApi(
  categoryId: string,
  fallbackImage: CategoryItem['imageSource'],
): Promise<SubcategoryItem[]> {
  const res = await routeRequest<{data?: SubcategoryDto[]}>(
    `/categories/${encodeURIComponent(categoryId)}/subcategories`,
  );
  const list = Array.isArray(res.data) ? res.data : [];
  return list.map(sub => ({
    id: sub._id,
    label: sub.name,
    imageSource: fallbackImage,
  }));
}

function mapProductDto(dto: ProductDto, index: number): Product {
  const id = dto.id ?? dto._id ?? `prod-${index}`;
  const hasDiscount =
    typeof dto.priceAfterDiscount === 'number' &&
    dto.priceAfterDiscount > 0 &&
    typeof dto.price === 'number' &&
    dto.priceAfterDiscount < dto.price;

  const price = hasDiscount ? dto.priceAfterDiscount! : dto.price ?? 0;
  const oldPrice = hasDiscount ? dto.price : undefined;

  const imageUris = [
    ...(dto.imageCover ? [dto.imageCover] : []),
    ...(Array.isArray(dto.images) ? dto.images : []),
  ].filter((uri, idx, arr) => Boolean(uri) && arr.indexOf(uri) === idx);

  const images =
    imageUris.length > 0
      ? imageUris.map(uri => ({uri}))
      : [require('../../assets/nike-air-jordon.jpg')];

  const catName = (dto.category?.name ?? '').toLowerCase();
  let homeSection: Product['homeSection'];
  if (catName.includes('electron')) {
    homeSection = 'appliances';
  } else if (index < 6) {
    homeSection = 'newArrival';
  } else if (index < 12) {
    homeSection = 'smartWatch';
  } else {
    homeSection = 'appliances';
  }

  return {
    id,
    title: dto.title ?? 'Product',
    subtitle: dto.brand?.name
      ? `${dto.brand.name} · ${dto.category?.name ?? 'Route'}`
      : dto.category?.name ?? 'Route Store',
    description: dto.description ?? '',
    categoryId: dto.category?._id ?? 'all',
    subcategoryId: dto.subcategory?.[0]?._id,
    homeSection,
    price,
    oldPrice,
    currency: 'EGP',
    rating: dto.ratingsAverage ?? 4.5,
    reviewCount: dto.ratingsQuantity ?? 0,
    soldCount: dto.sold ?? 0,
    images,
    colors: [
      {label: 'Black', hex: '#2F2929'},
      {label: 'Blue', hex: '#0973DD'},
    ],
    inStock: (dto.quantity ?? 1) > 0,
  };
}

export async function fetchProductsApi(limit = 40): Promise<Product[]> {
  const res = await routeRequest<{data?: ProductDto[]}>(
    `/products?limit=${limit}`,
  );
  const list = Array.isArray(res.data) ? res.data : [];
  return list.map(mapProductDto);
}

function mapCartResponse(res: CartResponseDto): CartItem[] {
  const products = res.data?.products ?? [];
  return products
    .filter(item => Boolean(item.product))
    .map((item, idx) => {
      const prod = item.product!;
      const productId = prod.id ?? prod._id ?? `cart-prod-${idx}`;
      return {
        id: productId,
        productId,
        title: prod.title ?? 'Product',
        price: item.price ?? prod.price ?? 0,
        currency: 'EGP',
        colorLabel: prod.brand?.name ?? 'Standard',
        colorHex: '#004182',
        quantity: item.count ?? 1,
        imageSource: prod.imageCover
          ? {uri: prod.imageCover}
          : require('../../assets/nike-air-jordon.jpg'),
      };
    });
}

export async function fetchCartApi(token: string): Promise<CartItem[]> {
  try {
    const res = await routeRequest<CartResponseDto>('/cart', {token});
    return mapCartResponse(res);
  } catch (err) {
    if (err instanceof AppError && err.code === 'NOT_FOUND') {
      return [];
    }
    throw err;
  }
}

export async function addToCartApi(
  token: string,
  productId: string,
): Promise<CartItem[]> {
  const res = await routeRequest<CartResponseDto>('/cart', {
    method: 'POST',
    token,
    body: {productId},
  });
  return mapCartResponse(res);
}

export async function updateCartItemCountApi(
  token: string,
  productId: string,
  count: number,
): Promise<CartItem[]> {
  const res = await routeRequest<CartResponseDto>(
    `/cart/${encodeURIComponent(productId)}`,
    {
      method: 'PUT',
      token,
      body: {count},
    },
  );
  return mapCartResponse(res);
}

export async function removeCartItemApi(
  token: string,
  productId: string,
): Promise<CartItem[]> {
  const res = await routeRequest<CartResponseDto>(
    `/cart/${encodeURIComponent(productId)}`,
    {
      method: 'DELETE',
      token,
    },
  );
  return mapCartResponse(res);
}

export async function clearCartApi(token: string): Promise<void> {
  await routeRequest('/cart', {
    method: 'DELETE',
    token,
  });
}

export async function addToWishlistApi(
  token: string,
  productId: string,
): Promise<void> {
  await routeRequest('/wishlist', {
    method: 'POST',
    token,
    body: {productId},
  });
}
