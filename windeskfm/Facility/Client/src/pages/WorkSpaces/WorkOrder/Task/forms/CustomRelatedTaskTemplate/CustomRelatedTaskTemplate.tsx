import { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Node } from "../../../../../../interfaces/node";
import TaskService from "../../../../../../services/tasks";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  isDisabled?: boolean;
  workSpaceId: string | undefined;
  required?: string;
}

const CustomRelatedTaskTemplate = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  workSpaceId,
  required,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [taskTemplates, setTaskTemplates] = useState<Node[]>([]);

  useEffect(() => {
    getTaskTemplate();
  }, []);

  const getTaskTemplate = async () => {
    await TaskService.findRelatedTaskTypes(workSpaceId, { page: 1, limit: 100 }).then((res) => {
      let responseData = res.data;
      setTaskTemplates(responseData);
    });
  };

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            className={required}
            value={field.value}
            options={taskTemplates}
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            filterBy="name"
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            emptyMessage={t("No Data Found")}

          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomRelatedTaskTemplate;
