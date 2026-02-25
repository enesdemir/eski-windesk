import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox } from "primereact/checkbox";
import { Chips } from "primereact/chips";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useAppSelector } from "../../../../../app/hook";
import useToast from "../../../../../hooks/useToast";
import UserClassificationService from "../../../../../services/userclassifications";
import { useCompositeRolesNodesQuery } from "../../../../../graphql/queries/user/userCompositeRoles.queries.general.hooks";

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
  defaultRoles?: any[];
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
  labels,
}: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const [realm, setRealm] = useState(auth.auth.realm);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [isActive, setIsActive] = useState<boolean>(true);
  const language = useAppSelector((state) => state.language.language);
  const [codeShow, setCodeShow] = useState(true);
  const [selectedRoles, setSelectedRoles] = useState<any[]>([]);

  const [data, setData] = useState<any>();

  // Fetch composite roles
  const { data: rolesData, loading: rolesLoading } = useCompositeRolesNodesQuery({
    variables: {
      where: {
        realm: auth?.auth?.realm,
        isDeleted: false,
      },
      childrenOfCompositeNodeWhere2: {
        realm: auth?.auth?.realm,
        isDeleted: false,
      },
    },
  });

  const schema = yup.object({
    code: yup.string().when({
      is: () => codeShow,
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string().notRequired(),
    }),
    name: yup.string().required(t("This field is required")),
  });

  const {
    register,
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
    UserClassificationService.nodeInfo(selectedNodeKey, labels)
      .then(async (res) => {
        if (res.data.properties.code !== undefined) {
          setCodeShow(true);
        } else {
          setCodeShow(false);
        }
        setData(res.data.properties);
        setIsActive(res.data.properties.isActive);
        setSelectedRoles(res.data.properties.defaultRoles || []);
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

  const onSubmit = (data: any) => {
    if (editDia === false) {
      let newNode: any = {};
      UserClassificationService.nodeInfo(selectedNodeKey, labels)
        .then((res) => {
          if (res.data.labels[0] === "Classification") {
            newNode = {
              parentId: res.data.id,
              name: data?.name,
              code: data?.code,
              tag: data?.tag,
              description: data?.description,
              labels: [`${data?.name.replaceAll(" ", "")}_${language}`],
              realm: realm,
              isRoot: true,
              defaultRoles: selectedRoles,
            };
          } else {
            newNode = {
              parentId: res.data.id,
              name: data?.name,
              code: data?.code,
              tag: data?.tag,
              description: data?.description,
              labels: [res.data.labels[0]],
              defaultRoles: selectedRoles,
            };
          }

          UserClassificationService.create(newNode)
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
      UserClassificationService.nodeInfo(selectedNodeKey, labels)
        .then((res) => {
          if (res.data.properties.isRoot === true) {
            updateNode = {
              name: data?.name,
              code: data?.code || data?.name + "0",
              tag: data?.tag,
              description: data?.description,
              labels: [`${data?.name}_${language}`],
              realm: realm,
              isRoot: true,
              isActive: isActive,
              defaultRoles: selectedRoles,
            };
          } else {
            updateNode = {
              name: data?.name,
              code: data?.code || "",
              tag: data?.tag,
              description: data?.description,
              labels: [res.data.labels[0]],
              isActive: isActive,
              defaultRoles: selectedRoles,
            };
          }

          UserClassificationService.update(res.data.id, updateNode, labels)
            .then(async (res) => {
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("Classification Updated"),
                life: 3000,
              });
              if (isActive) {
                await UserClassificationService.setActive(res.data.properties.code, res.data.labels[0]);
              } else {
                await UserClassificationService.setPassive(res.data.properties.code, res.data.labels[0]);
              }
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
        {/* {
          codeShow && (
            
          )
        } */}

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

        <div className="field col-12 md:col-12" id="DefaultRolesBox">
          <h5 style={{ marginBottom: "0.5em" }} id="DefaultRolesTitle">
            {t("Default Roles")}
          </h5>
          <MultiSelect
            id="DefaultRolesMultiSelect"
            value={selectedRoles}
            options={
              rolesData?.compositeRolesNodes?.[0]?.childrenOfCompositeNode?.map((role: any) => ({
                label: t(role.displayName || role.name),
                value: role.name,
              })) || []
            }
            onChange={(e) => setSelectedRoles(e.value)}
            placeholder={t("Select roles")}
            display="chip"
            style={{ width: "100%" }}
            disabled={rolesLoading}
            filter
          />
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
