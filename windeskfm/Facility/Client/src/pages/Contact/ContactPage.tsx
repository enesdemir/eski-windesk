import React, { Suspense } from "react";
import ContactTable from "./components/ContactTable";


const ContactPage = () => {
  return (
    <>
        <ContactTable />
    </>
  );
};

export default React.memo(ContactPage);
