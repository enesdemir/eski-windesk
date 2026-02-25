import { useTranslation } from "react-i18next";

import { MyCalendar } from "./MyCalendar";

const CalendarPage = () => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="container">
      <h1>{t("My Calendar")}</h1>
      <MyCalendar />
    </div>
  );
};

export default CalendarPage;
