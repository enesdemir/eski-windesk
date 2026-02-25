import { yupResolver } from "@hookform/resolvers/yup";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { RadioButton } from "primereact/radiobutton";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from "uuid";
import * as yup from "yup";

import { SignumGeneralDialog } from "../../../components/SignumComponents";
import { useUpdateCheckItemMutation } from "../../../graphql/mutations/workorder/checkItem.mutations.hooks";
import useToast from "../../../hooks/useToast";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  addDiaCheckItemForm: boolean;
  setAddDiaCheckItemForm: React.Dispatch<React.SetStateAction<boolean>>;
  editDiaCheckItemForm: boolean;
  setEditDiaCheckItemForm: React.Dispatch<React.SetStateAction<boolean>>;
  checkListRefetch: () => void;
  newItems: any[];
  setNewItems: React.Dispatch<React.SetStateAction<any[]>>;
  selectedUpdateCheckItem: any;
  checkItemRefetch: () => void;
}

const CheckItemForm = ({
  submitted,
  setSubmitted,
  addDiaCheckItemForm,
  setAddDiaCheckItemForm,
  editDiaCheckItemForm,
  setEditDiaCheckItemForm,
  checkListRefetch,
  newItems,
  setNewItems,
  selectedUpdateCheckItem,
  checkItemRefetch,
}: Params) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(selectedUpdateCheckItem);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  let itemTypes = [
    { name: t("Yes/No"), code: "BOOLYES" },
    // { name: t("Successfull/Unsuccessfull"), code: "BOOLSUCCESS" },
    { name: t("Date"), code: "DATE" },
    { name: t("Text"), code: "TEXT" },
    { name: t("Number"), code: "NUMBER" },
  ];

  let options1: any = [
    { label: t("Responding is not mandatory"), value: false },
    { label: t("Mandatory"), value: true },
  ];

  let options2: any = [
    { label: t("Uploading photo is not mandatory"), value: false },
    { label: t("Mandatory"), value: true },
  ];

  let options3: any = [
    { label: t("Uploading document is not mandatory"), value: false },
    { label: t("Mandatory"), value: true },
  ];

  const schema = yup.object({
    name: yup.string().max(50, t("This field accepts max 50 characters")).required(t("This field is required")),
    description: yup.string().required(t("This field is required")),
    // .max(256, t("This field accepts max 256 characters")),
    photoRequired: yup.boolean().when("isRequired", {
      is: (val: boolean) => val === false,
      then: yup.boolean().oneOf([false], t("Photo is not mandatory if responding is not mandatory")),
    }),
    documentRequired: yup.boolean().when("isRequired", {
      is: (val: boolean) => val === false,
      then: yup.boolean().oneOf([false], t("Document is not mandatory if responding is not mandatory")),
    }),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [
    updateCheckItemMutation,
    { data: checkItemUpdateData, loading: checkItemUpdateLoading, error: checkItemUpdateError },
  ] = useUpdateCheckItemMutation();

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

  useEffect(() => {
    if (addDiaCheckItemForm === true) {
      reset({
        name: "",
        description: "",
        inputType: "",
        isRequired: false,
        photoRequired: false,
        documentRequired: false,
      });
    }
  }, [addDiaCheckItemForm]);

  const onSubmit = async (data: any) => {
    if (addDiaCheckItemForm === true) {
      let newCheckItem: {
        name: string;
        description: string;
        inputType: string;
        isRequired: boolean;
        photoRequired: boolean;
        documentRequired: boolean;
        updateKey?: string;
        sortUUID?: string;
      } = {
        name: data.name,
        description: data.description,
        inputType: data.inputType,
        isRequired: data.isRequired,
        photoRequired: data.photoRequired,
        documentRequired: data.documentRequired,
        updateKey: uuidv4(),
        sortUUID: uuidv4(),
      };

      setNewItems((prevData: any) => [...prevData, newCheckItem]);
      setAddDiaCheckItemForm(false);
    } else {
      if (selectedUpdateCheckItem.id) {
        let updatedCheckItem: any = {};
        updatedCheckItem = {
          updateCheckItemInput: {
            id: data?.id.toString(),
            payload: {
              description: data?.description,
              name: data?.name,
              tag: data?.tag,
              documentRequired: data?.documentRequired,
              photoRequired: data?.photoRequired,
              isRequired: data?.isRequired,
              inputType: data?.inputType,
            },
          },
        };

        updateCheckItemMutation({ variables: updatedCheckItem })
          .then((res: any) => {
            if (res?.errors) {
              throw res.errors;
            }
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("Check Item Updated"),
              life: 3000,
            });
            checkItemRefetch();
            setEditDiaCheckItemForm(false);
          })
          .catch((error: any) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: error.response ? error.response.data.message : error.message,
            });
            setEditDiaCheckItemForm(false);
          });
      }

      if (newItems.length > 0) {
        let updatedCheckItem = newItems.map((item: any) => {
          if (item.updateKey === data.updateKey) {
            item.name = data.name;
            item.description = data.description;
            item.inputType = data.inputType;
            item.isRequired = data.isRequired;
            item.photoRequired = data.photoRequired;
            item.documentRequired = data.documentRequired;
          }
          return item;
        });
        setNewItems(updatedCheckItem);
        setEditDiaCheckItemForm(false);
      }
    }
  };

  // const renderFooterAdd = () => {
  //   return (
  //     <div id="ClientComponentFormFooterAddBox">
  //       <Button
  //         id="ClientComponentFormFooterAddCancelBtn"
  //         label={t("Cancel")}
  //         icon="pi pi-times"
  //         onClick={() => {
  //           setAddDiaCheckItemForm(false);
  //         }}
  //         className="p-button-text"
  //       />
  //       <Button
  //         id="ClientComponentFormFooterAddBtn"
  //         label={t("Add")}
  //         icon="pi pi-check"
  //         onClick={() => setSubmitted(true)}
  //         autoFocus
  //         loading={loading}
  //       />
  //     </div>
  //   );
  // };

  return (
    <form>
      <SignumGeneralDialog
        title={
          addDiaCheckItemForm === true ? t("Add Check Item") : editDiaCheckItemForm === true ? t("Edit Check Item") : ""
        }
        show={
          addDiaCheckItemForm === true
            ? addDiaCheckItemForm
            : editDiaCheckItemForm === true
            ? editDiaCheckItemForm
            : false
        }
        setShow={addDiaCheckItemForm ? setAddDiaCheckItemForm : setEditDiaCheckItemForm}
        dialogStyle={{ width: "74rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-4" id="ClientComponentFormNameBox">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
              {t("Item")}
            </h5>
            <InputText
              id="ClientComponentFormNameInputText"
              className="required"
              autoComplete="off"
              {...register("name")}
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
              {errors.name?.message}
            </p>
          </div>

          <div className="field col-12 md:col-4" id="ClientComponentFormDescriptionBox">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="ClientComponentFormDescriptionTitle">
              {t("Instruction")}
            </h5>
            <InputTextarea
              id="ClientComponentFormDescriptionInputText"
              className="required"
              autoComplete="off"
              {...register("description")}
              style={{ width: "100%" }}
              defaultValue={data?.description || ""}
              rows={7}
            />
            <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
              {errors.description?.message}
            </p>
          </div>

          <div className="field col-12 md:col-4">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }}>
              {t("Item Type")}
            </h5>
            <Controller
              defaultValue={data?.inputType || ""}
              name={"inputType"}
              control={control}
              render={({ field }) => {
                return (
                  <Dropdown
                    id={field.name}
                    value={field.value}
                    optionLabel="name"
                    optionValue="code"
                    placeholder={t("Select Item Type")}
                    options={itemTypes}
                    onChange={(e) => {
                      field.onChange(e.value);
                    }}
                    style={{ width: "100%" }}
                    emptyMessage={t("No Data Found")}
                  />
                );
              }}
            />
            <p style={{ color: "red" }}>{errors.inputType?.message}</p>
          </div>

          <div className="field col-12 md:col-4">
            <Controller
              control={control}
              name="isRequired"
              defaultValue={data?.isRequired || false}
              render={({ field: { onChange, ...props } }) =>
                options1.map((option: any, index: any) => (
                  <div key={index}>
                    <RadioButton
                      key={index}
                      {...props}
                      onChange={(e) => onChange(e.value)}
                      value={option.value}
                      checked={props.value === option.value}
                      className="mt-2"
                    />
                    <span className="ml-2">{option.label}</span>
                  </div>
                ))
              }
            />
            <p style={{ color: "red" }}>{errors.isRequired?.message}</p>
          </div>

          <div className="field col-12 md:col-4">
            <Controller
              control={control}
              name="photoRequired"
              defaultValue={data?.photoRequired || false}
              render={({ field: { onChange, ...props } }) =>
                options2.map((option: any, index: any) => (
                  <div key={index}>
                    <RadioButton
                      key={index}
                      {...props}
                      onChange={(e) => onChange(e.value)}
                      value={option.value}
                      checked={props.value === option.value}
                      className="mt-2"
                    />
                    <span className="ml-2">{option.label}</span>
                  </div>
                ))
              }
            />
            <p style={{ color: "red" }}>{errors.photoRequired?.message}</p>
          </div>

          <div className="field col-12 md:col-4">
            <Controller
              control={control}
              name="documentRequired"
              defaultValue={data?.documentRequired || false}
              render={({ field: { onChange, ...props } }) =>
                options3.map((option: any, index: any) => (
                  <div key={index}>
                    <RadioButton
                      key={index}
                      {...props}
                      onChange={(e) => onChange(e.value)}
                      value={option.value}
                      checked={props.value === option.value}
                      className="mt-2"
                    />
                    <span className="ml-2">{option.label}</span>
                  </div>
                ))
              }
            />
            <p style={{ color: "red" }}>{errors.documentRequired?.message}</p>
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default CheckItemForm;
