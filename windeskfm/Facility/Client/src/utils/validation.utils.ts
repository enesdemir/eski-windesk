/**
 * Validation utilities for Turkish identification numbers and other common validations
 */

/**
 * Validates Turkish Tax Number (Vergi Kimlik Numarası - VKN)
 * @param taxNumber - The tax number to validate
 * @returns boolean - true if valid, false otherwise
 */
export const validateTurkishTaxNumber = (taxNumber: string): boolean => {
  // Remove any non-digit characters
  const cleanTaxNumber = taxNumber.replace(/\D/g, "");

  // Check if it's exactly 10 digits
  if (cleanTaxNumber.length !== 10) {
    return false;
  }

  // Check if first digit is not 0
  if (cleanTaxNumber.charAt(0) === "0") {
    return false;
  }

  // Calculate check digit using modulus 10 algorithm
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    const digit = parseInt(cleanTaxNumber.charAt(i), 10);
    const weight = 10 - i;
    const temp = (digit + weight) % 10;
    const check = temp === 9 ? 9 : (temp * Math.pow(2, weight)) % 9;
    sum += check;
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  const lastDigit = parseInt(cleanTaxNumber.charAt(9), 10);

  return checkDigit === lastDigit;
};

/**
 * Validates Turkish Identity Number (TC Kimlik No)
 * @param tcNumber - The TC number to validate
 * @returns boolean - true if valid, false otherwise
 */
export const validateTurkishIdentityNumber = (tcNumber: string): boolean => {
  // Remove any non-digit characters
  const cleanTcNumber = tcNumber.replace(/\D/g, "");

  // Check if it's exactly 11 digits
  if (cleanTcNumber.length !== 11) {
    return false;
  }

  // Check if first digit is not 0
  if (cleanTcNumber.charAt(0) === "0") {
    return false;
  }

  // Check if all digits are the same
  if (/^(\d)\1{10}$/.test(cleanTcNumber)) {
    return false;
  }

  // Calculate check digits using the correct algorithm
  const digits = cleanTcNumber.split("").map(Number);

  // Calculate 10th digit (check digit 1)
  // Sum of odd positions (1st, 3rd, 5th, 7th, 9th)
  const oddSum = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  // Sum of even positions (2nd, 4th, 6th, 8th)
  const evenSum = digits[1] + digits[3] + digits[5] + digits[7];
  // 10th digit = (oddSum * 7 - evenSum) % 10
  const checkDigit1 = (oddSum * 7 - evenSum) % 10;

  // Calculate 11th digit (check digit 2)
  // Sum of first 10 digits
  const sumOfFirst10 = digits.slice(0, 10).reduce((sum, digit) => sum + digit, 0);
  // 11th digit = sumOfFirst10 % 10
  const checkDigit2 = sumOfFirst10 % 10;

  return checkDigit1 === digits[9] && checkDigit2 === digits[10];
};

/**
 * Validates email format
 * @param email - The email to validate
 * @returns boolean - true if valid, false otherwise
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates phone number format (Turkish format)
 * @param phone - The phone number to validate
 * @returns boolean - true if valid, false otherwise
 */
export const validateTurkishPhoneNumber = (phone: string): boolean => {
  // Sadece rakamları al
  const cleanPhone = phone.replace(/\D/g, "");

  // 11 haneli olmalı
  if (cleanPhone.length !== 11) return false;

  // 05XXXXXXXXX formatı (sadece GSM)
  if (!cleanPhone.startsWith("05")) return false;

  // Tüm haneler aynı olmamalı (000..., 111..., vs.)
  if (/^(\d)\1{10}$/.test(cleanPhone)) return false;

  // Anlamsız bilinen örnekleri engelle (örnek: 12345678901)
  if (cleanPhone === "12345678901") return false;

  return true;
};
