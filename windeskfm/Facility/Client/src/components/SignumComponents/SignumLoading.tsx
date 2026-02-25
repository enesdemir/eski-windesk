import { ProgressSpinner } from "primereact/progressspinner";
import React from "react";

interface Params {
  width?: string;
  height?: string;
}

export const SignumLoading = ({ width, height }: Params) => {
  return (
    <div
      style={{
        width: width || "100%",
        height: height || "15rem",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ProgressSpinner />
    </div>
  );
};
