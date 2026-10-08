import React, { useState } from "react";
import Header from "../Layout/Header";
import Sidebar from "../Layout/Sidebar";


const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  return (
    // <div className="flex flex-col ">
    <div className="flex flex-col min-h-screen">
      {/* <Header  /> */}
      <Header onMenuClick={handleDrawerToggle} />
      <div className="flex flex-1">
        {/* <Sidebar /> */}
        <Sidebar mobileOpen={mobileOpen} handleDrawerToggle={handleDrawerToggle} />
        {/* <main className="flex-1 p-1 bg-gray-50  h-screen" > */}
        <main className="flex-1  bg-gray-50  h-screen overflow-y-scroll scrollbar-none" >
          {/* h-[70%] overflow-y-scroll scrollbar scrollbar-thumb-gray-400 scrollbar-track-gray-100 scrollbar-none */}
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;




// {
//   "mode": "",
//   "account": "",
//   "address1": "",
//   "address2": "",
//   "address3": "",
//   "phone": "",
//   "fax": "",
//   "address4": "",
//   "msg": "",
//   "ref": "",
//   "sub": "",
//   "trDate": "2025-04-15T06:59:44.964Z",
//   "date": "2025-04-15T06:59:44.964Z",
//   "remark": "",
//   "email": "",
//   "country": "",
//   "salesman": "",
//   "deptCode": "HO",
//   "areaCode": "",
//   "additionalStreet": "",
//   "buildingNo": "",
//   "additionalNo": "",
//   "city": "",
//   "state": "",
//   "countryCode": "",
//   "district": "",
//   "occupation": "",
//   "organisation": "",
//   "message1": "",
//   "customerGrp": "",
//   "customerTag": "",
//   "additionalInfo": "",
//   "b2B": "",
//   "custConsent": "",
//   "accDesc": "",
//   "accType": "",
//   "currency": "",
//   "openBal": 0,
//   "trn": "",
//   "terms": "",
//   "crLimit": 0,
//   "dueDays": 0,
//   "crMethod": "",
//   "grade": "",
//   "active": "",
//   "plateNo": "",
//   "vinNo": "",
//   "chassisNo": "",
//   "model": "",
//   "make": "",
//   "year": "",
//   "noCylinder": "",
//   "engCapacity": "",
//   "color": "",
//   "engineNumber": "",
//   "insuranceProvider": "",
//   "taxNo": "",
//   "insuranceAddr": "",
//   "purchaseDate": "2025-04-15T06:59:44.964Z",
//   "registrationCertificate": "",
//   "policyNumber": 0,
//   "insuranceExpiryDate": "2025-04-15T06:59:44.964Z",
//   "insuranceDocument": "",
//   "jno": "",
//   "invTotal": 0,
//   "advAmount": 0,
//   "fuelLevel": "",
//   "jobDetails": [
//     {
//       "slno": "",
//       "matCode": "",
//       "matName": "",
//       "categ": "",
//       "qty": 0,
//       "price": 0,
//       "amt": 0,
//       "remarks": ""
//     }
//   ]
// }