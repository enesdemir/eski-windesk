import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "@/app/hook";
import { ComponentType } from "../../components/OpenWorkOrder";
import { useGetSparePartsLazyQuery } from "@/graphql/queries/asset/spareMain.queries.general.hooks";
import { useGetUsersLazyQuery } from "@/graphql/queries/user/userMain.gueries.general.hooks";
import useToast from "@/hooks/useToast";
import { useGetResourcesLazyQuery } from "@/graphql/queries/asset/resourceMain.queries.general.hooks";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { useUserMaterialDeliverDetailsQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";
import { UserMaterialDeliverDetailsQuery } from "@/graphql/types/workorder.generalTypes";
import "../../styles/Detail.css";

interface Params {
  taskData: any;
  deliveredComponents: any;
  loading?: any;
}

type DeliveredItems = {
  amount: Number | string;
  deliveryDate: string;
  referenceId: string;
  name: string;
  referenceLabel: string;
  username: string;
  userReferenceId: string;
  requestingUserName: string;
  requestingUserReferenceId: string;
  componentType: ComponentType;
  hasApproved: boolean;
  hasRejected: boolean;
};

export const DeliveredComponents = ({ loading, taskData, deliveredComponents }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state: any) => state.auth);
  const [components, setComponents] = useState<any>([]);
  const [deliveredTasks, setDeliveredTasks] = useState<any>([]);

  const {
    data: deliveredComponentData,
    loading: deliveredComponentLoading,
    error: deliveredComponentError,
  } = useUserMaterialDeliverDetailsQuery({
    variables: {
      where: {
        isDeleted: false,
        taskId_IN: deliveredTasks,
      },
      parentOfSpareConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      materialRequestsDeliveredspareofWhere2: {
        id_IN: deliveredTasks,
      },
      requestedByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfResourceConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      requestedByConnectionWhere3: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      materialRequestsDeliveredResourcesOfWhere2: {
        id_IN: deliveredTasks,
      },
    },
    skip: deliveredTasks?.length > 0 ? false : true,
  });

  const deliveredComponentMapper = (deliveredComponentData: UserMaterialDeliverDetailsQuery) => {
    const transformedData = deliveredComponentData?.userMaterialDeliverDetails.map((item) => {
      const isSpare = item.parentOfSpareConnection.edges.length > 0;
      const isResource = item.parentOfResourceConnection.edges.length > 0;

      let referenceId = null;
      let requestingUserReferenceId = null;
      let componentType = null;
      let hasApproved = null;
      let hasRejected = null;

      if (isSpare) {
        referenceId = item.parentOfSpareConnection.edges[0].node.referenceId;

        // materialRequestsDeliveredspareof içinde taskId ile id'si eşleşen elemanı bul
        const materialRequest = item.parentOfSpareConnection.edges[0].node.materialRequestsDeliveredspareof.find(
          (request) => request.id === item.taskId,
        );

        if (materialRequest) {
          requestingUserReferenceId = materialRequest.requestedByConnection.edges[0].node.referenceId;
          hasApproved = materialRequest.deliveredSparesConnection.edges[0]?.hasApproved ?? null;
          hasRejected = materialRequest.deliveredSparesConnection.edges[0]?.hasRejected ?? null;
        }

        componentType = "Spare";
      } else if (isResource) {
        referenceId = item.parentOfResourceConnection.edges[0].node.referenceId;

        // materialRequestsDeliveredResourcesOf içinde taskId ile id'si eşleşen elemanı bul
        const materialResourceRequest =
          item.parentOfResourceConnection.edges[0].node.materialRequestsDeliveredResourcesOf.find(
            (request) => request.id === item.taskId,
          );

        if (materialResourceRequest) {
          requestingUserReferenceId = materialResourceRequest.requestedByConnection.edges[0].node.referenceId;
          hasApproved = materialResourceRequest.deliveredResourcesOfConnection.edges[0]?.hasApproved ?? null;
          hasRejected = materialResourceRequest.deliveredResourcesOfConnection.edges[0]?.hasRejected ?? null;
        }

        componentType = "Resource";
      }

      return {
        amount: item.amount,
        deliveryDate: item.deliveredDate,
        referenceId: referenceId,
        userReferenceId: item.parentOfUserConnection.edges[0].node.referenceId,
        requestingUserReferenceId: requestingUserReferenceId,
        componentType: componentType,
        hasApproved: hasApproved,
        hasRejected: hasRejected,
      };
    });

    return transformedData;
  };

  const deliveredMemoizedData = useMemo(
    () => (deliveredComponentData ? deliveredComponentMapper(deliveredComponentData) : undefined),
    [deliveredComponentData],
  );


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

  useEffect(() => {
    if (taskData.taskType === TaskType.MaterialRequest) {
      setDeliveredTasks([taskData.id]);
    } else {
      const ids = taskData.originatedByIn.map((item: any) => item.id);
      setDeliveredTasks(ids);
    }
  }, [taskData]);

  useEffect(() => {
    deliveredComponents?.[0]?.componentType === ComponentType.Spare
      ? mappedDeliveredMaterialsWithDetails()
      : deliveredComponents?.[0]?.componentType === ComponentType.Resource
        ? mappedDeliveredResourcesWithDetails()
        : console.error("Unknown component type");
  }, [taskData, deliveredMemoizedData]);

  const getSparePartUsers = async (userIDArray: any) => {
    let users: any = [];

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: userIDArray,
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

  const getResourceUsers = async (userIDArray: any) => {
    let users: any = [];

    let params = {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
        isActive: true,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        isActive: true,
        referenceId_IN: userIDArray,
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

  const getSparePartDetails = async (spares: any) => {
    let spareParts: any = [];
    let sparePartIDs = spares?.map((spare: DeliveredItems) => {
      return +spare?.referenceId;
    });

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

  const getResourceDetails = async (resources: any) => {
    let resourceParts: any = [];
    let resourceIDs = resources?.map((resource: any) => {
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
    let spareUsersIDs = (deliveredMemoizedData ?? []).map((spare: any) => {
      return spare?.userReferenceId;
    });
    let spareUserIDs = await getSparePartUsers(spareUsersIDs);

    let requestingUsersIDs = (deliveredMemoizedData ?? []).map((spare: any) => {
      return spare?.requestingUserReferenceId;
    });
    let requestingUserIDs = await getSparePartUsers(requestingUsersIDs);

    let spares = (deliveredMemoizedData ?? []).map((spare: any) => {
      let user = spareUserIDs.find((user: any) => user?.referenceId === spare?.userReferenceId);
      let requestedUser = requestingUserIDs.find((user: any) => user?.referenceId === spare?.requestingUserReferenceId);
      return {
        amount: spare?.amount,
        name: spare?.name,
        user: user?.firstName + " " + user?.lastName,
        requestingUser: requestedUser?.firstName + " " + requestedUser?.lastName,
        id: +spare?.referenceId,
        deliveryDate: convertToLocalDateTimeFromUTC(spare?.deliveryDate, taskData?.timeZone),
        deliveryStatus:
          spare?.hasApproved === false && spare?.hasRejected === null
            ? t("Rezerved")
            : spare?.hasApproved === true && spare?.hasRejected === null
              ? t("Delivered")
              : t("Rejected"),
      };
    });

    return spares;
  };

  const mappedResourcesWithRealUsers = async () => {
    let resourceUsersIDs = deliveredMemoizedData?.map((resource: any) => {
      return resource?.userReferenceId;
    });
    let resourceUserIDs = await getResourceUsers(resourceUsersIDs);

    let requestingUsersIDs = deliveredMemoizedData?.map((resource: any) => {
      return resource?.requestingUserReferenceId;
    });
    let requestingUserIDs = await getResourceUsers(requestingUsersIDs);

    let resources = deliveredMemoizedData?.map((resource: any) => {
      let user = resourceUserIDs.find((user: any) => user?.referenceId === resource?.userReferenceId);
      let requestedUser = requestingUserIDs.find(
        (user: any) => user?.referenceId === resource?.requestingUserReferenceId,
      );
      return {
        amount: resource?.amount,
        name: resource?.name,
        user: user?.firstName + " " + user?.lastName,
        requestingUser: requestedUser?.firstName + " " + requestedUser?.lastName,
        id: +resource?.referenceId,
        deliveryDate: convertToLocalDateTimeFromUTC(resource?.deliveryDate, taskData?.timeZone),
        deliveryStatus:
          resource?.hasApproved === false && resource?.hasRejected === null
            ? t("Rezerved")
            : resource?.hasApproved === true && resource?.hasRejected === null
              ? t("Delivered")
              : t("Rejected"),
      };
    });
    return resources;
  };

  const mappedDeliveredMaterialsWithDetails = async () => {
    let spareDetails = await getSparePartDetails(deliveredMemoizedData);
    let sparesWithUsers = await mappedSparePartsWithRealUsers();

    let spares = sparesWithUsers?.map((spareWithUser: any) => {
      let sparePartWithDetail = spareDetails.find((spareDetail: any) => +spareDetail?.id === +spareWithUser?.id);
      return {
        name: sparePartWithDetail?.name,
        amount: spareWithUser?.amount,
        measurementUnit: sparePartWithDetail?.measurementUnit,
        user: spareWithUser?.user,
        requestingUser: spareWithUser?.requestingUser,
        id: sparePartWithDetail?.id,
        deliveryDate: spareWithUser?.deliveryDate,
        deliveryStatus: spareWithUser?.deliveryStatus,
      };
    });

    setComponents(spares);
    return spares;
  };

  const mappedDeliveredResourcesWithDetails = async () => {
    let resourceDetails = await getResourceDetails(deliveredMemoizedData);
    let resourcesWithUsers = await mappedResourcesWithRealUsers();

    let resources = resourcesWithUsers?.map((resourceWithUser: any) => {
      let resourceWithDetail = resourceDetails.find(
        (resourceDetail: any) => +resourceDetail?.id === +resourceWithUser?.id,
      );
      return {
        name: resourceWithDetail?.name,
        amount: resourceWithUser?.amount,
        measurementUnit: resourceWithDetail?.measurementUnit,
        user: resourceWithUser?.user,
        requestingUser: resourceWithUser?.requestingUser,
        id: resourceWithDetail?.id,
        deliveryDate: resourceWithUser?.deliveryDate,
        deliveryStatus: resourceWithUser?.deliveryStatus,
      };
    });

    setComponents(resources);
    return resources;
  };

  const userTemplate = (rowData: any) => {
    return getUsersInfoLoading ? <span>{t("Loading")}</span> : <span>{rowData.user}</span>;
  };

  const requestingUserTemplate = (rowData: any) => {
    return getUsersInfoLoading ? <span>{t("Loading")}</span> : <span>{rowData.requestingUser}</span>;
  };

  return (
    <div className="">
      <div>
        <DataTable
          value={components}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={
            taskData?.taskType === TaskType.Fault
              ? t("Delivered Materials Not Found_ForFaultTask")
              : t("Delivered Materials Not Found_ForMaterialTask")
          }
          loading={loading || getSparesInfoLoading || getUsersInfoLoading}
        >
          <Column field="name" sortable header={t("Spare Parts")} style={{ width: "70%" }}></Column>
          <Column
            field="amount"
            header={
              taskData?.taskType === TaskType.Fault ? t("Delivered Amount") : t("Delivered Amount_ForMaterialTask")
            }
            style={{ width: "70%" }}
          ></Column>
          <Column field="measurementUnit" header={t("Unit")} style={{ width: "70%" }}></Column>
          <Column
            field="deliveryDate"
            header={taskData?.taskType === TaskType.Fault ? t("Delivered Date") : t("Delivered Date_ForMaterialTask")}
            style={{ width: "70%" }}
          ></Column>
          <Column
            field="requestingUser"
            body={requestingUserTemplate}
            header={t("Requesting User")}
            style={{ width: "70%" }}
          ></Column>
          <Column
            field="user"
            body={userTemplate}
            header={taskData?.taskType === TaskType.Fault ? t("Delivering User") : t("Delivering User_ForMaterialTask")}
            style={{ width: "70%" }}
          ></Column>
          <Column field="deliveryStatus" header={t("Status")} style={{ width: "70%" }}></Column>
        </DataTable>
      </div>
    </div>
  );
};
