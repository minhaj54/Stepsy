export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE_BELOW_THRESHOLD = 49;
export const DELIVERY_TIME_PROMISE = '3-7 business days';

export function shippingFeeForSubtotal(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE_BELOW_THRESHOLD;
}

export function freeShippingGap(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FREE_SHIPPING_THRESHOLD - subtotal;
}

export function isFreeShipping(subtotal: number): boolean {
  return subtotal >= FREE_SHIPPING_THRESHOLD;
}

export function deliveryTextForPrice(price: number): string {
  const fee = shippingFeeForSubtotal(price);
  if (fee === 0) {
    return `Free delivery · Estimated delivery in ${DELIVERY_TIME_PROMISE}`;
  }
  return `Delivery ₹${fee} · Free shipping on orders of ₹${FREE_SHIPPING_THRESHOLD} and above · Estimated delivery in ${DELIVERY_TIME_PROMISE}`;
}
