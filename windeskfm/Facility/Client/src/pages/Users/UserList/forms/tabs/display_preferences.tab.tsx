import { t } from "i18next";
import { RadioButton } from "primereact/radiobutton";
import { ReactChild, ReactFragment, ReactPortal } from "react";
import { ReactI18NextChild } from "react-i18next";

interface Param {
  categorieslandingpage: any;
  register: any;
  selectedCategorylandingpage: any;
  setSelectedCategorylandingpage: any;
}
const DisplayPreferencesTab = ({
  categorieslandingpage,
  register,
  selectedCategorylandingpage,
  setSelectedCategorylandingpage,
}: Param) => {
  return (
    <>
      <div className="" style={{ height: "100px" }}></div>
      <div className=" flex justify-content-center flex-wrap">
        <div className=" grid">
          <div className=" flex align-items-center justify-content-center col " style={{ width: "150px" }}>
            {t("Landing Page")}
          </div>
          <div className="col">
            {" "}
            <div className="card flex justify-content-start shadow-none">
              <div className="flex flex-column gap-3">
                {categorieslandingpage.map(
                  (landingPage: {
                    key: string;
                    name:
                      | boolean
                      | ReactChild
                      | ReactFragment
                      | ReactPortal
                      | Iterable<ReactI18NextChild>
                      | null
                      | undefined;
                  }) => {
                    return (
                      <div key={landingPage.key} className="flex align-items-center" style={{ width: "150px" }}>
                        <RadioButton
                          {...register("landingPage")}
                          inputId={landingPage.key}
                          name="landingpage"
                          value={landingPage.key}
                          defaultChecked={selectedCategorylandingpage.key === landingPage.key}
                          checked={selectedCategorylandingpage.key === landingPage.key}
                          onChange={() => {
                            setSelectedCategorylandingpage({ key: landingPage.key });
                          }}
                        />
                        <label htmlFor={landingPage.key} className="ml-2">
                              {landingPage.name}
                            </label>
                      </div>
                    );
                  },
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="" style={{ height: "100px" }}></div>
    </>
  );
};
export default DisplayPreferencesTab;
