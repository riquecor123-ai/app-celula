import type { StoreProduct, UserPlanContext } from '../types/acervo';

/**
 * Centralized access control and commercial display rules.
 *
 * Security & commercial principles:
 * - Single main plan: Plano Premium (R$ 19,90 — pagamento único, sem mensalidade),
 *   granting unrestricted access to the core archive and all 3 bonuses.
 * - Client storage NEVER authorizes commercial purchases.
 * - Additional Store products remain locked until real server-side purchase
 *   verification (e.g., Supabase Auth + payment webhook entitlements) is connected.
 * - Archived/inactive products cannot be purchased again, while preserving access
 *   for users whose server-verified entitlements include them.
 */
export function getCurrentPlanContext(): UserPlanContext {
  return {
    planId: 'plano-completo',
    planName: 'Plano Premium',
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
  return (
    product.active === true &&
    product.status === 'published' &&
    product.checkoutUrl.trim().length > 0
  );
}

/**
 * Central display rule (Section 12) for commercial recommendations inside content:
 * 1. Product exists
 * 2. Product is active
 * 3. Product is published and available (or already owned by the user)
 * 4. Product has a valid checkout URL (or is already owned by the user)
 */
export function canDisplayCommercialRecommendation(
  product: StoreProduct | undefined,
  plan: UserPlanContext
): product is StoreProduct {
  if (!product) return false;
  if (!product.active) return false;
  if (hasStoreProductAccess(plan, product)) return true;
  return isStoreProductCheckoutReady(product);
}
