import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment-timezone";
import { Button } from "primereact/button";
import { Image } from "primereact/image";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import TimezoneOptions from "../../../../../src/DataSets/TimezoneOptions";
import { SignumGeneralDialog } from "../../../../components/SignumComponents/SignumGeneralDialog";
import { useAddUserMutation } from "../../../../graphql/mutations/user/addUser.mutations.hooks";
import { useUpdateUserDetailsMutation } from "../../../../graphql/mutations/user/userform.mutations.hooks";
import { useUserFormLazyQuery } from "../../../../graphql/queries/user/userform.queries.hooks";
import useToast from "../../../../hooks/useToast";
import GeneralTab from "./tabs/general.tab";
import NotificationsTab from "./tabs/notifications.tab";
import PasswordTab from "./tabs/password.tab";
import SessionsTab from "./tabs/sessions.tab";
import { allowedNameCharRegex } from "@/utils/nameInput.utils";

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

interface Params {
  cantDeleted?: boolean;
  children?: Node[];
  description?: string;
  isActive: boolean;
  isDeleted?: boolean;
  key?: string;
  name?: string;
  realm?: string;
  tag?: string[];
  formTypeId?: string;
  _id?: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[];
  parentId?: string;
  className?: string;
  email?: string;
  selectable?: boolean;
  nodeType?: string;
  shouldRefetch?: boolean;
  setShouldRefetch: React.Dispatch<React.SetStateAction<boolean>>;
}

const UserForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  isActive,
  addDia,
  getUsers,
  setAddDia,
  setEditDia,
  description,
  isUpdate,
  setIsUpdate,
  children,
  // Add the missing properties from Params
  cantDeleted,
  formTypeId,
  _id,
  icon,
  label,
  labels,
  parentId,
  className,
  email,
  selectable,
  nodeType,
  shouldRefetch,
  setShouldRefetch,
}: Params) => {
  const [timeZones, setTimeZones] = useState<string[]>([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [data, setData] = useState<any>();
  const schema = yup.object().shape({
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
    email: yup
      .string()
      .required(t("Email is required"))
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, t("Invalid email format")),
    timeZone: yup.string().required(t("This field is required")),
    landingPage: yup.string().nullable().required(t("This field is required")),
    accessType: yup.string().nullable().required(t("This field is required")),
    dateFormat: yup.string().nullable().required(t("This field is required")),
    language: yup.string().nullable().required(t("This field is required")),
    company: yup.string().nullable().required(t("This field is required")),
    department: yup.string().nullable().required(t("This field is required")),
    jobTitle: yup.string().nullable().required(t("This field is required")),
    tag: yup.string().nullable().required(t("This field is required")),
    newPassword: addDia
      ? yup
          .string()
          .nullable()
          .required(t("This field is required"))
          .min(6, t("Password cannot be less than 6 characters"))
      : yup.string().nullable(),
  });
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

  const resetComponent = () => {
    setSelectedTimeZone(null);
    setSelectedLanguage(null);
    setSelectedCategory(null);
    setSelectedCategorylandingpage(null);
    setPassword("");
    setConfirmPassword("");
    reset({
      username: "",
      firstName: "",
      lastName: "",
      email: "",
      description: "",
      timeZone: "",
      language: "",
      dateFormat: "",
      company: "",
      department: "",
      type: "",
      value: "",
      isActive: "",
      isExternal: "",
      emailVerified: "",
      jobTitle: "",
      tag: "",
      accessType: "",
      landingPage: "",
      newPassword: "",
      confirmPassword: "",
      isUpdPasswordEnabled: false,
      isUpdUserLocaleEnabled: false,
      isUpdProfileEnabled: false,
      isVerifyEmailEnabled: false,
      isConfigureOTPEnabled: false,
    });
    setActiveIndex(0);
    setData({});
  };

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
    resetComponent();
  }, [addDia]);

  useEffect(() => {
    if (shouldRefetch) {
      refetch();
    }
  }, [shouldRefetch]);
  // fetching the data
  //  const { data: myData, loading: inventoryLoading, error, } = useUserFormLazyQuery({});

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
  }, [data]);

  const [
    fetchSingleUserForm,
    {
      data: userform,
      loading: userformLoading,
      // error: userformError,
      refetch,
    },
  ] = // data rfetch and memo usage here
    useUserFormLazyQuery({
      variables: {
        userId: selectedNodeId,
        userSessionsId: selectedNodeId,
      },
      notifyOnNetworkStatusChange: true,
    });
  const [addUserMutation, {}] = useAddUserMutation({
    variables: {
      addUserInput: {
        username: "",
        firstName: "",
        lastName: "",
        email: "",
        description: "",
        jobTitle: "",
        tag: "",
        timeZone: null,
        language: null,
        dateFormat: null,
        company: "",
        department: "",
        isActive: null,
        isExternal: null,
        // createdAt:"",
      }, // value for 'updateUserInput'
    },
  });
  const getUserSessions = (data: any) => {
    return data?.UserSessions || [];
  };

  const userSessions = React.useMemo(() => getUserSessions(userform), [userform]);

  const [
    updateUserMutation,
    {
      // loading: mutationLoading,
      // error
    },
  ] = useUpdateUserDetailsMutation({
    variables: {
      updateUserInput: {
        username: "",
        firstName: "",
        lastName: "",
        email: "",
        description: "",
        timeZone: "",
        company: "",
        department: "",
        language: "",
        dateFormat: "",
        isActive: true,
        isExternal: false,
        emailVerified: false,
        jobTitle: "",
        tag: "",
        isUpdPasswordEnabled: false,
        isUpdUserLocaleEnabled: false,
        isUpdProfileEnabled: false,
        isVerifyEmailEnabled: false,
        isConfigureOTPEnabled: false,
        newPassword: "",
      },
    },
  });

  //user data get from id
  const getNodeInfoForUpdate = (selectedNodeId: string) => {
    fetchSingleUserForm({
      variables: {
        userId: selectedNodeId,
        userSessionsId: selectedNodeId,
      },
    })
      .then(async (res: any) => {
        const userData = res.data;
        setData({ ...userData.User, ...userData.User.properties, TimezoneOptions });

        // Handle the case when the data is not available or not in the expected format
        // You can set 'rows' to an empty array or handle the error accordingly
        setRows(userData?.User?.properties?.attributes ?? []);
        setCheckedmail(userData.User.properties.emailVerified);
        setCheckeddeactive(!userData.User.properties.isActive);
        setCheckedexternaluser(userData.User.properties.isExternal);
        setSelectedCategorylandingpage(
          categorieslandingpage.find((landingPage) => landingPage.key === userData.User.properties.landingPage) ||
            categorieslandingpage[0],
        );
        setSelectedCategory(
          categories.find((category) => category.key === userData.User.properties.accessType) || categories[2],
        );
        setSelectedLanguage(languages.find((language) => language.key === userData.User.properties.language));
        setSelectedTimeZone(userData.User.properties.timeZone);
        setCheckedUpdateUser(userData.User.properties.isUpdPasswordEnabled);
        setCheckedUpdateUserLocale(userData.User.properties.isUpdUserLocaleEnabled);
        setCheckedUpdateProfile(userData.User.properties.isUpdProfileEnabled);
        setCheckedVerifyEmail(userData.User.properties.isUpdVerifyEmailEnabled);
        setCheckedConfigureOTP(userData.User.properties.isConfigureOTPEnabled);
        setShouldRefetch(false);
      })
      .catch((err: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setShouldRefetch(false);
      });
  };

  //user data w'll be gathered and created as a new node in here
  const onSubmit = async (data: any) => {
    if (editDia === false) {
      let newNode: any = {};
      newNode = {
        username: data.username,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        description: data.description,
        emailVerified: data.checkedmail,
        company: data.company,
        department: data.department,
        jobTitle: data.jobTitle,
        tag: data.tag,
        dateFormat: data.dateFormat,
        timeZone: selectedTimeZone,
        language: data.language,
        newPassword: data?.newPassword,
        isActive: true,
      };

      // UserService.create(newNode)
      addUserMutation({
        variables: {
          addUserInput: newNode,
        },
      })
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User Created"),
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
      setAddDia(false);
    } else {
      let updateNode: any = {};

      updateNode = {
        firstName: data?.firstName,
        lastName: data?.lastName,
        email: data?.email,
        description: data?.description,
        timeZone: selectedTimeZone,
        language: selectedLanguage.key,
        dateFormat: selectedDateFormat.key,
        isActive: !checkeddeactive,
        isExternal: checkedexternaluser,
        emailVerified: checkedmail,
        company: data?.company,
        department: data?.department,
        jobTitle: data?.jobTitle,
        tag: data?.tag,
        landingPage: selectedCategorylandingpage.key,
        accessType: selectedCategory?.key,
        isUpdPasswordEnabled: checkedUpdateUser,
        isUpdUserLocaleEnabled: checkedUpdateUserLocale,
        isUpdProfileEnabled: checkedUpdateprofile,
        isVerifyEmailEnabled: checkedVerifyEmail,
        isConfigureOTPEnabled: checkedConfigureOTP,
        newPassword: data?.newPassword,
        newAttributes: rows,
      };
      updateUserMutation({
        variables: {
          updateUserDetailsId: selectedNodeId,
          updateUserInput: updateNode,
        },
      })
        .then(async (res: any) => {
          if (res?.errors) {
            throw res.errors;
          }
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User Updated"),
            life: 3000,
          });
          await getUsers();
          setEditDia(false);
          setShouldRefetch(true);
        })
        .catch((error: any) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    }
  };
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
  {
  }
  const categories = [
    { name: t("Only Mobile"), key: "MOBILE" },
    { name: t("Only Web"), key: "WEB" },
    { name: t("Default (Both)"), key: "BOTH" },
  ];
  const [selectedCategory, setSelectedCategory] = useState<any>(categories[2]);
  const handleCategoriesChange = (e: any) => {
    setSelectedCategory(e.value);
  };

  const dateFormat = [
    //{ name: t("System Default "), key: "System Default" },
    { name: t("Day/Month/Year"), key: "DD-MM-YYYY HH:mm:ss" },
    { name: t("Month/Day/Year"), key: "MM-DD-YYYY HH:mm:ss" },
    { name: t("Year/Month/Day"), key: "YYYY-MM-DD HH:mm:ss" },
  ];
  const [selectedDateFormat, setSelectedDateFormat] = useState(dateFormat[0]);
  const handleDateFormatChange = (e: any) => {
    setSelectedDateFormat(e.value);
  };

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

  const categorieslandingpage = [
    { name: t("Dashboard"), key: "DASHBOARD" },
    { name: t("Task List"), key: "TASKLIST" },
    { name: t("Time Line"), key: "TIMELINE" },
    { name: t("Calendar"), key: "CALENDAR" },
  ];
  const [selectedCategorylandingpage, setSelectedCategorylandingpage] = useState<any>(categorieslandingpage[0]);
  const handleCategoriesLandingChange = (e: any) => {
    setSelectedCategorylandingpage(e.value);
  };

  const languages = [
    { name: t("Türkçe"), key: "tr" },
    { name: t("English"), key: "en" },
    { name: t("عربي"), key: "ar" },
  ];

  const [selectedLanguage, setSelectedLanguage] = useState<any>();

  const handleLanguageChange = (e: any) => {
    setSelectedLanguage(e.value);
  };

  const columns = [
    { field: "start", header: t("Session Start") },
    { field: "last", header: t("Last Access") },
    { field: "ip", header: t("IP Address") },
  ];

  const [rows, setRows] = useState([{ key: "", value: "" }]);

  // const addRow = () => {
  //   setRows([...rows, { key: "", value: "" }]);
  // };

  const onUpload = () => {
    toast.current.show({ severity: "info", summary: t("Success"), detail: "File Uploaded" });
  };

  const [selectedTimeZone, setSelectedTimeZone] = useState(data?.timeZone);

  const handleTimeZoneChange = (e: any) => {
    setSelectedTimeZone(e.value);
  };

  const labelStyle = {
    //backgroundColor: "white",
    // Add any other custom styles you want for the label
  };
  const checkGeneralSelection = () => {
    const email = watch("email");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      watch("username") === "" ||
      watch("username") === null ||
      watch("firstName") === "" ||
      watch("firstName") === null ||
      watch("lastName") === "" ||
      watch("lastName") === null ||
      email === null ||
      email === "" ||
      !emailRegex.test(email) || // Check for valid email format
      watch("company") === "" ||
      watch("company") === null ||
      watch("department") === "" ||
      watch("department") === null ||
      watch("jobTitle") === "" ||
      watch("jobTitle") === null ||
      watch("tag") === "" ||
      watch("tag") === null ||
      watch("timeZone") === null ||
      watch("timeZone") === "" ||
      watch("timeZone") === undefined ||
      watch("language") === null ||
      watch("language") === "" ||
      watch("language") === undefined ||
      watch("landingPage") === null ||
      watch("landingPage") === "" ||
      watch("landingPage") === undefined ||
      watch("accessType") === null ||
      watch("accessType") === "" ||
      watch("accessType") === undefined ||
      watch("dateFormat") === null ||
      watch("dateFormat") === "" ||
      watch("dateFormat") === undefined
    ) {
      return false;
    } else {
      return true;
    }
  };
  const checkPasswordSelection = () => {
    if (
      watch("newPassword") === "" ||
      watch("newPassword") === null ||
      watch("confirmPassword") === "" ||
      watch("confirmPassword") === null
    ) {
      return false;
    } else {
      return true;
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <SignumGeneralDialog
        title={editDia ? t("Edit User Information:") + (" " + data?.username) : addDia && t("Add User")}
        show={editDia ? editDia : addDia && addDia}
        dialogStyle={{ width: "1080px", height: "900px", textDecoration: "none" }}
        //footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
          resetComponent();
        }}
        handleSubmit={() => {
          if (!checkGeneralSelection() && addDia) {
            //setActiveIndex to 0 whenever the user clicks on submit button and the general tab is not filled and other tabs are filled
            setActiveIndex(0);
          }
          if (!checkPasswordSelection() && addDia) {
            //setActiveIndex to 0 whenever the user clicks on submit button and the general tab is not filled and other tabs are filled
            setActiveIndex(1);
          }
          if (!checkGeneralSelection() && !checkPasswordSelection() && addDia) {
            //setActiveIndex to 0 whenever the user clicks on submit button and the general tab is not filled and other tabs are filled
            setActiveIndex(0);
          }
          handleSubmit(onSubmit)();
        }}
        submitButtonDisabled={!passwordsMatch || Object.keys(errors).length > 0}
      >
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          {/* --------------------------------------------------------------------General tabView */}
          <TabPanel header={t("General")}>
            <GeneralTab
              control={control}
              register={register}
              editDia={editDia}
              addDia={addDia}
              data={data}
              imageUrl={userform?.User?.properties?.imageUrl}
              errors={errors}
              labelStyle={labelStyle}
              checkedmail={checkedmail}
              handleCheckboxChange={handleCheckboxChange}
              Image={Image}
              onUpload={onUpload}
              checkeddeactive={checkeddeactive}
              setCheckeddeactive={setCheckeddeactive}
              checkedexternaluser={checkedexternaluser}
              setCheckedexternaluser={setCheckedexternaluser}
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              password={password}
              handlePasswordChange={handlePasswordChange}
              confirmPassword={confirmPassword}
              handleConfirmPasswordChange={handleConfirmPasswordChange}
              passwordsMatch={passwordsMatch}
              checkedtemporary={checkedtemporary}
              handleCheckboxChangeTemporary={handleCheckboxChangeTemporary}
              checkedlogoutall={checkedlogoutall}
              handleCheckboxChangeLogoutAll={handleCheckboxChangeLogoutAll}
              selectedTimeZone={selectedTimeZone}
              handleTimeZoneChange={handleTimeZoneChange}
              selectedLanguage={selectedLanguage}
              handleLanguageChange={handleLanguageChange}
              dateFormat={dateFormat}
              setSelectedDateFormat={setSelectedDateFormat}
              selectedDateFormat={selectedDateFormat}
              Languages={languages}
              handleCategoriesLandingChange={handleCategoriesLandingChange}
              categorieslandingpage={categorieslandingpage}
              selectedCategorylandingpage={selectedCategorylandingpage}
              setSelectedCategorylandingpage={setSelectedCategorylandingpage}
              handleCategoriesChange={handleCategoriesChange}
              handleDateFormatChange={handleDateFormatChange}
              refetch={refetch}
              userformLoading={userformLoading}
            />
          </TabPanel>
          {/* -------------------------------------------------------Password Tab */}
          <TabPanel header={t("Password")}>
            <PasswordTab
              control={control}
              register={register}
              addDia={addDia}
              password={password}
              handlePasswordChange={handlePasswordChange}
              errors={errors}
              confirmPassword={confirmPassword}
              handleConfirmPasswordChange={handleConfirmPasswordChange}
              passwordsMatch={passwordsMatch}
              checkedtemporary={checkedtemporary}
              handleCheckboxChangeTemporary={handleCheckboxChangeTemporary}
              editDia={editDia}
              checkedlogoutall={checkedlogoutall}
              handleCheckboxChangeLogoutAll={handleCheckboxChangeLogoutAll}
            />
          </TabPanel>
          {/* ------------------------------------------------------------------Notifications Tab */}
          {!!editDia && (
            <TabPanel header={t("Notifications")}>
              <NotificationsTab
                checkedUSerConnection={checkedUSerConnection}
                setCheckedUSerConnection={setCheckedUSerConnection}
                checkedTimelineVisibility={checkedTimelineVisibility}
                setCheckedTimelineVisibility={setCheckedTimelineVisibility}
                checkedMessagePrivacy={checkedMessagePrivacy}
                setCheckedMessagePrivacy={setCheckedMessagePrivacy}
                register={register}
                checkedUpdateUser={checkedUpdateUser}
                setCheckedUpdateUser={setCheckedUpdateUser}
                checkedUpdateUserLocale={checkedUpdateUserLocale}
                setCheckedUpdateUserLocale={setCheckedUpdateUserLocale}
                checkedUpdateprofile={checkedUpdateprofile}
                setCheckedUpdateProfile={setCheckedUpdateProfile}
                checkedVerifyEmail={checkedVerifyEmail}
                setCheckedVerifyEmail={setCheckedVerifyEmail}
                checkedConfigureOTP={checkedConfigureOTP}
                setCheckedConfigureOTP={setCheckedConfigureOTP}
              ></NotificationsTab>
            </TabPanel>
          )}

          {/* --------------------------------------------------------------------Sessions Tab */}
          {!!editDia && (
            <TabPanel header={t("Sessions")}>
              <SessionsTab
                userformLoading={userformLoading}
                refetch={refetch}
                products={userSessions}
                columns={columns}
              ></SessionsTab>
            </TabPanel>
          )}
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default UserForm;
