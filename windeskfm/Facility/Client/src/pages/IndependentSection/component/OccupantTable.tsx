import { Accordion, AccordionTab } from "primereact/accordion";
import { Badge } from "primereact/badge";
import { Button } from "primereact/button";
import React, { useMemo, forwardRef, useImperativeHandle, useState } from "react";
import "../styles/style.scss";
import { useTranslation } from "react-i18next";
import { SortDirection } from "@/Enums/Common/common.enum";
import moment from "moment";
import { PersonForm } from "./PersonForm";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { usePeriodsQuery } from "@/graphql/queries/site/periods.queries.general.hooks";
import { formatOccupantName } from "@/utils/periodName.utils";

export interface OccupantTableRef {
  refetch: () => void;
}

export const OccupantTable = forwardRef<
  OccupantTableRef,
  { spaceId: string; onAddClick?: () => void; onRefetchTables?: () => void }
>(({ spaceId, onAddClick, onRefetchTables }, ref) => {
  const { t } = useTranslation(["common"]);
  const [addOccupantDia, setAddOccupantDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const {
    data: periodsDataList,
    loading,
    error,
    refetch,
  } = usePeriodsQuery({
    variables: {
      where: {
        // isDeleted: false,
        space: {
          uid_IN: [spaceId],
        },
        periodType: "occupant",
      },
      options: {
        sort: [
          {
            startDate: SortDirection.Desc,
          },
        ],
      },
    },
  });

  useImperativeHandle(ref, () => ({
    refetch,
  }));

  const periodsData = () => {
    return periodsDataList?.periods;
  };

  const memorizedPeriodsData = useMemo(periodsData, [periodsDataList]);

  return (
    <div className="owner-card">
      <h5>{t("Occupant Period")}</h5>
      {memorizedPeriodsData?.length ? (
        <Accordion activeIndex={0}>
          {memorizedPeriodsData?.map((period: any, index: number) => (
            <AccordionTab
              key={index}
              header={
                <div className="flex align-items-center justify-content-between w-full">
                  <div className="flex flex-column gap-1">
                    <div className="flex align-items-center gap-2">
                      <span className="font-bold white-space-nowrap">{formatOccupantName(period.name, t)}</span>
                      <span className="text-gray-600">{moment(period.startDate).format("DD.MM.YYYY")}</span>
                      {period.endDate ? (
                        <span className="text-gray-600">- {moment(period.endDate).format("DD.MM.YYYY")}</span>
                      ) : (
                        <span className="text-green-600">- {t("Continues")}</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("Subscription Number")}: {period.subNo}
                    </div>
                  </div>
                  <div className="flex align-items-center gap-2">
                    {index === 0 && (
                      <Button
                        icon="pi pi-plus"
                        className="p-button-rounded p-button-text p-button-sm p-button-success"
                        style={{
                          backgroundColor: "green",
                          color: "white",
                          fontSize: "8px",
                          height: "1.5rem",
                          width: "1.5rem",
                          padding: "0.25rem",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setAddOccupantDia(true);
                          setSelectedItem(period);
                        }}
                      />
                    )}
                    <Badge value={period.PersonConnection?.totalCount || "0"} />
                  </div>
                </div>
              }
            >
              <DataTable
                value={period.Person}
                className="w-full"
                loading={loading}
                emptyMessage={t("No occupants found for this period.")}
                sortField="firstName"
                sortOrder={1}
                scrollable
                scrollHeight="flex"
                dataKey="uid"
                paginator
                rows={10}
              >
                <Column field="firstName" header={t("First Name")} sortable />
                <Column field="lastName" header={t("Last Name")} sortable />
                <Column field="TCKN" header={t("TCKN")} sortable />
                <Column field="email" header={t("Email")} sortable />
              </DataTable>
            </AccordionTab>
          ))}
        </Accordion>
      ) : (
        <div className="flex justify-content-center align-items-center" style={{ height: "100px" }}>
          <span className="text-gray-500">{t("No Occupant Periods Available")}</span>
        </div>
      )}

      {addOccupantDia && (
        <PersonForm
          selectedPeriod={selectedItem}
          isDialogOpen={addOccupantDia}
          setIsDialogOpen={setAddOccupantDia}
          onRefetchTables={onRefetchTables}
          personType="occupant"
        />
      )}
    </div>
  );
});
