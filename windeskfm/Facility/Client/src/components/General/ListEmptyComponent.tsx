import React from "react";
import { useTranslation } from "react-i18next";
import loaderGif from "/images/loader.gif";

type Props = {
  isLoading?: boolean;
  message?: string;
  showAnimation?: boolean;
};

export default function ListEmptyComponent({
  isLoading = false,
  message = "No records found",
  showAnimation = true,
}: Props) {
  const { t } = useTranslation(["common"]);

  return (
    <div
      className="flex align-items-center justify-content-center w-full"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      <div className="text-center">
        {showAnimation && (
          <div className="mb-4">
            <img
              src={loaderGif}
              alt="Loading"
              style={{
                width: "200px",
                height: "200px",
                opacity: isLoading ? 1 : 0.6,
                transition: "opacity 0.3s ease",
              }}
            />
          </div>
        )}

        <h2 className="text-600 mb-3 font-bold" style={{ fontSize: "28px" }}>
          {isLoading ? t("Loading data...") : message}
        </h2>

        <p className="text-500" style={{ fontSize: "16px", maxWidth: "400px" }}>
          {isLoading ? t("Please wait while we fetch your data") : ""}
        </p>
      </div>
    </div>
  );
}
