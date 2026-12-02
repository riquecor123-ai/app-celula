import categoriesData from './categories.json';
import activitiesData from './activities.json';
import bonusesData from './bonuses.json';
import storeProductsData from './storeProducts.json';
import type {
  Activity,
  BiblicalReflection,
  BonusMetadata,
  Category,
  CategoryId,
  StoreProduct,
  WhatsAppMessage,
} from '../types/acervo';

export const ARCHIVE_META = categoriesData.archiveMeta;
export const CATEGORIES: Category[] = categoriesData.categories as Category[];
export const ACTIVITIES: Activity[] = (activitiesData as Activity[]).filter((item) => item.published);
export const BONUSES: BonusMetadata[] = bonusesData.bonuses as BonusMetadata[];
export const BIBLICAL_REFLECTIONS: BiblicalReflection[] = bonusesData.reflections as BiblicalReflection[];
export const WHATSAPP_MESSAGES: WhatsAppMessage[] = bonusesData.whatsappMessages as WhatsAppMessage[];
export const STORE_PRODUCTS: StoreProduct[] = storeProductsData as StoreProduct[];

export function getCategoryById(categoryId: CategoryId): Category | undefined {
  return CATEGORIES.find((category) => category.id === categoryId);
}

export function getPublishedActivitiesByCategory(categoryId: CategoryId): Activity[] {
  return ACTIVITIES.filter((activity) => activity.categoryId === categoryId && activity.published);
}

export function getPublishedCountForCategory(categoryId: CategoryId): number {
  return getPublishedActivitiesByCategory(categoryId).length;
}

export function getActivityById(activityId: string): Activity | undefined {
  return ACTIVITIES.find((activity) => activity.id === activityId);
}

export function getStoreProductById(productId: string | null | undefined): StoreProduct | undefined {
  if (!productId) return undefined;
  return STORE_PRODUCTS.find((product) => product.id === productId);
}

export function getReflectionById(reflectionId: string): BiblicalReflection | undefined {
  return BIBLICAL_REFLECTIONS.find((item) => item.id === reflectionId);
}

export function getWhatsAppMessageById(messageId: string): WhatsAppMessage | undefined {
  return WHATSAPP_MESSAGES.find((item) => item.id === messageId);
}
