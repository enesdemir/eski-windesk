import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useTranslation } from "react-i18next";

import "../../styles/Detail.css";
import useToast from "../../../../hooks/useToast";
import { useAppSelector } from "../../../../app/hook";
import { useEffect, useState } from "react";
import { useGetUsersLazyQuery } from "../../../../graphql/queries/user/userMain.gueries.general.hooks";
import { useGetResourcesLazyQuery } from "../../../../graphql/queries/asset/resourceMain.queries.general.hooks";
import moment from "moment";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  deliveredResources: any;
  taskData: any;
  loading?: any;
}
export const DeliveredResources = ({ deliveredResources, loading, taskData }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state: any) => state.auth);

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

  useEffect(() => {
    mappedDeliveredResourcesWithDetails();
  }, [taskData]);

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

  const mappedResourcesWithRealUsers = async () => {
    let resourceUsersIDs = deliveredResources?.map((resource: any) => {
      return resource?.userReferenceId;
    });
    let resourceUserIDs = await getResourceUsers(resourceUsersIDs);

    let requestingUsersIDs = deliveredResources?.map((resource: any) => {
      return resource?.requestingUserReferenceId;
    });
    let requestingUserIDs = await getResourceUsers(requestingUsersIDs);

    let resources = deliveredResources?.map((resource: any) => {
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
        deliveryDate: moment(resource?.deliveryDate).format("DD.MM.YYYY  HH:mm"),
      };
    });

    return resources;
  };

  const mappedDeliveredResourcesWithDetails = async () => {
    let resourceDetails = await getResourceDetails(deliveredResources);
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
      };
    });

    setResources(resources);
    return resources;
  };

  console.log("resources", resources);

  return (
    <div className="">
      <div>
        <DataTable
          value={resources}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={
            taskData?.task?.templatedBy === TaskType.Fault
              ? t("Delivered Materials Not Found_ForFaultTask")
              : t("Delivered Materials Not Found_ForMaterialTask")
          }
          loading={loading || getUsersInfoLoading || getResourcesLoading}
        >
          <Column field="name" sortable header={t("Resource")} style={{ width: "70%" }}></Column>
          <Column
            field="amount"
            header={
              taskData?.task?.templatedBy === TaskType.Fault ? t("Delivered Amount") : t("Delivered Amount_ForMaterialTask")
            }
            style={{ width: "70%" }}
          ></Column>
          <Column field="measurementUnit" header={t("Unit")} style={{ width: "70%" }}></Column>
          <Column
            field="deliveryDate"
            header={
              taskData?.taskType === TaskType.Fault ? t("Delivered Date") : t("Delivered Date_ForMaterialTask")
            }
            style={{ width: "70%" }}
          ></Column>
          <Column field="requestingUser" header={t("Requesting User")} style={{ width: "70%" }}></Column>
          <Column
            field="user"
            header={
              taskData?.taskType === TaskType.Fault ? t("Delivering User") : t("Delivering User_ForMaterialTask")
            }
            style={{ width: "70%" }}
          ></Column>
        </DataTable>
      </div>
    </div>
  );
};
