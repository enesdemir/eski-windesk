import React from "react";
import { Controller } from "react-hook-form";
import { InputText } from "primereact/inputtext";

interface IbanInputProps {
  label: string;
  name: string;
  control: any;
  error?: any;
  required?: boolean;
  colSize?: string;
  selectedBankCode?: string;
  banksData?: { code: string; name: string; fullName: string; bankCode: string }[];
}

export const IbanInput = ({
  label,
  name,
  control,
  error,
  required = false,
  colSize = "col-12",
  selectedBankCode,
  banksData,
}: IbanInputProps) => {
  // Format IBAN with spaces for better readability
  const formatIban = (value: string): string => {
    // Remove all non-alphanumeric characters and convert to uppercase
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

    // Ensure it starts with TR
    let formattedValue = cleaned;
    if (!formattedValue.startsWith("TR")) {
      if (formattedValue.length === 0) {
        formattedValue = "TR";
      } else {
        // If user typed something that doesn't start with TR, prepend TR
        formattedValue = "TR" + formattedValue;
      }
    }

    // Limit to 26 characters (TR + 24 digits)
    formattedValue = formattedValue.substring(0, 26);

    // Add spaces every 4 characters for better readability
    // TR00 0000 0000 0000 0000 0000 00
    const withSpaces = formattedValue.replace(/(.{4})/g, "$1 ").trim();

    return withSpaces;
  };

  // Remove spaces and return clean IBAN for form submission
  const cleanIban = (value: string): string => {
    return value.replace(/\s/g, "");
  };

  // Validate Turkish IBAN format
  const validateIban = (value: string): boolean => {
    const clean = cleanIban(value);

    // Must start with TR and be exactly 26 characters
    if (!clean.startsWith("TR") || clean.length !== 26) {
      return false;
    }

    // Characters 3-26 should be digits
    const digits = clean.substring(2);
    return /^\d{24}$/.test(digits);
  };

  // IBAN'dan banka kodunu (4 hane) çıkar
  function getIbanBankCode(value: string): string {
    if (!value || value.length < 8) return "";
    // IBAN formatı: TRXXYYYYZZZZ... -> YYYZ = 5-8. karakterler (4 hane)
    return value.substring(4, 8);
  }

  // Seçili bankanın kodunu 4 haneli olarak al (gerekirse başına sıfır ekle)
  function getPaddedBankCode(code?: string): string {
    if (!code) return "";
    return code.padStart(4, "0");
  }

  // Uyuşmazlık kontrolü
  const ibanBankCode = getIbanBankCode(control?._formValues?.[name] ?? "");

  // Seçilen bankanın gerçek kodunu bul
  const getRealBankCode = (selectedUid: string): string => {
    if (!selectedUid || !banksData) return "";
    const selectedBank = banksData.find((bank) => bank.code === selectedUid);
    return selectedBank?.bankCode || "";
  };

  const realBankCode = getRealBankCode(selectedBankCode || "");
  const paddedSelectedBankCode = getPaddedBankCode(realBankCode);
  const isBankCodeMismatch = realBankCode && ibanBankCode && ibanBankCode !== paddedSelectedBankCode;

  return (
    <div className={`field ${colSize}`}>
      <h6 className={required ? "required" : ""} style={{ marginBottom: "0.5em" }}>
        {label}
      </h6>
      <div className="p-inputgroup">
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <InputText
              {...field}
              value={field.value ? formatIban(field.value) : "TR"}
              onChange={(e) => {
                const formatted = formatIban(e.target.value);
                const cleaned = cleanIban(formatted);
                field.onChange(cleaned);
              }}
              onFocus={(e) => {
                // If empty, set to TR
                if (!field.value || field.value === "") {
                  field.onChange("TR");
                }
              }}
              className={`p-inputtext-sm ${error ? "p-invalid" : ""} ${required ? "required" : ""}`}
              placeholder="00 0000 0000 0000 0000 0000 00"
              maxLength={32} // TR + 24 digits + 6 spaces = 31
              style={{
                width: "100%",
                fontFamily: "monospace",
                letterSpacing: "1px",
              }}
            />
          )}
        />
      </div>
      {error && <p style={{ color: "red", fontSize: "0.875rem", marginTop: "0.25rem" }}>{error.message}</p>}
      {isBankCodeMismatch && (
        <p style={{ color: "red", fontSize: "0.875rem", marginTop: "0.25rem" }}>
          {`IBAN'daki banka kodu (${ibanBankCode}) ile seçili banka kodu (${paddedSelectedBankCode}) uyuşmuyor.`}
        </p>
      )}
    </div>
  );
};
