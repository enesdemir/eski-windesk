import React, { Suspense } from "react";

const SiteSmplrPlanList = () => {
  return (
    <div style={{ position: "fixed", inset: 0, display: "flex" }}>
      <Suspense fallback={<div>Loading...</div>}>
        <iframe
          src="https://app.smplrspace.com/o/emlak-yonetim/spaces"
          style={{ flex: 1, border: "none" }}
          allow="fullscreen"
          title="SmplrSpace"
        />
      </Suspense>
    </div>
  );
};

export default React.memo(SiteSmplrPlanList);
