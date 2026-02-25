import { t } from "i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { TabPanel, TabView } from "primereact/tabview";
import { ChangeEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

import TimezoneOptions from "../../../../../src/DataSets/TimezoneOptions";
import { useAppDispatch, useAppSelector } from "../../../../app/hook";
import { SignumLoading } from "../../../../components/SignumComponents";
import { login, setHttpHeaders } from "../../../../features/auth/authSlice";
import { useUpdateUserDetailsMutation } from "../../../../graphql/mutations/user/userform.mutations.hooks";
import { useUserFormQuery } from "../../../../graphql/queries/user/userform.queries.hooks";
import useToast from "../../../../hooks/useToast";
import UsersService from "../../../../services/users";
import PasswordTab from "../../UserList/forms/tabs/password.tab";
import ProfilePictureUpload from "./ProfilePictureUpload";

type UserFormData = {
  firstName: string;
  lastName: string;
  email: string;
  company: any;
  department: any;
  jobTitle: any;
  tag: any;
  landingPage: any;
  accessType: any;
  language: any;
  dateFormat: any;
  timeZone: any;
  description: string;
  confirmPassword: any;
  newPassword: any;
};
export const PersonalInfoNewForm = () => {
  const auth = useAppSelector((state) => state.auth);
  const [userId, setUserId] = useState(auth.auth.id);
  const [photo, setPhoto] = useState(false);

  useEffect(() => {
    if (auth.auth.imageUrl) {
      setPhoto(true);
    }
  }, []);
  const [photoDia, setPhotoDia] = useState(false);
  const [resetPhotoDia, setResetPhotoDia] = useState(false);
  const [changeTab, setChangeTab] = useState(0);

  //------------------------------Get User Data -------------------------//
  //------------------------------ Yup Schema ------------------------------//
  const schema = yup.object({
    firstName: yup.string().required(t("This field is required")),
    lastName: yup.string().required(t("This field is required")),
    email: yup
      .string()
      .required(t("Email is required"))
      .matches(/^.+@.+\./, t("Invalid email format")),
    timeZone: yup.string().required(t("This field is required")),
    language: yup.string().required(t("This field is required")),
    company: yup.string().nullable().required(t("This field is required")),
    department: yup.string().nullable().required(t("This field is required")),
    jobTitle: yup.string().nullable().required(t("This field is required")),
    tag: yup.string().nullable().required(t("This field is required")),
    accessType: yup.string().required(t("This field is required")),
    newPassword: yup.string().nullable().required(t("This field is required")),
  });
  const {
    data,
    loading,
    error,
    refetch: userDataRefetch,
  } = useUserFormQuery({
    variables: {
      userId: userId as string, // value for 'userId'
      userSessionsId: userId as string, // value for 'userSessionsId'
    },
    notifyOnNetworkStatusChange: true,
  });

  const userData = data?.User?.properties;
  const [newUserData, setNewUserData] = useState<any>();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordsMatch, setPasswordsMatch] = useState(true);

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
  const categories = [
    { name: t("Only Mobile"), key: "MOBILE" },
    { name: t("Only Web"), key: "WEB" },
    { name: t("Default (Both)"), key: "BOTH" },
  ];
  const [selectedCategory, setSelectedCategory] = useState<any>(categories[2]);
  const handleCategoriesChange = (e: any) => {
    setSelectedCategory(e.value);
  };
  const languages = [
    { name: t("Türkçe"), key: "tr" },
    { name: t("English"), key: "en" },
    //{ name: t("عربي"), key: "ar" },
  ];

  // Initialize selectedLanguage with the first language as default
  const [selectedLanguage, setSelectedLanguage] = useState<any>(languages);

  // Use useEffect to update selectedLanguage when userData or languages change
  useEffect(() => {
    if (userData && userData.language && languages.length > 0) {
      const languageFound = languages.find((language) => language.key === userData.language);
      if (languageFound) {
        setSelectedLanguage(languageFound);
      }
    }
  }, [userData]);

  const handleLanguageChange = (e: any) => {
    setSelectedLanguage(e.value); // Update with the entire language object
  };

  //----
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
  const [selectedTimeZone, setSelectedTimeZone] = useState("");

  useEffect(() => {
    if (userData?.timeZone) {
      setSelectedTimeZone(userData.timeZone);
    }
  }, [userData]);

  const handleTimeZoneChange = (e: any) => {
    setSelectedTimeZone(e.value);
  };
  //------------------------------- Handlers -----------------------------//

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    setPasswordsMatch(event.target.value === confirmPassword);
  };

  const handleConfirmPasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(event.target.value);
    setPasswordsMatch(event.target.value === password);
  };

  const [checkedtemporary, setCheckedtemporary] = useState(false);
  const handleCheckboxChangeTemporary = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckedtemporary(e.target.checked);
  };
  const [checkedlogoutall, setCheckedlogoutall] = useState(false);
  const handleCheckboxChangeLogoutAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckedlogoutall(e.target.checked);
  };
  //------------------------------ User Data -------------------------//

  const { toast } = useToast();

  //------------------------------ UseForm ------------------------------//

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

  const {
    register,
    setValue,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<UserFormData>({ resolver: yupResolver(schema) });

  useEffect(() => {
    if (
      (errors.firstName?.message,
      errors.lastName?.message,
      errors.email?.message,
      errors.timeZone?.message,
      errors.language?.message,
      errors.company?.message,
      errors.department?.message,
      errors.jobTitle?.message,
      errors.tag?.message,
      errors.accessType?.message,
      errors.newPassword?.message,
      errors.confirmPassword?.message)
    ) {
      setChangeTab(0);
    }
    if (errors.newPassword?.message || errors.confirmPassword?.message) {
      setChangeTab(1);
    }
  }, [errors]);
  const onSubmit = (data: any) => {
    let updatedNodes: any = [];
    let updateNode = {
      firstName: data?.firstName,
      lastName: data?.lastName,
      email: data?.email,
      description: data?.description,
      timeZone: selectedTimeZone,
      language: selectedLanguage?.key,
      dateFormat: selectedDateFormat?.key,
      company: data?.company || "", // Assuming company is captured from the form
      department: data?.department || "", // Assuming department is captured from the form
      jobTitle: data?.jobTitle || "", // Assuming jobTitle is captured from the form
      tag: data?.tag,
      landingPage: selectedCategorylandingpage?.key,
      accessType: selectedCategory?.key,
      isActive: userData?.isActive,
      isExternal: userData?.isExternal,
      emailVerified: userData?.isVerifyEmailEnabled,
      isUpdPasswordEnabled: null,
      isUpdUserLocaleEnabled: null,
      isUpdProfileEnabled: null,
      isVerifyEmailEnabled: null,
      newPassword: data?.newPassword,
      newAttributes: [],
    };
    updatedNodes.push(updateNode);
    updateUserMutation({
      variables: {
        updateUserDetailsId: userId,
        updateUserInput: updateNode,
      },
    })
      .then(async (res: any) => {
        let loading = true;
        // Assuming updateUserMutation resolves successfully
        // Refetch user data after mutation is completed
        userDataRefetch();
        loading = false;
        if (res?.errors) {
          throw res.errors;
        }

        // Show success toast or perform other actions
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User Updated"),
          life: 3000,
        });
      })
      .catch((error: any) => {
        // Handle errors
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });

    // You can also update the state or perform other actions with the form data here
    setNewUserData(data);
  };

  //------------------------------ Reset User Data -------------------------//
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
  const dispatch = useAppDispatch();

  const resetPicture = () => {
    UsersService.resetPicture(userId as string)
      .then(async (res) => {
        setResetPhotoDia(false);
        window.location.reload();
        userDataRefetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Your profile picture has been reset"),
          life: 3000,
        });
        userDataRefetch({
          userId: userId, // value for 'userId'
          userSessionsId: userId, // value for 'userSessionsId'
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
  const PhotoUpdate = () => {
    return (
      <div>
        <Button
          label={photo ? t("Update Photo") : t("Add Photo")}
          onClick={() => {
            setPhotoDia(true);
          }}
          className="ml-7"
        />

        {/* {photo ? (
          <Button
            className="p-button-danger mr-2"
            label={t("Reset Photo")}
            style={{ marginLeft: "0.5em" }}
            onClick={() => {
              setResetPhotoDia(true);
              UsersService.userInfo(auth.auth.id as string).then(async (res: any) => {
                dispatch(
                  login({
                    ...auth.auth,
                    imageUrl: res.data.properties.imageUrl,
                  }),
                );
              });
            }}
          />
        ) : (
          ""
        )} */}

        <Dialog
          header={t("Reset Profile Picture")}
          visible={resetPhotoDia}
          style={{ width: "450px" }}
          onHide={() => {
            UsersService.userInfo(auth.auth.id as string).then(async (res: any) => {
              dispatch(
                login({
                  ...auth.auth,
                  imageUrl: res.data.properties.imageUrl,
                }),
              );
            });
            setResetPhotoDia(false);
            userDataRefetch({
              userId: userId, // value for 'userId'
              userSessionsId: userId, // value for 'userSessionsId'
            });
          }}
          footer={renderFooterReset}
        >
          <div>
            <span>{t("Are you sure want to reset your profile picture?")} </span>
          </div>
        </Dialog>
      </div>
    );
  };
  const formatDate = (dateString: string | number | Date) => {
    const date = new Date(dateString);
    const formattedDate = `${("0" + date.getDate()).slice(-2)}.${("0" + (date.getMonth() + 1)).slice(
      -2,
    )}.${date.getFullYear()} - ${("0" + date.getHours()).slice(-2)}:${("0" + date.getMinutes()).slice(-2)}`;
    return formattedDate;
  };
  const [descriptionCharLenght, setDescriptionCharLenght] = useState<number>(
    userData?.description ? userData.description.length : 0,
  );

  const handleDescriptionCharLimit = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const inputText = event.target.value;
    setDescriptionCharLenght(inputText.length);
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        {loading ? (
          <SignumLoading></SignumLoading>
        ) : (
          <div className="card">
            <div className="grid">
              <div className="col-10">
                {/* //----------------------------------------------------------- */}
                <div style={{ height: "1rem" }}></div>
                <TabView activeIndex={changeTab} onTabChange={(e) => setChangeTab(e.index)}>
                  <TabPanel header={t("General")}>
                    <div>
                      <div className="grid">
                        {/* //------------------------------------------------ ID ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="Id">{t("ID")}</label>
                          </p>

                          <InputText
                            disabled
                            className="flex align-items-center"
                            autoComplete="off"
                            defaultValue={userId || ""}
                            style={{ width: "100%" }}
                          />
                        </div>
                        {/* //------------------------------------------------ UserName ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="UserName"> {t("User Name")}</label>
                          </p>
                          <InputText
                            disabled
                            className="flex align-items-center  font-bold  "
                            autoComplete="off"
                            defaultValue={userData?.username || ""}
                            style={{ width: "100%" }}
                          />
                        </div>
                        {/* //------------------------------------------------ Created At ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="UserName"> {t("Created At")}</label>
                          </p>
                          <InputText
                            disabled
                            className="flex align-items-center  font-bold  "
                            autoComplete="off"
                            defaultValue={formatDate(userData?.createdAt) || ""}
                            style={{ width: "100%" }}
                          />
                        </div>
                      </div>
                      {/* //------------------------------------------------3rd Row --------------------------------// */}
                      <div className="grid">
                        {/* //------------------------------------------------ First Name ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="FirstName">{t("First Name")}</label>
                          </p>
                          <InputText
                            {...register("firstName")}
                            className="flex align-items-center required w-full justify-content-end "
                            autoComplete="off"
                            defaultValue={userData?.firstName || ""}
                            style={{ width: "100%" }}
                          />
                          <p className="flex justify-content-start" style={{ color: "red" }}>
                            {errors.firstName?.message}
                          </p>
                        </div>
                        {/* //------------------------------------------------ Last Name ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="LastName">{t("Last Name")}</label>
                          </p>
                          <InputText
                            {...register("lastName")}
                            className="flex align-items-center required w-full justify-content-end "
                            autoComplete="off"
                            defaultValue={userData?.lastName || ""}
                            style={{ width: "100%" }}
                          />
                          <p className="flex justify-content-start" style={{ color: "red" }}>
                            {errors.lastName?.message}
                          </p>
                        </div>
                        {/* //------------------------------------------------ E-mail ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="email">{t("Email")}</label>
                          </p>
                          <InputText
                            {...register("email")}
                            className="flex align-items-center required w-full justify-content-end "
                            autoComplete="off"
                            defaultValue={userData?.email || ""}
                            style={{ width: "100%" }}
                          />
                          <p className="flex justify-content-start" style={{ color: "red" }}>
                            {errors.email?.message}
                          </p>
                        </div>
                      </div>
                      {/* //------------------------------------------------ 4th Row --------------------------------// */}

                      <div className="grid">
                        {/* //------------------------------------------------ Company ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="company"> {t("Company")}</label>
                          </p>
                          <InputText
                            {...register("company")}
                            disabled
                            autoComplete="off"
                            defaultValue={userData?.company || ""}
                            style={{ width: "100%" }}
                          />
                        </div>
                        {/* //------------------------------------------------ Department ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="Department"> {t("Department")}</label>
                          </p>
                          <InputText
                            {...register("department")}
                            disabled
                            autoComplete="off"
                            defaultValue={userData?.department || ""}
                            style={{ width: "100%" }}
                          />
                        </div>
                        {/* //------------------------------------------------ Job Title ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="jobTitle"> {t("Job Title")}</label>
                          </p>
                          <InputText
                            {...register("jobTitle")}
                            disabled
                            autoComplete="off"
                            defaultValue={userData?.jobTitle || ""}
                            style={{ width: "100%" }}
                          />
                        </div>
                      </div>
                      {/* //------------------------------------------------ 5th Row --------------------------------// */}
                      <div className="grid">
                        {/* //------------------------------------------------ Tag ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label htmlFor="tag"> {t("Tag")}</label>
                          </p>
                          <InputText
                            {...register("tag")}
                            disabled
                            autoComplete="off"
                            defaultValue={userData?.tag || ""}
                            style={{ width: "100%" }}
                          />
                        </div>
                        {/* //------------------------------------------------ landing page ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label>{t("Landing Page")}</label>
                          </p>
                          <Dropdown
                            {...register("landingPage")}
                            defaultValue={selectedCategorylandingpage}
                            value={selectedCategorylandingpage}
                            onChange={handleCategoriesLandingChange}
                            options={categorieslandingpage}
                            optionLabel="name"
                            placeholder={t("Select a Page")}
                            className="w-full required"
                            emptyMessage={t("No Data Found")}
                          />
                        </div>

                        {/* //------------------------------------------------ Access Type ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label>{t("Access Type")}</label>
                          </p>

                          <Dropdown
                            {...register("accessType")}
                            defaultValue={userData?.accessType || ""}
                            value={selectedCategory}
                            onChange={handleCategoriesChange}
                            options={categories}
                            optionLabel="name"
                            placeholder={t("Select Type")}
                            className="w-full required"
                            emptyMessage={t("No Data Found")}
                          />
                        </div>
                      </div>
                      {/* //------------------------------------------------ 6th Row --------------------------------// */}
                      <div className="grid">
                        {/* //------------------------------------------------ Language ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label>{t("Language")}</label>
                          </p>

                          <Dropdown
                            {...register("language")}
                            defaultValue={selectedLanguage}
                            value={selectedLanguage}
                            onChange={handleLanguageChange}
                            options={languages}
                            optionLabel="name"
                            placeholder={t("Select a Language")}
                            className="w-full required"
                            emptyMessage={t("No Data Found")}
                          />
                        </div>
                        {/* //------------------------------------------------ Date Format ------// */}
                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            <label>{t("Date Format")}</label>
                          </p>

                          <div className=" flex justify-content-start">
                            <Dropdown
                              {...register("dateFormat")}
                              defaultValue={userData?.dateFormat || ""}
                              value={selectedDateFormat}
                              onChange={handleDateFormatChange}
                              options={dateFormat}
                              optionLabel="name"
                              placeholder={t("Select a Date Format")}
                              className="w-full required"
                              emptyMessage={t("No Data Found")}
                            />
                          </div>
                        </div>
                        {/* //------------------------------------------------ Time Zone ------// */}

                        <div className="xl:col-4 md:col-4 sm:col-12">
                          <p>
                            {" "}
                            <label>{t("Time Zone")}</label>
                          </p>
                          <div className=" flex justify-content-start w-full">
                            <Dropdown
                              {...register("timeZone")}
                              defaultValue={userData?.timeZone || ""}
                              value={selectedTimeZone}
                              onChange={handleTimeZoneChange}
                              options={TimezoneOptions}
                              optionLabel="text"
                              placeholder={selectedTimeZone ? selectedTimeZone : t("Select a City")}
                              className="w-full required"
                              emptyMessage={t("No Data Found")}
                            />
                          </div>
                        </div>
                      </div>
                      {/* //------------------------------------------------ 7th Row --------------------------------// */}
                      <div className="grid">
                        {/* //------------------------------------------------ Description ------// */}
                        <div className="col-12">
                          <p>
                            <label htmlFor="input">{t("Description")}</label>
                          </p>
                          <InputTextarea
                            {...register("description")}
                            className="flex align-items-center pb-1 w-full justify-content-end"
                            autoComplete="off"
                            maxLength={1000}
                            defaultValue={userData?.description || ""}
                            style={{ width: "100%", height: "11rem", resize: "none" }}
                            onChange={handleDescriptionCharLimit}
                          />
                          {descriptionCharLenght > 999 ? (
                            <p className="text-sm font-medium line-height-1 mt-2" style={{ color: "red" }}>
                              {t("*Max character limit is 1000")}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </TabPanel>
                  <TabPanel header={t("Password")}>
                    {/* <PersonalPasswordForm></PersonalPasswordForm> */}
                    <PasswordTab
                      register={register}
                      addDia={true}
                      control={control}
                      password={password}
                      handlePasswordChange={handlePasswordChange}
                      errors={errors}
                      confirmPassword={confirmPassword}
                      handleConfirmPasswordChange={handleConfirmPasswordChange}
                      passwordsMatch={passwordsMatch}
                      checkedtemporary={false}
                      handleCheckboxChangeTemporary={handleCheckboxChangeTemporary}
                      editDia={false}
                      checkedlogoutall={false}
                      handleCheckboxChangeLogoutAll={handleCheckboxChangeLogoutAll}
                    ></PasswordTab>
                  </TabPanel>
                </TabView>
                {/* //------------------------------------------------2nd Row --------------------------------// */}
              </div>{" "}
              <div className="col-2 mt-5">
                <div className="flex justify-content-center pt-3">
                  <img
                    src={data?.User?.properties?.imageUrl!=="" ? data?.User?.properties?.imageUrl as any : "/assets/demo/images/avatar/profile.png"}
                    style={{
                      borderRadius: "50%",
                      width: "200px", // Ensure the width and height are the same for a perfect circle
                      height: "200px", // Ensure the width and height are the same for a perfect circle
                      objectFit: "cover", // Ensures the image fills the circle without stretching
                    }}
                  />
                </div>{" "}
                <div style={{ height: "3rem" }}></div>
                <PhotoUpdate></PhotoUpdate> <div style={{ height: "17rem" }}></div>
                <div className="flex  align-items-end justify-content-center">
                  <label></label>
                  <Button
                    className="flex align-item-end justify-content-center w-full"
                    style={{ height: "4rem" }}
                    type="submit"
                    onClick={() => {
                      setValue("company", userData?.company);
                      setValue("dateFormat", selectedDateFormat?.key);
                      setValue("department", userData?.department);
                      setValue("jobTitle", userData?.jobTitle);
                      setValue("confirmPassword", password);
                      setValue("tag", userData?.tag);
                      setValue("accessType", userData?.accessType);
                      setValue("landingPage", userData?.landingPage);
                      setValue("language", userData?.language);
                      setValue("timeZone", selectedTimeZone);
                    }}
                  >
                    {t("Submit")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
        <ProfilePictureUpload photoDia={photoDia} setPhotoDia={setPhotoDia} photo={photo}></ProfilePictureUpload>
      </form>
    </>
  );
};
