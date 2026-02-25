import React from "react";
import { ContactTable } from "./components";

const ContactPage = () => {

  return (
    <>
        <ContactTable />
    </>
  );
};

export default React.memo(ContactPage);
