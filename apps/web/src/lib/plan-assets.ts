export const COUNTRY_IMAGES: Record<string, string> = {
  JP: '/images/destination-japan.webp',
  FR: '/images/destination-europe.webp',
  SG: '/images/destination-singapore.webp',
  US: '/images/destination-usa.webp',
  KR: '/images/destination-korea.webp',
  TH: '/images/destination-thailand.webp',
};

export const DEFAULT_PLAN_IMAGE = '/images/destination-thailand.webp';

export function getPlanCoverImage(
  plan?: { imageUrl?: string | null; countryCode?: string } | null,
): string {
  return (
    plan?.imageUrl ||
    (plan?.countryCode ? COUNTRY_IMAGES[plan.countryCode.toUpperCase()] : undefined) ||
    DEFAULT_PLAN_IMAGE
  );
}
