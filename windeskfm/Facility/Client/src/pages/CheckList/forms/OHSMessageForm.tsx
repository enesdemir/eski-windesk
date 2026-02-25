import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from "uuid";
import * as yup from "yup";
import { SignumGeneralDialog } from "../../../components/SignumComponents";
import { useUpdateRegulationMutation } from "../../../graphql/mutations/workorder/checklist.mutation.hooks";
import useToast from "../../../hooks/useToast";

interface Params {
  addDiaOHSMessageForm: boolean;
  setAddDiaOHSMessageForm: React.Dispatch<React.SetStateAction<boolean>>;
  editDiaOHSMessageForm: boolean;
  setEditDiaOHSMessageForm: React.Dispatch<React.SetStateAction<boolean>>;
  setOHSMessages: React.Dispatch<React.SetStateAction<any[]>>;
  selectedUpdateOHSMessage?: any;
  OHSMessages?: any;
  checklistRegulationRefetch?: any;
}

const OHSMessageForm = ({
  addDiaOHSMessageForm,
  setAddDiaOHSMessageForm,
  editDiaOHSMessageForm,
  setEditDiaOHSMessageForm,
  setOHSMessages,
  selectedUpdateOHSMessage,
  OHSMessages,
  checklistRegulationRefetch,
}: Params) => {
  const [data, setData] = useState<any>(selectedUpdateOHSMessage);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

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
    formState: { errors },
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [
    updateRegulationMutation,
    { data: updateRegulationData, loading: updateRegulationLoading, error: updateRegulationError },
  ] = useUpdateRegulationMutation();

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        if (key === "createdBy") {
          setValue(key, +data[key]);
        } else if (key === "space") {
          setValue(key, { id: +data[key].identifier, label: +data[key].label });
        } else {
          setValue(key, data[key]);
        }
      });
  }, [data]);

  useEffect(() => {
    if (addDiaOHSMessageForm === true) {
      reset({
        name: "",
        description: "",
      });
    }
  }, [addDiaOHSMessageForm]);

  const onSubmit = async (data: any) => {
    if (addDiaOHSMessageForm === true) {
      let newOHSMessage: {
        name: string;
        description: string;
        updateKey?: string;
      } = {
        name: data.name,
        description: data.description,
        updateKey: uuidv4(),
      };
      setOHSMessages((prevData: any) => [...prevData, newOHSMessage]);
      setAddDiaOHSMessageForm(false);
    } else {
      if (selectedUpdateOHSMessage.id) {
        let updateOHSMessage: any = {};
        updateOHSMessage = {
          updateRegulationInput: {
            id: data?.id.toString(),
            payload: {
              name: data?.name,
              description: data?.description,
            },
          },
        };

        updateRegulationMutation({ variables: updateOHSMessage })
          .then((res: any) => {
            if (res?.errors) {
              throw res.errors;
            }
            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("OHS Message Updated"),
              life: 3000,
            });
            setEditDiaOHSMessageForm(false);
            checklistRegulationRefetch();
          })
          .catch((error: any) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: error.response ? error.response.data.message : error.message,
            });
            setEditDiaOHSMessageForm(false);
          });
      }

      if (OHSMessages.length > 0) {
        let updateOHSMessage = OHSMessages.map((item: any) => {
          if (item.updateKey === data.updateKey) {
            item.name = data.name;
            item.description = data.description;
          }
          return item;
        });
        setOHSMessages(updateOHSMessage);
        setEditDiaOHSMessageForm(false);
      }
    }
  };

  return (
    <form>
      <SignumGeneralDialog
        title={
          addDiaOHSMessageForm === true
            ? t("Add OHS Message")
            : editDiaOHSMessageForm === true
              ? t("Edit OHS Message")
              : ""
        }
        show={
          addDiaOHSMessageForm === true
            ? addDiaOHSMessageForm
            : editDiaOHSMessageForm === true
              ? editDiaOHSMessageForm
              : false
        }
        setShow={addDiaOHSMessageForm ? setAddDiaOHSMessageForm : setEditDiaOHSMessageForm}
        dialogStyle={{ width: "40rem" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
      >
        <div className="formgrid grid" id="ClientComponentFormGrid">
          <div className="field col-12 md:col-12" id="ClientComponentFormNameBox">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
              {t("Name")}
            </h5>
            <InputText
              data-testid="name-input"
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

          <div className="field col-12 md:col-12" id="ClientComponentFormDescriptionBox">
            <h5 className="field-title" style={{ marginBottom: "0.5em" }} id="ClientComponentFormDescriptionTitle">
              {t("OHS Message")}
            </h5>
            <InputTextarea
              data-testid="description-input"
              id="ClientComponentFormDescriptionInputText"
              className="required"
              autoComplete="off"
              {...register("description")}
              style={{ width: "100%", resize: "none" }}
              defaultValue={data?.description || ""}
              rows={4}
            />
            <p style={{ color: "red" }} id="ClientComponentFormDescriptionErrorMsg">
              {errors.description?.message}
            </p>
          </div>
        </div>
      </SignumGeneralDialog>
    </form>
  );
};

export default OHSMessageForm;
