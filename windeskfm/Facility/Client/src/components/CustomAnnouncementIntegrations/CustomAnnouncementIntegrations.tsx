import { MultiSelect } from "primereact/multiselect";
import { useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useAnnouncementIntegrationsLazyQuery } from "../../graphql/queries/announcement/announcement.queries.general.hooks";
import useToast from "../../hooks/useToast";
import { useAppSelector } from "@/app/hook";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: any;
  errors?: any;
  data?: any;
  className?: string;
}

const CustomAnnouncementIntegrations = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const auth = useAppSelector((state) => state.auth);

  const [
    getIntegrations,
    {
      data: integrationData,
      // loading: integrationLoading,
      // error: integrationError,
      // refetch: integrationRefetch
    },
  ] = useAnnouncementIntegrationsLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        isDeleted: false,
        announcementIntegrationMain_SOME: {
          realm: auth.auth.realm,
          isDeleted: false,
        },
      },
    },
  });

  const handleGetIntegrations = () => {
    getIntegrations()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  const newIntegrations = (res: any) => {
    if (!res?.announcementIntegrations.length) return [];
    let integrations = res?.announcementIntegrations;
    return integrations;
  };

  const memorizedIntegrations = useMemo(() => newIntegrations(integrationData), [integrationData]);

  useEffect(() => {
    handleGetIntegrations();
  }, []);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <MultiSelect
            value={field.value}
            display="chip"
            options={memorizedIntegrations}
            optionLabel="type"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomAnnouncementIntegrations;
