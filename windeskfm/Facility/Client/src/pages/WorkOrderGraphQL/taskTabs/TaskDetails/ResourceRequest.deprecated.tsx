import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { SignumLoading } from "../../../../components/SignumComponents";
import "../../styles/Detail.css";
import useToast from "../../../../hooks/useToast";
import { useAppSelector } from "../../../../app/hook";
import { useGetUsersLazyQuery } from "../../../../graphql/queries/user/userMain.gueries.general.hooks";
import { useGetResourcesLazyQuery } from "../../../../graphql/queries/asset/resourceMain.queries.general.hooks";
import moment from "moment";

interface Params {
  taskData: any;
  requestedResources: any;
  loading: any;
  showButton?: boolean;
}

export const ResourceRequest = ({ taskData, requestedResources, loading, showButton }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state: any) => state.auth);
  const [resources, setResources] = React.useState<any>([]);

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
    mappedRequestedResourcesWithDetails();
  }, [taskData]);

  const getResourceUsers = async (resources: any) => {
    let users: any = [];
    let resourceUsersIDs = resources?.map((resource: any) => {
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

  const getResourcesDetails = async (resources: any) => {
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
    let resourceUserIDs = await getResourceUsers(requestedResources);
    let resourceParts = requestedResources?.map((resource: any) => {
      let user = resourceUserIDs.find((user: any) => user?.referenceId === resource?.userReferenceId);
      return {
        amount: resource?.amount,
        name: resource?.name,
        user: user?.firstName + " " + user?.lastName,
        id: +resource?.referenceId,
        requestDate: moment(resource?.requestDate).format("DD.MM.YYYY  HH:mm"),
      };
    });

    return resourceParts;
  };

  const mappedRequestedResourcesWithDetails = async () => {
    let resourceDetails = await getResourcesDetails(requestedResources);
    let resourcesWithUsers = await mappedResourcesWithRealUsers();

    let resourceParts = resourcesWithUsers?.map((resourceWithUser: any) => {
      let resourceWithDetail = resourceDetails.find((resourceDetail: any) => +resourceDetail?.id === +resourceWithUser?.id);
      return {
        name: resourceWithDetail?.name,
        amount: resourceWithUser?.amount,
        measurementUnit: resourceWithDetail?.measurementUnit,
        user: resourceWithUser?.user,
        id: resourceWithDetail?.id,
        requestDate: resourceWithUser?.requestDate,
      };
    });

    setResources(resourceParts);
    return resourceParts;
  };
  return (
    <div className="container">
      <div>
        <DataTable
          value={resources}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Resource Request Not Found")}
          loading={loading || getResourcesLoading || getUsersInfoLoading}
        >
          <Column field="name" sortable header={t("Resources")}></Column>
          <Column field="amount" header={t("Requested Amount")}></Column>
          <Column field="measurementUnit" header={t("Unit")}></Column>
          <Column field="requestDate" header={t("Requested Date")}></Column>
          <Column field="user" header={t("Requested By")}></Column>
        </DataTable>
      </div>
    </div>
  );
};
