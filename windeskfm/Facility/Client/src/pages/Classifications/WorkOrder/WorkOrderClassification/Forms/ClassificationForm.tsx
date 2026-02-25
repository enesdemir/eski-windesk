import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox } from "primereact/checkbox";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useAppSelector } from "../../../../../app/hook";
import useToast from "../../../../../hooks/useToast";
import WorkorderClassificationService from "../../../../../services/workorderclassifications";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect, MultiSelectChangeEvent } from "primereact/multiselect";
import { ID_CARD_MANAGEMENT_FEATURES, IssueRequestTypeCategory, IssueRequestTypeFeatures } from "@/Enums/Workorder/workorder.enum";
import CustomRequestTypeFirstLevel from "@/components/RequestTypes/RequestTypeFirstLevel";
import CustomIssueRequestTypeFirstLevel from "@/components/RequestTypes/RequestTypeFirstLevel";
import { useGetIssueRequestTypesOfIssueRootCauseQuery } from "@/graphql/queries/workorder/workSpaces.classification.queries.general.hooks";
import { use } from "i18next";
import { current } from "@reduxjs/toolkit";
import CustomWorkOrderTreeClassification from "@/components/CustomWorkOrderTreeClassification/CustomWorkOrderTreeClassification";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  editDia: boolean;
  getClassification: any;
  RollBack: any;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  contactData: Node[];
  labels: string[];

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
  category?: string;
  isHelpDeskRootCause?: boolean;

}

const ClassificationForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  editDia,
  getClassification,
  RollBack,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  contactData,
  labels
 

}: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const [realm, setRealm] = useState(auth.auth.realm);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [isActive, setIsActive] = useState<boolean>(true);
  const language = useAppSelector((state) => state.language.language);
  const [codeShow, setCodeShow] = useState(true);
  const [labelName, setLabelName] = useState<string>("");
  const [selectedIssueRequestTypes, setSelectedIssueRequestTypes] = useState<Node[]>([]);
  const [classificationCode, setClassificationCode] = useState<string>("");
  const [isMainRootCauseNodeRoot, setIsMainRootCauseNodeRoot] = useState(false);
  const [isHelpDeskRootCause, setIsHelpDeskRootCause] = useState<boolean>(true);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
   const [codeReplacementRequestType, setCodeReplacementRequestType] = useState("");
    const [replacementRequestTypeKey, setReplacementRequestTypeKey] = useState("");

  const isRequestTypeWithFeatures =
    labels?.some(label => label?.startsWith("IssueRequestType") || label?.startsWith("AdditionalSupportRequestType") )

  

  const [data, setData] = useState<any>();

  const schema = yup.object({
    code: yup.string().when({
      is: () => codeShow,
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string().notRequired(),
    }),
    name: yup.string().required(t("This field is required")),
    labelName: yup.string().required(t("This field is required")),
  });

  const issueRequestTypeCategoryOptions = Object.values(IssueRequestTypeCategory).map((value) => ({
    label: t(value.toString()),
    value: value.toString(),
  }));

  const requestTypeWithFeaturesOptions = Object.values(IssueRequestTypeFeatures).map((value) => ({
    label: t(value.toString()),
    value: value.toString(),
  }));

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      siteName: realm,
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    if (isUpdate) {
      getNodeInfoForUpdate(selectedNodeKey);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  const getNodeInfoForUpdate = (selectedNodeKey: string) => {
    WorkorderClassificationService.nodeInfo(selectedNodeKey, labels)
      .then(async (res) => { 
        if (res.data.properties.code !== undefined) {
          setClassificationCode(res.data.properties.code);
          setCodeShow(true);
        } else {
          setCodeShow(false);
        }
        setData(res.data.properties);
        setIsActive(res.data.properties.isActive);
        setIsHelpDeskRootCause(res.data.properties.isHelpDeskRootCause);
        setLabelName(res?.data?.labels?.[0] != 'Penalty' ? res?.data?.labels?.[0] : res?.data?.labels?.[1] );
        if (res.data.properties.featureList && isRequestTypeWithFeatures) {
          setSelectedFeatures(Array.from(new Set(res.data.properties.featureList)));
        }
        if (res.data.properties?.replacementIssueRequestType) {
           setCodeReplacementRequestType(res.data.properties?.replacementIssueRequestType?.code);
           setReplacementRequestTypeKey(res.data.properties?.replacementIssueRequestType?.key)
        }
       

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

        const parentRootCauseWhere = language == 'tr' ? "parentOfTrConnectionWhere2" : language == 'en' ? "parentOfEnConnectionWhere2" : "parentOfArConnectionWhere2";
        const parentRootCauseConnection =  language == 'tr' ? "parentOfTrConnection" : language == 'en' ? "parentOfEnConnection" : "parentOfArConnection";
        const {
          data: selectedIssueRequestTypesData,
          loading,
          error,
        }: any
        = useGetIssueRequestTypesOfIssueRootCauseQuery({
          skip: !(editDia && labels?.includes("RootCause")),
          variables: {
            where: {
              isCanceled: false,
              isDeleted: false,
              language,
              code:classificationCode
            },
            issueRequestTypesConnectionWhere2: {
              edge: {
                isCanceled: false,
                isDeleted: false
              },
              node: {
                isDeleted: false,
                isCanceled: false,
                language
              }
            },
            [parentRootCauseWhere]: {
              edge: {
                isCanceled: false,
                isDeleted: false
              },
              node: {
                isDeleted: false,
                isCanceled: false,
              }
            }
          }
          
        });

 

    useEffect(() => {
     if (editDia && selectedIssueRequestTypesData?.rootCauses?.[0][parentRootCauseConnection]?.edges?.length > 0) {
        setIsMainRootCauseNodeRoot(true);
        if (labels?.includes("RootCause") && selectedIssueRequestTypesData?.rootCauses?.[0]?.issueRequestTypesConnection?.edges?.length > 0 ) {
          const selectedIssueRequestTypes = selectedIssueRequestTypesData?.rootCauses?.[0]?.issueRequestTypesConnection?.edges?.map((item:any) => {
            return item?.node?.code
            
          })
          setSelectedIssueRequestTypes(selectedIssueRequestTypes);
        } 
      }   
  }, [selectedIssueRequestTypesData,editDia,labels ]);


  






  const onSubmit = (data: any) => {



    if (editDia === false) {
      let newNode: any = {};
      WorkorderClassificationService.nodeInfo(selectedNodeKey, labels)
        .then((res) => {
          if (res.data.labels[0] === "Classification") {
            newNode = {
              parentId: res.data.id,
              name: data?.name,
              category: data?.category,
              code: data?.code,
              tag: data?.tag,
              description: data?.description,
              labelName: `${data?.labelName}_${language}`,
              // labels: [`${data?.name.replaceAll(" ", "")}_${language}`],
              realm: realm,
              isRoot: true,
              ...(isRequestTypeWithFeatures && {
                featureList: Array.from(new Set(selectedFeatures)),
              }),
            };
          } else {
            newNode = {
                parentId: res.data.id,
                name: data?.name,
                category: data?.category,
                code: data?.code,
                tag: data?.tag,
                description: data?.description,
                // labels: [res.data.labels[0]],
                labelName: data?.labelName,
                ...(isRequestTypeWithFeatures && {
                  featureList: Array.from(new Set(selectedFeatures)),
                }),
                ...((labels?.includes("RootCause") ||
                labels?.includes("RootCause_tr") ||
                labels?.includes("RootCause_en") ||
                labels?.includes("RootCause_ar")) && {
                issueRequestType: data?.issueRequestType,
                isHelpDeskRootCause: isHelpDeskRootCause,

              }),
               ...((isRequestTypeWithFeatures) && {
                proposalName: data?.proposalName
              }),

            };
          }

          WorkorderClassificationService.create(newNode)
            .then((res) => {
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Classification Created"),
                life: 3000,
              });

              // getClassification(res.data.properties.key);
              if (res.data.properties.isRoot === true) {
                getClassification();
              } else {
                RollBack(res.data.properties.key);
              }
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 2000,
              });
              getClassification();
            });
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
      setAddDia(false);
    } else {
      let updateNode: any = {};
      WorkorderClassificationService.nodeInfo(selectedNodeKey, labels)
        .then((res) => {
          if (res.data.properties.isRoot === true) {
            updateNode = {
              name: data?.name,
              category: data?.category,
              code: data?.code || undefined,
              tag: data?.tag,
              description: data?.description,
              labels: [`${data?.labelName}`],
              realm: realm,
              isRoot: true,
              isActive: isActive,
              labelName: `${data?.labelName}`,
              ...(isRequestTypeWithFeatures && {
                featureList: Array.from(new Set(selectedFeatures)),
              }),
            };
          } else {
            updateNode = {
              name: data?.name,
              category: data?.category,
              code: data?.code || undefined,
              tag: data?.tag,
              description: data?.description,
              labels: [`${data?.labelName}`],
              isActive: isActive,
              labelName: `${data?.labelName}`,
              ...(isRequestTypeWithFeatures && {
                featureList: Array.from(new Set(selectedFeatures)),
              }),
              ...(labels?.includes("RootCause") && { issueRequestType: data?.issueRequestType}),
              ...(labels?.includes("RootCause") && { isHelpDeskRootCause: isHelpDeskRootCause}),

               ...((isRequestTypeWithFeatures) && {
                proposalName: data?.proposalName
              }),
             
            };
          }

          WorkorderClassificationService.update(res.data.id, updateNode, labels)
            .then(async (res) => {
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Classification Updated"),
                life: 3000,
              });
              // if (isActive) {
              //   await WorkorderClassificationService.setActive(res.data.properties.code, res.data.labels[0]);
              // } else {
              //   await WorkorderClassificationService.setPassive(res.data.properties.code, res.data.labels[0]);
              // }
              if (res.data.properties.isRoot === true) {
                getClassification();
              } else {
                RollBack();
              }
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 2000,
              });
            });
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
        });
      setEditDia(false);
    }
  };

  if (editDia && !data) {
    return null;
  }


  return (
    <form id="ClassificationForm">
      <div className="formgrid grid" id="ClassificationFormGrid">
       
        
       
          <div className="field col-12 md:col-12" id="LabelNameBox">
            <h5 style={{ marginBottom: "0.5em" }} id="LabelNameTitle">
              {t("LabelName")}
            </h5>
            <InputText
              id="LabelNameText"
              className="required"
              autoComplete="off"
              {...register("labelName")}
              style={{ width: "100%" }}
              defaultValue= {editDia ? labelName : !labels?.[0] ? "": labels?.[0]?.split("_")?.length > 1 ? labels?.[0]?.split("_")?.[0] : labels?.[0]}
              disabled={editDia ? true: !labels?.[0] ? false : true }
            />
            <p style={{ color: "red" }} id="labelNameErrorMsg">
              {errors.labelName?.message}
            </p>
          </div>
       


        {codeShow === true ? (
          <div className="field col-12 md:col-12" id="CodeBox">
            <h5 style={{ marginBottom: "0.5em" }} id="CodeTitle">
              {t("Code")}
            </h5>
            <InputText
              id="CodeInputText"
              className="required"
              autoComplete="off"
              {...register("code")}
              style={{ width: "100%" }}
              defaultValue={data?.code || ""}
               disabled={editDia ? true: false }
            />
            <p style={{ color: "red" }} id="CodeErrorMsg">
              {errors.code?.message}
            </p>
          </div>
        ) : null}

        {/* <div className="field col-12 md:col-12">
          <h5 style={{ marginBottom: "0.5em" }}>{t("Code")}</h5>
          <InputText
            autoComplete="off"
            {...register("code")}
            style={{ width: '100%' }}
            defaultValue={data?.code || ""}
          />
          <p style={{ color: "red" }}>{errors.code?.message}</p>
        </div> */}

        <div className="field col-12 md:col-12" id="NameBox">
          <h5 style={{ marginBottom: "0.5em" }} id="NameTitle">
            {t("Name")}
          </h5>
          <InputText
            id="NameInputText"
            className="required"
            autoComplete="off"
            {...register("name")}
            style={{ width: "100%" }}
            defaultValue={data?.name || ""}
          />
          <p style={{ color: "red" }} id="NameErrorMsg">
            {errors.name?.message}
          </p>
        </div>

        {isRequestTypeWithFeatures ? (
          <div className="field col-12 md:col-12" id="IssueRequestTypeCategoryBox">
            <h5 className="mb-2" id="IssueRequestTypeCategoryTitle">
              {t("Issue Request Type Category")}
            </h5>

              <Controller
                defaultValue={data?.category || ""}
                name="category"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    value={field.value}
                    options={issueRequestTypeCategoryOptions}
                    optionLabel="label"
                    optionValue="value"
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    placeholder={t("Select a category")}
                    style={{ width: "100%" }}
                    emptyMessage={t("No Data Found")}
                    required = {true}
                  />
                )}
              />

            {errors.category?.message && (
              <p className="text-red-500 mt-1" id="CategoryErrorMsg">
                {errors.category.message}
              </p>
            )}
          </div>
        ) : null}


       
    <div className="field col-12 md:col-12" id="ReplacementIssueRequestTypeBox">
    <h5 style={{ marginBottom: "0.5em" }} id="ReplacementIssueRequestTypeTitle">
      {t("Replacement Request Type")}
    </h5>   
    
        <CustomWorkOrderTreeClassification
          fieldLabel=""
          name="proposalName"
          placeholder={t("Replacement Request Type")}
          data={replacementRequestTypeKey}
          control={control}
          errors={errors}
          classificationLabel="IssueRequestType"
          className="required text-sm font-medium line-height-1"
          setCode={setCodeReplacementRequestType}
          onlyLeafSelect={true}
          // disabled={!isClosedTask && taskData?.currentState?.isRequestTypeEditable && taskData?.assignedUser  &&
          //    taskData?.assignedUser?.referenceId === auth?.auth?.id ? false : true}
        />
      
     </div>
 

        {isRequestTypeWithFeatures && (
        <div className="field col-12 md:col-12" id="IssueRequestTypeFeaturesBox">
          <h5 style={{ marginBottom: "0.5em" }} id="IssueRequestTypeFeaturesTitle">
            {t("Issue Request Type Features")}
          </h5>
          <Controller
            defaultValue={selectedFeatures}
            name="featureList"
            control={control}
            render={({ field }) => (
              <MultiSelect
                id="IssueRequestTypeFeaturesMultiSelect"
                value={selectedFeatures}
                options={requestTypeWithFeaturesOptions}
                optionLabel="label"
                optionValue="value"
                onChange={(e: MultiSelectChangeEvent) => {
                  const values = (e.value as string[]) || [];
                  const uniqueValues = Array.from(new Set(values));
                  field.onChange(uniqueValues);
                  setSelectedFeatures(uniqueValues);
                }}
                placeholder={t("Select Issue Request Type Features")}
                style={{ width: "100%" }}
                display="chip"
              />
            )}
          />
          {errors.featureList?.message && (
            <p className="text-red-500 mt-1" id="FeatureListErrorMsg">
              {errors.featureList.message}
            </p>
          )}
        </div>
        )}

        {(!editDia && (labels?.includes("RootCause_tr") ||
        labels?.includes("RootCause_en") ||
        labels?.includes("RootCause_ar"))) ||
        (editDia && labels?.includes("RootCause") && isMainRootCauseNodeRoot) ? (

        <div className="field col-12 md:col-6" id="IssueRequestTypeComboBox">
            <h5 style={{ marginBottom: "0.5em" }} id="IssueRequestTypeTitle">
            {t("Issue Request Type")}
          </h5>
          <CustomIssueRequestTypeFirstLevel
            name="issueRequestType"
            placeholder={t("Select Issue Request Types")}
            control={control}
            errors={errors}
            className="text-sm font-medium line-height-1"
            required={true}
            selectedIssueRequestTypes = {selectedIssueRequestTypes}
            setSelectedIssueRequestTypes={setSelectedIssueRequestTypes}
          />
        </div>
         ) : null}


          {(!editDia && (labels?.includes("RootCause_tr") ||
        labels?.includes("RootCause_en") ||
        labels?.includes("RootCause_ar"))) ||
        (editDia && labels?.includes("RootCause") && isMainRootCauseNodeRoot) ? (

            <div className="field col-12 ">
              <h5 style={{ marginBottom: "0.5em" }}>{t("Is Helpdesk User Root Cause")}</h5>

             
                  <div className="field col-12 md:col-12" id="IsHelpDeskRootCauseBox">
                    <h5 style={{ marginBottom: "0.5em" }} id="IsHelpDeskRootCauseTitle">
             
                    </h5>
                    <Checkbox
                      id="IsHelpDeskRootCauseCheckBox"
                      {...register("isHelpDeskRootCause")}
                      style={{ width: "100%" }}
                      checked={isHelpDeskRootCause}
                      onChange={(e: any) => setIsHelpDeskRootCause(e.checked)}
                    />
                    <p style={{ color: "red" }}>{errors.isHelpDeskRootCause?.message}</p>
                  </div>
                 </div> 
                ):undefined}






        
      

        <div className="field col-12 md:col-12" id="DescriptionBox">
          <h5 style={{ marginBottom: "0.5em" }} id="DescriptionTitle">
            {t("Description")}
          </h5>
          <InputText
            id="DescriptionInputText"
            autoComplete="off"
            {...register("description")}
            style={{ width: "100%" }}
            defaultValue={data?.description || ""}
          />
          <p style={{ color: "red" }} id="DescriptionErrorMsg">
            {errors.description?.message}
          </p>
        </div>

        <div className="field col-12 md:col-12 structureChips" id="TagBox">
          <h5 style={{ marginBottom: "0.5em" }} id="TagTitle">
            {t("Tag")}
          </h5>
          <Controller
            defaultValue={data?.tag || []}
            name="tag"
            control={control}
            render={({ field }) => (
              <Chips
                id="TagChips"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.value);
                }}
                style={{ width: "100%" }}
              />
            )}
          />
          <p style={{ color: "red" }} id="TagErrorMsg">
            {errors.tag?.message}
          </p>
        </div>

        {editDia === true && (
          <div className="field col-12 md:col-12" id="IsActiveBox">
            <h5 style={{ marginBottom: "0.5em" }} id="IsActiveTitle">
              {t("Is Active")}
            </h5>
            <Checkbox
              id="IsActiveCheckBox"
              {...register("isActive")}
              style={{ width: "100%" }}
              checked={isActive}
              onChange={(e: any) => setIsActive(e.checked)}
            />
            <p style={{ color: "red" }}>{errors.isActive?.message}</p>
          </div>
        )}
      </div>
    </form>
  );
};

export default ClassificationForm;
