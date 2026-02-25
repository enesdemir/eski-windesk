import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Chips } from "primereact/chips";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../app/hook";
import CustomContactData from "../../../components/CustomContactData/CustomContactData";
import CustomFacilityTreeClassification from "../../../components/CustomFacilityTreeClassification/CustomFacilityTreeClassification";
import useToast from "../../../hooks/useToast";
import ContactService from "../../../services/contact";
import { SignumGeneralDialog } from "../../../components/SignumComponents";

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
  _id?: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
}

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  addDia: boolean;
  editDia: boolean;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  getContact: () => void;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  selectedNodeId: string;
}

const ContactForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  editDia,
  getContact,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  addDia,
  selectedNodeId,
}: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const [realm, setRealm] = useState(auth.auth.realm);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [codeCategory, setCodeCategory] = useState("");
  const [createdByNodeId, setCreatedByNodeId] = useState<string>("");
  const [categoryNodeId, setCategoryNodeId] = useState<string>("");
  const [isActive, setIsActive] = useState<boolean>(true);

  const [data, setData] = useState<any>();

  const schema = yup.object({
    givenName: yup
      .string()
      .required(t("This field is required"))
      .matches(/^[A-Za-z]+$/, t("Invalid characters")),
    familyName: yup
      .string()
      .required(t("This field is required"))
      .matches(/^[A-Za-z]+$/, t("Invalid characters")),
    email: yup
      .string()
      .required(t("Email is required"))
      .matches(/^.+@.+\./, t("Invalid email format")),
    category: yup.string().required(t("This field is required")),
    company: yup.string().required(t("This field is required")),
    phone: yup
      .number()
      .transform((value, originalValue) => {
        return originalValue === "" ? undefined : value;
      })
      .positive(t("The phone number must be positive"))
      .integer(t("The phone number must be an integer"))
      .required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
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
      console.log("selected node key", selectedNodeId);
      getNodeInfoForUpdate(selectedNodeId);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "createdBy") {
          setValue(key, +data[key]);
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  useEffect(() => {
    reset({
      email: "",
      category: "",
      company: "",
      phone: "",
      department: "",
      organizationCode: "",
      givenName: "",
      familyName: "",
      street: "",
      postalBox: "",
      town: "",
      stateRegion: "",
      postalCode: "",
      country: "",
      tag: [],
      description: "",
      createdBy: "",
    });
  }, [addDia]);

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    ContactService.nodeInfoById(selectedNodeId)
      .then(async (res) => {
        console.log("resdataaaa*******", res.data);

        res.data.properties.category = res.data.properties.classificationKey;
        res.data.properties.createdBy = res.data.properties.createdById;
        setData(res.data.properties);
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

      newNode = {
        name: data?.email,
        email: data?.email,
        category: codeCategory,
        company: data?.company,
        phone: String(data?.phone),
        formTypeId: "",
        department: data?.department,
        organizationCode: data?.organizationCode,
        givenName: data?.givenName,
        familyName: data?.familyName,
        street: data?.street,
        postalBox: data?.postalBox,
        town: data?.town,
        stateRegion: data?.stateRegion,
        postalCode: data?.postalCode,
        country: data?.country,
        tag: data?.tag,
        description: data?.description,
        createdById: createdByNodeId,
        classificationId: categoryNodeId,
      };

      console.log(newNode);

      ContactService.create(newNode)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Contact Created"),
            life: 3000,
          });
          getContact();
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

      updateNode = {
        name: data?.email,
        email: data?.email,
        category: codeCategory,
        company: data?.company,
        phone: String(data?.phone),
        formTypeId: "",
        department: data?.department,
        organizationCode: data?.organizationCode,
        givenName: data?.givenName,
        familyName: data?.familyName,
        street: data?.street,
        postalBox: data?.postalBox,
        town: data?.town,
        stateRegion: data?.stateRegion,
        postalCode: data?.postalCode,
        country: data?.country,
        tag: data?.tag,
        description: data?.description,
        createdById: createdByNodeId,
        classificationId: categoryNodeId,
        isActive: isActive,
      };

      ContactService.update(selectedNodeId, updateNode)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Contact Updated"),
            life: 3000,
          });
          getContact();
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

  return (
    <form>
      <SignumGeneralDialog
        title={editDia ? t("Edit Item") : addDia && t("Add Item")}
        show={editDia ? editDia : addDia && addDia}
        dialogStyle={{ width: "70vw" }}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
        }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <TabView>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid">
              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Given Name")}</h5>
                <InputText
                  className="required"
                  autoComplete="off"
                  {...register("givenName")}
                  style={{ width: "100%" }}
                  defaultValue={data?.givenName || ""}
                />
                <p style={{ color: "red" }}>{errors.givenName?.message}</p>
              </div>
              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Family Name")}</h5>
                <InputText
                  className="required"
                  autoComplete="off"
                  {...register("familyName")}
                  style={{ width: "100%" }}
                  defaultValue={data?.familyName || ""}
                />
                <p style={{ color: "red" }}>{errors.familyName?.message}</p>
              </div>
              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Email")}</h5>
                <InputText
                  className="required"
                  autoComplete="off"
                  {...register("email")}
                  style={{ width: "100%" }}
                  defaultValue={data?.email || ""}
                />
                <p style={{ color: "red" }}>{errors.email?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <CustomFacilityTreeClassification
                  fieldLabel="Category"
                  name="category"
                  placeholder="Select Category"
                  setCode={setCodeCategory}
                  setCategoryNodeId={setCategoryNodeId}
                  control={control}
                  errors={errors}
                  data={data?.category}
                  classificationLabel="OmniClass34"
                  required="required"
                />
              </div>

              <div className="field col-12 md:col-4">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("Company")}
                </h5>
                <InputText
                  className="required"
                  autoComplete="off"
                  {...register("company")}
                  style={{ width: "100%" }}
                  defaultValue={data?.company || ""}
                />
                <p style={{ color: "red" }}>{errors.company?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("Phone")}
                </h5>
                <InputText
                  className="required"
                  autoComplete="off"
                  {...register("phone")}
                  style={{ width: "100%" }}
                  defaultValue={data?.phone || ""}
                  keyfilter="int"
                  maxLength={11}
                />
                <p style={{ color: "red" }}>{errors.phone?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Department")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("department")}
                  style={{ width: "100%" }}
                  defaultValue={data?.department || ""}
                />
                <p style={{ color: "red" }}>{errors.department?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Organization Code")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("organizationCode")}
                  style={{ width: "100%" }}
                  defaultValue={data?.organizationCode || ""}
                />
                <p style={{ color: "red" }}>{errors.organizationCode?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Street")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("street")}
                  style={{ width: "100%" }}
                  defaultValue={data?.street || ""}
                />
                <p style={{ color: "red" }}>{errors.street?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Postal Box")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("postalBox")}
                  style={{ width: "100%" }}
                  defaultValue={data?.postalBox || ""}
                />
                <p style={{ color: "red" }}>{errors.postalBox?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Town")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("town")}
                  style={{ width: "100%" }}
                  defaultValue={data?.town || ""}
                />
                <p style={{ color: "red" }}>{errors.town?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("State Region")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("stateRegion")}
                  style={{ width: "100%" }}
                  defaultValue={data?.stateRegion || ""}
                />
                <p style={{ color: "red" }}>{errors.stateRegion?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Postal Code")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("postalCode")}
                  style={{ width: "100%" }}
                  defaultValue={data?.postalCode || ""}
                />
                <p style={{ color: "red" }}>{errors.postalCode?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Country")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("country")}
                  style={{ width: "100%" }}
                  defaultValue={data?.country || ""}
                />
                <p style={{ color: "red" }}>{errors.country?.message}</p>
              </div>

              <div className="field col-12 md:col-4 structureChips">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Tag")}</h5>
                <Controller
                  defaultValue={data?.tag || []}
                  name="tag"
                  control={control}
                  render={({ field }) => (
                    <Chips
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.value);
                      }}
                      style={{ width: "100%" }}
                      placeholder={t("Press Enter to add tag")}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.tag?.message}</p>
              </div>

              <div className="field col-12 md:col-4">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("description")}
                  style={{ width: "100%" }}
                  defaultValue={data?.description || ""}
                />
                <p style={{ color: "red" }}>{errors.description?.message}</p>
              </div>
              <div className="field col-12 md:col-4">
                <CustomContactData
                  fieldLabel="Created By"
                  name="createdBy"
                  placeholder="Select Person"
                  control={control}
                  errors={errors}
                  data={data?.createdById}
                  setCreatedByNodeId={setCreatedByNodeId}
                />
              </div>
            </div>
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default ContactForm;
