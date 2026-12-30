export const RETURN_WINDOW_DAYS = 7;
export const REFUND_TIMELINE = '5–7 business days after inspection';

// One source of truth for the returns/exchange policy wording (Option A).
// Sale items are eligible for refund too — no "exchange only" carve-out.
export const RETURNS_POLICY_COPY = '7-Day Easy Returns — Size exchange or full refund, including sale items. Free return pickup. Refund in 5–7 business days.';

// OWNER_CONFIRM: the actual COD refund process (bank transfer vs UPI to the
// customer's account) must be confirmed by the owner before this is final.
export const COD_REFUND_METHOD = "For Cash on Delivery orders, refunds are paid to the customer's bank account via bank transfer or UPI.";

export const RETURNS_CONDITION = 'Items must be unworn, in original condition, and returned with the box and tags. Footwear can be tried on indoors on a clean surface to check the fit.';

export const RETURNS_HOW_TO_START = 'Go to your account, open the order, and click "Return or Exchange" within 7 days of delivery. Or WhatsApp/email us your order number and we will start the request.';

export const RETURNS_WHO_PAYS_RETURN_SHIPPING = 'We cover return shipping — a prepaid return label is emailed to you once the request is approved.';

export const RETURNS_REFUND_TIMELINE_COPY = `Refunds are processed within ${REFUND_TIMELINE}. Prepaid orders are refunded to your original payment method. ${COD_REFUND_METHOD} Exchanges ship out as soon as we receive your pair.`;

// Full policy sentence used on product pages, cart, and FAQ.
export const RETURNS_SHORT_COPY = `${RETURNS_POLICY_COPY} ${COD_REFUND_METHOD}`;
