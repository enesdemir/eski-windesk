import React from "react";
import { Link } from "react-router-dom";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import { getCustomerLogo } from "@/utils/customerLogo";

export const Access = () => {
    const customerCode = env.VITE_API_CUSTOMER_CODE;
    const { src: logoSrc, alt: logoAlt } = getCustomerLogo({
        customerCode,
        fallbackSrc: "assets/layout/images/logo-white.svg",
    });

    return (
        <div className="exception-body access">
            <img src={logoSrc} alt={logoAlt} className="logo" />

            <div className="exception-content">
                <div className="exception-title">ACCESS DENIED</div>
                <div className="exception-detail">You do not have the necessary permissions.</div>
                <Link to="/">Go to Dashboard</Link>
            </div>
        </div>
    );
}
