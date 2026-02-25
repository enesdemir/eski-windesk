import React from "react";
import {useTranslation} from "react-i18next";

import LanguageTable from "./components/LanguageTable";


const LanguagesPage = () => {
    const { t } = useTranslation(["common"]);

    return (
        <div className="container">
            <h1 >{t("Translations")}</h1>
            <div className="card">
                <LanguageTable/>
            </div>
        </div>
    );
};

export default React.memo(LanguagesPage);