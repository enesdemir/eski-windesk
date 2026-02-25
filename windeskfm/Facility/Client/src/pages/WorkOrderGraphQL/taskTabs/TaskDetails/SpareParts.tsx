import React, { useEffect, useMemo } from "react";
import moment from "moment";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog } from "../../../../components/SignumComponents";
import { SignumLoading } from "../../../../components/SignumComponents";
import "../../styles/Detail.css";
import { useGetUsersLazyQuery } from "../../../../graphql/queries/user/userMain.gueries.general.hooks";
import { useAppSelector } from "../../../../app/hook";
import useToast from "../../../../hooks/useToast";
import { useGetSparePartsLazyQuery } from "../../../../graphql/queries/asset/spareMain.queries.general.hooks";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import { useUserMaterialUseDetailsQuery } from "@/graphql/queries/workorder/workOrderTaskDetail.queries.general.hooks";

interface Params {
  taskData: any;
  loading: any;
  delDia: boolean;
  setDelDia: React.Dispatch<React.SetStateAction<boolean>>;
  handleDeleteNodeFromTask: any;
  showButton?: boolean;
  deleteNoteLoading?: boolean;
}



export const SpareParts = ({ taskData, loading, delDia, setDelDia, handleDeleteNodeFromTask, showButton, deleteNoteLoading }: Params) => {

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = localStorage.getItem("i18nextLng")?.toString();
  const auth = useAppSelector((state: any) => state.auth);

  const [spareParts, setSpareParts] = React.useState<any>([]);
  const [selectedSparePart, setSelectedSparePart] = React.useState<any>(null);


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
         nodeId: material?.parentOfSpareConnection?.edges?.[0]?.node?.id,
         name: material?.parentOfSpareConnection?.edges?.[0]?.node?.name,
         referenceId: material?.parentOfSpareConnection?.edges?.[0]?.node?.referenceId,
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
    mappedSparePartsWithDetails();
  }, [memoizedUserMaterialUseDetailData]);





  const getSparePartUsers = async (spares: any) => {
    let users: any = [];
    let spareUsersIDs = spares?.map((spare: any) => {
      return spare?.userReferenceId;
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

  const getSparePartDetails = async (spares: any) => {
    let spareParts: any = [];
    let sparePartIDs = spares?.map((spare: any) => {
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

  const mappedSparePartsWithRealUsers = async () => {
    let spareUsers = await getSparePartUsers(memoizedUserMaterialUseDetailData);

    return spareUsers;
  };

  const mappedSparePartsWithDetails = async () => {
    let sparesWithUsers = await mappedSparePartsWithRealUsers();
    let spareDetails = await getSparePartDetails(memoizedUserMaterialUseDetailData);

   
     memoizedUserMaterialUseDetailData?.map((detail: any) => {
       spareDetails?.map((spareDetail: any) => {
        if (detail?.referenceId == spareDetail?.id) {
           detail.name = spareDetail?.name
           detail.measurementUnit = spareDetail?.measurementUnit
       }
      })
       sparesWithUsers?.map((spareWithUser: any) => {
        if (detail.userReferenceId == spareWithUser?.referenceId) {
           detail.user = spareWithUser?.firstName+ ' '+ spareWithUser?.lastName
      }
      })
       
    })

    setSpareParts(memoizedUserMaterialUseDetailData);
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
          value={spareParts}
          scrollable
          scrollHeight="40vh"
          showGridlines
          emptyMessage={t("Spare Parts Not Found")}
          loading={loading || getSparesInfoLoading || getUsersInfoLoading}
        >
          <Column field="name" sortable header={t("Spare Parts")} style={{ width: "70%" }}></Column>
          <Column field="amount" header={t("Used Amount")} style={{ width: "70%" }}></Column>
          <Column field="measurementUnit" header={t("Measurement Unit")} style={{ width: "70%" }}></Column>
          {/* <Column field="user" body={userTemplate} header={t("Technician")} style={{ width: "70%" }}></Column>
          <Column field="usedDate" body={userTemplate} header={t("Used Date")} style={{ width: "70%" }}></Column> */}
          <Column field="user" header={t("Technician")} style={{ width: "70%" }}></Column>
          <Column field="usedDate" header={t("Used Date")} style={{ width: "70%" }} body={usedDateTemplate}></Column>
{/* 

          <Column
            body={materialUsedDateColumnBody}
            field="materialUsedDate"
            header={t("Used Date")}
            style={{ width: "70%" }}
          ></Column> */}
          {spareParts?.length > 0 && (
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
                        setSelectedSparePart(rowData);
                        setDelDia(true);
                        console.log('----------------------------------------------------------------------', rowData );
                      }}
                      title={t("Delete Spare Part")}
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
        handleDeleteItem={() => handleDeleteNodeFromTask(selectedSparePart?.nodeId?.toString(), "Spare", "usedSpareOf",
          selectedSparePart?.userReferenceId.toString(),  selectedSparePart?.detailId.toString(), userMaterialUseDetailRefetch)}
        itemName={t("Delete Selected Spare Part")}
        cancel
        loading= {deleteNoteLoading}
      />
    </div>
  );
};
