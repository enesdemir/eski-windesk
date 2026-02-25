import { SignumGeneralDialog } from "@/components/SignumComponents";
import {
  useCreateWarehouseMutation,
  useUpdateWarehouseMutation,
} from "@/graphql/mutations/warehouse/warehouse.mutation.hooks";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import useToast from "@/hooks/useToast";
import CustomTaskLocation from "@/pages/WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import { ActivePassiveArr, warehouseTypeKeys } from "@/utils/Enums/Warehouse/WarehouseEnum";
import { yupResolver } from "@hookform/resolvers/yup";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { RadioButton } from "primereact/radiobutton";
import { Calendar } from "primereact/calendar";
import { MultiSelect } from "primereact/multiselect";
import { Tag } from "primereact/tag";
import { useState, useMemo, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import UserService from "../../../services/users";
import { useAppSelector } from "@/app/hook";
import { useGetUsersWithoutWorkspacesByIdLazyQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { SortDirection } from "@/graphql/types/user.generalTypes.d";
import * as yup from "yup";
import { InputTextarea } from "primereact/inputtextarea";
import { useGetSpacesQuery } from "@/graphql/queries/facility/spaces.queries.general.hooks";

type Props = {
  editableId: string | number | null;
  handleFormClose: () => void;
  handleFormSubmit: () => void;
};

export default function WarehouseOperationsForm({ editableId, handleFormClose, handleFormSubmit }: Props) {
  const { t } = useTranslation(["common"]);
  const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
  const [data, setData] = useState<any>();
  const [virtualLabel, setVirtualLabel] = useState("");
  const [groupsData, setGroupsData] = useState<Node[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<{ id: string; labels: string[]; key: string }>({
    id: "",
    labels: [],
    key: "",
  });
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const isEdit = editableId === undefined || editableId === null ? false : true;
  const { toast } = useToast();
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null,
    sortOrder: 1,
    filters: {},
  });

  const getGroups = () => {
    UserService.findAllGroups({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["createdAt"],
    })
      .then((response) => {
        setGroupsData(response.data.groups);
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

  useEffect(() => {
    getGroups();
  }, [lazyParams]);

  const [fetchUsers] = useGetUsersWithoutWorkspacesByIdLazyQuery();

  const loadAvailableUsers = async () => {
    try {
      setUsersLoading(true);
      const result = await fetchUsers({
        variables: {
          where: { isDeleted: false },
          parentOfUsersWhere2: { isDeleted: false },
          options: {
            limit: 800,
            offset: 0,
            sort: [{ username: SortDirection.Asc }],
          },
        },
      });

      const source = result?.data?.users || [];
      const fetched = source.flatMap((u: any) => u.parentOfUsers || []).filter(Boolean);
      setAvailableUsers(fetched);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    loadAvailableUsers();
  }, []);

  // Fetch warehouse data for edit mode
  const { data: warehouseData, loading: warehouseLoading } = useWarehousesQuery({
    variables: {
      where: {
        uid: editableId as string,
      },
    },
    skip: !editableId || !isEdit,
  });

  const {
    data: spaceData,
    loading: spaceLoading,
    error: spaceError,
  } = useGetSpacesQuery({
    variables: {
      where: {
        key: warehouseData?.warehouses?.[0]?.Space?.[0]?.referenceId || "",
      },
    },
    skip: !editableId || !isEdit || !warehouseData,
  });

  const [createWarehouse, { loading: createLoading }] = useCreateWarehouseMutation({
    onCompleted: (data) => {
      handleFormSubmit();
      handleFormClose();
    },
    onError: (error) => {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: error.message,
        life: 3000,
      });
    },
  });

  const [updateWarehouse, { loading: updateLoading }] = useUpdateWarehouseMutation({
    onCompleted: (data) => {
      handleFormSubmit();
      handleFormClose();
    },
    onError: (error) => {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: error.message,
        life: 3000,
      });
    },
  });

  const warehouseSchema = useMemo(
    () =>
      yup.object({
        name: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
        description: yup.string().nullable().max(256, t("This field accepts max 256 characters")),
        wareHouseCode: yup
          .string()
          .required(t("This field is required"))
          .max(50, t("This field accepts max 50 characters")),
        type: yup.string().required(t("This field is required")).max(50, t("This field accepts max 50 characters")),
        isActive: yup.string().required(t("This field is required")),
        startHour: yup
          .mixed()
          .nullable()
          .test("is-valid-time", "Sample Time Format : 20:30", function (value) {
            if (!value) return true;
            if (value instanceof Date) return true;
            if (typeof value === "string") {
              return /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/.test(value);
            }
            return false;
          }),
        endHour: yup
          .mixed()
          .nullable()
          .test("is-valid-time", "Sample Time Format : 20:30", function (value) {
            if (!value) return true;
            if (value instanceof Date) return true;
            if (typeof value === "string") {
              return /^([0-9]|0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/.test(value);
            }
            return false;
          })
          .test("end-required-if-start", t("Closing time is required when opening time is set"), function (value) {
            const { startHour } = this.parent as any;
            if (startHour && !value) {
              return this.createError({
                path: "endHour",
                message: t("Closing time is required when opening time is set"),
              });
            }
            return true;
          })
          .test("end-after-start", t("Closing time cannot be earlier than opening time"), function (value) {
            const { startHour } = this.parent as any;
            if (startHour && value) {
              const toDate = (v: any) => (v instanceof Date ? v : new Date(v));
              const s = toDate(startHour);
              const e = toDate(value);
              if (e.getTime() < s.getTime()) {
                return this.createError({
                  path: "endHour",
                  message: t("Closing time cannot be earlier than opening time"),
                });
              }
            }
            return true;
          }),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(warehouseSchema),
  });

  useEffect(() => {
    if (isEdit && warehouseData?.warehouses?.[0] && availableUsers.length > 0) {
      const warehouse = warehouseData.warehouses[0] as any;

      const userReferenceIds = (warehouse.Users || []).map((user: any) => user.referenceId).filter(Boolean);

      if (userReferenceIds.length > 0 && JSON.stringify(selectedUserIds) !== JSON.stringify(userReferenceIds)) {
        setSelectedUserIds(userReferenceIds);
      }

      const parseTime = (timeString: string | null | undefined) => {
        if (!timeString) return null;
        const [hours, minutes] = timeString.split(":");
        const date = new Date();
        date.setHours(parseInt(hours, 10));
        date.setMinutes(parseInt(minutes, 10));
        return date;
      };
      setSelectedSpace({ id: spaceData?.spaces[0]?.id?.toString() || "", labels: [], key: "" });
      const formattedData = {
        wareHouseCode: warehouse.code,
        name: warehouse.name,
        type: warehouse.type,
        area: warehouse.area,
        volume: warehouse.volume,
        startHour: parseTime(warehouse.openingTime),
        endHour: parseTime(warehouse.closingTime),
        description: warehouse.description,
        isActive: warehouse.status ? "Active" : "Passive",
        location: warehouse.Space[0],
      };

      setData(formattedData);
      reset(formattedData);
      setVirtualLabel(warehouse.type || "");
    }
  }, [warehouseData, isEdit, reset, availableUsers, spaceData]);

  const handleKeyDown = async (e: any) => {
    if (e.key === "-" || e.keyCode === 189) {
      e.preventDefault();
    }
  };

  const onSubmit = async (formData: any) => {
    console.log("formData", formData.startHour);

    // Validate at least one user is selected
    if (selectedUserIds.length === 0) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("At least one user must be selected"),
        life: 3000,
      });
      return;
    }

    // Format time to HH:mm
    const formatTime = (date: Date | null) => {
      if (!date) return undefined;
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    };

    try {
      const input = {
        code: formData.wareHouseCode,
        name: formData.name,
        type: formData.type,
        area: formData.area ? parseFloat(formData.area) : undefined,
        volume: formData.volume ? parseFloat(formData.volume) : undefined,
        openingTime: formatTime(formData.startHour),
        closingTime: formatTime(formData.endHour),
        description: formData.description?.trim() || null,
        status: formData.isActive === "Active" ? true : false,
        spaceKey: selectedSpace.key || "",
        usersUID: selectedUserIds,
        // userGroupId: formData.warehouseAuthorizedGroup || undefined,
        // workspaceId: String(defaultWorkSpace?.id || ""),
      };

      if (isEdit) {
        await updateWarehouse({
          variables: {
            input: {
              ...input,
              warehouseUid: editableId as string,
            },
          },
        }).then((resp) => {
          console.log("resp", resp);
          if (!resp.data?.updateWarehouse?.success) {
            throw new Error(resp.data?.updateWarehouse?.message || t("Error updating warehouse"));
          } else {
            toast.current.show({
              severity: "success",
              summary: t("Success"),
              detail: t("Warehouse updated successfully"),
              life: 3000,
            });
          }
        });
      } else {
        await createWarehouse({
          variables: {
            input: input,
          },
        }).then((resp) => {
          if (!resp.data?.createWarehouse?.success) {
            throw new Error(resp.data?.createWarehouse?.message || t("Error creating warehouse"));
          } else {
            toast.current.show({
              severity: "success",
              summary: t("Success"),
              detail: t("Warehouse created successfully"),
              life: 3000,
            });
          }
        });
      }
    } catch (error) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: (error as Error).message,
        life: 3000,
      });
    }
  };

  const userTemplate = (user: any) => {
    return (
      <div className="flex align-items-center gap-2">
        <div>
          <div className="font-semibold">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-sm text-color-secondary">{user.email}</div>
        </div>
        {user.department && <Tag value={user.department} severity="info" />}
      </div>
    );
  };

  const combinedOptions = useMemo(() => {
    const selectedUsers = selectedUserIds.map((id) => availableUsers.find((u) => u.referenceId === id)).filter(Boolean);
    const unselectedUsers = availableUsers.filter((u) => u.referenceId && !selectedUserIds.includes(u.referenceId));
    return [...selectedUsers, ...unselectedUsers];
  }, [availableUsers, selectedUserIds]);

  useEffect(() => {
    console.log("------", selectedSpace);
  }, []);

  return (
    <SignumGeneralDialog
      title={isEdit === false ? t("Add Warehouse") : isEdit === true ? t("Edit Warehouse") : ""}
      show={true}
      handleFormClose={handleFormClose}
      dialogStyle={{ width: "50vw" }}
      handleSubmit={handleSubmit(onSubmit)}
      submitButtonLoading={createLoading || updateLoading}
    >
      <form>
        <div className="formgrid grid">
          <div className="field col-12 md:col-6">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Warehouse Code")}
            </h5>
            <InputText
              className="required"
              autoComplete="off"
              {...register("wareHouseCode")}
              style={{ width: "100%" }}
              defaultValue={data?.wareHouseCode || ""}
            />
            <p style={{ color: "red" }}>{errors.wareHouseCode?.message}</p>
          </div>

          <div className="field col-12 md:col-6">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Name")}
            </h5>
            <InputText
              className="required"
              autoComplete="off"
              {...register("name")}
              style={{ width: "100%" }}
              defaultValue={data?.name || ""}
            />
            <p style={{ color: "red" }}>{errors.name?.message}</p>
          </div>

          {/* <div className="field col-12 md:col-6">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Warehouse Authorized Group")}
            </h5>

            <Controller
              name="warehouseAuthorizedGroup"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  onChange={(e) => {
                    field.onChange(e.value);
                  }}
                  filter
                  options={groupsData}
                  optionLabel="name"
                  optionValue="id"
                  style={{ width: "100%" }}
                  placeholder={t("Select Group")}
                  emptyMessage={t("No Data Found")}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.warehouseAuthorizedGroup?.message}</p>
          </div> */}
          <div className="field col-12 md:col-6">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Authorized Users")}
            </h5>
            <MultiSelect
              value={selectedUserIds}
              onChange={(e) => setSelectedUserIds(((e.value as any[]) || []) as string[])}
              options={combinedOptions}
              optionLabel="firstName"
              optionValue="referenceId"
              placeholder={t("Select authorized users")}
              display="chip"
              className="w-full required"
              itemTemplate={userTemplate}
              selectedItemTemplate={(userId: string | null | undefined) => {
                const u = combinedOptions.find((x) => x.referenceId === userId);
                return u ? `${u.firstName} ${u.lastName}` + ", " : "";
              }}
              disabled={usersLoading || createLoading || updateLoading}
              filter
              filterPlaceholder={t("Search users...")}
              filterBy="firstName,lastName,email"
              showClear
            />
            {selectedUserIds.length === 0 && <p style={{ color: "red" }}>{t("At least one user must be selected")}</p>}
          </div>

          <div className="field col-12 md:col-6">
            <h5 className="required" style={{ marginBottom: "0.5em" }}>
              {t("Warehouse Type")}
            </h5>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Dropdown
                  value={field.value || ""}
                  className="required"
                  onChange={(e) => {
                    field.onChange(e.value);
                    setVirtualLabel(e.value);
                  }}
                  options={warehouseTypeKeys.map((item) => ({
                    label: item.label,
                    name: t(item.translationKey),
                  }))}
                  optionLabel="name"
                  optionValue="label"
                  style={{ width: "100%" }}
                  placeholder={t("Select Warehouse Type")}
                  emptyMessage={t("No Data Found")}
                />
              )}
            />

            <p style={{ color: "red" }}>{errors.type?.message}</p>
          </div>

          <div className={virtualLabel !== "Virtual_Warehouse" ? "field col-12 md:col-6" : "field col-12 md:col-12"}>
            <h5 style={{ marginBottom: "0.5em" }}>{t("Warehouse Status")}</h5>
            <Controller
              control={control}
              name="isActive"
              render={({ field: { onChange, ...props } }) =>
                ActivePassiveArr.map((option: any, index: any) => (
                  <span key={index} style={{ paddingRight: "10px" }}>
                    <RadioButton
                      key={index}
                      {...props}
                      onChange={(e) => {
                        onChange(e.value);
                      }}
                      value={option.name}
                      checked={props.value === option.name}
                    />
                    <span className="ml-2">{t(option.name)}</span>
                  </span>
                ))
              }
            />
            <p style={{ color: "red" }}>{errors.fifoLifo?.message}</p>
          </div>
          {virtualLabel?.length > 0 && virtualLabel === "Virtual_Warehouse" ? null : (
            <div className="field col-12 md:col-6">
              <CustomTaskLocation
                fieldLabel={t("Location")}
                name="location"
                control={control}
                errors={errors}
                data={isEdit ? selectedSpace : ""}
                setSelectedSpace={setSelectedSpace}
                onlySpace={true}
                // disabled={!isEdit}
              />
            </div>
          )}

          <div className="field col-12 md:col-6">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Area")} m2</h5>
            <InputText
              keyfilter={"num"}
              type="number"
              min={0}
              autoComplete="off"
              {...register("area")}
              style={{ width: "100%" }}
              defaultValue={data?.area || 0}
              placeholder={t("Must be entered in meters")}
              onKeyDown={handleKeyDown}
            />
            <p style={{ color: "red" }}>{errors.area?.message}</p>
          </div>

          <div className="field col-12 md:col-6">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Volume")} m3</h5>
            <InputText
              keyfilter={"num"}
              id="ClientWarehouseFormVolumeInputText"
              type="number"
              min={0}
              autoComplete="off"
              {...register("volume")}
              style={{ width: "100%" }}
              defaultValue={data?.volume || 0}
              placeholder={t("Must be entered in meters")}
              onKeyDown={handleKeyDown}
            />
            <p style={{ color: "red" }}>{errors.volume?.message}</p>
          </div>

          <div className="field col-12 md:col-6">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Opening Time")}</h5>
            <Controller
              name="startHour"
              control={control}
              render={({ field }) => (
                <Calendar
                  value={field.value}
                  onChange={(e) => field.onChange(e.value)}
                  timeOnly
                  hourFormat="24"
                  showTime
                  style={{ width: "100%" }}
                  placeholder={t("Select Time")}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.startHour?.message}</p>
          </div>
          <div className="field col-12 md:col-6">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Closing Time")}</h5>
            <Controller
              name="endHour"
              control={control}
              render={({ field }) => (
                <Calendar
                  value={field.value}
                  onChange={(e) => field.onChange(e.value)}
                  timeOnly
                  hourFormat="24"
                  showTime
                  style={{ width: "100%" }}
                  placeholder={t("Select Time")}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.endHour?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
            <InputTextarea
              autoComplete="off"
              {...register("description")}
              style={{ width: "100%" }}
              defaultValue={data?.description || ""}
            />
            <p style={{ color: "red" }}>{errors.description?.message}</p>
          </div>
        </div>
      </form>
    </SignumGeneralDialog>
  );
}
