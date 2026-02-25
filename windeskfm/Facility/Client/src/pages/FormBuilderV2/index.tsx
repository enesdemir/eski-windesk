import { FormTypesTable } from "./FormTypesTable";
import { useEffect, useMemo, useState } from "react";
import { FormsTable } from "./FormsTable";
import { Outlet, useMatch, useSearchParams } from "react-router-dom";
import { Toolbar } from "primereact/toolbar";
import { Dropdown } from "primereact/dropdown";
import { services } from "./hooks";

const FormBuilderV2Page = () => {
  const isCreate = useMatch("/form-builder/create");
  const isEdit = useMatch("/form-builder/:id");
  const [searchParams,setSearchParams] = useSearchParams();
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedFormType, setSelectedFormType] = useState<any>(null);

  const service = searchParams.get("service");

  useEffect(() => {
    if (service) {
      setSelectedService(services.find((s) => s === service));
    }
  }, [service]);

  const toolbarStartBody = () => {
    return (
      <Dropdown
        value={selectedService}
        onChange={(e) => {
          setSelectedFormType(null);
          setSelectedService(e.value);
          setSearchParams({ service: e.value });
        }}
        options={services}
        placeholder="Select a Service"
        className="w-full md:w-14rem"
      />
    );
  };

  const onFormTypeSelect = (e: any) => {
    setSelectedFormType(e.data);
  };

  const formTables = useMemo(() => {
    console.log("selectedFormType", selectedFormType);  
    return (
      <>
        <FormTypesTable
          selectedFormType={selectedFormType}
          onFormTypeSelect={onFormTypeSelect}
          selectedService={selectedService}
        />
        {selectedFormType && <FormsTable selectedFormType={selectedFormType} selectedService={selectedService} />}
      </>
    );
  }, [selectedService, selectedFormType]);

  return (
    <>
      <div style={{ display: isCreate || isEdit ? "none" : "block" }}>
        <Toolbar className="mb-3" start={toolbarStartBody} />
        {selectedService && formTables}
      </div>
      {(isCreate || isEdit) && <Outlet />}
    </>
  );
};

export default FormBuilderV2Page;
