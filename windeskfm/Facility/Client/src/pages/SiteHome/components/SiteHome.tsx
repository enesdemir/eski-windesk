import { useTranslation } from "react-i18next";
import useToast from "@hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import { useSitesQuery } from "@/graphql/queries/site/sites.queries.general.hooks";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store";
import { useNavigate, useParams } from "react-router-dom";
import { WeatherForecast } from "./WeatherForecast";
import { Debts } from "./DebtsOfPerson";
import { usePeopleQuery } from "@/graphql/queries/site/people.queries.general.hooks";
import { MyProperties } from "./MyProperties";
import { NewsCarouselComponent } from "./NewsCarouselComponent";
import { SurveysComponent } from "./SurveysComponent";
import { Button } from "primereact/button";

export const SiteHome = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { siteName } = useParams();
  const user = useSelector((state: RootState) => state.auth.auth);
  const [selectedSite, setSelectedSite] = useState<any>(null);

  const {
    data: Sites,
    loading: siteLoading,
    error,
  } = useSitesQuery({
    skip: !user,
    variables: {
      where: {
        space_SOME: {
          Period_SOME: {
            Person_SOME: {
              user: {
                userReferenceId: user.id || "",
              },
            },
          },
        },
      },
    },
  });

  useEffect(() => {
    if (Sites?.sites && siteName) {
      const site = Sites.sites.find((s: any) => s.name === siteName);
      if (site) {
        setSelectedSite(site);
      } else {
        navigate(`/404`, { replace: true });
      }
    } else if (Sites?.sites && Sites.sites.length > 0 && !siteName) {
      const firstSite = Sites.sites[0];
      setSelectedSite(firstSite);
      navigate(`/site/${firstSite.name}/${firstSite.uid}`, { replace: true });
    }
  }, [Sites, siteName, navigate]);

  return (
    <div className="grid">
      <div className="col-12">
        <div className="grid">
          <div className="col-12 md:col-6 lg:col-4">
            <Dropdown
              value={selectedSite}
              onChange={(e) => {
                setSelectedSite(e.value);
                if (e.value?.name) {
                  navigate(`/site/${e.value.name}`);
                }
              }}
              options={siteLoading ? [{ name: t("Loading..."), code: null }] : Sites?.sites || []}
              optionLabel="name"
              editable
              placeholder={t("Select a Site")}
              className="w-full"
            />
          </div>
        </div>
      </div>
      <div className="col-12 md:col-2 xl:col-2">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-1" style={{ minHeight: "20rem" }}>
          <span className="overview-icon">
            <i className="pi pi-calendar"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Weather")}</span>
          <div className="grid overview-detail">
            <WeatherForecast city={selectedSite?.city} />
          </div>
        </div>
      </div>
      <div className="col-12 md:col-2 xl:col-2">
        <div className="card grid-nogutter widget-overview-box widget-overview-box-3" style={{ minHeight: "20rem" }}>
          <span className="overview-icon">
            <i className="pi pi-building"></i>
          </span>
          <span className="overview-title text-sm md:text-base lg:text-lg">{t("Pharmacy on Duty")}</span>
        </div>
      </div>
      <div className="col-12 md:col-2 xl:col-2">
        <div
          className="card grid-nogutter widget-overview-box widget-overview-box-2 relative"
          style={{ minHeight: "20rem" }}
        >
          <div className="flex align-items-center gap-2 mb-3">
            <span className="overview-icon">
              <i className="pi pi-question"></i>
            </span>
            <span className="overview-title text-sm md:text-base lg:text-lg">{t("Survey")}</span>
          </div>

          <div className="card-content">
            <div className="grid overview-detail">
              <SurveysComponent />
            </div>

            <div className="absolute bottom-0 right-0 p-2">
              <Button
                label={t("All Surveys")}
                icon="pi pi-arrow-right"
                severity="warning"
                onClick={() => navigate("/all-surveys")}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="col-12 md:col-6 xl:col-6">
        <NewsCarouselComponent 
        selectedSite={selectedSite}
        />
      </div>
      <div className="col-12">
        <div className="grid">
          <div className="col-12 ">
            <MyProperties />
          </div>
        </div>
      </div>
    </div>
    // <div className="flex flex-column align-items-center gap-4 pt-4">
    //   <div className="col-12 md:col-6 lg:col-4">
    //     <Dropdown
    //       value={selectedSite}
    //       onChange={(e) => {
    //         setSelectedSite(e.value);
    //         if (e.value?.name) {
    //           navigate(`/site/${e.value.name}`);
    //         }
    //       }}
    //       options={siteLoading ? [{ name: t("Loading..."), code: null }] : Sites?.sites || []}
    //       optionLabel="name"
    //       editable
    //       placeholder={t("Select a Site")}
    //       className="w-full"
    //     />
    //   </div>
    //   <div className="col-12 md:col-6 lg:col-4">
    //     <WeatherForecast city={selectedSite?.city} />
    //   </div>
    //   <div className="col-12 md:col-6 lg:col-4">
    //     <Debts userUid={user.id} />
    //   </div>
    // </div>
  );
};
