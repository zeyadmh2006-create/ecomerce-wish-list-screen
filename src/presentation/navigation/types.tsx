import type {Product} from '../../domain/entities/Product';
import type {NavTab} from '../components/BottomNavBar';

export type AppRoute =
  | {name: 'splash'}
  | {name: 'signIn'}
  | {name: 'signUp'}
  | {name: 'tab'; tab: NavTab}
  | {name: 'productList'; categoryId?: string}
  | {name: 'productDetails'; product: Product; from: AppRoute}
  | {name: 'cart'; from: AppRoute};
