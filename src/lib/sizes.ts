// Standard shoe size conversion table: US -> UK/India, EU, foot length (cm).
// Defined once and reused everywhere (product page, size guide, FAQ).
// Stored size data stays in US; this is display-layer only.

export interface SizeConversion {
  us: string;
  uk: string; // UK/India size (primary display)
  eu: string;
  cm: string;
}

export const SIZE_CONVERSION_TABLE: SizeConversion[] = [
  { us: '4', uk: '3.5', eu: '36.5', cm: '22.1' },
  { us: '4.5', uk: '4', eu: '37', cm: '22.6' },
  { us: '5', uk: '4.5', eu: '37.5', cm: '23.1' },
  { us: '5.5', uk: '5', eu: '38', cm: '23.6' },
  { us: '6', uk: '5.5', eu: '38.5', cm: '24.1' },
  { us: '6.5', uk: '6', eu: '39', cm: '24.6' },
  { us: '7', uk: '6.5', eu: '40', cm: '25.1' },
  { us: '7.5', uk: '7', eu: '40.5', cm: '25.6' },
  { us: '8', uk: '7.5', eu: '41', cm: '26.0' },
  { us: '8.5', uk: '8', eu: '42', cm: '26.5' },
  { us: '9', uk: '8.5', eu: '42.5', cm: '27.0' },
  { us: '9.5', uk: '9', eu: '43', cm: '27.5' },
  { us: '10', uk: '9.5', eu: '44', cm: '28.0' },
  { us: '10.5', uk: '10', eu: '44.5', cm: '28.5' },
  { us: '11', uk: '10.5', eu: '45', cm: '29.0' },
  { us: '11.5', uk: '11', eu: '45.5', cm: '29.5' },
  { us: '12', uk: '11.5', eu: '46', cm: '30.0' },
  { us: '12.5', uk: '12', eu: '46.5', cm: '30.5' },
  { us: '13', uk: '12.5', eu: '47', cm: '31.0' },
];

/** Look up the conversion for a given US size string. Returns undefined if not found. */
export function getSizeConversion(usSize: string): SizeConversion | undefined {
  return SIZE_CONVERSION_TABLE.find((row) => row.us === usSize);
}

/** Format a US size for display: "UK 7.5" (primary) with US secondary. */
export function formatSizeLabel(usSize: string): { primary: string; secondary: string } {
  const conv = getSizeConversion(usSize);
  if (conv) {
    return { primary: `UK ${Math.round(parseFloat(conv.uk))}`, secondary: `US ${usSize}` };
  }
  return { primary: `UK ${Math.round(parseFloat(usSize))}`, secondary: `US ${usSize}` };
}

/** Fit advice line shown on product pages. */
export const FIT_ADVICE = 'Between sizes? Choose the bigger size.';
