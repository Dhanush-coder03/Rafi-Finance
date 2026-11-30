export const roundToTwo = (num: number): number => {
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

export const roundCurrency = (num: number, roundToWhole: boolean = false): number => {
  if (roundToWhole) {
    return Math.round(num);
  }
  return roundToTwo(num);
};

export const formatINR = (num: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num);
};

export const maskAadhaar = (aadhaar?: string): string => {
  if (!aadhaar) return '';
  const cleaned = aadhaar.replace(/\s+/g, '');
  if (cleaned.length < 8) return 'XXXX-XXXX-XXXX';
  return `XXXX-XXXX-${cleaned.slice(-4)}`;
};

export const maskPAN = (pan?: string): string => {
  if (!pan) return '';
  if (pan.length < 5) return 'XXXXX0000X';
  return `${pan.slice(0, 2)}XXX${pan.slice(-2)}`;
};
