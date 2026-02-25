import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { UnitDetailInfoCards } from "./component/UnitDetailInfoCards";
import FinanceTables from "./component/FinanceTable";

const UnitDetailPage = React.forwardRef(() => {
  const { t } = useTranslation(["common"]);
  const [searchParams] = useSearchParams();
  const [selectedPeriod, setSelectedPeriod] = useState<any>(null);

  return (
    <>
      <UnitDetailInfoCards spaceId={searchParams.get("id")} setSelectedPeriod={setSelectedPeriod} />

      {selectedPeriod && <FinanceTables spaceId={searchParams.get("id")} selectedPeriod={selectedPeriod} />}

      {/* <----ACCORDION PERIOD LIST ----> */}
      {/* <PeriodsTable spaceId={searchParams.get("id")} /> */}
      {/* <-----/-----> */}

      {/* TO DO !!! OwnerOccupantPage silinecek muhtemelen */}
      {/* <div className="card">
        <AdvancedTabView
          panels={[
            {
              header: t("Owner/Occupant"),
              content: OwnerOccupantPage,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
            {
              header: t("Periods"),
              content: OwnerOccupantPage,
              props: {
                selectedId: searchParams.get("id"),
                selectedType: searchParams.get("type"),
              },
            },
          ]}
        />
      </div> */}
    </>
  );
});

export default UnitDetailPage;
