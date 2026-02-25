import { yupResolver } from "@hookform/resolvers/yup";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import { Button } from "primereact/button";
import { TabPanel, TabView } from "primereact/tabview";
import { Divider } from "primereact/divider";
import { FileUpload } from "primereact/fileupload";
import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import axios from "axios";
import env from "@env";

import { useAppSelector } from "@/app/hook";
import { SignumConfirmDialog, SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import { Chips } from "primereact/chips";
import {
  useEmployeeUpdateMutation,
  useUpdateUserVirtualMutation,
} from "@/graphql/mutations/employee/employee.mutation.hooks";
import { useUpdateCardMutation } from "@/graphql/mutations/employee/employee.mutation.hooks";
import CustomUserTreeClassification from "@/components/CustomUserTreeClassification/CustomUserTreeClassification";
import { useEmployeeIdCardsLazyQuery, useEmployeesLazyQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import { EmployeesQuery } from "@/graphql/types/employee.generalTypes";
import { useEmployeeCompaniesQuery } from "@/graphql/queries/employee/company.queries.general.hooks";
import { useEmployeeCategoriesLazyQuery } from "@/graphql/queries/user/userClassification.queries.general.hooks";
import { useAddUserMutation } from "@/graphql/mutations/user/addUser.mutations.hooks";
import EmployeeService from "@/services/employee";
import { useResizeListener } from "primereact/hooks";
import CustomEmployeeClassification from "@/components/CustomEmployeeClassification/CustomEmployeeClassification";
import "./EmployeeForm.css";
import CustomRequestType from "@/components/RequestTypes/RequestTypes";
import CustomWorkSpace from "@/components/Workspaces/Workspaces";
import useGetRequestTypesByWorkspaceIdsAndCodes from "@/hooks/useGetRequestTypesByWorkspaceIdsAndCodes";
import { Customers } from "@/Enums/Common/common.enum";
import { validateTurkishIdentityNumber, validateTurkishPhoneNumber } from "@/utils/validation.utils";
import { useCheckEmployeeTcknPhoneLazyQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import CustomCompanyDropdown from "@/components/CustomCompanyDropdown/CustomCompanyDropdown";
import { ManageIdCardsModal } from "@/pages/WorkOrderGraphQL/tabs/MyWorks/CommonActions/ManageIdCardsModal";

interface Params {
  editableId: string | undefined | null;
  handleFormClose?: () => void;
  handleFormEdit?: () => void;
  readOnly?: boolean;
}

type FileObject = {
  objectURL?: string;
  name?: string;
};

const EmployeeEditForm = ({ editableId, handleFormClose, handleFormEdit, readOnly = false }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  // const [data, setData] = useState<AnnouncementsQuery["announcements"][0]>();
  const [data, setData] = useState<any>();
  const [codeUserCategory, setCodeUserCategory] = useState<string>("");
  const language = useAppSelector((state) => state.language.language);
  const isEdit = editableId === undefined || editableId === null ? false : true;
  const auth = useAppSelector((state) => state.auth);
  const [employeeData, setEmployeeData] = useState<EmployeesQuery["employees"][0] | null>(null);
  const [showUserCreateConfirm, setShowUserCreateConfirm] = useState(false);
  const [eventData, setEventData] = useState({ width: 0, height: 0 });
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [files, setFiles] = useState<any[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<any>(null);
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [requestTypes, setRequestTypes] = useState<any[]>([]);
  const [companyUid, setCompanyUid] = useState<string | null>(null);
  const [employeeCategoryName, setEmployeeCategoryName] = useState<string>("");
  const customerCode = env.VITE_API_CUSTOMER_CODE;
  const gidAsUsername = useFeatureFlag("gid_username"); //TCKN AS USERNAME
  const isFreeIpaActivated = useFeatureFlag("sync_users_to_freeipa"); //TCKN AS USERNAME
  const [showManageIdCardsModal, setShowManageIdCardsModal] = useState(false);
  const hideManageIdCardsButton = useFeatureFlag("hide_manage_id_cards"); // Sadece Kütahya Şehir Hastanesinde aktif

  const [fetchEmployeeCards] = useEmployeeIdCardsLazyQuery({
    fetchPolicy: "network-only",
  });
  const [updateCardMutation] = useUpdateCardMutation();

  const isPublicEmployeeCategory =
    (employeeData?.employeeCategoryStr || codeUserCategory) === "1-0-0";

  const [checkEmployeeTcknPhone] = useCheckEmployeeTcknPhoneLazyQuery();

  const schema = yup.object({
    firstName: yup.string().required(t("This field is required")).max(70, t("This field accepts max 70 characters")),
    lastName: yup.string().required(t("This field is required")).max(70, t("This field accepts max 70 characters")),
    company: yup.string().nullable().max(70, t("This field accepts max 70 characters")), // Made nullable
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
        if (isPublicEmployeeCategory) {
          return true;
        }
        return Array.isArray(value) && value.length > 0;
      }),
  });

  const { fetchRequestTypes } = useGetRequestTypesByWorkspaceIdsAndCodes();

  const [fetchData, { loading }] = useEmployeesLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        uid: editableId ? editableId : undefined,
      },
      employeesConnectionWhere2: {
        isDeleted: false,
      },
      imageOfEmployeeWhere2: {
        isDeleted: false,
      },
      statuOfEmployeeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      attachedImagesWhere2: {
        isDeleted: false,
      },
      attachedDocumentsWhere2: {
        isDeleted: false,
      },
      requestTypesConnectionWhere3: {
        edge: {
          employeeId: editableId,
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      workSpacesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const [fetchClassificationData, { loading: classificationLoading }] = useEmployeeCategoriesLazyQuery();

  const { data: companiesData, loading: companiesLoading } = useEmployeeCompaniesQuery({
    variables: {
      where: {
        // Add any filters if needed
      },
    },
  });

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

  const [bindWindowResizeListener, unbindWindowResizeListener] = useResizeListener({
    listener: (event) => {
      const target = event.currentTarget as Window;
      setEventData({
        width: target.innerWidth,
        height: target.innerHeight,
      });
    },
  });

  useEffect(() => {
    setEventData({ width: window.innerWidth, height: window.innerHeight });
  }, []);

  useEffect(() => {
    bindWindowResizeListener();

    return () => {
      unbindWindowResizeListener();
    };
  }, [bindWindowResizeListener, unbindWindowResizeListener]);

  function fetchEmployeeData() {
    if (editableId !== undefined && editableId !== null) {
      fetchData().then((res) => {
        let employee: EmployeesQuery["employees"][0] | null = res?.data?.employees[0] ?? null;

        setEmployeeData(employee);
        if (employee !== null) {
          Object.keys(employee).forEach(async function (key, index) {
            if (key === "imageOfEmployee" && employee[key as keyof typeof employee]) {
              const userKey = employee[key as keyof typeof employee];
              if (Array.isArray(userKey) && userKey[0] && typeof userKey[0] === "object" && "url" in userKey[0]) {
                setSelectedImage(userKey[0]["url"] as string);
              }
            } else if (key === "employeeCategoryStr") {
              if (typeof employee[key as keyof typeof employee] === "string") {
                fetchClassificationData({
                  variables: {
                    where: {
                      code:
                        typeof employee[key as keyof typeof employee] === "string"
                          ? (employee[key as keyof typeof employee] as string)
                          : undefined,
                      isDeleted: false,
                      language: language,
                    },
                  },
                }).then((res) => {
                  setValue(key, res?.data?.employeeCategories[0]?.key);
                  // Store the employee category name for FreeIPA sync
                  if (res?.data?.employeeCategories[0]?.name) {
                    setEmployeeCategoryName(res.data.employeeCategories[0].name);
                  }
                });
              }
            } else if (key === "statuOfEmployeeConnection") {
              const employeeKey = employee[key as keyof typeof employee];
              if (
                typeof employeeKey === "object" &&
                employeeKey !== null &&
                "edges" in employeeKey &&
                Array.isArray(employeeKey.edges) &&
                employeeKey.edges.length > 0
              ) {
                setValue(
                  "statuOfEmployee",
                  (employeeKey.edges[0]?.node as { code?: string } | undefined)?.code ?? undefined,
                );
              }
            } else if (key === "attachedDocuments" || key === "attachedImages") {
              setFiles((prev: any) => [
                ...prev,
                ...employee[key].map((file: any) => {
                  return {
                    ...file,
                    objectURL: file.url,
                    name: file.name + "." + file.url.split(".").pop(),
                  };
                }),
              ]);
            } else if (key === "workSpacesConnection") {
              const workSpaceKey = employee[key as keyof typeof employee];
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
                  .filter(
                    (edge: any) => edge.node && typeof edge.node === "object" && "requestTypesConnection" in edge.node,
                  )
                  .map((edge: any) => {
                    const node = edge.node as any;
                    return node.requestTypesConnection.edges
                      .map((edge: any) => edge.node)
                      .map((rt: any) => ({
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
            } else if (key === "company") {
              // Handle company field - use Company relationship UID
              if (employee.Company && employee.Company.uid) {
                setValue(key, employee.Company.uid);
                setCompanyUid(employee.Company.uid);
              } else {
                setValue(key, "");
              }
            } else {
              setValue(key, employee[key as keyof typeof employee]);
            }
          });
        }
      });
    }
  }

  useEffect(() => {
    fetchEmployeeData();
  }, [editableId]);

  const [employeeUpdateMutation, { loading: employeeUpdateLoading, error: employeeUpdateError }] =
    useEmployeeUpdateMutation();

  const [addUserMutation, { loading: addUserLoading, error: addUserError }] = useAddUserMutation();

  const [updateUserVirtualMutation, { loading: updateUserVirtualLoading, error: updateUserVirtualError }] =
    useUpdateUserVirtualMutation();

  const onSubmit = async (data: any) => {
    // Aynı TCKN / Telefon ile daha önce kayıt yapılmış mı kontrol et (kendisi hariç)
    if (data?.tckn || data?.phone) {
      try {
        const { data: existingData } = await checkEmployeeTcknPhone({
          variables: {
            tckn: data.tckn || null,
            phone: data.phone || null,
            excludeUid: editableId as any,
          } as any,
          fetchPolicy: "network-only",
        });

        const existing = existingData?.employees || [];

        const tcknConflict = data.tckn ? existing.find((emp) => emp.tckn === data.tckn) : undefined;

        if (tcknConflict) {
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

    let groupedRequestTypes: any[] = [];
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
    } else {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Please select at least one request type"),
        life: 3000,
      });
      return;
    }
    const updateEmployee: any = {
      employeeUpdatingInput: {
        uid: editableId as string,
        employeeProps: {
          firstName: data?.firstName ? data?.firstName.trim() : "",
          firstName_ar: data?.firstName_ar ? data?.firstName_ar : "",
          lastName: data?.lastName ? data?.lastName.trim() : "",
          lastName_ar: data?.lastName_ar ? data?.lastName_ar : "",
          jobTitle: data?.jobTitle ? data?.jobTitle : "",
          jobTitle_ar: data?.jobTitle_ar ? data?.jobTitle_ar : "",
          email: data?.email ? data?.email : "",
          company: data?.company ? data?.company : "",
          department: data?.department ? data?.department : "",
          phone: data?.phone ? data?.phone : "",
          tckn: data?.tckn ? data?.tckn : "",
          gender: data?.gender ? data?.gender : "",
          tag: data?.tag ? data?.tag : undefined,
        },
        employeeStatu: data?.statuOfEmployee ? data?.statuOfEmployee : undefined,
        workSpaces: groupedRequestTypes as any,
      },
    };

    console.log(requestTypes);

    employeeUpdateMutation({ variables: updateEmployee })
      .then((res) => {
        const promises = []; // İşlemleri toplamak için bir dizi oluşturuyoruz.
        const previousStatusCode = employeeData?.statuOfEmployeeConnection?.edges?.[0]?.node?.code ?? null;
        const nextStatusCode = data?.statuOfEmployee ?? null;

        const imageUrl = res?.data?.employeeUpdate?.[0]?.imageOfEmployee?.[0]?.url;

        if (imageUrl !== null && imageUrl !== undefined && selectedImage === null) {
          promises.push(EmployeeService.resetPicture(editableId as string));
        }

        if (imageUrl === undefined && selectedImage) {
          // Only process if selectedImage is a base64 data URL (newly uploaded image)
          if (selectedImage.startsWith("data:")) {
            const urlAdd = env.VITE_API_EMPLOYEE + "employee/employee/addPicture/" + editableId;
            const file = base64ToFile(selectedImage, "uploaded-image.jpg", "image/jpeg");

            const formData = new FormData();
            formData.append("file", file);

            promises.push(axios.post(urlAdd, formData));
          }
        }

        if (imageUrl !== undefined && selectedImage && imageUrl !== selectedImage) {
          // Only process if selectedImage is a base64 data URL (newly uploaded image)
          if (selectedImage.startsWith("data:")) {
            const urlUpdate = env.VITE_API_EMPLOYEE + "employee/employee/updatePicture/" + editableId;
            const file = base64ToFile(selectedImage, "uploaded-image.jpg", "image/jpeg");

            const formData = new FormData();
            formData.append("file", file);

            promises.push(axios.put(urlUpdate, formData));
          }
        }

        if (files.length > 0) {
          const filesInput = {
            uid: res?.data?.employeeUpdate?.[0]?.uid,
            labels: ["Employee"],
            key: res?.data?.employeeUpdate?.[0]?.key,
          };
          const formData: any = new FormData();

          for (let i = 0; i < files.length; i++) {
            formData.append("documents", files[i]);
          }

          formData.append("body", JSON.stringify(filesInput));

          promises.push(
            EmployeeService.addFiles(formData)
              .then(() => {
                setFiles([]);
              })
              .catch((err) => {
                toast?.current?.show({
                  severity: "error",
                  summary: t("Error"),
                  detail: err.response ? err.response.data.message : err.message,
                  life: 3000,
                });
              }),
          );
        }

        // If employee status changed from active to another state, deactivate all active cards.
        if (
          editableId &&
          previousStatusCode === "EmployeeStatu1" &&
          nextStatusCode &&
          nextStatusCode !== previousStatusCode
        ) {
          const deactivateCardsPromise = fetchEmployeeCards({
            variables: {
              where: {
                usingOfEmployee: { uid: editableId },
                isDeleted: false,
                isActive: true,
              },
            },
          })
            .then(async (cardRes) => {
              const activeCards = cardRes?.data?.employeeCards || [];
              if (activeCards.length === 0) return;
              await Promise.all(
                activeCards.map((card: any) =>
                  updateCardMutation({
                    variables: {
                      updateCardInput: {
                        uid: card.uid,
                        isActive: false,
                        deactivationReason: t("Employee status set to inactive"),
                      },
                    },
                  }),
                ),
              );
            })
            .catch((error) => {
              console.error("Failed to deactivate employee cards:", error);
            });

          promises.push(deactivateCardsPromise);
        }

        // Tüm işlemler tamamlandıktan sonra `fetchEmployeeData` çağrılır.

        Promise.all(promises)
          .then(() => {
            fetchEmployeeData();
            handleFormEdit && handleFormEdit();

            toast?.current?.show({
              severity: "success",
              summary: t("Successful"),
              detail: t("Employee Updated"),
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
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  const generateRandomPassword = (): string => {
    const length = 12;
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const numbers = "0123456789";
    const chars = "!@+-=";
    const allChars = lowercase + uppercase + numbers + chars;

    let password = "";

    // Ensure at least one character from each required type
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += chars[Math.floor(Math.random() * chars.length)];

    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Shuffle the password to randomize the positions
    return password
      .split("")
      .sort(() => Math.random() - 0.5)
      .join("");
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

  const createUser = async () => {
    if (employeeData) {
      const workSpaceKey = employeeData?.workSpacesConnection;
      // Extract workspace IDs from the connection
      const workspaceIds = workSpaceKey.edges
        .filter((edge) => edge.node && typeof edge.node === "object" && "referenceId" in edge.node)
        .map((edge) => +(edge.node as any).referenceId);

      // request type
      const requestTypeData = workSpaceKey.edges
        .filter((edge: any) => edge.node && typeof edge.node === "object" && "requestTypesConnection" in edge.node)
        .map((edge: any) => {
          const node = edge.node as any;
          return node.requestTypesConnection.edges
            .map((edge: any) => edge.node)
            .map((rt: any) => ({
              code: rt.referenceCode,
              id: +node.referenceId || "",
            }));
        })
        .flat();
      const requestTypeCodes = await fetchRequestTypes(
        workspaceIds,
        requestTypeData.map((rt) => rt.code),
      );
      const codes = Array.from(new Set(requestTypeCodes?.map((rt) => rt.code)));
      const mappedRequestTypes = codes?.map((code) => {
        const requestType = requestTypeCodes?.find((rt) => rt.code === code && rt.language === language);
        return {
          value: {
            code: requestType?.code,
            id: requestType?.workspaceId,
          },
          label: requestTypeCodes
            ?.filter((rt) => rt.code === code)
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
      const requestTypes = mappedRequestTypes;
      let groupedRequestTypes: any[] = [];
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
      } else {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Please select at least one request type"),
          life: 3000,
        });
        return;
      }
      const isActiveUser =
        employeeData?.statuOfEmployeeConnection?.edges[0]?.node?.code == "EmployeeStatu1" ? true : false;
      const randomPassword = generateRandomPassword();
      const newUser = {
        addUserInput: {
          username: gidAsUsername ? "k" + employeeData?.tckn : employeeData?.pid ? employeeData?.pid : undefined,
          firstName: employeeData?.firstName ? employeeData?.firstName.trim() : undefined,
          lastName: employeeData?.lastName ? employeeData?.lastName.trim() : undefined,
          email: employeeData?.email ? employeeData?.email : undefined,
          company: employeeData?.Company?.uid ? employeeData.Company.uid : undefined,
          phone: employeeData?.phone ? employeeData?.phone : undefined,
          // tckn: employeeData?.tckn ? employeeData?.tckn : undefined,
          pid: employeeData?.pid ? employeeData?.pid : undefined,
          department: employeeData?.department ? employeeData?.department : undefined,
          jobTitle: employeeData?.jobTitle ? employeeData?.jobTitle : undefined,
          gender: employeeData?.gender ? employeeData?.gender : undefined,
          isActive: isActiveUser ? isActiveUser : false,
          employeeCategoryStr: employeeData?.employeeCategoryStr ? employeeData?.employeeCategoryStr : undefined,
          newPassword: randomPassword,
          isTemporary: true,
          workSpaces: groupedRequestTypes,
          // imageURL
          // send if isFreeIpaActivated
          ...(isFreeIpaActivated ? { employeeType: employeeCategoryName } : {}),
        },
      };

      addUserMutation({ variables: newUser })
        .then((res) => {
          if (res?.data?.AddUser) {
            const updateVirtualUser: any = {
              userInput: {
                pid: employeeData?.pid,
                referenceId: res?.data?.AddUser?.referenceId,
                referenceLabel: ["User"],
              },
            };

            // Update the employee's virtual user connection
            updateUserVirtualMutation({ variables: updateVirtualUser })
              .then((updateRes) => {
                fetchEmployeeData();

                toast?.current?.show({
                  severity: "success",
                  summary: t("Successful"),
                  detail: t("User Created"),
                  life: 3000,
                });
              })
              .catch((updateError) => {
                console.error("Update virtual user error:", updateError);
                // Still show success since user was created
                fetchEmployeeData();
                toast?.current?.show({
                  severity: "success",
                  summary: t("Successful"),
                  detail: t("User Created"),
                  life: 3000,
                });
              });
          }

          setShowUserCreateConfirm(false);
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

  //Add Attachments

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
    if (rfile.uid) {
      setFileToDelete(rfile);
      setShowDeleteConfirm(true);
    } else {
      setFiles(files.filter((file: any) => file?.objectURL !== rfile.objectURL));
    }
  };

  const confirmDeleteFile = () => {
    // setFiles(files.filter((file: any) => file?.name !== fileToDelete.name));
    setFiles(
      files.filter((file: any) =>
        file?.uid ? file?.uid !== fileToDelete?.uid : file?.objectURL !== fileToDelete?.objectURL,
      ),
    );
    if (fileToDelete.uid) {
      let rfileParams = {
        idLabel: [
          {
            uid: fileToDelete.uid,
            labels: fileToDelete.labels,
          },
        ],
        mainNode: [
          {
            uid: editableId !== undefined && editableId !== null ? editableId : "",
            labels: ["Employee"],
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
    setShowDeleteConfirm(false);
    setFileToDelete(null);
  };

  return (
    <>
      <form id="ClientComponentForm">
        <SignumGeneralDialog
          title={
            readOnly
              ? t("View Employee")
              : isEdit === false
                ? t("Add Employe")
                : isEdit === true
                  ? t("Edit Employee")
                  : ""
          }
          show={true}
          handleFormClose={handleFormClose}
          dialogStyle={{ width: "60vw", minWidth: "50vw", minHeight: "20vw" }}
        >
          <TabView renderActiveOnly={false}>
            <TabPanel header={t("General")}>
              {loading || employeeUpdateLoading ? (
                <div className="form-spinner h-auto">
                  <ProgressSpinner />
                </div>
              ) : (
                <div className="grid mt-2">
                  <div className="col-12 lg:col-2">
                    <div className="grid formgrid p-fluid image-upload-wrapper" id="ClientComponentFormNameBox">
                      <div className="field col-12 sm:col-12 md:col-6 lg:col-6 image-upload-container">
                        {selectedImage ? (
                          <img src={selectedImage} alt="Profil" className="uploaded-image" />
                        ) : (
                          !readOnly && (
                            <label htmlFor="file-upload" className="upload-placeholder">
                              <i className="pi pi-plus"></i>
                            </label>
                          )
                        )}
                        {!readOnly && (
                          <input
                            id="file-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            style={{ display: "none" }}
                          />
                        )}
                      </div>
                      {selectedImage && !readOnly && (
                        <Button
                          className="upload-button"
                          label={t("Remove Image")}
                          severity="danger"
                          text
                          onClick={() => setSelectedImage(null)}
                        />
                      )}

                      {employeeData?.pid && <div className="font-semibold mt-4">PID: {employeeData?.pid}</div>}
                    </div>
                  </div>

                  <div className="col-12 lg:col-7">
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
                          disabled={readOnly}
                        />
                        <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                          {errors.tckn?.message}
                        </p>
                      </div>
                      <div className="field col-12 md:col-6 required">
                        <CustomUserTreeClassification
                          fieldLabel="Employee Category"
                          name="employeeCategoryStr"
                          placeholder={t("Select Employee Category")}
                          control={control}
                          errors={errors}
                          data={data}
                          classificationLabel="EmployeeCategory"
                          className="text-sm font-medium line-height-1"
                          setCode={setCodeUserCategory}
                          required="required"
                          disabled={true}
                        />
                      </div>

                      <div className="field col-12 md:col-6">
                        <CustomCompanyDropdown
                          control={control}
                          name="company"
                          showLabel={true}
                          fieldLabel="Company"
                          className="text-sm font-medium line-height-1"
                          disabled={readOnly || isPublicEmployeeCategory}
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
                          {t("Name")}
                        </h5>
                        <InputText
                          id="ClientComponentFormNameInputText"
                          autoComplete="off"
                          {...register("firstName")}
                          style={{ width: "100%" }}
                          defaultValue={data?.firstName || ""}
                          className="required"
                          disabled={readOnly}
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
                          disabled={readOnly}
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
                          disabled={readOnly}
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
                          disabled={readOnly}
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
                          disabled={readOnly}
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
                          disabled={readOnly}
                        />
                        <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                          {errors.jobTitle_ar?.message}
                        </p>
                      </div>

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
                          disabled={readOnly}
                          onChange={(selectedValues: any) => {
                            console.log(selectedValues);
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
                          disabled={readOnly || isPublicEmployeeCategory}
                          onChange={(selectedValues: any) => {
                            console.log(selectedValues);
                            setRequestTypes(selectedValues);
                          }}
                        />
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
                          autoComplete="off"
                          {...register("email")}
                          style={{ width: "100%" }}
                          defaultValue={data?.email || ""}
                          className={isFreeIpaActivated ? "required" : ""}
                          disabled={readOnly}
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
                          disabled={readOnly}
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

                              if (!digits.startsWith("05")) {
                                digits = "05" + digits.replace(/^0+/, "").replace(/^5?/, "");
                              }

                              if (digits.length < 2) digits = "05";
                              if (digits.length > 11) digits = digits.slice(0, 11);

                              e.target.value = digits;
                            },
                          })}
                          style={{ width: "100%" }}
                          defaultValue={data?.phone || "05"}
                          className="required"
                          disabled={readOnly}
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
                              disabled={readOnly}
                            />
                          )}
                        />
                        <p style={{ color: "red" }} id="GenderErrorMsg">
                          {errors.gender?.message}
                        </p>
                      </div>

                      <div className="field col-12 md:col-6 required">
                        <CustomEmployeeClassification
                          fieldLabel="Employee Status"
                          name="statuOfEmployee"
                          placeholder={t("Select Status")}
                          control={control}
                          errors={errors}
                          classificationLabel="EmployeeStatu"
                          className="text-sm font-medium line-height-1"
                          disabled={readOnly}
                        />
                      </div>

                      <div className="field col-12 md:col-6 structureChips">
                        <h5
                          className="text-sm font-medium line-height-1"
                          style={{ marginBottom: "0.5em" }}
                          id="TagTitle"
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
                              disabled={readOnly}
                            />
                          )}
                        />
                        <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                          {errors.tag?.message}
                        </p>
                      </div>

                      {!readOnly && (
                        <div
                          className={`${eventData.width < 1000 ? "col-12 md:col-6 my-3" : "col-offset-6 md:col-6 my-3"}`}
                        >
                          <Button
                            // rounded
                            label={t("Save")}
                            onClick={() => {
                              handleSubmit(onSubmit)();
                            }}
                            // title={t("Save")}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-12 lg:col-1" style={{ display: eventData.width < 1000 ? "none" : "block" }}>
                    <Divider layout="vertical" />
                  </div>

                  {!readOnly && (
                    <div className={`col-12 lg:col-2 ${eventData.width > 1000 ? "mt-8" : ""}`}>
                      <div className="grid formgrid p-fluid">
                        <div className="col-12 md:col-12 mt-3">
                          <Button
                            label={t("Create User")}
                            className="btn btn-primary w-full"
                            onClick={() => setShowUserCreateConfirm(true)}
                            disabled={
                              employeeData?.userOfEmployee && employeeData.userOfEmployee.referenceId ? true : false
                            }
                          />
                        </div>
                        <div className="col-12 md:col-12 mt-3">
                          <Button
                            label={t("Manage ID Cards")}
                            className="btn btn-secondary w-full"
                            onClick={() => setShowManageIdCardsModal(true)}
                            style={{ display: hideManageIdCardsButton ? "none" : "block" }}
                            disabled={!employeeData?.userOfEmployee?.referenceId}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TabPanel>
            <TabPanel header={t("Attachments")}>
              <div>
                <div className="col-12 maintenance-file-upload-div" style={{ paddingTop: "1rem" }}>
                  <div className="card">
                    {!readOnly && (
                      <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
                        {t("File Upload")}
                      </h5>
                    )}
                    {!readOnly && (
                      <FileUpload
                        {...register("file")}
                        className="file-upload-container-create-task"
                        maxFileSize={10000000} //10mb
                        customUpload={true}
                        onSelect={(e: any) => {
                          for (let i = 0; i < e.originalEvent.target.files.length; i++) {
                            const selectedFile = e.originalEvent.target.files[i];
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
                    )}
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
                          {!readOnly && (
                            <Button
                              type="button"
                              icon="pi pi-times"
                              className="p-button-outlined p-button-rounded p-button-danger ml-auto"
                              onClick={() => removeFile(file)}
                            />
                          )}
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
      <SignumConfirmDialog
        message={t("Are you sure you want to create a user from this employee?")}
        header={t("Confirm")}
        showConfirm={showUserCreateConfirm}
        setShowConfirm={setShowUserCreateConfirm}
        confirmAccept={createUser}
        loading={addUserLoading}
      />

      <SignumConfirmDialog
        message={t("Are you sure you want to delete file?")}
        header={t("Confirm")}
        showConfirm={showDeleteConfirm}
        setShowConfirm={setShowDeleteConfirm}
        confirmAccept={confirmDeleteFile}
      />

      {employeeData?.userOfEmployee?.referenceId && (
        <ManageIdCardsModal
          show={showManageIdCardsModal}
          setShow={setShowManageIdCardsModal}
          requestedByReferenceId={employeeData.userOfEmployee.referenceId}
        />
      )}
    </>
  );
};

export default EmployeeEditForm;
