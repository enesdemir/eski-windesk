import React from "react";
import { Link } from "react-router-dom";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import { getCustomerLogo } from "@/utils/customerLogo";

const NotFound = () => {
  const customerCode = env.VITE_API_CUSTOMER_CODE;
  const { src: logoSrc, alt: logoAlt } = getCustomerLogo({
    customerCode,
    fallbackSrc: "assets/layout/images/logo-white.svg",
  });

  return (
    <div className="exception-body notfound">
      <img
        src={logoSrc}
        alt={logoAlt}
        className="logo"
      />

      <div className="exception-content">
        <div className="exception-title">NOT FOUND</div>
        <div className="exception-detail">
          Requested resource is not available.
        </div>
        <Link to="/">Go to Dashboard</Link>
      </div>
    </div>
  );
};

export default NotFound;
