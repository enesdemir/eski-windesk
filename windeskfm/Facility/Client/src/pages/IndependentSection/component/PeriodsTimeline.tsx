import React, { useMemo } from "react";
import "../styles/style.scss";
import { useTranslation } from "react-i18next";
import { SortDirection } from "@/Enums/Common/common.enum";
import { Card } from "primereact/card";
import { Timeline } from "primereact/timeline";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import moment from "moment";
import { usePeriodsQuery } from "@/graphql/queries/site/periods.queries.general.hooks";
import { formatOwnerName, formatOccupantName } from "@/utils/periodName.utils";

interface TimelineEvent {
  name?: string;
  startDate?: string;
  endDate?: string;
  icon?: string;
  color?: string;
  image?: string;
  Person?: any[];
}

const usePeriodsData = (spaceId: string, periodType: "occupant" | "owner") => {
  const { data, loading, error, refetch } = usePeriodsQuery({
    variables: {
      where: {
        space: {
          uid_IN: [spaceId],
        },
        periodType,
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

  return { data, loading, error, refetch };
};

const transformPeriodsData = (periods: any[] | undefined): TimelineEvent[] => {
  if (!periods) return [];

  return periods.map((period: any) => ({
    name: period?.name,
    startDate: period?.startDate,
    endDate: period?.endDate,
    icon: "pi pi-calendar",
    color: "#9C27B0",
    image: "game-controller.jpg",
    Person: period?.Person,
  }));
};

export const PeriodsTimeline = ({ spaceId }: { spaceId: string }) => {
  const { t } = useTranslation(["common"]);

  const {
    data: occupantData,
    loading: occupantLoading,
    error: occupantError,
    refetch: occupantRefetch,
  } = usePeriodsData(spaceId, "occupant");

  const {
    data: ownerData,
    loading: ownerLoading,
    error: ownerError,
    refetch: ownerRefetch,
  } = usePeriodsData(spaceId, "owner");

  // Transform data using single function
  const memorizedOccupantData = useMemo(() => transformPeriodsData(occupantData?.periods), [occupantData]);

  const memorizedOwnerData = useMemo(() => transformPeriodsData(ownerData?.periods), [ownerData]);

  const customizedMarker = (item: TimelineEvent) => {
    return (
      <span
        className="flex w-2rem h-2rem align-items-center justify-content-center text-white border-circle z-1 shadow-1"
        style={{ backgroundColor: item.color }}
      >
        <i className={item.icon}></i>
      </span>
    );
  };

  const customizedOwnerContent = (item: TimelineEvent) => {
    return (
      <Card
        title={formatOwnerName(item.name, t)}
        subTitle={`${moment(item.startDate).format("DD.MM.YYYY")} - ${item.endDate ? moment(item.endDate).format("DD.MM.YYYY") : t("Continues")}`}
      >
        <DataTable
          value={item.Person || []}
          className="w-full"
          emptyMessage={t("No owners found for this period.")}
          sortField="firstName"
          sortOrder={1}
          scrollable
          scrollHeight="200px"
          dataKey="uid"
        >
          <Column field="firstName" header={t("First Name")} sortable />
          <Column field="lastName" header={t("Last Name")} sortable />
          <Column field="TCKN" header={t("TCKN")} sortable />
          <Column field="email" header={t("Email")} sortable />
        </DataTable>
      </Card>
    );
  };

  const customizedOccupantContent = (item: TimelineEvent) => {
    return (
      <Card
        title={formatOccupantName(item.name, t)}
        subTitle={`${moment(item.startDate).format("DD.MM.YYYY")} - ${item.endDate ? moment(item.endDate).format("DD.MM.YYYY") : t("Continues")}`}
      >
        <DataTable
          value={item.Person || []}
          className="w-full"
          emptyMessage={t("No occupants found for this period.")}
          sortField="firstName"
          sortOrder={1}
          scrollable
          scrollHeight="200px"
          dataKey="uid"
        >
          <Column field="firstName" header={t("First Name")} sortable />
          <Column field="lastName" header={t("Last Name")} sortable />
          <Column field="TCKN" header={t("TCKN")} sortable />
          <Column field="email" header={t("Email")} sortable />
        </DataTable>
      </Card>
    );
  };

  return (
    <div className="grid w-full p-3">
      <div className="col-12 sm:col-6 md:col-6">
        <Timeline
          value={memorizedOwnerData}
          align="right"
          className="customized-timeline"
          marker={customizedMarker}
          content={customizedOwnerContent}
        />
      </div>
      <div className="col-12 sm:col-6 md:col-6">
        <Timeline
          value={memorizedOccupantData}
          align="left"
          className="customized-timeline"
          marker={customizedMarker}
          content={customizedOccupantContent}
        />
      </div>
    </div>
  );
};
