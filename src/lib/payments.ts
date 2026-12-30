// OWNER_CONFIRM: COD fee, order limit, and pincode/partial-payment conditions
// must be confirmed by the owner before this is treated as final. The current
// checkout applies no COD fee, no order limit, and no COD-specific pincode
// restriction, so the copy below reflects that. If real limits exist, update
// this constant (and the checkout/FAQ) to match.
export const COD_TERMS_COPY =
  'No extra COD fee and no order limit; standard delivery charges and the 7-Day Easy Returns policy apply.';