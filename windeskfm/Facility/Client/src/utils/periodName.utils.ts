/**
 * Utility functions for formatting owner and occupant names
 */

/**
 * Formats owner or occupant name by extracting the number and adding appropriate translation
 * @param name - The name string that may contain a number
 * @param periodType - The type of period ("owner" or "occupant")
 * @param t - Translation function
 * @returns Formatted string like "Owner 1" or "Occupant 2"
 */
export const formatPeriodName = (name?: string, periodType?: string, t: (key: string) => string): string => {
  const numberMatch = typeof name === "string" ? name.match(/\d+/) : null;
  const numberPart = numberMatch ? numberMatch[0] : "";

  // Determine the appropriate translation key based on period type
  const translatedName = periodType === "occupant" ? t("Occupant") : t("owner");

  return numberPart ? `${translatedName} ${numberPart}` : translatedName;
};

/**
 * Formats owner name by extracting the number and adding "owner" translation
 * @param name - The name string that may contain a number
 * @param t - Translation function
 * @returns Formatted string like "Owner 1"
 */
export const formatOwnerName = (name?: string, t: (key: string) => string): string => {
  return formatPeriodName(name, "owner", t);
};

/**
 * Formats occupant name by extracting the number and adding "Occupant" translation
 * @param name - The name string that may contain a number
 * @param t - Translation function
 * @returns Formatted string like "Occupant 1"
 */
export const formatOccupantName = (name?: string, t: (key: string) => string): string => {
  return formatPeriodName(name, "occupant", t);
};
