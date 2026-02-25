import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";
import { DataView } from "primereact/dataview";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useUpdateCheckListMutation } from "../../../graphql/mutations/workorder/checklist.mutation.hooks";
import { useHasRegulationsLazyQuery } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import ComponentService from "../../../services/components";
import FacilityStructureService from "../../../services/facilitystructure";

interface Params {
  selectedUpdateData: any;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  realm: string;
  tag: string[];
  formTypeId?: string;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  email?: string;
  selectable?: boolean;
  nodeType?: string;
}

const RegulationForm = ({
  selectedUpdateData,
}: // selectedData
Params) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [selectedNode, setSelectedNode] = useState<any>();
  const [showCreateRegulationForm, setShowCreateRegulationForm] = useState(false);
  const [checklistRegulation, setChecklistRegulation] = useState<any>([]);

  const [data, setData] = useState<any>({});

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    description: yup
      .string()
      .required(t("This field is required"))
      .max(256, t("This field accepts max 256 characters")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  // const [createCheckListRegulationRelationMutation, { loading: regulationLoading, error: regulationError }] =
  //   useCreateCheckListRegulationRelationMutation();

  const [
    getChecklistRegulation,
    {
      data: checklistRegulationData,
      loading: checklistRegulationLoading,
      error: checklistRegulationError,
      refetch: checklistRegulationRefetch,
    },
  ] = useHasRegulationsLazyQuery({
    fetchPolicy: "no-cache",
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

  // const [
  //   deleteCheckListRegulationRelationMutation,
  //   { loading: deleteCheckListRegulationLoading, error: deleteCheckListRegulationError },
  // ] = useDeleteCheckListRegulationRelationMutation();

  // useDeleteCheckListCheckItemRelationMutation({
  //   variables: {
  //     deleteCheckItemRelationInput: {
  //       id: null,
  //       labels: null,
  //       checkItems: [
  //         {
  //           id: null,
  //           labels: null,
  //         },
  //       ],
  //     },
  //   },
  // });

  const handleGetChecklistRegulation = () => {
    getChecklistRegulation({
      variables: {
        where: {
          key: selectedUpdateData.key,
        },

        // hasRegulationsConnectionWhere2: {
        //   edge: {
        //     isDeleted: false,
        //   },
        // },
      },
    })
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
        console.log("res", res);
        let tempRegulation: any = [];
        res.data.checkLists.map((checkList: any) => {
          checkList.parentOfCheckList.map((parent: any) => {
            parent.hasRegulationsConnection.edges.map((edge: any) => {
              tempRegulation.push(edge.node);
            });
          });
        });
        setChecklistRegulation(tempRegulation);
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    handleGetChecklistRegulation();
  }, []);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "createdBy") {
          setValue(key, +data[key]);
        } else if (key === "space") {
          setValue(key, { id: +data[key].identifier, label: +data[key].label });
          //start here
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    setLoading(true);
    ComponentService.nodeInfo(selectedNodeId)
      .then(async (res) => {
        console.log(res.data);
        let temp = {};

        let nodeParameters: any = {};
        nodeParameters = {
          label: [res.data.properties.structure.label[0]],
          identifier: res.data.properties.structure.identifier.toString(),
        };

        await FacilityStructureService.nodeInfoById(nodeParameters).then((res4) => {
          res.data.properties.spaceKey = res4.data.properties.key;
          temp = res.data.properties;
          console.log("res4", res4);

          setSelectedNode(res4.data);
        });

        setData(temp);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  // const renderFooterEdit = () => {
  //   return (
  //     <div id="ClientComponentFormFooterEditBox">
  //       <Button
  //         id="ClientComponentFormFooterEditCancelBtn"
  //         label={t("Cancel")}
  //         icon="pi pi-times"
  //         onClick={() => {}}
  //         className="p-button-text"
  //       />
  //       <Button
  //         label={t("Save")}
  //         icon="pi pi-check"
  //         id="ClientComponentFormFooterEditSaveBtn"
  //         // onClick={() => setSubmitted(true)}
  //         autoFocus
  //       />
  //     </div>
  //   );
  // };

  const deleteChecklistRegulation = (checklistRegulation: any) => {
    console.log("checkItem", checklistRegulation);

    const accept = () => {
      let params = [
        {
          id: checklistRegulation.id,
          labels: checklistRegulation.labels,
        },
      ];

      let deleteItems: any = {};

      deleteItems = {
        deleteRegulationRelationInput: {
          id: selectedUpdateData.id,
          labels: selectedUpdateData.labels,
          regulations: params,
        },
      };

      setLoading(true);
      // deleteCheckListRegulationRelationMutation({ variables: deleteItems })
      //   .then((res) => {
      //     if (res?.errors) {
      //       throw res.errors;
      //     }
      //     toast?.current?.show({
      //       severity: "success",
      //       summary: t("Successful"),
      //       detail: t("Regulation Deleted"),
      //       life: 3000,
      //     });
      //     setLoading(false);
      //     handleGetChecklistRegulation();
      //   })
      //   .catch((error) => {
      //     toast?.current?.show({
      //       severity: "error",
      //       summary: t("Error"),
      //       detail: error.response ? error.response.data.message : error.message,
      //     });
      //   });
    };
    confirmDialog({
      message: t("Are you sure you want to delete this regulation?"),
      header: t("Confirm"),
      icon: "pi pi-exclamation-triangle",
      accept,
    });
  };

  const onSubmit = async (data: any) => {
    let newNode: any = {};

    newNode = {
      createRegulationRelationInput: {
        id: selectedUpdateData.id,
        labels: selectedUpdateData.labels,
        regulations: {
          name: data?.name,
          description: data?.description,
        },
      },
    };

    setLoading(true);
    // createCheckListRegulationRelationMutation({ variables: newNode })
    //   .then((res) => {
    //     if (res?.errors) {
    //       throw res.errors;
    //     }
    //     toast?.current?.show({
    //       severity: "success",
    //       summary: t("Successful"),
    //       detail: t("Regulation Created"),
    //       life: 3000,
    //     });
    //     setLoading(false);
    //     setShowCreateRegulationForm(false);
    //     handleGetChecklistRegulation();
    //   })
    //   .catch((error) => {
    //     toast?.current?.show({
    //       severity: "error",
    //       summary: t("Error"),
    //       detail: error.response ? error.response.data.message : error.message,
    //     });
    //   });
  };

  const renderFooterRegulation = () => {
    return (
      <div id="ClientComponentFormFooterEditBox">
        <Button
          label={t("Save")}
          icon="pi pi-check"
          id="ClientComponentFormFooterEditSaveBtn"
          onClick={() => {
            handleSubmit(onSubmit)();
          }}
          autoFocus
        />
      </div>
    );
  };

  const itemTemplate = (checklistRegulation: any) => {
    console.log("checkItem", checklistRegulation);

    return (
      <div className="col-12">
        {/* <div className="flex justify-content-between flex-wrap">
          <h5 className="required" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
            {t("Name")}
          </h5>
          <div className="flex align-items-center justify-content-center text-xl font-bold text-900">
            {checklistRegulation.name}
          </div>
          <div className="flex align-items-center justify-content-center">
            <Button
              icon="pi pi-times"
              className="p-button-text p-button-danger p-button-sm p-button-rounded"
              onClick={() => deleteCheckItem(checklistRegulation)}
            ></Button>
          </div>
        </div> */}
        <div>
          <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
            {t("Name")}
          </h5>
          <div className="text-xl">{checklistRegulation.name}</div>
        </div>
        <div className="mt-4">
          <h5 style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
            {t("Description")}
          </h5>
          <div className="text-xl">{checklistRegulation.description}</div>
        </div>
        <div className="mt-4">
          <Button
            label="Delete Regulation"
            icon="pi pi-times"
            className="p-button-text p-button-danger p-button-lg p-mr-2"
            onClick={() => deleteChecklistRegulation(checklistRegulation)}
          ></Button>
        </div>
      </div>
    );
  };

  return (
    <>
      {checklistRegulation.length < 1 && (
        <div className="mt-4">
          <Button
            label={t("Add Regulation")}
            className="p-button-text p-button-info p-button-lg p-mr-2"
            icon="pi pi-plus"
            id="ClientComponentFormFooterEditSaveBtn"
            onClick={() => setShowCreateRegulationForm(true)}
            autoFocus
          />
        </div>
      )}
      <div className="field col-12 md:col-12 mt-2">
        <h5>{t("Checklist Regulation")}</h5>
        <DataView
          value={checklistRegulation}
          itemTemplate={itemTemplate}
          layout="list"
          emptyMessage={t("No Regulation for this Checklist")}
        />
      </div>
      <Dialog
        header={t("Add Checklist Regulation")}
        visible={showCreateRegulationForm}
        style={{ width: "30vw" }}
        footer={renderFooterRegulation}
        onHide={() => {
          setShowCreateRegulationForm(false);
        }}
      >
        <form id="ClientComponentForm">
          {loading === false ? (
            <div className="formgrid grid" id="ClientComponentFormGrid">
              <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
                <h5 className="required" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
                  {t("Name")}
                </h5>
                <InputText
                  id="ClientComponentFormNameInputText"
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                />
                <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                  {errors.name?.message}
                </p>
              </div>

              <div className="field col-12 md:col-12" id="ClientComponentFormDescriptionBox">
                <h5 className="required" style={{ marginBottom: "0.5em" }} id="ClientComponentFormDescriptionTitle">
                  {t("Description")}
                </h5>
                <InputTextarea
                  id="ClientComponentFormDescriptionInputText"
                  autoComplete="off"
                  {...register("description")}
                  style={{ width: "100%" }}
                  defaultValue={data?.description || ""}
                />
                <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
                  {errors.description?.message}
                </p>
              </div>
            </div>
          ) : (
            <div className="form-spinner h-auto">
              <ProgressSpinner />
            </div>
          )}
        </form>
      </Dialog>
    </>
  );
};

export default RegulationForm;
