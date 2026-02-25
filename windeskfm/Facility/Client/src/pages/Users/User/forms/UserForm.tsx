import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { TabPanel, TabView } from "primereact/tabview";
import { Chips } from "primereact/chips";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import axios from "axios";
import env from "@env";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import { useAddUserMutation } from "@/graphql/mutations/user/addUser.mutations.hooks";
import { useGetUsersByIdLazyQuery } from "@/graphql/queries/user/userGetAll.queries.general.hooks";
import { GetUsersByIdQuery } from "@/graphql/types/user.generalTypes";
import { useUpdateUserDetailsMutation } from "@/graphql/mutations/user/userform.mutations.hooks";
import UsersService from "@/services/users";
import "./UserForm.css";
import { InputSwitch } from "primereact/inputswitch";
import CustomWorkSpace from "@/components/Workspaces/Workspaces";
import CustomRequestType from "@/components/RequestTypes/RequestTypes";
import useGetRequestTypesByWorkspaceIdsAndCodes from "@/hooks/useGetRequestTypesByWorkspaceIdsAndCodes";
import { Customers } from "@/Enums/Common/common.enum";
import { ItemValue } from "survey-core";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { allowedNameCharRegex, handleNameKeyDown, handleNamePaste } from "@/utils/nameInput.utils";
interface Params {
  editableId: string | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
}

const UserForm = ({ editableId, handleFormClose, handleFormSubmit }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const siteManagementMenu = useFeatureFlag("site_management_menu");

  // const [data, setData] = useState<AnnouncementsQuery["announcements"][0]>();
  const [data, setData] = useState<any>();
  const [codePId, setCodePId] = useState<string>("");
  const [codeUserCategory, setCodeUserCategory] = useState<string>("");
  const language = useAppSelector((state) => state.language.language);
  const isEdit = editableId === undefined || editableId === null ? false : true;
  const auth = useAppSelector((state) => state.auth);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [requestTypes, setRequestTypes] = useState<any[]>([]);

  const { fetchRequestTypes } = useGetRequestTypesByWorkspaceIdsAndCodes();

  const customerCode = env.VITE_API_CUSTOMER_CODE;
  const schema = yup.object({
    username: yup.string().required(t("This field is required")).max(70, t("This field accepts max 70 characters")),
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
    email: yup.string().email(t("This field must be a valid email")).max(70, t("This field accepts max 70 characters")),
    workspace: yup
      .array()
      .nullable()
      .typeError(t("This field is required"))
      .test("workspace-required", t("This field is required"), (value) => {
        return Array.isArray(value) && value.length > 0;
      }),
    requestType: yup
      .array()
      .nullable()
      .typeError(t("This field is required"))
      .test("requestType-required", t("This field is required"), (value) => {
        return Array.isArray(value) && value.length > 0;
      }),
    // password: yup.string().when([], {
    //   is: () => !isEdit, // Eğer isEdit false ise validasyonu uygula
    //   then: yup
    //     .string()
    //     .required("This field is required")
    //     .min(8, "Password must be at least 8 characters")
    //     .matches(/[a-z]/, "Password must contain at least one lowercase letter")
    //     .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    //     .matches(/\d/, "Password must contain at least one number"),
    //   otherwise: yup.string(), // isEdit true ise validasyonu atla
    // }),
    // confirmPassword: yup.string().when([], {
    //   is: () => !isEdit, // Eğer isEdit false ise validasyonu uygula
    //   then: yup
    //     .string()
    //     .oneOf([yup.ref("password"), null], "Passwords must match")
    //     .required("This field is required"),
    //   otherwise: yup.string(), // isEdit true ise validasyonu atla
    // }),

    password: yup.string().when([], {
      is: () => !isEdit, // Eğer isEdit false ise validasyonu uygula
      then: yup.string().required(t("This field is required")),
      otherwise: yup.string(), // isEdit true ise validasyonu atla
    }),

    confirmPassword: yup.string().when([], {
      is: () => !isEdit, // Eğer isEdit false ise validasyonu uygula
      then: yup
        .string()
        .required(t("This field is required"))
        .oneOf([yup.ref("password"), null], t("Passwords must match")),
      otherwise: yup.string(), // isEdit true ise validasyonu atla
    }),
  });

  const [fetchData, { loading }] = useGetUsersByIdLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: editableId !== undefined && editableId !== null ? editableId : undefined,
      },
      parentOfUsersAggregateWhere2: {
        isDeleted: false,
      },
      imageWhere2: {
        isDeleted: false,
      },
      requestTypesConnectionWhere: {
        edge: {
          userId: editableId,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      workSpacesConnectionWhere: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  useEffect(() => {
    if (editableId !== undefined && editableId !== null) {
      fetchData().then((res) => {
        let user: GetUsersByIdQuery["users"][0]["parentOfUsers"][0] | null =
          res?.data?.users?.[0]?.parentOfUsers?.[0] ?? null;
        if (user !== null) {
          Object.keys(user).forEach(async function (key, index) {
            if (key === "image" && user[key as keyof typeof user]) {
              const userKey = user[key as keyof typeof user];
              if (Array.isArray(userKey) && userKey[0] && typeof userKey[0] === "object" && "url" in userKey[0]) {
                setSelectedImage(userKey[0]["url"] as string);
              }
            } else if (key === "workSpacesConnection") {
              const workSpaceKey = user[key as keyof typeof user];
              if (
                typeof workSpaceKey === "object" &&
                workSpaceKey !== null &&
                "edges" in workSpaceKey &&
                Array.isArray(workSpaceKey.edges) &&
                workSpaceKey.edges.length > 0
              ) {
                // Extract workspace IDs from the connection
                const workspaceIds = workSpaceKey.edges
                  .filter((edge) => edge.node && typeof edge.node === "object" && "referenceId" in edge.node)
                  .map((edge) => +(edge.node as any).referenceId);

                // Set the workspace values in the form
                setValue("workspace", workspaceIds);

                // Also update the workspaces state for the request type component
                const workspaceData = workSpaceKey.edges
                  .filter((edge) => edge.node && typeof edge.node === "object")
                  .map((edge) => {
                    const node = edge.node as any;
                    return {
                      value: +node.referenceId,
                    };
                  });

                setWorkspaces(workspaceData);

                // request type
                const requestTypeData = workSpaceKey.edges
                  .filter((edge) => edge.node && typeof edge.node === "object" && "requestTypesConnection" in edge.node)
                  .map((edge) => {
                    const node = edge.node as any;
                    return node.requestTypesConnection.edges
                      .map((edge) => edge.node)
                      .map((rt) => ({
                        code: rt.referenceCode,
                        id: +node.referenceId || "",
                      }));
                  })
                  .flat();

                setValue("requestType", requestTypeData);

                const requestTypeCodes = await fetchRequestTypes(
                  workspaceIds,
                  requestTypeData.map((rt) => rt.code),
                );
                if (requestTypeCodes) {
                  const codes = Array.from(new Set(requestTypeCodes.map((rt) => rt.code)));
                  const mappedRequestTypes = codes?.map((code) => {
                    const requestType = requestTypeCodes.find((rt) => rt.code === code && rt.language === language);
                    return {
                      value: {
                        code: requestType?.code,
                        id: requestType?.workspaceId,
                      },
                      label: requestTypeCodes
                        .filter((rt) => rt.code === code)
                        .map((rt) => ({
                          id: rt.workspaceId,
                          item: {
                            node: {
                              code: rt.code,
                              id: rt.id,
                              language: rt.language,
                              name: rt.name,
                            },
                          },
                        })),
                    };
                  });
                  setRequestTypes(mappedRequestTypes);
                }
              }
            } else {
              setValue(key, user[key as keyof typeof user]);
            }
          });
        }
      });
    }
  }, [editableId]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [addUserMutation, { loading: addUserLoading, error: addUserError }] = useAddUserMutation();

  const [updateUserMutation, { loading: updateUserLoading, error: updateUserError }] = useUpdateUserDetailsMutation();

  // const {
  //   data: pidData,
  //   loading: pidLoading,
  //   error: pidError,
  // } = useGetPidNoQuery({
  //   variables: {
  //     employeeCategory: codeUserCategory,
  //   },
  //   skip: codeUserCategory !== undefined ? false : true,
  // });

  // useEffect(() => {
  //   if (pidData?.getPid) {
  //     setValue("username", pidData.getPid);
  //   }
  // }, [pidData?.getPid]);

  useEffect(() => {
    if (isEdit === false) {
      reset({
        username: "",
        firstName: "",
        lastName: "",
        email: "",
        company: "",
        department: "",
        jobTitle: "",
        phone: "",
        password: "",
        confirmPassword: "",
        tag: undefined,
      });
    }
  }, [isEdit]);

  const onSubmit = async (data: any) => {
    let groupedRequestTypes: any[] = [];
    // if (requestTypes) {
    const mappedRequestTypes = requestTypes.map((item) => {
      return {
        id: item.value.id,
        label: item?.label
          ?.filter((val: any) => val?.item?.node?.code === item?.value?.code)
          ?.map((val: any) => {
            return val?.item;
          }),
      };
    });

    groupedRequestTypes = mappedRequestTypes.reduce((acc: any, curr: any) => {
      const requestTypes = curr.label.reduce((labelAcc: any, labelItem: any) => {
        const code = labelItem.node.code;
        // const id = labelItem.id.toString();  /////////// ????????????????? iptal edip alttakini yazdım atamer ?????????????????????????????
        const id = labelItem.node.id.toString();
        const language = labelItem.node.language; ////////// yeni ekledim atamer //////////////////////////

        const existing = labelAcc.find((item: any) => item["label.code"] === code);
        if (existing) {
          existing["label.id"].push(id);
        } else {
          labelAcc.push({ code: code, id: [id], language: language });
        } //yeni ekledim atamer

        return labelAcc;
      }, []);

      acc.push({ workSpaceId: curr.id.toString(), requestTypes });
      return acc;
    }, []);
    //}
    // else {
    //   toast?.current?.show({
    //     severity: "error",
    //     summary: t("Error"),
    //     detail: t("Please select at least one request type"),
    //     life: 3000,
    //   });
    //   return;
    // }

    if (groupedRequestTypes?.length === 0) {
      if (workspaces?.length > 0) {
        workspaces?.map((ws) => {
          groupedRequestTypes?.push({
            workSpaceId: ws?.value?.toString(),
            requestTypes: [],
          });
        });
      }
    } else {
      for (let i in workspaces) {
        const wsHasReqType = groupedRequestTypes?.filter(
          (item) => item?.workSpaceId?.toString() === workspaces[i]?.value?.toString(),
        );

        if (wsHasReqType?.length == 0) {
          groupedRequestTypes?.push({
            workSpaceId: workspaces[i]?.value?.toString(),
            requestTypes: [],
          });
        }
      }
    }


    if (isEdit === false) {
      let newUser: any = {};
      newUser = {
        addUserInput: {
          username: data?.username ? data?.username : "",
          firstName: data?.firstName ? data?.firstName : "",
          lastName: data?.lastName ? data?.lastName : "",
          email: data?.email ? data?.email : "",
          company: data?.company ? data?.company : "",
          department: data?.department ? data?.department : "",
          jobTitle: data?.jobTitle ? data?.jobTitle : "",
          phone: data?.phone ? data?.phone : "",
          newPassword: data?.password,
          tag: data?.tag ? data?.tag : undefined,
          isActive: true,
          workSpaces: groupedRequestTypes,
          // pidOrder:
          //   pidData === undefined || pidData?.getPid === null ? 0 : +Number(pidData?.getPid).toString().slice(-4),
          // employeeCategory: codeUserCategory,
        },
      };

      addUserMutation({ variables: newUser })
        .then((res) => {
          if (selectedImage) {
            const urlAdd = env.VITE_API_USER + "user/users/addPicture/" + res?.data?.AddUser?.referenceId;
            const file = base64ToFile(selectedImage, "uploaded-image.jpg", "image/jpeg");

            const formData = new FormData();
            formData.append("file", file);

            axios.post(urlAdd, formData).then((response) => {});
          }

          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();

          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User Created"),
            life: 3000,
          });
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    } else {
      let updateUser: any = {};
      updateUser = {
        userId: editableId,
        updateUserInput: {
          username: data?.username ? data?.username : "",
          firstName: data?.firstName ? data?.firstName : "",
          lastName: data?.lastName ? data?.lastName : "",
          email: data?.email ? data?.email : "",
          phone: data?.phone ? data?.phone : "",
          company: data?.company ? data?.company : "",
          department: data?.department ? data?.department : "",
          jobTitle: data?.jobTitle ? data?.jobTitle : "",
          tag: data?.tag ? data?.tag : undefined,
          isActive: data?.isActive,
          workSpaces: groupedRequestTypes,
        },
      };

      updateUserMutation({ variables: updateUser })
        .then((res:any) => {
          if (res?.data?.UpdateUserDetails?.properties?.imageUrl !== null && selectedImage === null) {
            UsersService.resetPicture(editableId as string).then((res) => {});
          }
          if (res?.data?.UpdateUserDetails?.properties?.imageUrl === null && selectedImage) {
            const urlAdd = env.VITE_API_USER + "user/users/addPicture/" + editableId;
            const file = base64ToFile(selectedImage, "uploaded-image.jpg", "image/jpeg");

            const formData = new FormData();
            formData.append("file", file);

            axios.post(urlAdd, formData).then((response) => {});
          }

          if (res?.data?.UpdateUserDetails?.properties?.imageUrl !== null && selectedImage) {
            if (res?.data?.UpdateUserDetails?.properties?.imageUrl !== selectedImage) {
              const urlUpdate = env.VITE_API_USER + "user/users/updatePicture/" + editableId;
              const file = base64ToFile(selectedImage, "uploaded-image.jpg", "image/jpeg");

              const formData = new FormData();
              formData.append("file", file);

              axios.put(urlUpdate, formData).then((response) => {});
            }
          }

          handleFormSubmit && handleFormSubmit();
          handleFormClose && handleFormClose();
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("User Updated"),
            life: 3000,
          });

         // console.log("res2222222222222222",res);
          

        // // if (res?.data?.['keycloakMessage']?.length > 0) {
        //    toast?.current?.show({
        //     severity: "warn",
        //     summary:t("Warning"),
        //    //detail: res?.data?.['keycloakMessage'],
        //      detail: "User Updated111111111", 
        //    life: 3000,
        //   //});
        //  }) 
        // // }



        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
          });
        });
    }
  };

  const base64ToFile = (base64: string, fileName: string, mimeType: string): File => {
    const byteString = atob(base64.split(",")[1]); // Base64 içeriğini çöz
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }

    return new File([uint8Array], fileName, { type: mimeType });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={isEdit === false ? t("Add User") : isEdit === true ? t("Edit User") : ""}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "60vw", minWidth: "50vw", minHeight: "20vw" }}
        handleSubmit={() => {
          handleSubmit(onSubmit)();
        }}
        submitButtonLoading={addUserLoading || updateUserLoading}
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("General")}>
            {loading || addUserLoading || updateUserLoading ? (
              <div className="form-spinner h-auto">
                <ProgressSpinner />
              </div>
            ) : (
              <div className="grid">
                <div className="col-12 lg:col-2">
                  <div className="grid formgrid p-fluid image-upload-wrapper" id="ClientComponentFormNameBox">
                    <div className="field col-12 sm:col-12 md:col-6 lg:col-6 image-upload-container">
                      {selectedImage ? (
                        <img src={selectedImage} alt="Profil" className="uploaded-image" />
                      ) : (
                        <label htmlFor="file-upload" className="upload-placeholder">
                          <i className="pi pi-plus"></i>
                        </label>
                      )}
                      <input
                        id="file-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        style={{ display: "none" }}
                      />
                    </div>
                    {selectedImage && (
                      <Button
                        className="upload-button"
                        label={t("Remove Image")}
                        severity="danger"
                        text
                        onClick={() => setSelectedImage(null)}
                      />
                    )}
                  </div>
                </div>

                <div className="col-12 lg:col-10">
                  <div className="grid formgrid p-fluid">
                    {/* <div className="col-6">
                      <div className="field">
                        <CustomUserTreeClassification
                          fieldLabel="User Category"
                          name="requestType"
                          placeholder={t("Select User Category")}
                          control={control}
                          errors={errors}
                          data={data?.userCategory}
                          classificationLabel="EmployeeCategory"
                          className="required text-sm font-medium line-height-1"
                          setCode={setCodeUserCategory}
                        />
                      </div>
                    </div> */}

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {siteManagementMenu ? t("TCKN") : t("User Name")}
                      </h5>
                      <InputText
                        className="required"
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        style={{ width: "100%" }}
                        // disabled={pidData === undefined || pidData?.getPid === null ? false : true}
                        disabled={isEdit}
                        defaultValue={data?.username || ""}
                        {...register("username")}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.username?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Name")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("firstName")}
                        style={{ width: "100%" }}
                        defaultValue={data?.firstName || ""}
                        className="required"
                        onKeyDown={handleNameKeyDown}
                        onPaste={handleNamePaste}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.firstName?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Surname")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("lastName")}
                        style={{ width: "100%" }}
                        defaultValue={data?.lastName || ""}
                        className="required"
                        onKeyDown={handleNameKeyDown}
                        onPaste={handleNamePaste}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.lastName?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Email")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("email")}
                        style={{ width: "100%" }}
                        defaultValue={data?.email || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.email?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Company")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("company")}
                        style={{ width: "100%" }}
                        defaultValue={data?.company || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.company?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Job Title")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("jobTitle")}
                        style={{ width: "100%" }}
                        defaultValue={data?.jobTitle || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.jobTitle?.message}
                      </p>
                    </div>

                    {/* Workspace and request TYpe-------------------------------------- */}
                    <div className="field col-12 md:col-6">
                      <CustomWorkSpace
                        fieldLabel={customerCode === Customers.EmlakYonetim ? "Site" : "Workspace"}
                        name="workspace"
                        placeholder={t("Select Workspace")}
                        control={control}
                        errors={errors}
                        data={data}
                        className="text-sm font-medium line-height-1"
                        required="required"
                        onChange={(selectedValues: any) => {
                          setWorkspaces(selectedValues);
                        }}
                      />
                    </div>
                    <div className="field col-12 md:col-6">
                      <CustomRequestType
                        fieldLabel="Request Type"
                        name="requestType"
                        placeholder={t("Select Request Type")}
                        control={control}
                        errors={errors}
                        data={workspaces}
                        className="text-sm font-medium line-height-1"
                        required="required"
                        onChange={(selectedValues: any) => {
                          setRequestTypes(selectedValues);
                        }}
                      />
                    </div>
                    {/* Workspace and request TYpe-------------------------------------- */}

                    {isEdit === false && (
                      <>
                        <div className="field col-12 md:col-6">
                          <h5
                            className="text-sm font-medium line-height-1"
                            style={{ marginBottom: "0.5em" }}
                            id="ClientComponentFormNameTitle"
                          >
                            {t("Password")}
                          </h5>

                          <Controller
                            defaultValue={data?.password || ""}
                            name="password"
                            control={control}
                            render={({ field }) => (
                              <Password
                                id="ClientComponentFormNameInputText"
                                onChange={(e) => field.onChange(e.target.value)}
                                autoComplete="off"
                                style={{ width: "100%" }}
                                toggleMask
                                // content={
                                //   <ul className="pl-2 ml-2 mt-0 line-height-3">
                                //     <li>{t("Password must be at least 8 characters")}</li>
                                //     <li>{t("Password must contain at least one lowercase letter")}</li>
                                //     <li>{t("Password must contain at least one uppercase letter")}</li>
                                //     <li>{t("Password must contain at least one number")}</li>
                                //   </ul>
                                // }
                                feedback={false}
                                inputClassName="required"
                              />
                            )}
                          />
                          <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                            {errors.password?.message}
                          </p>
                        </div>

                        <div className="field col-12 md:col-6">
                          <h5
                            className="text-sm font-medium line-height-1"
                            style={{ marginBottom: "0.5em" }}
                            id="ClientComponentFormNameTitle"
                          >
                            {t("Confirm Password")}
                          </h5>

                          <Controller
                            defaultValue={data?.confirmPassword || ""}
                            name="confirmPassword"
                            control={control}
                            render={({ field }) => (
                              <Password
                                className="required"
                                id="ClientComponentFormNameInputText"
                                onChange={(e) => field.onChange(e.target.value)}
                                autoComplete="off"
                                style={{ width: "100%" }}
                                toggleMask
                                feedback={false}
                                inputClassName="required"
                              />
                            )}
                          />
                          <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                            {errors.confirmPassword?.message}
                          </p>
                        </div>
                      </>
                    )}

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Department")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("department")}
                        style={{ width: "100%" }}
                        defaultValue={data?.department || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.department?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Telephone")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("phone")}
                        style={{ width: "100%" }}
                        defaultValue={data?.phone || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.phone?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6 structureChips">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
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
                            placeholder={t("Press Enter to add tag")}
                          />
                        )}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.tag?.message}
                      </p>
                    </div>

                    {isEdit && (
                      <div className="field col-12 md:col-6 structureChips">
                        <h5
                          className="text-sm font-medium line-height-1"
                          style={{ marginBottom: "0.5em" }}
                          id="ClientComponentFormNameTitle"
                        >
                          {t("Is Active")}
                        </h5>
                        <Controller
                          defaultValue={data?.tag || []}
                          name="isActive"
                          control={control}
                          render={({ field }) => (
                            // <Chips
                            //   value={field.value}
                            //   onChange={(e) => {
                            //     field.onChange(e.value);
                            //   }}
                            //   style={{ width: "100%" }}
                            //   placeholder={t("Press Enter to add tag")}
                            // />
                            <InputSwitch checked={field.value} onChange={(e) => field.onChange(e.value)} />
                          )}
                        />
                        <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                          {errors.isActive?.message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default UserForm;
