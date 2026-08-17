/**
 * Advanced OTP Detector Engine
 * Multi-pattern regex algorithm to detect 4, 5, 6, 7, and 8-digit OTP codes
 * Supporting Pakistani Banks (EasyPaisa, HBL, Meezan, JazzCash, Alfalah, UBL, SadaPay, NayaPay)
 * and international verification services (Google, WhatsApp, Apple, Microsoft, Amazon).
 */

export function extractOtpCode(body: string): string | null {
  if (!body || typeof body !== 'string') return null;

  // Pattern 1: Keywords followed by 4-8 digits (e.g., "OTP is 491029", "code: 849201", "verification code 194820")
  const keywordRegex =
    /(?:OTP|code|pin|verification|verific|password|is|passcode|transfer|Rs\.)[:\s\-\.]*([A-Z0-9]{4,8})\b/i;
  const keywordMatch = body.match(keywordRegex);
  if (keywordMatch && keywordMatch[1] && /\d/.test(keywordMatch[1])) {
    return keywordMatch[1];
  }

  // Pattern 2: Standalone 6-digit numeric sequence (most common for bank OTPs)
  const sixDigitRegex = /\b(\d{6})\b/;
  const sixDigitMatch = body.match(sixDigitRegex);
  if (sixDigitMatch && sixDigitMatch[1]) {
    return sixDigitMatch[1];
  }

  // Pattern 3: Standalone 4 to 8-digit numeric sequence
  const flexDigitRegex = /\b(\d{4,8})\b/;
  const flexDigitMatch = body.match(flexDigitRegex);
  if (flexDigitMatch && flexDigitMatch[1]) {
    return flexDigitMatch[1];
  }

  return null;
}
