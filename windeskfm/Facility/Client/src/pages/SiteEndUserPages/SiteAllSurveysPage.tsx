import {
  useGetLimeSurveyUrlMutation,
  useGetLimeSurveysMutation,
} from "@/graphql/mutations/site/limeSurvey.mutation.hooks";
import moment from "moment";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Tag } from "primereact/tag";
import React, { useEffect } from "react";

const SiteAllSurveysPage = () => {
  const [getLimeSurveysMutation, { data: allSurveyData, loading: limeSurveyLoading, error: limeSurveyError }] =
    useGetLimeSurveysMutation({});

  const [getLimeSurveyUrlMutation, { data: limeSurveyURL, loading: limeSurveyURLLoading, error: limeSurveyURLError }] =
    useGetLimeSurveyUrlMutation();

  useEffect(() => {
    getLimeSurveysMutation();
  }, []);

  const mappedSurveys =
    allSurveyData?.getLimeSurveys?.data?.surveys?.map((survey: any) => ({
      title: survey.surveyls_title,
      startDate: survey.startdate,
      endDate: survey.expires,
      link: survey.surveyls_url,
      active: survey.active,
      id: survey.sid,
    })) || [];

  const mappedFilteredSurveys = mappedSurveys
    .filter((survey) => survey.active === "Y")
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

  const handleSurveyClick = (id: number) => {
    getLimeSurveyUrlMutation({ variables: { input: { surveyId: id } } }).then((res) => {
      const url = res.data?.getLimeSurveyUrl?.data?.url;
      if (url) {
        window.open(url, "_blank")?.focus();
      }
    });
  };

  return (
    <>
      {mappedFilteredSurveys.map((survey) => (
        <div
          className="flex flex-column  w-full mb-3"
          style={{ cursor: "pointer" }}
          onClick={() => handleSurveyClick(survey.id)}
        >
          <div className="p-3 border-round-md shadow-1">
            <div className="flex  justify-content-between mb-2">
              <div className="flexgap-2 text-left">
                <Tag value="Aktif" severity="success" className="mr-2" />

                <span className="font-semibold text-lg" style={{}}>
                  {survey.title}
                </span>
              </div>
            </div>
            <div className="flex justify-content-between">
              <small className="text-sm text-600">
                {moment(survey.startDate).format("L")} - {moment(survey.endDate).format("L")}
              </small>
              <Button rounded icon="pi pi-external-link" />
            </div>
            <div className="flex justify-content-between"></div>
          </div>
        </div>
      ))}
    </>
  );
};

export default SiteAllSurveysPage;
