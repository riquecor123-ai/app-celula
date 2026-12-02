import type { StoreProduct, UserPlanContext } from '../types/acervo';

/**
 * Future-ready access control boundary.
 *
 * Security principle:
 * - Client storage or UI locks are NEVER used to authorize commercial purchases.
 * - In this MVP phase, Plano Completo (R$ 19,90) grants access to the core archive
 *   and the 3 included bonuses for demonstration without requiring login.
 * - Additional Store products remain locked until real server-side purchase
 *   verification (e.g., Supabase Auth + payment webhook entitlements) is connected.
 */
export function getCurrentPlanContext(): UserPlanContext {
  return {
    planId: 'plano-completo',
    planName: 'Plano Completo',
    authenticated: false,
    userId: null,
    verifiedProductIds: [],
  };
}

export function hasCoreArchiveAccess(plan: UserPlanContext): boolean {
  return plan.planId === 'plano-completo';
}

export function hasBonusAccess(plan: UserPlanContext): boolean {
  return plan.planId === 'plano-completo';
}

export function hasStoreProductAccess(
  plan: UserPlanContext,
  product: StoreProduct
): boolean {
  return plan.verifiedProductIds.includes(product.id);
}

export function isStoreProductCheckoutReady(product: StoreProduct): boolean {
  return product.status === 'published' && product.checkoutUrl.trim().length > 0;
}
