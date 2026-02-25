import React, { useEffect, useMemo } from "react";
import moment from "moment";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog } from "../../../../components/SignumComponents";
import { useGetUsersLazyQuery } from "../../../../graphql/queries/user/userMain.gueries.general.hooks";
import { useAppSelector } from "../../../../app/hook";
import useToast from "../../../../hooks/useToast";
import {
  useGetResourcesLazyQuery,
} from "../../../../graphql/queries/asset/resourceMain.queries.general.hooks";
import "../../styles/Detail.css";
import { useUserMaterialUseDetailsQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";

interface Params {
  taskData: any;
  loading: any;
  delDia: boolean;
  setDelDia: React.Dispatch<React.SetStateAction<boolean>>;
  handleDeleteNodeFromTask: any;
  showButton?: boolean;
  deleteNoteLoading?: boolean;
}

export const Resources = ({ taskData, loading, delDia, setDelDia, handleDeleteNodeFromTask, showButton, deleteNoteLoading }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state: any) => state.auth);

  const [resources, setResources] = React.useState<any>([]);
  const [selectedResource, setSelectedResource] = React.useState<any>(null);


  const {
    data: userMaterialUseDetailData,
    loading: userMaterialUseDetailLoading,
    error: userMaterialUseDetailError,
    refetch: userMaterialUseDetailRefetch,
  } = useUserMaterialUseDetailsQuery({
    variables: 
    {
      where: {
        taskId: taskData?.id,
        isDeleted: false,
        isCanceled: false
      },
      parentOfUserConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isDeleted: false,
          isCanceled: false
        }
      },
      parentOfSpareConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isCanceled: false,
          isDeleted: false
        }
      },
      parentOfResourceConnectionWhere2: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isCanceled: false,
          isDeleted: false
        }
      }
    }
  });
  // Handle refetching the task detail data

  const refetchHandler = async () => {
    try {
      const result = await userMaterialUseDetailRefetch();
      if (result) {
      }
    } catch (error) {
      console.error("error", error);
    }
  };
  const mappedUserMaterialUseDetailData = (userMaterialUseDetailData: any) => {


    let mappedUsedMaterials = userMaterialUseDetailData?.userMaterialUseDetails?.map((material: any) => {
      return {
        nodeId: material?.parentOfResourceConnection?.edges?.[0]?.node?.id,
        name: material?.parentOfResourceConnection?.edges?.[0]?.node?.name,
        referenceId: material?.parentOfResourceConnection?.edges?.[0]?.node?.referenceId,
        userId: material?.parentOfUserConnection?.edges?.[0]?.node?.id,
        userReferenceId: material?.parentOfUserConnection?.edges?.[0]?.node?.referenceId,
        username: material?.parentOfUserConnection?.edges[0]?.node?.name,
        
        detailId: material?.id,
        amount: material?.amount,
        usedDate: material?.usedDate,

      }
    })
      return mappedUsedMaterials 
  };
    
 const memoizedUserMaterialUseDetailData = useMemo(() => mappedUserMaterialUseDetailData(userMaterialUseDetailData), [userMaterialUseDetailData]);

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
    mappedResourcesWithDetails();
  }, [memoizedUserMaterialUseDetailData]);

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

  const getResourceDetails = async (resources: any) => {
    let resourceMaterials: any = [];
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
        resourceMaterials = res.data?.resources?.map((resource: any) => {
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

    return resourceMaterials || [];
  };

  const mappedResourcesWithRealUsers = async () => {
    let resourceUsers = await getResourceUsers(memoizedUserMaterialUseDetailData);

    return resourceUsers;
  };

  const mappedResourcesWithDetails = async () => {
    let resourcesWithUsers = await mappedResourcesWithRealUsers();
    let resourceDetails = await getResourceDetails(memoizedUserMaterialUseDetailData);
    

    memoizedUserMaterialUseDetailData?.map((detail: any) => {
      resourceDetails?.map((resourceDetail: any) => {
       if (detail?.referenceId == resourceDetail?.id) {
          detail.name = resourceDetail?.name
          detail.measurementUnit = resourceDetail?.measurementUnit
      }
     })
     resourcesWithUsers?.map((resourcesWithUser: any) => {
       if (detail.userReferenceId == resourcesWithUser?.referenceId) {
          detail.user = resourcesWithUser?.firstName+ ' '+ resourcesWithUser?.lastName
     }
     })
      
   })

    setResources(memoizedUserMaterialUseDetailData);
    return memoizedUserMaterialUseDetailData;
  };

  const materialUsedDateColumnBody = (rowData: any) => {
    return (
      <>
        <span>{moment(rowData?.validityStatus).format("DD.MM.YYYY HH:mm")}</span>
      </>
    );
  };
  const usedDateTemplate = (rowData: any) => {
    return <span>{convertToLocalDateTimeFromUTC(rowData?.usedDate,taskData?.timeZone)}</span>
  };

  return (
    <div className="container">
      <div>
          <DataTable
            value={resources}
            scrollable
            scrollHeight="40vh"
            showGridlines
              emptyMessage={t("Resource Not Found")}
              loading={loading || getResourcesLoading || getUsersInfoLoading}
          >
          <Column field="name" sortable header={t("Resources")} style={{ width: "70%" }}></Column>
          <Column field="amount" header={t("Used Amount")} style={{ width: "70%" }}></Column>
          <Column field="measurementUnit" header={t("Measurement Unit")} style={{ width: "70%" }}></Column>
          
          <Column field="user" header={t("Employee")} style={{ width: "70%" }}></Column>
          <Column field="usedDate" header={t("Used Date")} style={{ width: "70%" }} body={usedDateTemplate}></Column>
   
            {resources?.length > 0 && (
              <Column
                field="delete"
                header={t("")}
                style={{ width: "70%" }}
                hidden={showButton === false ? true : false}
                body={(rowData: any) => {
                  return (
                    <div className="flex justify-center">
                      <Button
                        id="DisplayItemBtn"
                        icon="pi pi-trash"
                        className="p-button-rounded p-button-danger p-button-text"
                        aria-label="Display Item"
                        onClick={() => {
                          setSelectedResource(rowData);
                          setDelDia(true);
                        }}
                        title={t("Delete Resource")}
                      />
                    </div>
                  );
                }}
              ></Column>
            )}
          </DataTable>
      </div>
      <SignumDeleteDialog
        delDia={delDia}
        setDelDia={setDelDia}
        handleDeleteItem={() => handleDeleteNodeFromTask(selectedResource?.nodeId?.toString(), "Resource", "usedResourcesOf",
          selectedResource?.userReferenceId?.toString(), selectedResource?.detailId.toString(), userMaterialUseDetailRefetch)}
        itemName={t("Delete Selected Resource")}
        cancel
        loading={deleteNoteLoading}
      />
    </div>
  );
};
