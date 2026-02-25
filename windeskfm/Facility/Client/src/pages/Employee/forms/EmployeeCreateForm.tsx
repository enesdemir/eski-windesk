import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { TabPanel, TabView } from "primereact/tabview";
import { FileUpload } from "primereact/fileupload";
import React, { useEffect, useState, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import axios from "axios";
import env from "@env";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import { useAddEmployeeVirtualMutation, useAddUserMutation } from "@/graphql/mutations/user/addUser.mutations.hooks";
import { useGetUsersByIdLazyQuery } from "@/graphql/queries/user/userGetAll.queries.general.hooks";
import { GetUsersByIdQuery } from "@/graphql/types/user.generalTypes";
import UsersService from "@/services/users";
import { Chips } from "primereact/chips";
import {
  useEmployeeCreateMutation,
  useEmployeeUpdateMutation,
} from "@/graphql/mutations/employee/employee.mutation.hooks";
import CustomUserTreeClassification from "@/components/CustomUserTreeClassification/CustomUserTreeClassification";
import EmployeeService from "@services/employee";
import "./EmployeeForm.css";
import { InputMask } from "primereact/inputmask";
import { Dropdown } from "primereact/dropdown";
import CustomWorkSpace from "@/components/Workspaces/Workspaces";
import CustomRequestType from "@/components/RequestTypes/RequestTypes";
import { useRequestTypeByQuery } from "@/graphql/queries/workorder/requestTypeBy.queries.general.hooks";
import { Customers } from "@/Enums/Common/common.enum";
import { validateTurkishIdentityNumber, validateTurkishPhoneNumber } from "@/utils/validation.utils";
import { allowedNameCharRegex, handleNameKeyDown, handleNamePaste } from "@/utils/nameInput.utils";
import { useCheckEmployeeTcknPhoneLazyQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import CustomCompanyDropdown from "@/components/CustomCompanyDropdown/CustomCompanyDropdown";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

interface Params {
  editableId: string | undefined | null;
  handleFormClose?: () => void;
  handleFormSubmit?: () => void;
  handleOpenEditForm?: (employeeId: string) => void;
}

type FileObject = {
  objectURL?: string;
  name?: string;
};

const EmployeeCreateForm = ({ editableId, handleFormClose, handleFormSubmit, handleOpenEditForm }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  // const [data, setData] = useState<AnnouncementsQuery["announcements"][0]>();
  const [data, setData] = useState<any>();
  const [codeUserCategory, setCodeUserCategory] = useState<string>("");
  const language = useAppSelector((state) => state.language.language);
  const isEdit = editableId === undefined || editableId === null ? false : true;
  const auth = useAppSelector((state) => state.auth);
  const [files, setFiles] = useState<any[]>([]);
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [requestTypes, setRequestTypes] = useState<any[]>([]);
  const [requestTypesModified, setRequestTypesModified] = useState<any[]>([]);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const customerCode = env.VITE_API_CUSTOMER_CODE;
  const gidAsUsername = useFeatureFlag("gid_username"); //TCKN AS USERNAME
  const isFreeIpaActivated = useFeatureFlag("sync_users_to_freeipa"); //FREEIPA SYNC

  const [checkEmployeeTcknPhone] = useCheckEmployeeTcknPhoneLazyQuery();

  const isBusinessCategory = codeUserCategory?.startsWith("2") || false;
  const isPublicEmployeeCategory = codeUserCategory === "1-0-0";

  const schema = useMemo(() => {
    return yup.object({
      employeeCategory: yup.string().required(t("This field is required")),
      firstName: yup
        .string()
        .required(t("This field is required"))
        .max(70, t("This field accepts max 70 characters"))
        .matches(/^[A-Za-zÇçĞğİıÖöŞşÜü\s'-]+$/, t("This field accepts only letters")),
      lastName: yup
        .string()
        .required(t("This field is required"))
        .max(70, t("This field accepts max 70 characters"))
        .matches(/^[A-Za-zÇçĞğİıÖöŞşÜü\s'-]+$/, t("This field accepts only letters")),
      company: yup
        .string()
        .nullable()
        .test("company-required-for-business", t("This field is required"), (value) => {
          if (isBusinessCategory) {
            return !!value && value.trim() !== "";
          }
          return true; // Optional when not business category
        })
        .max(70, t("This field accepts max 70 characters")),
      jobTitle: yup.string().required(t("This field is required")).max(70, t("This field accepts max 70 characters")),
      phone: yup
        .string()
        .required(t("This field is required"))
        .test("phone-format", t("invalid-mobile-phone"), (value) => {
          if (!value) return false;
          return validateTurkishPhoneNumber(value);
        }),
      email: yup
        .string()
        .test("email-required", t("This field is required"), (value) => {
          if (isFreeIpaActivated) {
            return !!value; // Required when isFreeIpaActivated is true
          }
          return true; // Optional when isFreeIpaActivated is false
        })
        .email(t("This field must be a valid email"))
        .max(70, t("This field accepts max 70 characters")),
      tckn: yup
        .string()
        .required(t("This field is required"))
        .test("tckn-format", t("Invalid TC identity number format"), (value) => {
          if (!value) return true; // Skip validation if empty
          return validateTurkishIdentityNumber(value);
        })
        .max(11, t("This field accepts max 11 characters")),
      department: yup.string().test("department-required", t("This field is required"), (value) => {
        if (isFreeIpaActivated) {
          return !!value; // Required when isFreeIpaActivated is true
        }
        return true; // Optional when isFreeIpaActivated is false
      }),
      gender: yup.string().required(t("This field is required")),
      workspace: yup
        .array()
        .nullable()
        .transform((value) => (Array.isArray(value) ? value : []))
        .test("workspace-required", t("This field is required"), (value) => {
          // Public employee category (1-0-0) için workspace zorunlu değil
          if (isPublicEmployeeCategory) {
            return true;
          }
          return Array.isArray(value) && value.length > 0;
        }),
      requestType: yup
        .array()
        .nullable()
        .transform((value) => (Array.isArray(value) ? value : []))
        .test("requestType-required", t("This field is required"), (value) => {
          // Public employee category (1-0-0) için requestType zorunlu değil
          if (isPublicEmployeeCategory) {
            return true;
          }
          return Array.isArray(value) && value.length > 0;
        }),
    });
  }, [codeUserCategory, isBusinessCategory, isPublicEmployeeCategory, isFreeIpaActivated, t]);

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
      // imageWhere2: {
      //   isDeleted: false,
      // },
    },
  });
  const {
    data: dataRequestTypes,
    loading: loadingRequestTypes,
    error,
  } = useRequestTypeByQuery({
    variables: {
      // workSpacesWhere2: {
      //   id_IN: data.map((item: any) => item.value),
      // },
      // requestTypeByConnectionWhere2: {
      //   edge: {
      //     isDeleted: false,
      //   },
      // },
    },
  });
  useEffect(() => {
    if (editableId !== undefined && editableId !== null) {
      fetchData().then((res) => {
        let user: GetUsersByIdQuery["users"][0]["parentOfUsers"][0] | null =
          res?.data?.users?.[0]?.parentOfUsers?.[0] ?? null;
        if (user !== null) {
          Object.keys(user).forEach(function (key, index) {
            if (key === "image" && user[key as keyof typeof user]) {
              const userKey = user[key as keyof typeof user];
              if (Array.isArray(userKey) && userKey[0] && typeof userKey[0] === "object" && "url" in userKey[0]) {
                setSelectedImage(userKey[0]["url"] as string);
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
    setError,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  const [employeeCreateMutation, { loading: employeeCreateLoading, error: employeeCreateError }] =
    useEmployeeCreateMutation();

  const [addEmployeeVirtualMutation, { loading: addEmployeeVirtualLoading, error: addEmployeeVirtualError }] =
    useAddEmployeeVirtualMutation();

  useEffect(() => {
    if (isPublicEmployeeCategory) {
      setValue("requestType", []);
      setRequestTypes([]);
      setValue("company", "");
    }
  }, [isPublicEmployeeCategory, setValue]);

  useEffect(() => {
    if (isEdit === false) {
      reset({
        firstName: "",
        firstName_ar: "",
        lastName: "",
        lastName_ar: "",
        email: "",
        company: "",
        department: "",
        jobTitle: "",
        jobTitle_ar: "",
        phone: "05",
        tckn: "",
        gender: "",
        workSpaces: [],
        requestTypes: [],
      });
    }
  }, [isEdit]);

  useEffect(() => {
    if (requestTypes) {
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

      const groupedRequestTypes = mappedRequestTypes.reduce((acc: any, curr: any) => {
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
      setRequestTypesModified(groupedRequestTypes);
    }
  }, [requestTypes]);
  const onSubmit = async (data: any) => {
    // Aynı TCKN / Telefon ile daha önce kayıt yapılmış mı kontrol et
    if (data?.tckn || data?.phone) {
      try {
        const { data: existingData } = await checkEmployeeTcknPhone({
          variables: {
            tckn: data.tckn || null,
            phone: data.phone || null,
            excludeUid: null,
          } as any,
          fetchPolicy: "network-only",
        });

        const existing = existingData?.employees || [];

        const tcknConflict = data.tckn ? existing.find((emp) => emp.tckn === data.tckn) : undefined;

        if (tcknConflict) {
          setError("tckn", {
            type: "manual",
            message: t("tckn-already-exists"),
          });

          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("tckn-already-exists"),
            life: 3000,
          });
          return;
        }

        const phoneConflict = data.phone ? existing.find((emp) => emp.phone === data.phone) : undefined;

        if (phoneConflict) {
          setError("phone", {
            type: "manual",
            message: t("phone-already-exists"),
          });

          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("phone-already-exists"),
            life: 3000,
          });
          return;
        }
      } catch (error: any) {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error?.message || t("phone-check-error"),
          life: 3000,
        });
        return;
      }
    }

    const newEmployee: any = {
      employeeInput: {
        employeePropsInput: {
          employeeCategoryStr: codeUserCategory,
          firstName: data?.firstName ? data?.firstName : "",
          firstName_ar: data?.firstName_ar ? data?.firstName_ar : "",
          lastName: data?.lastName ? data?.lastName : "",
          lastName_ar: data?.lastName_ar ? data?.lastName_ar : "",
          jobTitle: data?.jobTitle ? data?.jobTitle : "",
          jobTitle_ar: data?.jobTitle_ar ? data?.jobTitle_ar : "",
          email: data?.email ? data?.email : "",
          company: data?.company ? data?.company : "",
          department: data?.department ? data?.department : "",
          phone: data?.phone ? data?.phone : "",
          tckn: data?.tckn ? data?.tckn : "",
          gender: data?.gender ? data?.gender : "",
          // Public employee category için boş array gönder, diğerleri için requestTypesModified
          workSpaces: isPublicEmployeeCategory ? [] : (requestTypesModified.length > 0 ? requestTypesModified : undefined),
        },
        employeeStatu: "EmployeeStatu1",
      },
    };
    employeeCreateMutation({ variables: newEmployee })
      .then((res) => {
        if (res?.data?.employeeCreate && res.data.employeeCreate.length > 0) {
          const newVirtualEmployee: any = {
            addEmployeeInput: {
              pid: res?.data?.employeeCreate?.[0]?.pid,
              pidOrder: res?.data?.employeeCreate?.[0]?.pidOrder,
              referenceId: res?.data?.employeeCreate?.[0]?.uid,
              referenceLabel: ["Employee"],
            },
          };

          addEmployeeVirtualMutation({ variables: newVirtualEmployee });
        }

        if (selectedImage) {
          // Only process if selectedImage is a base64 data URL (newly uploaded image)
          if (selectedImage.startsWith("data:")) {
            const urlAdd =
              env.VITE_API_EMPLOYEE + "employee/employee/addPicture/" + res?.data?.employeeCreate?.[0]?.uid;
            const file = base64ToFile(selectedImage, "uploaded-image.jpg", "image/jpeg");

            const formData = new FormData();
            formData.append("file", file);

            axios.post(urlAdd, formData).then((response) => {});
          }
        }

        //Add Attachments

        if (files.length > 0) {
          const filesInput = {
            uid: res?.data?.employeeCreate?.[0]?.uid,
            labels: ["Employee"],
            key: res?.data?.employeeCreate?.[0]?.key,
          };
          const formData: any = new FormData();

          for (let i = 0; i < files.length; i++) {
            formData.append("documents", files[i]);
          }

          formData.append("body", JSON.stringify(filesInput));

          EmployeeService.addFiles(formData)
            .then(async (res) => {
              setFiles([]);
            })
            .catch((err) => {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: err.response ? err.response.data.message : err.message,
                life: 3000,
              });
            });
        }

        const createdEmployeeUid = res?.data?.employeeCreate?.[0]?.uid;

        handleFormSubmit && handleFormSubmit();
        handleFormClose && handleFormClose();

        // Open edit form after successful creation
        if (handleOpenEditForm && createdEmployeeUid) {
          setTimeout(() => {
            handleOpenEditForm(createdEmployeeUid);
          }, 100); // Small delay to ensure the create form closes first
        }

        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Employee Created"),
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
  };

  const base64ToFile = (base64: string, fileName: string, mimeType: string): File => {
    // Check if the string is actually a base64 data URL
    if (!base64.startsWith("data:")) {
      throw new Error("Invalid base64 string: must be a data URL");
    }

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

  // Add Files

  const documentExtensions = ["pdf", "doc", "docx", "xlsx", "xls"] as const;
  const imageExtensions = ["jpeg", "jpg", "png"] as const;

  const getFileExtension = (file: FileObject, key: "objectURL" | "name"): string | undefined =>
    file[key]?.split(".").pop();

  const isDocument = (file: FileObject): boolean =>
    documentExtensions.includes(getFileExtension(file, "objectURL") as (typeof documentExtensions)[number]) ||
    documentExtensions.includes(getFileExtension(file, "name") as (typeof documentExtensions)[number]);

  const getImageSrc = (file: FileObject): string => {
    const fileExt = getFileExtension(file, "name");
    if (imageExtensions.includes(fileExt as (typeof imageExtensions)[number])) {
      return file.objectURL ?? "/documentIcons/null-doc.png";
    }
    return "/documentIcons/null-doc.png";
  };

  const itemTemplate = (inFile: object, props: any) => {
    const file = inFile as any;
    return null;
  };

  const removeFile = (rfile: any) => {
    setFiles(files.filter((file: any) => file?.name !== rfile.name));
    if (rfile.id) {
      let rfileParams = {
        idLabel: [
          {
            id: rfile.id.toString(),
            labels: rfile.labels,
          },
        ],
        mainNode: [
          {
            id: editableId !== undefined && editableId !== null ? editableId.toString() : "",
            labels: ["Announcement"],
          },
        ],
      };

      EmployeeService.deleteFiles(rfileParams)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("File Deleted"),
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
    }
  };

  return (
    <form id="ClientComponentForm">
      <SignumGeneralDialog
        title={isEdit === false ? t("Add Employee") : isEdit === true ? t("Edit Employee") : ""}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "60vw", minWidth: "50vw", minHeight: "20vw" }}
        handleSubmit={() => {
          handleSubmit(
            onSubmit,
            (errors) => {
              // Validation hatalarını console'a yazdır
              console.error("Form validation errors:", errors);
              // İlk hatayı toast ile göster
              const firstError = Object.keys(errors)[0];
              if (firstError && errors[firstError]) {
                toast?.current?.show({
                  severity: "error",
                  summary: t("Validation Error"),
                  detail: errors[firstError]?.message || t("Please fill in all required fields"),
                  life: 3000,
                });
              }
            }
          )();
        }}
        submitButtonLoading={employeeCreateLoading}
      >
        <TabView renderActiveOnly={false}>
          <TabPanel header={t("General")}>
            {loading || employeeCreateLoading ? (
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
                    <div className={`field col-12 md:col-6 ${gidAsUsername || isFreeIpaActivated ? "required" : ""}`}>
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("TC Identity Number")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("tckn")}
                        style={{ width: "100%" }}
                        defaultValue={data?.tckn || ""}
                        maxLength={11}
                        placeholder={t("Enter TC identity number (11 digits)")}
                        className={gidAsUsername || isFreeIpaActivated ? "required" : ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.tckn?.message}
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
                        {t("Name (Non-Latin)")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("firstName_ar")}
                        style={{ width: "100%" }}
                        defaultValue={data?.firstName_ar || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.firstName_ar?.message}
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
                        {t("Surname (Non-Latin)")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("lastName_ar")}
                        style={{ width: "100%" }}
                        defaultValue={data?.lastName_ar || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.lastName_ar?.message}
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
                        className="required"
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.jobTitle?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Job Title (Non-Latin)")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        autoComplete="off"
                        {...register("jobTitle_ar")}
                        style={{ width: "100%" }}
                        defaultValue={data?.jobTitle_ar || ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.jobTitle_ar?.message}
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
                        required={isPublicEmployeeCategory ? "" : "required"}
                        disabled={isPublicEmployeeCategory}
                        onChange={(selectedValues: any) => {
                          setRequestTypes(selectedValues);
                        }}
                      />
                    </div>
                    {/* Workspace and request TYpe-------------------------------------- */}

                    <div className="field col-12 md:col-6 required">
                      <CustomUserTreeClassification
                        fieldLabel="Employee Category"
                        name="employeeCategory"
                        placeholder={t("Select Employee Category")}
                        control={control}
                        errors={errors}
                        data={data?.userCategory}
                        classificationLabel="EmployeeCategory"
                        className="text-sm font-medium line-height-1"
                        setCode={setCodeUserCategory}
                        required="required"
                      />
                    </div>

                    <div className={`field col-12 md:col-6 ${isBusinessCategory ? "required" : ""}`}>
                      <CustomCompanyDropdown
                        control={control}
                        name="company"
                        showLabel={true}
                        fieldLabel="Company"
                        className="text-sm font-medium line-height-1"
                        disabled={isPublicEmployeeCategory}
                        required={isBusinessCategory ? "required" : ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.company?.message}
                      </p>
                    </div>

                    <div className={`field col-12 md:col-6 ${isFreeIpaActivated ? "required" : ""}`}>
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="ClientComponentFormNameTitle"
                      >
                        {t("Email")}
                      </h5>
                      <InputText
                        id="ClientComponentFormNameInputText"
                        type="email"
                        autoComplete="off"
                        {...register("email")}
                        style={{ width: "100%" }}
                        defaultValue={data?.email || ""}
                        className={isFreeIpaActivated ? "required" : ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.email?.message}
                      </p>
                    </div>

                    <div className={`field col-12 md:col-6 ${isFreeIpaActivated ? "required" : ""}`}>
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
                        className={isFreeIpaActivated ? "required" : ""}
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.department?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6 required">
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
                        placeholder="05xxxxxxxxx"
                        maxLength={11}
                        {...register("phone", {
                          onChange: (e) => {
                            let digits = e.target.value.replace(/\D/g, "");

                            // 05 prefix'i sabit tut
                            if (!digits.startsWith("05")) {
                              digits = "05" + digits.replace(/^0+/, "").replace(/^5?/, "");
                            }

                            // Minimum "05", maksimum 11 hane
                            if (digits.length < 2) digits = "05";
                            if (digits.length > 11) digits = digits.slice(0, 11);

                            e.target.value = digits;
                          },
                        })}
                        style={{ width: "100%" }}
                        defaultValue={data?.phone || "05"}
                        className="required"
                      />
                      <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                        {errors.phone?.message}
                      </p>
                    </div>

                    <div className="field col-12 md:col-6 required">
                      <h5
                        className="text-sm font-medium line-height-1"
                        style={{ marginBottom: "0.5em" }}
                        id="GenderTitle"
                      >
                        {t("Gender")}
                      </h5>
                      <Controller
                        name="gender"
                        control={control}
                        render={({ field }) => (
                          <Dropdown
                            id="GenderDropdown"
                            {...field}
                            options={[
                              { label: t("Male"), value: "MALE" },
                              { label: t("Female"), value: "FEMALE" },
                            ]}
                            placeholder={t("Select Gender")}
                            style={{ width: "100%" }}
                            className="required"
                          />
                        )}
                      />
                      <p style={{ color: "red" }} id="GenderErrorMsg">
                        {errors.gender?.message}
                      </p>
                    </div>

                    {/* Tag field removed as per requirement */}
                  </div>
                </div>
              </div>
            )}
          </TabPanel>
          <TabPanel header={t("Attachments")}>
            <div>
              <div className="col-12 maintenance-file-upload-div" style={{ paddingTop: "1rem" }}>
                <div className="card">
                  <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                    {t("File Upload")}
                  </h5>
                  <FileUpload
                    {...register("file")}
                    className="file-upload-container-create-task"
                    maxFileSize={10000000} //10mb
                    customUpload={true}
                    onSelect={(e: any) => {
                      for (let i = 0; i < e.originalEvent.target.files.length; i++) {
                        const selectedFile = e.originalEvent.target.files[i];
                        // 10MB kontrolü
                        if (selectedFile && selectedFile.size <= 10000000) {
                          setFiles((prev: any) => [...prev, selectedFile]);
                        }
                      }
                    }}
                    auto={true}
                    multiple
                    accept="/*"
                    chooseOptions={{
                      icon: "pi pi-fw pi-upload",
                      label: t("Choose"),
                      className: "p-button-text file-upload-create-task",
                      iconOnly: true,
                    }}
                    emptyTemplate={<p className="m-0 text-center"> {t("Select File")} </p>}
                    itemTemplate={itemTemplate}
                    invalidFileSizeMessageSummary={""}
                    invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                  />
                  {files.map((file: any, f: any) => {
                    return (
                      <div className="flex align-items-center flex-wrap" style={{ padding: "2rem 1rem" }} key={f}>
                        <div className="flex align-items-center" style={{ width: "80%" }}>
                          {isDocument(file) ? (
                            <img
                              alt={file.name}
                              title={file.name}
                              role="presentation"
                              width={100}
                              src={`/documentIcons/${getFileExtension(file, "name")}.png`}
                            />
                          ) : (
                            <img
                              alt={file.name}
                              title={file.name}
                              role="presentation"
                              src={getImageSrc(file)}
                              width={100}
                            />
                          )}

                          <Button
                            label={file?.name}
                            link
                            onClick={() => window.open(file?.objectURL)}
                            disabled={!file?.url}
                          />
                        </div>
                        <Button
                          type="button"
                          icon="pi pi-times"
                          className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                          onClick={() => removeFile(file)}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </form>
  );
};

export default EmployeeCreateForm;
