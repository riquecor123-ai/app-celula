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
export const BIBLICAL_REFLECTIONS: BiblicalReflection[] = (
  bonusesData.reflections as BiblicalReflection[]
).filter((item) => item.published !== false);
export const WHATSAPP_MESSAGES: WhatsAppMessage[] = (
  bonusesData.whatsappMessages as WhatsAppMessage[]
).filter((item) => item.published !== false);
export const ALL_STORE_PRODUCTS: StoreProduct[] = storeProductsData as StoreProduct[];
export const STORE_PRODUCTS: StoreProduct[] = ALL_STORE_PRODUCTS.filter(
  (product) => product.active === true
);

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
  return ALL_STORE_PRODUCTS.find((product) => product.id === productId);
}

export function getActiveStoreProductById(
  productId: string | null | undefined
): StoreProduct | undefined {
  if (!productId) return undefined;
  return STORE_PRODUCTS.find((product) => product.id === productId && product.active === true);
}

export function getReflectionById(reflectionId: string): BiblicalReflection | undefined {
  return BIBLICAL_REFLECTIONS.find((item) => item.id === reflectionId);
}

export function getRelatedReflectionsForRoteiro(
  roteiroId: string,
  limit = 3
): BiblicalReflection[] {
  return BIBLICAL_REFLECTIONS.filter(
    (item) => Array.isArray(item.relatedRoteiroIds) && item.relatedRoteiroIds.includes(roteiroId)
  ).slice(0, limit);
}

export function getWhatsAppMessageById(messageId: string): WhatsAppMessage | undefined {
  return WHATSAPP_MESSAGES.find((item) => item.id === messageId);
}

export function getWhatsAppMessageForSpecial(specialActivityId: string): WhatsAppMessage | undefined {
  return (
    WHATSAPP_MESSAGES.find(
      (item) =>
        Array.isArray(item.relatedSpecialIds) && item.relatedSpecialIds.includes(specialActivityId)
    ) ?? getWhatsAppMessageById('wpp-088')
  );
}
