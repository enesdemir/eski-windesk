import { Button } from "primereact/button";
import { DataView } from "primereact/dataview";
import { MenuItem } from "primereact/menuitem";
import { SplitButton } from "primereact/splitbutton";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useUpdateCheckListValueStatusSupportMutation } from "../../../../../../graphql/mutations/workorder/supportTask.mutation.hooks";
import { useCreateCheckItemValueSupportMutation } from "../../../../../../graphql/mutations/workorder/supportTask.mutation.hooks";
import {
  useCheckItemValueLazyQuery,
  useCheckListValuesGetCheckListCredLazyQuery,
} from "../../../../../../graphql/queries/workorder/maintenanceTask.queries.general.hooks";
import { useCheckListValuesInputValuesSupportQuery } from "../../../../../../graphql/queries/workorder/supportTask.queries.general.hooks";
import { StatusEnum } from "../../../../../../graphql/types/workorder.types";
import useToast from "../../../../../../hooks/useToast";
import { InputComponent } from "../../../MaintenanceTaskTabs/components/ScopeComponents/InputComponent";
import { EfffortDialog } from "./SupportEfffortDialog";
import { ImageAndDocumentUpload } from "./SupportImageAndDocumentUpload";
import { SpendResourceDialog } from "./SupportSpendResourceDialog";
import { ResourceRequestDialog } from "./ResourceRequestDialog";
import { ResourceDialog } from "./ResourceDialog";

interface Params {
  checkItemsData: any;
  loading?: boolean;
  checkListValueId: number | null;
  setIsCheckItemsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsISGmessageConfirmed: React.Dispatch<React.SetStateAction<boolean>>;
  setShouldRefecthScopesData?: React.Dispatch<React.SetStateAction<boolean>>;
  shouldRefill: boolean;
  setShouldRefill: React.Dispatch<React.SetStateAction<boolean>>;
  taskId: any;
  selectedScope: any;
  checkItemOrder?: string[];
}
export const SupportCheckItemsInputList = ({
  checkItemsData,
  loading,
  checkListValueId,
  setIsCheckItemsOpen,
  setIsISGmessageConfirmed,
  setShouldRefecthScopesData,
  shouldRefill,
  setShouldRefill,
  taskId,
  selectedScope,
  checkItemOrder = [],
}: Params) => {
  const [rowDataState, setRowDataState] = useState<Array<any>>(checkItemsData);
  const [uploadDialogShow, setUploadDialogShow] = useState(false);
  const [effortDialogShow, setEffortDialogShow] = useState(false);
  const [spendResourceDialogShow, setSpendResourceDialogShow] = useState(false);
  const [resourceRequestDialogShow, setResourceRequestDialogShow] = useState(false);
  const [resourceDialogShow, setResourceDialogShow] = useState(false);

  const [onlyImages, setOnlyImages] = useState<boolean>(false);
  const [loadingStates, setLoadingStates] = useState([]);
  const [uploadDocumentParams, setUploadDocumentParams] = useState<any>(null);
  const [savedFiles, setSavedFiles] = useState<any>([]);
  const [isCompletedButtonClicked, setIsCompletedButtonClicked] = useState<boolean>(false);
  const [checkListDocType, setCheckListDocType] = useState<string>("");
  const [itemTypeState, setItemTypeState] = useState<string>("");

  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [
    updateCheckListValueStatusSupportMutation,
    { data: completeChecklistValueData, loading: completeChecklistValueLoading, error: completeChecklistValueError },
  ] = useUpdateCheckListValueStatusSupportMutation({
    variables: {
      // value for 'updateCheckListValueStatusInput'
      updateCheckListValueStatusInput: {},
    },
  });

  const [
    createCheckItemValueSupportMutation,
    { data: createCheckItemValueData, loading: createCheckItemValueLoading, error: createCheckItemValueError },
  ] = useCreateCheckItemValueSupportMutation({
    variables: {
      createCheckItemValueInput: {
        inputValue: {},
        checkItemId: 0,
        checkListValueId: 0,
      },
    },
  });

  const {
    data: checkItemValueData,
    loading: checkItemValueLoading,
    error: checkItemValueError,
    refetch: refetchCheckItemValueData,
  } = useCheckListValuesInputValuesSupportQuery({
    variables: {
      where: {
        id: checkListValueId,
      },
      documentWhere2: {
        isDeleted: false,
      },
      imageWhere2: {
        isDeleted: false,
      },
      imageConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      documentConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
    notifyOnNetworkStatusChange: true,
  });

  useEffect(() => {
    const sortedArrayOfCheckItems = rowDataState?.sort(
      (a, b) => checkItemOrder?.indexOf(a.sortUUID) - checkItemOrder?.indexOf(b.sortUUID),
    );
    setRowDataState(sortedArrayOfCheckItems);
  }, [checkItemsData, checkItemOrder]);

  useEffect(() => {
    if (shouldRefill && !checkItemValueLoading) {
      refillCheckItems();
      setShouldRefill(false);
    }
  }, [shouldRefill, checkItemValueLoading]);

  useEffect(() => {
    setShouldRefecthScopesData && setShouldRefecthScopesData(false);
    refetchCheckItemValueData();
  }, []);

  const setCheckListsFiles = (checkItems: any) => {
    let files = [];
    if (checkListDocType === "document") {
      files = checkItems?.checkListValues?.[0]?.Document;
    } else if (checkListDocType === "image") {
      files = checkItems?.checkListValues?.[0]?.Image;
    }

    return files;
  };

  const checkListFilesMemorized = useMemo(
    () => setCheckListsFiles(checkItemValueData),
    [checkItemValueData, checkListDocType],
  );

  const [
    getCheckListValueCred,
    { data: checkListValueCredData, loading: checkListValueCredLoading, error: checkListValueCredError },
  ] = useCheckListValuesGetCheckListCredLazyQuery({
    variables: {
      where: {
        AND: [
          {
            SupportTask_ALL: {
              id: 0, //task id    //önemsiz
            },
            Component_ALL: {
              id: 0, //component id   //önemsiz
            },
          },
        ],
      },
    },
  });

  useEffect(() => {
    if (checkItemValueData && checkItemValueData?.checkListValues?.length > 0) {
      refillCheckItems();
    }
  }, [checkItemValueData]);

  const refillCheckItems = async () => {
    // refetchCheckItemValueData();
    let newArray = rowDataState?.map((row: any) => {
      let checkItemValue = checkItemValueData?.checkListValues?.[0]?.CheckItemValue?.find((item: any) => {
        return item?.CheckItemConnection?.edges?.[0]?.node?.id === row.id;
      });
      if (checkItemValue?.inputValueParsed?.inputType === "DATE") {
        return {
          ...row,
          value: new Date(checkItemValue?.inputValueParsed?.value),
          images: checkItemValue?.ImageConnection?.edges || [],
          documents: checkItemValue?.DocumentConnection?.edges || [],
        };
      }
      return {
        ...row,
        value: checkItemValue?.inputValueParsed?.value,
        images: checkItemValue?.ImageConnection?.edges || [],
        documents: checkItemValue?.DocumentConnection?.edges || [],
      };
    });

    setRowDataState(newArray);
  };

  const updateLoadingState = (checkItemId: any, isLoading: boolean) => {
    setLoadingStates((prevLoadingStates: any) => ({
      ...prevLoadingStates,
      [checkItemId]: isLoading,
    }));
  };

  const [
    getCheckItemDocs,
    {
      data: getCheckItemDocsData,
      loading: getCheckItemDocsLoading,
      error: getCheckItemDocsError,
      refetch: refetchGetCheckItemDocs,
      networkStatus,
    },
  ] = useCheckItemValueLazyQuery({
    variables: {
      where: {
        id: 0,
      },
    },
    notifyOnNetworkStatusChange: true,
  });

  const handleFinishChecklist = (markedAs?: String) => {
    const requiredFields = rowDataState?.filter(
      (field) => field?.isRequired || field?.photoRequired || field?.documentRequired,
    );

    const missingFields = requiredFields?.filter((field) => {
      const isValueMissing =
        field?.isRequired && (!field.value || (typeof field.value === "string" && field.value.trim() === ""));
      const isImageMissing = field?.photoRequired && (!field.images || field.images.length === 0);
      const isDocumentMissing = field?.documentRequired && (!field.documents || field.documents.length === 0);

      return isValueMissing || isImageMissing || isDocumentMissing;
    });

    if (missingFields?.length > 0) {
      setIsCompletedButtonClicked(true);

      toast?.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("Please fill in all required fields."),
        life: 3000,
      });

      return;
    }

    let params = {
      updateCheckListValueStatusInput: {
        checkListValueId: checkListValueId,
        status: "Finished" as StatusEnum,
      },
    };

    updateCheckListValueStatusSupportMutation({
      variables: params,
    })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail:
            markedAs && markedAs === "incompleted"
              ? t("Check list saved as incompleted successfully")
              : t("Check list finished successfully"),
          life: 3000,
        });

        setIsCheckItemsOpen(false);
        setShouldRefecthScopesData && setShouldRefecthScopesData(true);
        handleClearValue();
      })
      .catch((err) => {
        console.log("err", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const handleInputChange = (index: number, newValue: any) => {
    const updatedRowData = [...rowDataState];
    // updatedRowData[index - 1].value = newValue;
    const checkItem = updatedRowData.find((row: any) => row.index === index);
    checkItem.value = newValue;
    setRowDataState(updatedRowData);
  };

  const handleClearValue = () => {
    const updatedRowData = (rowDataState && [...rowDataState]) || [];
    updatedRowData.forEach((item) => {
      item.value = null;
    });
    setRowDataState(updatedRowData);
  };

  const saveCheckItem = (checkItem: any) => {
    setShouldRefill(false);
    let params = {
      createCheckItemValueInput: {
        inputValue: checkItem,
        checkItemId: checkItem.id,
        checkListValueId: checkListValueId || 0, //todo remove the 0
      },
    };

    updateLoadingState(checkItem.id, true);
    createCheckItemValueSupportMutation({
      variables: params,
    })
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Check item saved successfully"),
          life: 3000,
        });

        updateLoadingState(checkItem.id, false);
        refetchCheckItemValueData();
      })
      .catch((err) => {
        console.log("err", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });

        updateLoadingState(checkItem.id, false);
      });
  };

  const getUploadDocumentParams = (checkItem: any, itemType: String, docType?: String) => {
    if (itemType === "checkItem") {
      let params = {
        createCheckItemValueInput: {
          inputValue: null,
          checkItemId: checkItem.id,
          checkListValueId: checkListValueId || 0, //todo remove the 0
        },
      };

      createCheckItemValueSupportMutation({
        variables: params,
        fetchPolicy: "network-only",
      })
        .then((res) => {
          setUploadDocumentParams(res?.data?.createCheckItemValue);
          getUploadedDocumentsAndImages(res?.data?.createCheckItemValue?.id, docType || "document");
        })
        .catch((err) => {
          console.log("err", err);
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });

          updateLoadingState(checkItem.id, false);
        });
    } else if (itemType === "checkList") {
      let params = {
        where: {
          AND: [
            {
              SupportTask_ALL: {
                id: taskId, //task id
              },
              ...(selectedScope?.scopeLabel === "Component" && {
                Component_ALL: {
                  id: +selectedScope?.id, //component id
                },
              }),
              ...(selectedScope?.scopeLabel === "FacilityStructure" && {
                FacilityStructure_ALL: {
                  id: +selectedScope?.id, //facilit structure id
                },
              }),
              ...(selectedScope?.scopeLabel === "System" && {
                System_ALL: {
                  id: +selectedScope?.id, //component id
                },
              }),
            },
          ],
        },
      };

      getCheckListValueCred({
        variables: params,
      })
        .then((res) => {
          setUploadDocumentParams(res?.data?.checkListValues[0]);
          getUploadedDocumentsAndImages(res?.data?.checkListValues[0]?.id, docType || "document");
        })
        .catch((err) => {
          console.log("err", err);
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    } else {
      console.log("wrong item type");
    }
  };

  const getUploadedDocumentsAndImages = (checkItemValueId: any, docType: String) => {
    let params = {
      where: {
        id: checkItemValueId,
      },
    };

    refetchGetCheckItemDocs(params)
      .then((res) => {
        if (docType === "document") {
          setSavedFiles(res?.data?.checkItemValues?.[0]?.Document);
        } else if (docType === "image") {
          setSavedFiles(res?.data?.checkItemValues?.[0]?.Image);
        }
      })
      .catch((err) => {
        console.log("err", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const checkItemTemplate = (item: any) => {
    const checkItem = rowDataState?.find((row: any) => row.id === item.id) || item;

    const isEmpty = (val: any): boolean => {
      if (val === undefined || val === null) return true;
      if (typeof val === "string" && val.trim() === "") return true;
      if (val instanceof Date && isNaN(val.getTime())) return true;
      return false;
    };

    const shouldShowValueError = isEmpty(checkItem?.value) && checkItem?.isRequired && isCompletedButtonClicked;
    const shouldShowDocumentError =
      checkItem?.documentRequired &&
      isCompletedButtonClicked &&
      (!checkItem?.documents || checkItem.documents.length === 0);
    const shouldShowImageError =
      checkItem?.photoRequired && isCompletedButtonClicked && (!checkItem?.images || checkItem.images.length === 0);

    return (
      <div
        className="card"
        key={checkItem?.id}
        style={{
          width: "100%",
          // height: "6rem",
          borderLeft: checkItem?.isRequired ? "5px solid rgba(159, 169, 183, 0.6)" : "5px solid rgba(159, 169, 183, 0)",
          minHeight: "6rem",
          maxHeight: "12rem",
          overflowY: "auto",
        }}
      >
        <div className="grid">
          <div className="col-8">
            <div className="grid">
              <div className="col-6">
                <p className="text-l font-semibold">{checkItem?.name}</p>
              </div>
              <div
                className="col-6 text-right"
                style={{ display: "inline-block", position: "relative", marginBottom: "0.5rem" }}
              >
                <Button
                  icon="pi pi-images"
                  text
                  title={t("Upload Image")}
                  size="large"
                  onClick={() => {
                    setUploadDialogShow(true);
                    setOnlyImages(true);
                    getUploadDocumentParams(checkItem, "checkItem", "image");
                    setItemTypeState("checkItem");
                  }}
                  style={{
                    borderLeft: checkItem?.photoRequired ? "2px solid rgba(159, 169, 183, 0.6)" : undefined,
                    maxHeight: "1rem",
                  }}
                />
                <Button
                  icon="pi pi-upload"
                  text
                  title={t("Upload Document")}
                  size="large"
                  onClick={() => {
                    setUploadDialogShow(true);
                    setOnlyImages(false);
                    getUploadDocumentParams(checkItem, "checkItem", "document");
                    setItemTypeState("checkItem");
                  }}
                  style={{
                    borderLeft: checkItem?.documentRequired ? "2px solid rgba(159, 169, 183, 0.6)" : undefined,
                    maxHeight: "1rem",
                  }}
                />
                <Button
                  icon="pi pi-save"
                  text
                  title={t("Save Check Item")}
                  size="large"
                  onClick={() => saveCheckItem(checkItem)}
                  style={{ color: "green", maxHeight: "1rem" }}
                  loading={loadingStates[checkItem.id]}
                  loadingIcon="pi pi-spin pi-spinner"
                  key={checkItem?.id}
                />
              </div>
            </div>
            <p>{checkItem?.description}</p>
          </div>
          <div className="col-4">
            <div className="grid">
              <div className="col-12 h-auto">
                <InputComponent
                  type={checkItem?.inputType}
                  value={checkItem?.value}
                  onChange={(newValue: any) => handleInputChange(item?.index, newValue)}
                  saveItem={() => saveCheckItem(checkItem)}
                  disabled={selectedScope?.status === "Finished"}
                />

                {[
                  shouldShowValueError ? t("This field is required") : null,
                  shouldShowImageError ? t("Image is required") : null,
                  shouldShowDocumentError ? t("Document is required") : null,
                ]
                  .filter(Boolean)
                  .map((error, index) => (
                    <p key={index} className="text-xs" style={{ color: "red", marginBottom: "0.1rem" }}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const items: MenuItem[] = [
    {
      label: t("Upload Document"),
      icon: "pi pi-upload",
      command: () => {
        setUploadDialogShow(true);
        setOnlyImages(false);
        getUploadDocumentParams({}, "checkList");
        setItemTypeState("checkList");
        setCheckListDocType("document");
      },
    },
    {
      label: t("Upload Image"),
      icon: "pi pi-images",
      command: () => {
        setUploadDialogShow(true);
        setOnlyImages(true);
        getUploadDocumentParams({}, "checkList");
        setItemTypeState("checkList");
        setCheckListDocType("image");
      },
    },
    {
      label: t("Save Check List as Incompleted"),
      icon: "pi pi-save",
      command: () => {
        handleFinishChecklist();
        handleFinishChecklist("incompleted"); //todo remove after backend is ready
        setShouldRefecthScopesData && setShouldRefecthScopesData(true);
      },
    },
    {
      label: t("Add Effort to The Checklist"),
      icon: "pi pi-user",
      command: () => {
        setEffortDialogShow(true);
      },
    },
    {
      label: t("Use Resource for The Checklist"),
      icon: "pi pi-briefcase",
      command: () => {
        setResourceDialogShow(true);
      },
    },
    {
      label: t("Request Resource for The Checklist"),
      icon: "pi pi-shopping-cart",
      command: () => {
        setResourceRequestDialogShow(true);
      },
    },
  ];

  return (
    <div style={{ width: "100%" }}>
      <Button
        icon="pi pi-chevron-left"
        rounded
        text
        title={t("Go back to scopes list")}
        size={"large"}
        onClick={() => {
          setIsCheckItemsOpen(false);
          setIsISGmessageConfirmed(false);
          handleClearValue();
          setShouldRefecthScopesData && setShouldRefecthScopesData(true);
        }}
        className="mb-3 pl-0"
      />
      <div className="flex justify-content-end mb-3">
        <SplitButton
          label={t("Complete")}
          icon="pi pi-check"
          onClick={() => {
            handleFinishChecklist();
            setIsISGmessageConfirmed(false);

            setIsCompletedButtonClicked(true);
          }}
          model={items}
          loading={completeChecklistValueLoading}
          severity="success"
          rounded
        />
      </div>
      <DataView value={checkItemsData} itemTemplate={checkItemTemplate} loading={loading} />
      <ImageAndDocumentUpload
        uploadDialogShow={uploadDialogShow}
        setUploadDialogShow={setUploadDialogShow}
        onlyImages={onlyImages}
        uploadDocumentParams={uploadDocumentParams}
        savedFiles={itemTypeState === "checkItem" ? savedFiles : checkListFilesMemorized}
        getCheckItemDocsLoading={getCheckItemDocsLoading}
        onHandleSubmit={() => {
          refetchCheckItemValueData();
        }}
      />
      <EfffortDialog
        effortDialogShow={effortDialogShow}
        setEffortDialogShow={setEffortDialogShow}
        checkListValueId={checkListValueId}
      />
      {/* <SpendResourceDialog
        spendResourceDialogShow={spendResourceDialogShow}
        setSpendResourceDialogShow={setSpendResourceDialogShow}
        checkListValueId={checkListValueId}
      /> */}
      {/* <ResourceRequestActions
        resourceRequestDialogShow={resourceRequestDialogShow}
        setResourceRequestDialogShow={setResourceRequestDialogShow}
        checkListValueId={checkListValueId}
      /> */}
      <ResourceRequestDialog
        resourceRequestDialogShow={resourceRequestDialogShow}
        setResourceRequestDialogShow={setResourceRequestDialogShow}
        checkListValueId={checkListValueId}
      />

      <ResourceDialog
        resourceDialogShow={resourceDialogShow}
        setResourceDialogShow={setResourceDialogShow}
        checkListValueId={checkListValueId}
        taskId={taskId}
      />
    </div>
  );
};
