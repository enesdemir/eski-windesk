import React, { useEffect } from "react";
import { SurveyCreator, SurveyCreatorComponent } from "survey-creator-react";
import "survey-core/survey.i18n.js";
import "survey-creator-core/survey-creator-core.i18n.js";
import "survey-core/defaultV2.css";
import "survey-creator-core/survey-creator-core.css";
import "survey-creator-core/i18n/french";
import { editorLocalization } from "survey-creator-core";
import { useAppSelector } from "@/app/hook";

function FormBuilderV2({ handleSave, preParedSchema }: any) {
  const language = useAppSelector((state) => state.language.language);

  const options = {
    showLogicTab: true,
    showSaveButton: true,
    autoSave: false,
  };
  const creator = new SurveyCreator(options);
  if (preParedSchema) {
    creator.JSON = JSON.parse(preParedSchema);
  }
  useEffect(() => {
    editorLocalization.currentLocale = language;
  }, [language]);
  useEffect(() => {
    creator.saveSurveyFunc = () => {
      handleSave(creator.JSON);
      console.log(creator.JSON);
    };
  }, [handleSave]);

  return <SurveyCreatorComponent creator={creator} />;
}

export default FormBuilderV2;
