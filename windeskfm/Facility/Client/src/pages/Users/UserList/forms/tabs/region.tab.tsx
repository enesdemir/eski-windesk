import { t } from "i18next";
import { Dropdown } from "primereact/dropdown";
import { RadioButton } from "primereact/radiobutton";
import { Key } from "react";

import TimezoneOptions from "../../../../../DataSets/TimezoneOptions";

interface Param {
  register: any;
  selectedTimeZone: any;
  handleTimeZoneChange: any;
  errors: any;
  selectedLanguage: any;
  handleLanguageChange: any;
  dateFormat: any;
  setSelectedDateFormat: any;
  selectedDateFormat: any;
  Languages: any;
}
const RegionTab = ({
  register,
  selectedTimeZone,
  handleTimeZoneChange,
  errors,
  selectedLanguage,
  handleLanguageChange,
  dateFormat,
  setSelectedDateFormat,
  selectedDateFormat,
  Languages,
}: Param) => {
  return (
    <>
      <div className="" style={{ height: "50px" }}></div>
      <div className="form grid">
        <div className=" col-5 flex  align-items-center justify-content-center font-bold text-lg">{t("Time Zone")}</div>
        <div className="col flex justify-content-start w-full">
          <Dropdown
            {...register("timeZone")}
            //defaultValue={}
            value={selectedTimeZone}
            onChange={handleTimeZoneChange}
            options={TimezoneOptions}
            optionLabel="text"
            placeholder={selectedTimeZone ? selectedTimeZone : t("Select a City")}
            className="w-full required"
            emptyMessage={t("No Data Found")}

          />
        </div>
      </div>{" "}
      <p className="flex justify-content-center " style={{ color: "red" }}>
        {errors.timeZone?.message}
      </p>
      <div className="" style={{ height: "25px" }}></div>
      <div className="form grid">
        <div className=" col-5 flex  align-items-center justify-content-center font-bold text-lg">{t("Language")}</div>
        <div className="col   flex justify-content-start">
          <Dropdown
            {...register("language")}
            defaultValue={selectedLanguage}
            value={selectedLanguage}
            onChange={handleLanguageChange}
            options={Languages}
            optionLabel="name"
            placeholder={t("Select a Language")}
            className="w-full required"
            emptyMessage={t("No Data Found")}

          />
        </div>
      </div>{" "}
      <p className="flex justify-content-center " style={{ color: "red" }}>
        {errors.language?.message}
      </p>
      <div className="" style={{ height: "50px" }}></div>
      <div className="form grid">
        <div className=" col-5 flex  align-items-center justify-content-center font-bold text-lg">
          {t("Date Format")}
        </div>
        <div className="col card flex justify-content-start shadow-none">
          <div className="flex flex-column gap-3">
            {dateFormat.map((dateFormat: { key: Key | null | undefined; name: React.ReactNode }) => {
              return (
                <div key={dateFormat.key} className="flex align-items-center" style={{ width: "150px" }}>
                  <RadioButton
                    {...register("dateFormat")}
                    inputId={dateFormat.key}
                    name="dateFormat"
                    value={dateFormat}
                    onChange={(e) => setSelectedDateFormat(e.value)}
                    checked={selectedDateFormat.key === dateFormat.key}
                  />
                  <label className="ml-2">{dateFormat.name}</label>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};
export default RegionTab;
