import React from "react";
import PersonalInfoForm from "./components/PersonalInfoForm";
import {TabPanel, TabView} from "primereact/tabview";
import PersonalPasswordForm from "./components/PersonalPasswordForm";
import { useTranslation } from "react-i18next";


const PersonalInfo = () => {
  const { t } = useTranslation(["common"]);

    return (
        <div>
            <TabView
            >
                <TabPanel header={t("Personal Info Settings")}>
                    <PersonalInfoForm/>
                </TabPanel>
                <TabPanel header={t("Password Settings")} >
                    <PersonalPasswordForm/>
                </TabPanel>
            </TabView>
        </div>

    );

}

export default React.memo(PersonalInfo);