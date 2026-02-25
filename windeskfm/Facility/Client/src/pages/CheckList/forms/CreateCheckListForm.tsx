import { yupResolver } from "@hookform/resolvers/yup";
//import moment as momentx from "moment";
//import * as momenty from 'moment';
//const moment = require('moment');
import moment from "moment-timezone" 
import { ProgressSpinner } from "primereact/progressspinner";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import * as yup from "yup";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useCreateCheckItemMutation } from "@/graphql/mutations/workorder/checkItem.mutations.hooks";
import { useUpdateCheckListMutation } from "@/graphql/mutations/workorder/checklist.mutation.hooks";
import { useCreateCheckListMutation } from "@/graphql/mutations/workorder/checklist.mutation.hooks";
import { useCreateCheckListCheckItemRelationMutation } from "@/graphql/mutations/workorder/checklist.mutation.hooks";
import { useCreateRegulationMutation } from "@/graphql/mutations/workorder/checklist.mutation.hooks";
import { useCopy_ChecklistMutation } from "@/graphql/mutations/workorder/copyChecklist.hooks";
import useToast from "@/hooks/useToast";
import { CheckItemTable } from "../components/CheckItemTable";
import ChecklistTab from "./ChecklistTab";
import "./CreateCheckListForm.scss";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  addDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  editDia: boolean;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  checkListRefetch: () => void;
  selectedUpdateChecklist: any;
  setSelectedUpdateDataChecklist: React.Dispatch<React.SetStateAction<any>>;
  cloneDia: any;
  setCloneDia: React.Dispatch<React.SetStateAction<boolean>>;
  selectedCloneDataChecklist: any;
  setSelectedCloneDataChecklist: React.Dispatch<React.SetStateAction<any>>;
}

export function isValidDateTime(dateTimeString: string) {
  const regex =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[\+\-]\d{2}:\d{2})?$/;
  if (!regex.test(dateTimeString)) {
    return false;
  }
  const date = new Date(dateTimeString);
  return !isNaN(date.getTime());
}
export function convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZone(obj: any) {
   console.log("*******************************************************************2222222222222222",obj)
  if (typeof obj === "object" && obj !== null) {
    if (Array.isArray(obj)) {
      obj.forEach((item) => {
          convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZone(item);
      })    
    } else {
      for (let key in obj) {
        if (isValidDateTime(obj[key].toString())) {
            obj[key] = moment.tz((obj[key].toString()),"UTC").tz(Intl.DateTimeFormat().resolvedOptions().timeZone, false).toISOString(true);
        }
      }
    }
  }
  
}


const CreateCheckListForm = ({
  submitted,
  setSubmitted,
  addDia,
  setAddDia,
  editDia,
  setEditDia,
  checkListRefetch,
  selectedUpdateChecklist,
  setSelectedUpdateDataChecklist,
  cloneDia,
  setCloneDia,
  selectedCloneDataChecklist,
  setSelectedCloneDataChecklist,
}: Params) => {
  const { type: checkListType } = useParams();
  const [newItems, setNewItems] = useState<any>([]);
  const [OHSMessages, setOHSMessages] = useState<any>([]);
  const [selectedTimeType, setSelectedTimeType] = useState("hour");
  const [selectedStatus, setSelectedStatus] = useState(true);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);



  
  convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZone(selectedUpdateChecklist);
 

  const [data, setData] = useState<any>(selectedUpdateChecklist);


  const [checkItemOrderArray, setCheckItemOrderArray] = useState<String[]>([]);

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(256, t("This field accepts max 256 characters")),
    estimatedTime: yup
      .number()
      .typeError(t("Estimated Time must be a number"))
      .required(t("This field is required"))
      .moreThan(-1, t("This field accepts min 0"))
      .transform((_, val) => (val !== "" ? Number(val) : null)),
    validityStatus: yup
      .date()
      .nullable()
      .transform((curr, orig) => (orig === "" ? null : curr))
      .required(t("This field is required")),
    versionNo: yup
      .string()
      .nullable()
      .transform((curr, orig) => (orig === "" ? null : curr))
      .required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });



  const [createCheckListMutation, { loading: createCheckListLoading, error: createCheckListError }] = useCreateCheckListMutation({
    variables: {
      createCheckListInput: {
        name: null,
        description: null,
        tag: null,
        estimatedTime: null,
        timeType: null,
      },
    },
  });

  const [updateCheckListMutation, { loading: updateCheckListLoading, error: updateCheckListError }] =
    useUpdateCheckListMutation({
      variables: {
        updateCheckListInput: {
          id: null,
          payload: {
            name: null,
            description: null,
            tag: null,
          },
        },
      },
    });

  const [createRegulationMutation, { loading: createRegulationLoading, error: createRegulationError }] =
    useCreateRegulationMutation();

  const [createCheckItemMutation, { loading: createCheckItemLoading, error: createCheckItemError }] =
    useCreateCheckItemMutation();

  const [
    createCheckListCheckItemRelationMutation,
    { loading: checkListCheckItemRelationLoading, error: checkListCheckItemRelationError },
  ] = useCreateCheckListCheckItemRelationMutation();

  useEffect(() => {
    if (addDia === true) {
      reset({
        name: "",
        description: "",
        estimatedTime: "",
        timeType: "",
        validityStatus: "",
        versionNo: "",
        isActive: "",
      });
      setSelectedUpdateDataChecklist(null);
    }
  }, [addDia]);


  const onSubmit = async (data: any) => {
    let newOHSMessage: any = {};

    let orjinalNewOHSMessage = await OHSMessages.map((item: any) => {
      return {
        name: item?.name,
        description: item?.description,
      };
    });

    let newCheckItems: any = {};

    let orjinalNewItems = newItems.map((item: any) => {
      return {
        name: item?.name,
        description: item?.description,
        inputType: item?.inputType,
        isRequired: item?.isRequired,
        documentRequired: item?.documentRequired,
        photoRequired: item?.photoRequired,
        sortUUID: item?.sortUUID,
      };
    });

    if (addDia === true || cloneDia === true) {
      let newChecklist: any = {};

      newChecklist = {
        createCheckListInput: {
          name: data?.name,
          description: data?.description,
          estimatedTime: `${data?.estimatedTime}`,
          timeType: selectedTimeType,
          validityStatus: moment(data?.validityStatus).toISOString(true),
          //validityStatus: moment(new Date(data?.validityStatus)).toISOString(true),
          versionNo: `${data?.versionNo}`, // Convert to string
          isActive: selectedStatus,
          checkListType: checkListType,
          checkItemOrder: checkItemOrderArray,
        },
      };

  
      setLoading(true);
      createCheckListMutation({ variables: newChecklist })
        .then((reschecklist) => {
          newOHSMessage = {
            createRegulationInput: {
              checkListId: reschecklist?.data?.createCheckList?.id?.toString(),
              labels: ["CheckList"],
              regulations: [
                {
                  name: orjinalNewOHSMessage[0]?.name,
                  description: orjinalNewOHSMessage[0]?.description,
                },
              ],
            },
          };

          // Eğer regulations boş ise
          if (
            !newOHSMessage.createRegulationInput.regulations[0].name ||
            !newOHSMessage.createRegulationInput.regulations[0].description
          ) {
            newOHSMessage.createRegulationInput.regulations = []; // regulations: [] olarak ayarla
          }

          createRegulationMutation({ variables: newOHSMessage })
            .then((resOHSMessage) => {
              newCheckItems = {
                createCheckItemInput: {
                  checkListId: reschecklist?.data?.createCheckList?.id?.toString(),
                  checkItems: orjinalNewItems,
                },
              };

              createCheckItemMutation({ variables: newCheckItems })
                .then((resCheckItem) => {
                  setLoading(false);
                  setAddDia(false);
                  setCloneDia(false); //
                  checkListRefetch();

                  toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("Checklist Created"),
                    life: 3000,
                  });
                })
                .catch((error) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: error.response ? error.response.data.message : error.message,
                  });
                });
            })
            .catch((error) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: error.response ? error.response.data.message : error.message,
              });
            });
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    } else {
      let updateChecklist: any = {};


      updateChecklist = {
        name: data?.name,
        description: data?.description,
        estimatedTime: "" + data?.estimatedTime, // Ensure estimatedTime is a string        timeType: selectedTimeType,
        validityStatus: moment(data?.validityStatus).toISOString(true),   //update için post edilen tarih alanları bu fonksiyodan geçirilmeli
        versionNo: data?.versionNo,
        isActive: selectedStatus,
        checkListType: checkListType,
        checkItemOrder: checkItemOrderArray,
      };

    
      let params: any = {};

      params = {
        updateCheckListInput: {
          id: selectedUpdateChecklist?.id.toString(),
          payload: updateChecklist,
        },
      };

      let newCheckItems: any = {};

      setLoading(true); //todo remove this loading state, use querie's loading states instead
      updateCheckListMutation({ variables: params })
        .then((reschecklist) => {
          if (newItems.length > 0) {
            newCheckItems = {
              createCheckItemInput: {
                checkListId: selectedUpdateChecklist?.id.toString(),
                checkItems: orjinalNewItems,
              },
            };

            createCheckItemMutation({ variables: newCheckItems })
              .then((resCheckItem) => {
                setLoading(false);
                setEditDia(false);
                checkListRefetch();

                toast?.current?.show({
                  severity: "success",
                  summary: t("Successful"),
                  detail: t("Checklist Updated"),
                  life: 3000,
                });

                newOHSMessage = {
                  createRegulationInput: {
                    checkListId: selectedUpdateChecklist?.id.toString(),
                    labels: ["CheckList"],
                    regulations: [
                      {
                        name: orjinalNewOHSMessage[0]?.name,
                        description: orjinalNewOHSMessage[0]?.description,
                      },
                    ],
                  },
                };

                if (orjinalNewOHSMessage.length > 0) {
                  createRegulationMutation({ variables: newOHSMessage })
                    .then((res) => {})
                    .catch((error) => {
                      toast?.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: error.response ? error.response.data.message : error.message,
                      });
                    });
                }
              })
              .catch((error) => {
                toast?.current?.show({
                  severity: "error",
                  summary: t("Error"),
                  detail: error.response ? error.response.data.message : error.message,
                });
              });
          } else {
            newOHSMessage = {
              createRegulationInput: {
                checkListId: selectedUpdateChecklist?.id.toString(),
                labels: ["CheckList"],
                regulations: [
                  {
                    name: orjinalNewOHSMessage[0]?.name,
                    description: orjinalNewOHSMessage[0]?.description,
                  },
                ],
              },
            };

            if (orjinalNewOHSMessage.length > 0) {
              createRegulationMutation({ variables: newOHSMessage })
                .then((res) => {})
                .catch((error) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: error.response ? error.response.data.message : error.message,
                  });
                });
            }
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("Checklist Updated"),
              life: 3000,
            });
            setLoading(false);
            setEditDia(false);
            checkListRefetch();
          }
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    }
  };

  const [copyChecklistMutation, { data: copyChecklistData, loading: copyChecklistLoading, error: copyChecklistError }] =
    useCopy_ChecklistMutation({
      variables: {
        copyChecklistInput: selectedCloneDataChecklist?.id,
      },
    });


  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">
              {editDia ? t("Edit Check List") : addDia && t("Add Check List")}
            </span>
          </div>
        )}
        show={addDia === true ? addDia : editDia === true ? editDia : false}
        setShow={addDia ? setAddDia : setEditDia}
        dialogStyle={{ width: "74rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={createCheckListLoading || updateCheckListLoading || createRegulationLoading || createCheckItemLoading }
      >
        <TabView className="checklist" renderActiveOnly={false}>
          <TabPanel header={t("Summary2")}>
            {loading === false ? (
              <ChecklistTab
                addDia={addDia}
                register={register}
                errors={errors}
                control={control}
                setValue={setValue}
                reset={reset}
                selectedUpdateChecklist={selectedUpdateChecklist}
                selectedTimeType={selectedTimeType}
                setSelectedTimeType={setSelectedTimeType}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
                OHSMessages={OHSMessages}
                setOHSMessages={setOHSMessages}
              />
            ) : (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            )}
          </TabPanel>
          <TabPanel header={t("Check Items")}>
            {loading === false ? (
              <CheckItemTable
                submitted={submitted}
                setSubmitted={setSubmitted}
                checkListRefetch={checkListRefetch}
                newItems={newItems}
                setNewItems={setNewItems}
                selectedUpdateChecklist={selectedUpdateChecklist}
                checkItemOrderArray={checkItemOrderArray}
                setCheckItemOrderArray={setCheckItemOrderArray}
                addCheckListDia={addDia}
                editCheckListDia={editDia}
              />
            ) : (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            )}
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
      {/* //! Cloning ------------------------------------------------ */}
      {cloneDia ? (
        copyChecklistMutation()
      ) : (
        <SignumGeneralDialog
          title={() => (
            <div className="flex" style={{ paddingBottom: "1.5rem" }}>
              <span className="task-header-title mt-2">{t("Clone Check List")}</span>
            </div>
          )}
          show={cloneDia}
          setShow={setCloneDia}
          dialogStyle={{ width: "74rem" }}
          handleSubmit={() => {
            handleSubmit(onSubmit)();
          }}
          submitButtonLoading={loading}
        >
          <TabView className="checklist" renderActiveOnly={false}>
            <TabPanel header={t("Summary2")}>
              {loading === false ? (
                <ChecklistTab
                  addDia={addDia}
                  register={register}
                  errors={errors}
                  control={control}
                  setValue={setValue}
                  reset={reset}
                  selectedUpdateChecklist={selectedCloneDataChecklist}
                  selectedTimeType={selectedTimeType}
                  setSelectedTimeType={setSelectedTimeType}
                  selectedStatus={selectedStatus}
                  setSelectedStatus={setSelectedStatus}
                  OHSMessages={OHSMessages}
                  setOHSMessages={setOHSMessages}
                />
              ) : (
                <div className="form-spinner h-auto">
                  <ProgressSpinner />
                </div>
              )}
            </TabPanel>
            <TabPanel header={t("Check Items")}>
              {loading === false ? (
                <CheckItemTable
                  submitted={submitted}
                  setSubmitted={setSubmitted}
                  checkListRefetch={checkListRefetch}
                  newItems={newItems}
                  setNewItems={setNewItems}
                  selectedUpdateChecklist={selectedCloneDataChecklist}
                  checkItemOrderArray={checkItemOrderArray}
                  setCheckItemOrderArray={setCheckItemOrderArray}
                  addCheckListDia={addDia}
                  editCheckListDia={editDia}
                />
              ) : (
                <div className="form-spinner h-auto">
                  <ProgressSpinner />
                </div>
              )}
            </TabPanel>
          </TabView>
        </SignumGeneralDialog>
      )}
    </form>
  );
};

export default CreateCheckListForm;
