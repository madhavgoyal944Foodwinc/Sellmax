/**
 * Builds a product/service-specific WhatsApp link from a base waLink.
 * The waLink format is: https://wa.me/{phone}?text={encoded_generic_text}
 * We extract the phone and replace the message with a product-specific one.
 */
export function waProductLink(
  waLink: string | null,
  itemName: string,
  price?: string | number | null,
  action: 'order' | 'enquire' | 'book' = 'enquire',
): string | null {
  if (!waLink) return null;
  const phone = waLink.split('?')[0].replace('https://wa.me/', '');
  if (!phone) return null;

  const priceStr = price ? ` (${typeof price === 'number' ? `₹${price.toLocaleString('en-IN')}` : price})` : '';
  const intro =
    action === 'order'   ? `Hi! I would like to order: *${itemName}*${priceStr}. Please confirm availability and delivery details.` :
    action === 'book'    ? `Hi! I'd like to book: *${itemName}*${priceStr}. Please share available slots.` :
    /* enquire */          `Hi! I'm interested in: *${itemName}*${priceStr}. Please share more details.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(intro)}`;
}
