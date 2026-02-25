import { useTranslation } from "react-i18next";
import { Dialog } from "primereact/dialog";
import { useEffect, useState } from "react";
import { MultiSelect } from "primereact/multiselect";
import { set } from "date-fns";
import { Button } from "primereact/button";
import { useSitesQuery } from "@/graphql/queries/site/sites.queries.general.hooks";
import { PickList } from "primereact/picklist";
import { SignumPickList } from "@/components/SignumComponents/SignumPickList";
import { useCreateLimeSurveyMutation } from "@/graphql/mutations/site/createLimeSurveyWithSite.hooks";

interface SurveySiteConnectDialogProps {
  selectedItem: any;
  setSiteDialog: (open: boolean) => void;
}

export default function SurveySiteConnectDialog({ selectedItem, setSiteDialog }: SurveySiteConnectDialogProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState<boolean>(false);
  const [sourceSites, setSourceSites] = useState<any[]>([]);
  const [targetSites, setTargetSites] = useState<any[]>([]);

  const [
    createLimeSurveyMutation,
    { data: createdSurveyData, loading: createdSurveyLoading, error: createdSurveyError },
  ] = useCreateLimeSurveyMutation();
  const {
    data: Sites,
    loading: siteLoading,
    error,
  } = useSitesQuery({
    variables: {
      where: { isDeleted: false },
    },
  });
  const {
    data: includedSites,
    loading: includedSiteLoading,
    error: includedSiteError,
  } = useSitesQuery({
    skip: !selectedItem,
    variables: {
      where: {
        LimeSurvey_SOME: {
          sid: selectedItem?.sid.toString(),
        },
      },
    },
  });

  useEffect(() => {
    setLoading(siteLoading);
    const allSites = Sites?.sites || [];
    const selectedSites = includedSites?.sites || [];
    const selectedUids = selectedSites.map((s: any) => s.uid);
    setSourceSites(allSites.filter((site: any) => !selectedUids.includes(site.uid)));
    setTargetSites(selectedSites);
  }, [Sites, includedSites]);

  const siteItemTemplate = (site: any) => {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <i className="pi pi-building" style={{ fontSize: 20, color: "#0d89ec" }} />
        <div>
          <div style={{ fontWeight: 500 }}>{site.name}</div>
          <div style={{ fontSize: 12, color: "#888" }}>{site.city}</div>
        </div>
      </div>
    );
  };
  const formatLocalDateTime = (date: any) => {
    if (!date) return undefined;
    const d = new Date(date);
    return d.toISOString().slice(0, 19);
  };
  const handleSubmit = async () => {
    setLoading(true);
    await createLimeSurveyMutation({
      variables: {
        input: {
          sid: selectedItem?.sid.toString(),
          active: selectedItem?.active,
          startDate: formatLocalDateTime(selectedItem?.startDate),
          expires: formatLocalDateTime(selectedItem?.expires),
          surveyls_title: selectedItem?.surveyls_title,
          url: selectedItem?.url,
          gsid: selectedItem?.gsid.toString(),
          Site: targetSites.map((site) => ({
            referenceUid: site.uid,
          })),
        },
      },
    });

    setSiteDialog(false);
    setLoading(false);
  };

  return (
    <Dialog
      visible={true}
      onHide={() => setSiteDialog?.(false)}
      header={selectedItem?.name}
      style={{ width: "1100px", maxHeight: "1000vh" }}
      modal
      contentStyle={{ overflowY: "auto" }}
      footer={
        <div id="AddBox">
          <Button
            id="CancelBtn"
            label={t("Cancel")}
            icon="pi pi-times"
            onClick={() => {
              setSiteDialog(false);
            }}
            className="p-button-text"
          />
          <Button id="ConnectButton" label="Save" icon="pi pi-check" onClick={handleSubmit} autoFocus />
        </div>
      }
    >
      <SignumPickList
        source={sourceSites}
        setSource={setSourceSites}
        sourceTitle={t("Available")}
        target={targetSites}
        setTarget={setTargetSites}
        targetTitle={t("Selected")}
        loading={loading}
        filter
        filterBy="name"
        customItemTemplate={siteItemTemplate}
      />
    </Dialog>
  );
}
