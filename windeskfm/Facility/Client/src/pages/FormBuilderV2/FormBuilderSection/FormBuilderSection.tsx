import FormBuilderV2 from "@/components/FormBuilder";
import { Button } from "primereact/button";
import { Toolbar } from "primereact/toolbar";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Service, useCreateForm, useFormById, useFormTypes, useUpdateForm } from "../hooks";
import useToast from "@/hooks/useToast";
import { t } from "i18next";
import { SignumConfirmDialog } from "@/components/SignumComponents";
import { useAppSelector } from "@/app/hook";

const FormBuilderSection = () => {
  const [formJson, setFormJson] = useState<any>(null);
  const [formJsonStr, setFormJsonStr] = useState<any>(null);
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEdit = !!id;
  const [showConfirm, setShowConfirm] = useState(false);
  const { toast } = useToast();

  const name = searchParams.get("name");
  const formTypeId = searchParams.get("formTypeId");
  const service = searchParams.get("service")!;

  const auth = useAppSelector((state) => state.auth);
  const [formTypes, setFormTypes] = useState<any[]>([]);
  const { data: formTypesData } = useFormTypes(
    service as Service,
    { realm: auth.auth.realm! },
    formTypeId
      ? {
          id: +formTypeId,
        }
      : {},
  );

  useEffect(() => {
    if (formTypesData && formTypesData.formMains.length > 0) {
      setFormTypes(formTypesData.formMains[0].formTypeMain?.[0].formTypes);
    }
  }, [formTypesData]);

  const {
    data: [fetchForm],
    getVariables,
  } = useFormById(service as Service);

  useEffect(() => {
    if (isEdit) {
      fetchForm(getVariables(+id))
        .then((res) => {
          setFormJson(res.data?.forms[0].formRevisions[0].formJson);
        })
        .catch((e) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: e.message,
            life: 3000,
          });
        });
    }
  }, [id]);

  const [CreateForm] = useCreateForm(service as Service);
  const [UpdateForm] = useUpdateForm(service as Service);

  const handleCreateForm = async () => {
    if (!formTypeId || !name) {
      return;
    }
    CreateForm({
      variables: {
        createFormInput: {
          formJson: formJsonStr,
          formTypeId: +formTypeId,
          name,
        },
      },
    })
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Form created successfully"),
          life: 3000,
        });
        navigate("/form-builder?service=" + service);
      })
      .catch((e) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: e.message,
          life: 3000,
        });
      });
  };

  const handleUpdateForm = async () => {
    if (!id) {
      return;
    }
    UpdateForm({
      variables: {
        updateFormInput: {
          formJson: formJsonStr,
          id: +id,
        },
      },
    })
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Form updated successfully"),
          life: 3000,
        });
        navigate("/form-builder?service=" + service);
      })
      .catch((e) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: e.message,
          life: 3000,
        });
      });
  };

  const navigate = useNavigate();
  const startContent = () => {
    return (
      <Button
        icon="pi pi-arrow-left"
        rounded
        text
        severity="secondary"
        aria-label="Back"
        onClick={() => navigate("/form-builder?service=" + service)}
      />
    );
  };

  const builder = useMemo(() => {
    if (isEdit) {
      return (
        <FormBuilderV2
          handleSave={(_formJson: any) => {
            setFormJsonStr(JSON.stringify(_formJson));
            setShowConfirm(true);
          }}
          preParedSchema={formJson}
        />
      );
    }

    const formType = formTypeId && formTypes.find((ft) => ft.id === +formTypeId);

    if (!formType) {
      return null;
    }

    if (formType.elements) {
      return (
        <FormBuilderV2
          handleSave={(_formJson: any) => {
            setFormJsonStr(JSON.stringify(_formJson));
            setShowConfirm(true);
          }}
          preParedSchema={JSON.stringify({
            logoPosition: "right",
            pages: [
              {
                name: "page1",
                elements: JSON.parse(formType.elements),
              },
            ],
          })}
        />
      );
    } else {
      return (
        <FormBuilderV2
          handleSave={(_formJson: any) => {
            setFormJsonStr(JSON.stringify(_formJson));
            setShowConfirm(true);
          }}
        />
      );
    }
  }, [formJson, formTypes]);

  return (
    <>
      <SignumConfirmDialog
        showConfirm={showConfirm}
        setShowConfirm={setShowConfirm}
        confirmAccept={() => {
          isEdit ? handleUpdateForm() : handleCreateForm();
        }}
        message={
          isEdit ? t("Are you sure you want to update this form?") : t("Are you sure you want to create this form?")
        }
        header={isEdit ? t("Update Form") : t("Create Form")}
      />
      <div
        style={{
          height: "85vh",
        }}
      >
        <Toolbar
          start={startContent}
          style={{
            marginBottom: "1rem",
          }}
        />
        {builder}
      </div>
    </>
  );
};

export default FormBuilderSection;
