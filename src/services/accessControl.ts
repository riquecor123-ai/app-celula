import type { StoreProduct, UserPlanContext } from '../types/acervo';

/**
 * Centralized access control and commercial display rules.
 *
 * Security & commercial principles:
 * - Single main plan: Plano Premium (R$ 27,90 — pagamento único, sem mensalidade),
 *   granting unrestricted access to the core archive and all 3 bonuses.
 * - Client storage NEVER authorizes commercial purchases.
 * - Additional Store products remain locked until real server-side purchase
 *   verification (e.g., Supabase Auth + payment webhook entitlements) is connected.
 * - Archived/inactive products cannot be displayed in recommendations or purchased again,
 *   while preserving access for users whose server-verified entitlements include them.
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

export type CommercialDisplayState = 'hidden' | 'owned' | 'checkout-ready' | 'coming-soon';

/**
 * Resolves the exact visual & commercial state of a Store product recommendation:
 * - 'hidden': product missing or inactive/archived (never rendered)
 * - 'owned': user has verified server entitlement -> show Disponível + Acessar recurso
 * - 'checkout-ready': active, published, valid checkout URL -> show Desbloquear recurso
 * - 'coming-soon': active product without configured checkout -> render preview card
 *   with "Em breve" badge and purchase disabled (Section 11)
 */
export function getCommercialDisplayState(
  product: StoreProduct | undefined,
  plan: UserPlanContext
): CommercialDisplayState {
  if (!product || !product.active) return 'hidden';
  if (hasStoreProductAccess(plan, product)) return 'owned';
  if (isStoreProductCheckoutReady(product)) return 'checkout-ready';
  return 'coming-soon';
}

export function canDisplayCommercialRecommendation(
  product: StoreProduct | undefined,
  plan: UserPlanContext
): product is StoreProduct {
  return getCommercialDisplayState(product, plan) !== 'hidden';
}
