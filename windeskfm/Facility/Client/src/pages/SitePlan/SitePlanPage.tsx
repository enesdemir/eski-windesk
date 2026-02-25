import React, { Suspense } from "react";
import FloorPlan from "../FloorPlan/FloorPlan";

const SitePlanPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FloorPlan height={"70vh"} headerTemplateHidden={true} />
    </Suspense>
  );
};

export default React.memo(SitePlanPage);