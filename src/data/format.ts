export const formatPrice = (price?: number | null) =>
  price ? `৳ ${price.toLocaleString("en-IN")}` : null;

/** Contact form link with the reagent already filled in as the subject. */
export function reagentQuoteLink({ name, method, size, code }: { name: string; method?: string; size: string; code?: string }) {
  const details = [method, size, code && `Ref. ${code}`].filter(Boolean).join(", ");
  return `/contact?subject=${encodeURIComponent(`Quote request: ${name} (${details})`)}`;
}
