import env from "@env";
import { Customers, CustomerLabels } from "@/Enums/Common/common.enum";

const AppFooter = () => {
  return (
    <div className="layout-footer">
      <div className="footer-logo-container">
        {/* <img
          id="footer-logo"
          src={process.env.PUBLIC_URL+"/assets/layout/images/logo-dark.svg"}
          alt="diamond-layout"
        /> */}
        <span className="app-name">
          {env.VITE_API_CUSTOMER_CODE === Customers.AlHakeem
            ? CustomerLabels.ALHAKEEM
            : env.VITE_API_CUSTOMER_CODE === Customers.IFM
              ? CustomerLabels.IFM
              : env.VITE_API_CUSTOMER_CODE === Customers.EmlakYonetim
                ? CustomerLabels.EMLAKYONETIM
                : CustomerLabels.WINDESK}
        </span>
        {/* <span className="app-name">SIGNUM DEMO</span> */}
      </div>
      {/* <span className="copyright">&#169; Signum TTE - 2023</span> */}
    </div>
  );
};

export default AppFooter;
