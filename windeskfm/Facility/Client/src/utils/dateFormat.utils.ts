import { parse, format, isValid } from "date-fns";

/**
 * Converts a date string from "YYYY-MM-DD HH:mm:ss" format to "DD-MM-YYYY HH:mm:ss" format
 * 
 * @param dateString - Date string in format "YYYY-MM-DD HH:mm:ss" or similar ISO-like format
 * @param fallback - Fallback value if date is invalid or cannot be parsed (default: "-")
 * @returns Formatted date string in "DD-MM-YYYY HH:mm:ss" format or fallback value
 * 
 * @example
 * formatDateTimeToDDMMYYYY("2025-11-28 14:28:22") // Returns "28-11-2025 14:28:22"
 * formatDateTimeToDDMMYYYY("2025-11-28T14:28:22") // Returns "28-11-2025 14:28:22"
 * formatDateTimeToDDMMYYYY("invalid") // Returns "-"
 */
export const formatDateTimeToDDMMYYYY = (
  dateString: string | null | undefined,
  fallback: string = "-"
): string => {
  if (!dateString || dateString === "-" || dateString.trim() === "") {
    return fallback;
  }

  try {
    // Try parsing with common date formats
    let date: Date;
    
    // Handle "YYYY-MM-DD HH:mm:ss" format
    if (dateString.includes(" ") && !dateString.includes("T")) {
      date = parse(dateString, "yyyy-MM-dd HH:mm:ss", new Date());
    }
    // Handle ISO format with T separator
    else if (dateString.includes("T")) {
      date = new Date(dateString);
    }
    // Try parsing as ISO string
    else {
      date = new Date(dateString);
    }

    // Check if date is valid
    if (!isValid(date)) {
      return fallback;
    }

    // Format to "DD-MM-YYYY HH:mm:ss"
    return format(date, "dd-MM-yyyy HH:mm:ss");
  } catch (error) {
    console.warn(`Failed to format date: ${dateString}`, error);
    return fallback;
  }
};

/**
 * Creates a body template function for ReportTable columns that formats date/time values
 * 
 * @param fieldName - The field name in the row data to format
 * @param fallback - Fallback value if date is invalid (default: "-")
 * @returns A body template function compatible with ReportTable column body prop
 * 
 * @example
 * const columns = [
 *   {
 *     field: "Olusturma_Zamani",
 *     header: "Oluşturma Zamanı",
 *     body: createDateBodyTemplate("Olusturma_Zamani")
 *   }
 * ]
 */
export const createDateBodyTemplate = <T extends Record<string, any>>(
  fieldName: keyof T | string,
  fallback: string = "-"
) => {
  return (rowData: T): string => {
    const dateValue = rowData[fieldName as keyof T];
    if (typeof dateValue === "string") {
      return formatDateTimeToDDMMYYYY(dateValue, fallback);
    }
    return fallback;
  };
};

