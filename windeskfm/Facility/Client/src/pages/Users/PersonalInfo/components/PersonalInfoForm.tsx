import moment from "moment-timezone";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../../app/hook";
import useToast from "../../../../hooks/useToast";
import UsersService from "../../../../services/users";
import ProfilePictureUpload from "./ProfilePictureUpload";

const PersonalInfoForm = () => {
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const [userId, setUserId] = useState(auth.auth.id);
  const [photo, setPhoto] = useState(false);
  const [photoDia, setPhotoDia] = useState(false);
  const [resetPhotoDia, setResetPhotoDia] = useState(false);
  const [timeZones, setTimeZones] = useState<string[]>([]);

  useEffect(() => {
    if (auth.auth.imageUrl) {
      setPhoto(true);
    }
    setTimeZones(moment.tz.names());
  }, []);
  useEffect(() => {
    if (userId) {
      getNodeInfoForUpdate(userId.toString());
    }
  }, [userId]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
  }, [data]);

  const {
    register,
    handleSubmit,
    // watch,
    // reset,
    setValue,
    // formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
  });

  const DateFormats = ["YYYY-MM-DD HH:mm:ss", "DD-MM-YYYY HH:mm:ss"];

  const getNodeInfoForUpdate = (userId: string) => {
    UsersService.userInfo(userId)
      .then(async (res) => {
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
  const resetPicture = () => {
    UsersService.resetPicture(userId as string)
      .then(async (res) => {
        setResetPhotoDia(false);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Your profile picture has been reset"),
          life: 3000,
        });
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
    let updatedNode: any = {};
    updatedNode = {
      username: data?.username,
      firstName: data?.firstName,
      lastName: data?.lastName,
      email: data?.email,
      dateFormat: data?.dateFormat,
      timeZone: data?.timeZone,
    };
    UsersService.userUpdate(userId as string, updatedNode)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Settings Updated"),
          life: 3000,
        });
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
  const renderFooterReset = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setResetPhotoDia(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={() => resetPicture()} autoFocus />
      </div>
    );
  };
  return (
    <>
      <Button
        label={photo ? t("Update Photo") : t("Add Photo")}
        style={{ marginLeft: "14em" }}
        onClick={() => setPhotoDia(true)}
      />
      {photo ? (
        <Button
          className="p-button-danger mr-2"
          label={t("Reset Photo")}
          style={{ marginLeft: "0.5em" }}
          onClick={() => setResetPhotoDia(true)}
        />
      ) : (
        ""
      )}

      <Dialog
        header={t("Reset Profile Picture")}
        visible={resetPhotoDia}
        style={{ width: "450px" }}
        onHide={() => setResetPhotoDia(false)}
        footer={renderFooterReset}
      >
        <div>
          <span>{t("Are you sure want to reset your profile picture?")} </span>
        </div>
      </Dialog>

      <form>
        <div>
          <img
            src={
              auth.auth.imageUrl
                ? auth.auth.imageUrl
                : "/assets/demo/images/avatar/profile.png"
            }
            style={{ borderRadius: "50%" }}
            height="200"
          />
          <br />
        </div>
        <div className="field col-12 md:col-3">
          <h2></h2>
          <h5 style={{ marginBottom: "0.5em" }}>
            {t("Username: ")}
            <InputText
              placeholder="username"
              {...register("username")}
              readOnly={true}
              defaultValue={data?.username || ""}
              style={{ width: "100%" }}
            />
          </h5>

          <h5 style={{ marginBottom: "0.5em" }}>
            {t("Name: ")}
            <InputText
              placeholder="firstName"
              {...register("firstName")}
              defaultValue={data?.firstName || ""}
              style={{ width: "100%" }}
            />
          </h5>

          <h5 style={{ marginBottom: "0.5em" }}>
            {t("Surname: ")}
            <InputText
              placeholder="lastName"
              {...register("lastName")}
              defaultValue={data?.lastName || ""}
              style={{ width: "100%" }}
            />
          </h5>

          <h5 style={{ marginBottom: "0.5em" }}>
            {t("Email: ")}
            <InputText
              placeholder="email"
              {...register("email")}
              defaultValue={data?.email || ""}
              style={{ width: "100%" }}
            />
          </h5>

          <h5 style={{ marginBottom: "0.5em" }}>
            {t("Date Format: ")}
            <Controller
              defaultValue={data?.dateFormat || ""}
              name="dateFormat"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  options={DateFormats}
                  optionLabel=""
                  style={{ width: "100%" }}
                  placeholder="Select Date Format"
                  emptyMessage={t("No Data Found")}
                />
              )}
            />
          </h5>
          <h5 style={{ marginBottom: "0.5em" }}>
            {t("Timezone: ")}
            <Controller
              defaultValue={data?.timeZone || ""}
              name="timeZone"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  options={timeZones}
                  optionLabel=""
                  filter
                  style={{ width: "100%" }}
                  placeholder={t("Select Timezone")}
                  emptyMessage={t("No Data Found")}
                />
              )}
            />
          </h5>
        </div>
      </form>
      <Button
        style={{ marginLeft: "1em" }}
        label="Kaydet"
        onClick={() => {
          handleSubmit(onSubmit)();
        }}
      />
      {/* <ProfilePictureUpload photoDia={photoDia} setPhotoDia={setPhotoDia} photo={photo} /> */}
    </>
  );
};

export default PersonalInfoForm;
