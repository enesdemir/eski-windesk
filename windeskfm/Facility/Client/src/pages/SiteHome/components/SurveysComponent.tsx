import {
  useGetLimeSurveyUrlMutation,
  useGetLimeSurveysMutation,
} from "@/graphql/mutations/site/limeSurvey.mutation.hooks";
import moment from "moment";
import { Tag } from "primereact/tag";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export const SurveysComponent = () => {
  const { t } = useTranslation(["common"]);
  const [getLimeSurveysMutation, { data: limeSurveyData, loading: limeSurveyLoading, error: limeSurveyError }] =
    useGetLimeSurveysMutation({});
  const [getLimeSurveyUrlMutation, { data: limeSurveyURL, loading: limeSurveyURLLoading, error: limeSurveyURLError }] =
    useGetLimeSurveyUrlMutation();

  useEffect(() => {
    getLimeSurveysMutation();
  }, []);

  const mappedSurveys =
    limeSurveyData?.getLimeSurveys?.data?.surveys?.map((survey: any) => ({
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
    <div
      className="flex flex-column  w-full gap3 m-3"
      style={{ cursor: "pointer" }}
      onClick={() => handleSurveyClick(mappedFilteredSurveys?.[0]?.id)}
    >
      <div className="p-3 border-round-md shadow-1">
        <div className="flex  justify-content-between mb-2">
          <div className="flexgap-2 text-left">
            <span className="font-semibold text-lg" style={{}}>{mappedFilteredSurveys?.[0]?.title}</span>
          </div>
          <Tag value="Aktif" severity="success" />
        </div>
        <div className="flex justify-content-between">
          <small className="text-sm text-600">
            {moment(mappedFilteredSurveys?.[0]?.startDate).format("L")} -{" "}
            {moment(mappedFilteredSurveys?.[0]?.startDate).format("L")}
          </small>
        </div>
      </div>
    </div>
  );
};
