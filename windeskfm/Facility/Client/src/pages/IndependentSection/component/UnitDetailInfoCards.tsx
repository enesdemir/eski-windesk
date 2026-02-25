import { SortDirection } from "@/Enums/Common/common.enum";
import { usePeriodsQuery } from "@/graphql/queries/site/periods.queries.general.hooks";
import moment from "moment";
import { Button } from "primereact/button";
import { Toolbar } from "primereact/toolbar";
import { useEffect, useState } from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AddPeriodDialog } from "./AddPeriodDialog";
import "../styles/style.scss";
import { PersonForm } from "./PersonForm";
import { Carousel, CarouselResponsiveOption } from "primereact/carousel";
import { SignumSlidingDialog } from "@/components/SignumComponents";
import { PersonInfoCard } from "./PersonInfoCard";
import useToast from "@hooks/useToast";
import { formatPeriodName } from "@/utils/periodName.utils";
import { useGetSpacesQuery } from "@/graphql/queries/facility/spaces.queries.general.hooks";
import { useVirtualSpacesForPeriodQuery } from "@/graphql/queries/site/virtualSpaces.queries.general.hooks";

export const UnitDetailInfoCards = ({ spaceId, setSelectedPeriod }: any) => {
  const { t } = useTranslation(["common"]);
  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [switchComponent, setSwitchComponent] = useState<boolean>(false);
  const [addPersonDia, setAddPersonDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [personDia, setPersonDia] = useState<boolean>(false);
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [unitInfos, setUnitInfos] = useState<{ block: string; building: string; space: string; m2: string }>({
    block: "",
    building: "",
    space: "",
    m2: "",
  });
  const { toast } = useToast();

  const {
    data: virtualSpaceData,
    loading: virtualSpaceLoading,
    error: virtualSpaceError,
  } = useVirtualSpacesForPeriodQuery({
    variables: {
      where: { isDeleted: false, uid: spaceId },
      periodWhere2: { isDeleted: false, endDate: null },
    },
    skip: !spaceId,
  });
  const {
    data: spaceData,
    loading: spaceDataLoading,
    error: spaceDataError,
  } = useGetSpacesQuery({
    variables: { where: { key: virtualSpaceData?.virtualSpaces?.[0]?.referenceId } },
    skip: !virtualSpaceData,
    fetchPolicy: "cache-first",
  });

  useEffect(() => {
    setUnitInfos({
      block: spaceData?.spaces?.[0]?.floorOfSpace?.[0].blockOfFloor?.[0].name || "",
      building: spaceData?.spaces?.[0]?.floorOfSpace?.[0].blockOfFloor?.[0].buildingOfBlock?.[0].name || "",
      space: spaceData?.spaces?.[0]?.name || "",
      m2: (spaceData?.spaces?.[0]?.netArea || "").toString(),
    });
  }, [spaceData]);

  const {
    data: periodsDataList,
    loading,
    error,
    refetch: refetchData,
  } = usePeriodsQuery({
    variables: {
      where: {
        // isDeleted: false,
        space: {
          uid_IN: [spaceId],
        },
        // periodType: "owner",
      },
      options: {
        sort: [
          {
            createdAt: SortDirection.Desc,
          },
        ],
      },
    },
  });

  const memorizedPeriodsData = useMemo(() => periodsDataList?.periods ?? [], [periodsDataList?.periods]);
  const lastOwnerPeriod = useMemo(() => {
    const ownerPeriods = memorizedPeriodsData?.filter((p) => p.periodType === "owner") || [];
    return ownerPeriods.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0];
  }, [memorizedPeriodsData]);

  const lastOccupantPeriod = useMemo(() => {
    const occupantPeriods = memorizedPeriodsData?.filter((p) => p.periodType === "occupant") || [];
    return occupantPeriods.length > 0
      ? occupantPeriods.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]
      : undefined;
  }, [memorizedPeriodsData]);

  const startContent = (
    <div style={{ height: "1rem" }}>
      <Button
        icon="pi pi-plus"
        className="p-button-rounded mr-2 p-button-primary"
        label={t("Add Period")}
        style={{
          height: "1.5rem",
          padding: "0.50rem",
        }}
        onClick={(e) => {
          e.stopPropagation();
          setAddDia(true);
          // setAddOccupantDia(true);
          // setSelectedItem(period);
        }}
      />
    </div>
  );

  const endContent = (
    <div style={{ height: "1rem" }}>
      <Button
        icon="pi pi-sync"
        label={switchComponent ? t("Table View") : t("Timeline View")}
        className="p-button-rounded mr-2 p-button-secondary"
        style={{
          height: "1.5rem",
          padding: "0.50rem",
        }}
        // onClick={handleComponentSwitching}
        title={switchComponent ? t("Table View") : t("Timeline View")}
        rounded
      />
    </div>
  );

  const periodTemplate = (period: any) => {
    return (
      <div className="p-3" onClick={() => setSelectedPeriod(period)} style={{ cursor: "pointer" }}>
        <div className="price-card">
          <span className="pin pin-left" />
          <span className="pin pin-right" />
          <div className="card-top">
            <span className="day-number">{formatPeriodName(period.name, period.periodType, t)}</span>
            <div className="day-info">
              <span className="weekday text-gray-500">{t("Subscription Number")}</span>
              <span className="month text-green-500">{period.subNo}</span>
            </div>
          </div>
          <div className="date-text pt-2">
            <span className="text-gray-600 text-sm">{moment(period.startDate).format("DD.MM.YYYY")} - </span>
            <span className="text-gray-600 text-sm">
              {period.endDate ? moment(period.endDate).format("DD.MM.YYYY") : t("Continues")}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const responsiveOptions: CarouselResponsiveOption[] = [
    {
      breakpoint: "1400px",
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: "1199px",
      numVisible: 3,
      numScroll: 1,
    },
    {
      breakpoint: "767px",
      numVisible: 2,
      numScroll: 1,
    },
    {
      breakpoint: "575px",
      numVisible: 1,
      numScroll: 1,
    },
  ];

  const handleDialogClose = async (isSaved: boolean) => {
    setAddDia(false);
    if (isSaved) {
      await refetchData();
    }
  };
  const handlePersonDialogClose = async (isSaved: boolean) => {
    setAddPersonDia(false);
    if (isSaved) {
      await refetchData();
    }
  };

  return (
    <div className="grid">
      <div className="col-6 sm:col-2">
        <div
          className="card widget-overview-box widget-overview-box-1"
          style={{ padding: "1rem", cursor: "pointer", minHeight: "10rem" }}
          onClick={() => setSelectedPeriod(lastOwnerPeriod)}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="overview-icon">
              <i
                className="pi pi-user-plus"
                onClick={(e) => {
                  if (!lastOwnerPeriod) {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Errr"),
                      detail: t("Lütfen malik dönemi ekleyiniz"),
                      life: 3000,
                    });
                  } else {
                    e.stopPropagation();
                    setAddPersonDia(true);
                    setSelectedItem(lastOwnerPeriod);
                  }
                }}
              ></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg truncate">
              {formatPeriodName(lastOwnerPeriod?.name || "", "owner", t)}
            </span>
            <div className="day-info ml-auto text-right shrink-0">
              <span className="weekday text-gray-500">{t("Subscription Number")}</span>
              <span className="month text-green-500">{lastOwnerPeriod?.subNo}</span>
            </div>
          </div>

          <div className="grid align-item-left overview-detail" style={{ marginTop: "0.5rem" }}>
            <div className="col-12 pt-1 pb-0">
              {lastOwnerPeriod?.Person && lastOwnerPeriod.Person.length > 0 ? (
                <div
                  className="overview-subtext"
                  style={{
                    maxHeight: "4.5rem", // yaklaşık 2 kişilik alan
                    overflowY: lastOwnerPeriod.Person.length > 2 ? "auto" : "visible",
                  }}
                >
                  {lastOwnerPeriod.Person.map((person: any, index: number) => (
                    <div key={index} className="flex justify-content-between align-items-center mb-1">
                      <span>
                        {person.firstName} {person.lastName}
                      </span>
                      <i
                        className="pi pi-id-card text-xl"
                        style={{ cursor: "pointer", color: "green" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPersonDia(true);
                          setSelectedPerson(person);
                        }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("No Person")}</div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="col-6 sm:col-2">
        <div
          className="card widget-overview-box widget-overview-box-2"
          style={{ padding: "1rem", cursor: "pointer", minHeight: "10rem" }}
          onClick={() => setSelectedPeriod(lastOccupantPeriod)}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="overview-icon">
              <i
                className="pi pi-user-plus"
                onClick={(e) => {
                  if (!lastOccupantPeriod) {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Errr"),
                      detail: t("Lütfen sakin dönemi ekleyiniz"),
                      life: 3000,
                    });
                  } else {
                    e.stopPropagation();
                    setAddPersonDia(true);
                    setSelectedItem(lastOccupantPeriod);
                  }
                }}
              ></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg">
              {formatPeriodName(lastOccupantPeriod?.name || "", "occupant", t)}
            </span>
            <div className="day-info ml-auto text-right shrink-0">
              <span className="weekday text-gray-500">{t("Subscription Number")}</span>
              <span className="month text-green-500">{lastOccupantPeriod?.subNo}</span>
            </div>
          </div>
          <div className="grid  align-item-left overview-detail" style={{ marginTop: "0.5rem" }}>
            <div className="col-12 pt-1 pb-0">
              {lastOccupantPeriod?.Person && lastOccupantPeriod.Person.length > 0 ? (
                <div
                  className="overview-subtext"
                  style={{
                    maxHeight: "4.5rem", // yaklaşık 2 kişilik alan
                    overflowY: lastOccupantPeriod.Person.length > 2 ? "auto" : "visible",
                  }}
                >
                  {lastOccupantPeriod.Person.map((person: any, index: number) => (
                    <div key={index} className="flex justify-content-between align-items-center mb-1">
                      <span>
                        {person.firstName} {person.lastName}
                      </span>
                      <i
                        className="pi pi-id-card text-xl"
                        style={{ cursor: "pointer", color: "green" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPersonDia(true);
                          setSelectedPerson(person);
                        }}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overview-subtext text-xs md:text-base lg:text-sm">{t("No Person")}</div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="col-12 sm:col-8">
        <div className="card p-0 pt-3" style={{ minHeight: "10rem" }}>
          <Carousel
            key={memorizedPeriodsData?.length || 0}
            value={memorizedPeriodsData}
            numVisible={4}
            numScroll={1}
            responsiveOptions={responsiveOptions}
            itemTemplate={periodTemplate}
            showIndicators={false}
          />

          {/* <div className="grid align-items-center">
            <Button icon="pi pi-chevron-left" rounded text severity="secondary" onClick={() => scroll("left")} />
            {memorizedPeriodsData?.length
              ? memorizedPeriodsData?.map((period: any, index: number) => (
                  <div className="slide-cards p-3" onClick={() => setSelectedPeriod(period)}>
                    <div className="price-card">
                      <span className="pin pin-left" />
                      <span className="pin pin-right" />
                      <div className="card-top">
                        <span className="day-number">{formatPeriodName(period.name, period.periodType, t)}</span>
                        <div className="day-info">
                          <span className="weekday text-gray-500">{t("Subscription Number")}</span>
                          <span className="month text-green-500">{period.subNo}</span>
                        </div>
                      </div>
                      <div className="price-text">
                        <span className="text-gray-600">{moment(period.startDate).format("DD.MM.YYYY")} - </span>
                        <span className="text-gray-600">
                          {period.endDate ? moment(period.endDate).format("DD.MM.YYYY") : t("Continues")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              : ""}
            <Button icon="pi pi-chevron-right" rounded text severity="secondary" onClick={() => scroll("left")} />
          </div> */}
        </div>
      </div>

      <div className="col-12">
        <Toolbar start={startContent} end={endContent} />
      </div>

      <div className="col-4 sm:col-4 block-content-active px-1 py-1 md:px-6 lg:px-3">
        <div className="surface-card shadow-2 border-round flex p-3 flex-column md:flex-row">
          <div className=" surface-border flex-auto p-3">
            <div className="flex align-items-center mb-3">
              <i className="pi pi-map-marker text-purple-500 text-xl mr-3"></i>
              <span className="text-500 font-medium">
                {unitInfos?.building} - {unitInfos?.block}
              </span>
            </div>
            <span className="block text-900 font-medium text-xl">
              {unitInfos?.space} - {unitInfos?.m2} m²
            </span>
            {/* <div className="flex align-items-center">
                        <i className="pi pi-arrow-down text-pink-500 text-xl mr-2"></i>
                        <span className="text-pink-500 font-medium ">25.08.2025</span>
                    </div> */}
          </div>
        </div>
      </div>
      <div className="col-8 sm:col-8 block-content-active px-1 py-1 md:px-6 lg:px-3">
        <div className="surface-card shadow-2 border-round flex p-3 flex-column md:flex-row">
          <div className="border-bottom-1 md:border-right-1 md:border-bottom-none surface-border flex-auto p-3">
            <div className="flex align-items-center mb-3">
              <i className="pi pi-money-bill text-blue-500 text-xl mr-2"></i>
              <span className="text-500 font-medium">{t("Bir Sonraki Borç")}</span>
            </div>
            <span className="block text-900 font-medium text-xl">250 ₺</span>
            {/* <div className="flex align-items-center">
                        <i className="pi pi-arrow-down text-pink-500 text-xl mr-2"></i>
                        <span className="text-pink-500 font-medium ">25.08.2025</span>
                    </div> */}
          </div>
          <div className="border-bottom-1 md:border-right-1 md:border-bottom-none surface-border flex-auto p-3">
            <div className="flex align-items-center mb-3">
              <i className="pi pi-check text-orange-500 text-xl mr-2"></i>
              <span className="text-500 font-medium">{t("En Son Tahsilat")}</span>
            </div>
            <span className="block text-900 font-medium text-xl">1500 ₺</span>
            {/* <div className="flex align-items-center">
                        <i className="pi pi-arrow-up text-green-500 text-xl mr-2"></i>
                        <span className="text-green-500 font-medium ">12/01/2022 - Sabit POS Tahsilatı</span>
                    </div> */}
          </div>
          <div className="border-bottom-1 md:border-right-1 md:border-bottom-none surface-border flex-auto p-3">
            <div className="flex align-items-center mb-3">
              <i className="pi pi-clock text-pink-500 text-xl mr-2"></i>
              <span className="text-500 font-medium">Eski Dönem Borçları</span>
            </div>
            <span className="block text-900 font-medium text-xl">500 ₺</span>
            {/* <div className="flex align-items-center">
                        <i className="pi pi-arrow-up text-green-500 text-xl mr-2"></i>
                        <span className="text-green-500 font-medium ">+%12</span>
                    </div> */}
          </div>
          <div className="flex-auto p-3">
            <div className="flex align-items-center mb-3">
              <i className="pi pi-percentage text-purple-500 text-xl mr-2"></i>
              <span className="text-500 font-medium">Tahsilat Oranları</span>
            </div>
            <span className="block text-900 font-medium text-xl">72</span>
            {/* <div className="flex align-items-center">
                        <i className="pi pi-arrow-up text-green-500 text-xl mr-2"></i>
                        <span className="text-green-500 font-medium ">+20</span>
                    </div> */}
          </div>
        </div>
      </div>
      {addDia && (
        <AddPeriodDialog
          addDia={addDia}
          setAddDia={setAddDia}
          editDia={editDia}
          setEditDia={setEditDia}
          spaceId={spaceId}
          onClose={(isSaved: boolean) => handleDialogClose(isSaved)}
        />
      )}
      {addPersonDia && (
        <PersonForm
          selectedPeriod={selectedItem}
          isDialogOpen={addPersonDia}
          setIsDialogOpen={setAddPersonDia}
          // onRefetchTables={onRefetchTables}
          personType={selectedItem?.periodType === "owner" ? "owner" : "occupant"}
          onClose={(isSaved: boolean) => handlePersonDialogClose(isSaved)}
        />
      )}
      {personDia && (
        <SignumSlidingDialog
          show={personDia}
          setShow={setPersonDia}
          position={"right"}
          title={t("Person Information")}
          onHide={() => setPersonDia(false)}
          dialogStyle={{ width: "25vw" }}
        >
          <PersonInfoCard personInfo={selectedPerson} />
        </SignumSlidingDialog>
      )}
    </div>
  );
};
