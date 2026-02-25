import React, { useEffect } from "react";
import { Model } from "survey-core";
import { Survey } from "survey-react-ui";
import "survey-core/defaultV2.min.css";
import { t } from "i18next";

interface Params {
  json: any;
  onComplete: (data: any) => void;
  onRender: (survey: Model) => void;
}

export function FormViewer({ json, onComplete, onRender }: Params) {
  const survey = new Model(json);

  const handleRender = () => {
    survey.showCompletedPage = false; // Hide the completed page
    survey.locale = "en";
    survey.completeText = t("Create");
    // survey.setValue("phoneCountryCode", "+90");
    // survey.onValueChanged.add((sender, options) => {
    //   console.log("selected", options.name);
    //   if (options.name === "phoneCountryCode") {
    //     const selectedCountry = options.value ?? "+90";
    //     const phoneNumberQuestion = survey.getQuestionByName("phoneNumber");
    //     // Update mask pattern based on selected country
    //     phoneNumberQuestion.maskSettings.pattern = patterns[selectedCountry as keyof typeof patterns] || "999-999-9999";
    //   }
    // });
    onRender(survey);
  };

  useEffect(() => {
    handleRender();
  }, []);

  survey.onComplete.add(async (sender) => {
    // const inputData = sender.data;
    onComplete(sender.data);
  });

  return <Survey model={survey} />;
}
