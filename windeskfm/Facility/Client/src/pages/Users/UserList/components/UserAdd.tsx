import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import moment from "moment-timezone";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { Image } from "primereact/image";
import { InputSwitch, InputSwitchChangeEvent } from "primereact/inputswitch";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Password } from "primereact/password";
import { ProgressSpinner } from "primereact/progressspinner";
import { RadioButton } from "primereact/radiobutton";
import { TabPanel, TabView } from "primereact/tabview";
import React, { InputHTMLAttributes, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import Languages from "../../../../DataSets/Languages";
import TimezoneOptions from "../../../../DataSets/TimezoneOptions";
import useToast from "../../../../hooks/useToast";
import UserService from "../../../../services/users";
import { allowedNameCharRegex, handleNameKeyDown, handleNamePaste } from "@/utils/nameInput.utils";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  editDia: boolean;
  addDia: boolean;
  getUsers: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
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

const UserAdd = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  addDia,
  getUsers,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
}: Params) => {
  const [timeZones, setTimeZones] = useState<string[]>([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [data, setData] = useState<any>();

  const schema = yup.object({
    username: yup.string().required(t("This field is required")),
    firstName: yup
      .string()
      .required(t("This field is required"))
      .max(70, t("This field accepts max 70 characters"))
      .matches(allowedNameCharRegex, t("This field accepts only letters")),
    lastName: yup
      .string()
      .required(t("This field is required"))
      .max(70, t("This field accepts max 70 characters"))
      .matches(allowedNameCharRegex, t("This field accepts only letters")),
    email: yup.string().required(t("This field is required")),
    timeZone: yup.string().required(t("This field is required")),
    language: yup.string().required(t("This field is required")),
    dateFormat: yup.string().required(t("This field is required")),
    type: yup.string().when({
      is: () => !editDia,
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string().notRequired(),
    }),
    value: yup
      .string()
      .when({
        is: () => !editDia,
        then: yup.string().required(t("This field is required")),
        otherwise: yup.string().notRequired(),
      })
      .oneOf([yup.ref("type"), null], "Passwords must match"),
  });

  const dateFormats = ["YYYY-MM-DD HH:mm:ss", "DD-MM-YYYY HH:mm:ss"];
  const languages = ["en", "tr"];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    setTimeZones(moment.tz.names());
  }, []);

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
  }, [data]);

  useEffect(() => {
    if (isUpdate) {
      getNodeInfoForUpdate(selectedNodeId);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  useEffect(() => {
    reset({
      username: "",
      firstName: "",
      lastName: "",
      email: "",
      timeZone: "",
      language: "",
      dateFormat: "",
      type: "",
      value: "",
    });
  }, [addDia]);

  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    UserService.userInfo(selectedNodeId)
      .then(async (res) => {
        console.log(res.data);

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
        username: data?.username,
        firstName: data?.firstName,
        lastName: data?.lastName,
        email: data?.email,
        timeZone: data?.timeZone,
        language: data?.language,
        dateFormat: data?.dateFormat,
        credentials: [
          {
            type: data?.type,
            value: data?.value,
            temporary: true,
          },
        ],
      };

      console.log(newNode);

      UserService.create(newNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User Created"),
            life: 3000,
          });
          getUsers();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
      setAddDia(false);
    } else {
      let updateNode: any = {};
      updateNode = {
        firstName: data?.firstName,
        lastName: data?.lastName,
        email: data?.email,
        timeZone: data?.timeZone,
        language: data?.language,
        dateFormat: data?.dateFormat,
      };

      console.log(updateNode);

      UserService.userUpdate(selectedNodeId, updateNode)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User Updated"),
            life: 3000,
          });
          getUsers();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
      setEditDia(false);
    }
  };

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
        />
      </div>
    );
  };
  // console.log(data, "HEREEERREERREREER");
  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
            reset({
              username: "",
              firstName: "",
              lastName: "",
              email: "",
              timeZone: "",
              language: "",
              dateFormat: "",
              type: "",
              value: "",
            });
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  // if (editDia && !data) {
  //   return (
  //     <div className="form-spinner">
  //       <ProgressSpinner />
  //     </div>
  //   );
  // }

  const [checkeddeactive, setCheckeddeactive] = useState(false);
  const [checkedexternaluser, setCheckedexternaluser] = useState(false);
  const [checkedUpdateUser, setCheckedUpdateUser] = useState(false);
  const [checkedUpdateUserLocale, setCheckedUpdateUserLocale] = useState(false);
  const [checkedUpdateprofile, setCheckedUpdateProfile] = useState(false);
  const [checkedVerifyEmail, setCheckedVerifyEmail] = useState(false);
  const [checkedConfigureOTP, setCheckedConfigureOTP] = useState(false);
  const [checkedUSerConnection, setCheckedUSerConnection] = useState(false);
  const [checkedTimelineVisibility, setCheckedTimelineVisibility] = useState(false);
  const [checkedMessagePrivacy, setCheckedMessagePrivacy] = useState(false);

  const [checkedmail, setCheckedmail] = useState<boolean>(false);
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckedmail(e.target.checked);
  };
  const [checkedtemporary, setCheckedtemporary] = useState(false);
  const handleCheckboxChangeTemporary = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckedtemporary(e.target.checked);
  };
  const [checkedlogoutall, setCheckedlogoutall] = useState(false);
  const handleCheckboxChangeLogoutAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckedlogoutall(e.target.checked);
  };

  const categories = [
    { name: "Only Mobile", key: "0" },
    { name: "Only Web", key: "1" },
    { name: "Default (Both)", key: "2" },
  ];
  const [selectedCategory, setSelectedCategory] = useState(categories[2]);

  const dateFormat = [
    { name: "System Default", key: "0" },
    { name: "Day/Month/Year", key: "1" },
    { name: "Month/Day/Year", key: "2" },
    { name: "Year/Month/Day", key: "3" },
  ];
  const [selectedDateFormat, setSelectedDateFormat] = useState(dateFormat[0]);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setPasswordsMatch(event.target.value === confirmPassword);
  };

  const handleConfirmPasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(event.target.value);
    setPasswordsMatch(event.target.value === password);
  };

  const handleTerminate = () => {
    // Assuming rowData contains session information such as session ID
    const sessionId = 0;

    // Logic to terminate the session
    // Example: Send a request to the server to terminate the session
    // You can use libraries like axios for making the HTTP request

    axios
      .post("/terminate-session", { sessionId })
      .then((response) => {
        // Handle success response
        console.log("Session terminated successfully");
      })
      .catch((error) => {
        // Handle error response
        console.error("Failed to terminate session:", error);
      });
  };

  const [rows, setRows] = useState([{ inputValue1: "", inputValue2: "" }]);

  const addRow = () => {
    setRows([...rows, { inputValue1: "", inputValue2: "" }]);
  };

  const handleInputChange1 = (index: number, value: string) => {
    const updatedRows = [...rows];
    updatedRows[index].inputValue1 = value;
    setRows(updatedRows);
  };

  const handleInputChange2 = (index: number, value: string) => {
    const updatedRows = [...rows];
    updatedRows[index].inputValue2 = value;
    setRows(updatedRows);
  };

  const deleteRow = (index: number) => {
    const updatedRows = [...rows];
    updatedRows.splice(index, 1);
    setRows(updatedRows);
  };

  const [selectedTimeZone, setSelectedTimeZone] = useState(null);

  const handleTimeZoneChange = (e: any) => {
    setSelectedTimeZone(e.value);
  };

  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const handleLanguageChange = (e: any) => {
    setSelectedLanguage(e.value);
  };

  const UserAdd = () => {
    return (
      <TabPanel header={t("Form")}>
        <div className="formgrid grid">
          {editDia ? (
            <div />
          ) : (
            <>
              <div className="field col-12 md:col-12">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("User Name")}
                </h5>
                <InputText
                  autoComplete="off"
                  {...register("username")}
                  style={{ width: "100%" }}
                  defaultValue={data?.username || ""}
                />
                <p style={{ color: "red" }}>{errors.username?.message}</p>
              </div>
            </>
          )}

          <div className="field col-12 md:col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("First Name")}
            </h5>
            <InputText
              autoComplete="off"
              {...register("firstName")}
              style={{ width: "100%" }}
              defaultValue={data?.firstName || ""}
              onKeyDown={handleNameKeyDown}
              onPaste={handleNamePaste}
            />
            <p style={{ color: "red" }}>{errors.firstName?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Last Name")}
            </h5>
            <InputText
              autoComplete="off"
              {...register("lastName")}
              style={{ width: "100%" }}
              defaultValue={data?.lastName || ""}
              onKeyDown={handleNameKeyDown}
              onPaste={handleNamePaste}
            />
            <p style={{ color: "red" }}>{errors.lastName?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Email")}
            </h5>
            <InputText
              autoComplete="off"
              {...register("email")}
              defaultValue={data?.email || ""}
              style={{ width: "100%" }}
            />
            <p style={{ color: "red" }}>{errors.email?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Language")}
            </h5>
            <Controller
              defaultValue={data?.language || ""}
              name="language"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  options={languages}
                  optionLabel=""
                  style={{ width: "100%" }}
                  placeholder={t("Select Language")}
                  emptyMessage={t("No Data Found")}

                />
              )}
            />
            <p style={{ color: "red" }}>{errors.language?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Timezone")}
            </h5>
            <Controller
              defaultValue={data?.timeZone || "Europe/Istanbul"}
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
            <p style={{ color: "red" }}>{errors.timeZone?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Date Format")}
            </h5>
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
                  options={dateFormats}
                  optionLabel=""
                  style={{ width: "100%" }}
                  placeholder={t("Select Date Format")}
                  emptyMessage={t("No Data Found")}

                />
              )}
            />
            <p style={{ color: "red" }}>{errors.dateFormat?.message}</p>
          </div>

          {editDia ? (
            <div />
          ) : (
            <>
              <div className="field col-12 md:col-12">
                <h5 className="required" style={{ marginBottom: "0.5em" }} id="passwordTab">
                  {t("Password")}
                </h5>

                <Controller
                  defaultValue={data?.type || ""}
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <Password
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                      }}
                      toggleMask
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.type?.message}</p>
              </div>

              <div className="field col-12 md:col-12">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("Confirm Password")}
                </h5>
                <Controller
                  defaultValue={data?.value || ""}
                  name="value"
                  control={control}
                  render={({ field }) => (
                    <Password
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                      }}
                      toggleMask
                      style={{ width: "100%" }}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.value?.message}</p>
              </div>
            </>
          )}
        </div>
      </TabPanel>
    );
  };
};

export default UserAdd;
