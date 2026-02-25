import { useEffect, useState } from "react";
import moment from "moment";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "../../../../app/hook";

import { useGetSparePartsLazyQuery } from "../../../../graphql/queries/asset/spareMain.queries.general.hooks";
import { useGetUsersLazyQuery } from "../../../../graphql/queries/user/userMain.gueries.general.hooks";
import useToast from "../../../../hooks/useToast";
import "../../styles/Detail.css";
import { useGetResourcesLazyQuery } from "../../../../graphql/queries/asset/resourceMain.queries.general.hooks";
import { ComponentType } from "../../components/OpenWorkOrder";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";

type RequestedItems = {
  amount: Number | string;
  requestDate: string;
  referenceId: string;
  name: string;
  referenceLabel: string;
  username: string;
  userReferenceId: string;
  componentType: ComponentType;
  taskCode: string;
  materialTaskState: string;
};
interface Params {
  taskData: any;
  requestedComponents: RequestedItems[];
  loading: any;
  showButton?: boolean;
}

export const RequestedComponents = ({ taskData, loading, showButton, requestedComponents }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state: any) => state.auth);

  const [spareParts, setSpareParts] = useState<any>([]);
  const [resources, setResources] = useState<any>([]);

  const [getUsersInfo, { data: getUsersInfoData, loading: getUsersInfoLoading, error: getUsersInfoError }] =
    useGetUsersLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          realm: auth?.auth?.realm,
          isActive: true,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          isActive: true,
          referenceId_IN: [], //users ids array
        },
      },
    });

  const [getResourcesInfo, { data: getResourcesData, loading: getResourcesLoading, error: getResourcesError }] =
    useGetResourcesLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          id_IN: [],
        },
        measurementUnitByMeasurementUnitsConnectionWhere2: {
          node: {
            language: language,
          },
        },
      },
    });

  const [getSparesInfo, { data: getSparesInfoData, loading: getSparesInfoLoading, error: getSparesInfoError }] =
    useGetSparePartsLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          id_IN: [], //spare parts ids array
        },
        measurementUnitByMeasurementUnitsConnectionWhere2: {
          node: {
            language: language,
          },
        },
      },
    });

  useEffect(() => {
    console.log("requestedComponents?.[0]?.componentType", requestedComponents?.[0]?.componentType)
    requestedComponents?.[0]?.componentType === ComponentType.Spare
      ? mappedRequestedMaterialsWithDetails()
      : requestedComponents?.[0]?.componentType === ComponentType.Resource
        ? mappedRequestedResourcesWithDetails()
        : console.error("Unknown component type");
  }, [taskData]);

  const getSparePartUsers = async (spares: RequestedItems[]) => {
    let users: any = [];
    let spareUsersIDs =
      spares?.length > 0
        ? spares?.map((spare: any) => {
            return spare?.userReferenceId;
          })
        : [];

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: spareUsersIDs,
      },
    };
    await getUsersInfo({ variables: params })
      .then((res) => {
        users = res.data?.users?.[0]?.parentOfUsers;
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return users || [];
  };

  const getSparePartDetails = async (spares: RequestedItems[]) => {
    let spareParts: any = [];
    let sparePartIDs =
      spares.length > 0
        ? spares?.map((spare: RequestedItems) => {
            return +spare?.referenceId;
          })
        : [];

    let params = {
      where: {
        isDeleted: false,
        id_IN: sparePartIDs,
      },
      measurementUnitByMeasurementUnitsConnectionWhere2: {
        node: {
          language: language,
        },
      },
    };
    await getSparesInfo({ variables: params })
      .then((res) => {
        spareParts = res.data?.assetSpares?.map((spare: any) => {
          return {
            name: spare?.name,
            id: spare?.id,
            measurementUnit: spare?.assetType?.[0]?.measurementUnitByMeasurementUnitsConnection?.edges?.[0]?.node?.name,
            description: spare?.description,
          };
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return spareParts || [];
  };

  const getResourceUsers = async (resources: RequestedItems[]) => {
    let users: any = [];
    let resourceUsersIDs = resources?.map((resource: RequestedItems) => {
      return resource?.userReferenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: resourceUsersIDs,
      },
    };
    await getUsersInfo({ variables: params })
      .then((res) => {
        users = res.data?.users?.[0]?.parentOfUsers;
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return users || [];
  };

  const getResourcesDetails = async (resources: RequestedItems[]) => {
    let resourceParts: any = [];
    let resourceIDs = resources?.map((resource: RequestedItems) => {
      return +resource?.referenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        id_IN: resourceIDs,
      },
      measurementUnitByMeasurementUnitsConnectionWhere2: {
        node: {
          language: language,
        },
      },
    };
    await getResourcesInfo({ variables: params })
      .then((res) => {
        resourceParts = res.data?.resources?.map((resource: any) => {
          return {
            name: resource?.name,
            id: resource?.id,
            measurementUnit:
              resource?.assetType?.[0]?.measurementUnitByMeasurementUnitsConnection?.edges?.[0]?.node?.name,
            description: resource?.description,
          };
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return resourceParts || [];
  };

  const mappedSparePartsWithRealUsers = async () => {
    let spareUserIDs = await getSparePartUsers(requestedComponents);
    let spares =
      requestedComponents?.length > 0
        ? requestedComponents?.map((spare: RequestedItems) => {
            let user = spareUserIDs.find((user: any) => user?.referenceId === spare?.userReferenceId);
            return {
              amount: spare?.amount,
              name: spare?.name,
              user: user?.firstName + " " + user?.lastName,
              id: +spare?.referenceId,
              requestDate: spare?.requestDate,
              taskCode: spare?.taskCode,
              state: spare?.materialTaskState,
            };
          })
        : [];
    return spares;
  };

  const mappedResourcesWithRealUsers = async () => {
    let resourceUserIDs = await getResourceUsers(requestedComponents);
    let resourceParts =
      requestedComponents?.length > 0
        ? requestedComponents?.map((resource: RequestedItems) => {
            let user = resourceUserIDs.find((user: any) => user?.referenceId === resource?.userReferenceId);
            return {
              amount: resource?.amount,
              name: resource?.name,
              user: user?.firstName + " " + user?.lastName,
              id: +resource?.referenceId,
              requestDate: resource?.requestDate,
              taskCode: resource?.taskCode,
              state: resource?.materialTaskState,
            };
          })
        : [];

    return resourceParts;
  };

  const mappedRequestedMaterialsWithDetails = async () => {
    let spareDetails = await getSparePartDetails(requestedComponents);
    let sparesWithUsers = await mappedSparePartsWithRealUsers();
    let spares = sparesWithUsers?.map((spareWithUser: any) => {
      let sparePartWithDetail = spareDetails.find((spareDetail: any) => +spareDetail?.id === +spareWithUser?.id);
      return {
        name: sparePartWithDetail?.name,
        amount: spareWithUser?.amount,
        measurementUnit: sparePartWithDetail?.measurementUnit,
        user: spareWithUser?.user,
        id: sparePartWithDetail?.id,
        requestDate: spareWithUser?.requestDate,
        taskCode: spareWithUser?.taskCode,
        state: spareWithUser?.state,
      };
    });

    setSpareParts(spares);
    return spares;
  };

  const mappedRequestedResourcesWithDetails = async () => {
    let resourceDetails = await getResourcesDetails(requestedComponents);
    let resourcesWithUsers = await mappedResourcesWithRealUsers();

    let resourceParts = resourcesWithUsers?.map((resourceWithUser: any) => {
      let resourceWithDetail = resourceDetails.find(
        (resourceDetail: any) => +resourceDetail?.id === +resourceWithUser?.id,
      );
      return {
        name: resourceWithDetail?.name,
        amount: resourceWithUser?.amount,
        measurementUnit: resourceWithDetail?.measurementUnit,
        user: resourceWithUser?.user,
        id: resourceWithDetail?.id,
        requestDate: resourceWithUser?.requestDate,
        taskCode: resourceWithUser?.taskCode,
        state: resourceWithUser?.state,
      };
    });

    setResources(resourceParts);
    return resourceParts;
  };
  const userTemplate = (rowData: any) => {
    return getUsersInfoLoading ? <span>{t("Loading")}</span> : <span>{rowData.user}</span>;
  };

  return (
    <div className="container">
      <div>
        <DataTable
          value={
            requestedComponents?.[0]?.componentType === ComponentType.Spare
              ? spareParts
              : requestedComponents?.[0]?.componentType === ComponentType.Resource
                ? resources
                : []
          }
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Material Request Not Found")}
          loading={loading || getSparesInfoLoading || getUsersInfoLoading}
        >
          <Column field="name" sortable header={t("Spare Parts")}></Column>
          <Column field="amount" header={t("Requested Amount")}></Column>
          <Column field="measurementUnit" header={t("Unit")}></Column>
          <Column field="requestDate" header={t("Requested Date")}></Column>
          <Column field="user" body={userTemplate} header={t("Requested By")} style={{ width: "70%" }}></Column>
          <Column field="taskCode" header={t("Service Request No")}></Column>
          <Column field="state" header={t("Status")}></Column>
        </DataTable>
      </div>
    </div>
  );
};
