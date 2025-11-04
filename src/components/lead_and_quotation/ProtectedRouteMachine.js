import { Navigate, Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./sidebar";
import { useEffect, useState } from "react";
import axios from "axios";
import useApi from "../../hooks/useApi";

const ProtectedRouteMachine = () => {
  const location = useLocation();

  const [isMachineValid, setisMachineValid] = useState(null);

 

  // first check for machine validation, if validation ok then check for login status
  const { request, loading, error } = useApi();

  const getLocalStorageItem = (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
  
      if (item === null) {
        // Item not found in localStorage
        return defaultValue;
      }
  
      try {
        return JSON.parse(item);
      } catch (parseError) {
        if (item === "true") return true;
        if (item === "false") return false;
        // Attempt to convert numeric strings to numbers
        if (!isNaN(Number(item)) && !isNaN(parseFloat(item))) return Number(item);
  
        return item;
      }
    } catch (error) {
      console.error(`Error accessing localStorage for key "${key}":`, error);
      return defaultValue;
    }
  };
  
  const checkIfDeviceIsValid = async () => {

    const localStorageCompanyCode = getLocalStorageItem("companyCode", "-");
    const localStorageCompanyPublicKey = getLocalStorageItem("companyPublicKey");
    const localStorageCompanyPrivateKey = getLocalStorageItem("companyPrivateKey");

    const url = `${process.env.REACT_APP_BASE_URL}:199/CheckStatus?cmpcode=${localStorageCompanyCode}&publick=${localStorageCompanyPublicKey}&privatek=${localStorageCompanyPrivateKey}`;
    // console.log(url);

    const checkDeviceValidateApiPromise = new Promise(async (resolve) => {
      try {
        const response = await request({
          url: url,
          method: "GET",
          timeout: 5000,
        });

        if (response?.length > 0) {
          if (response[0].Column1 === "VALIDATED") {
            setisMachineValid(true);
            resolve(true);
          } else {
            setisMachineValid(false);
            resolve(false);
          }
        } else {
          setisMachineValid(false);
          resolve(false);
        }
      } catch (err) {
        console.log("err", err);
        setisMachineValid(false);
        resolve(false);
      }
    });

    const resultOfAPI = await checkDeviceValidateApiPromise;

    console.log("result of checkDeviceValidateApiPromise", resultOfAPI);
    return resultOfAPI;
  };

  // useEffect(() => {
  //   console.log("inside useEffect ProtectedRouteMachine");

  //   checkIfDeviceIsValid();
  // }, []);

  // It will check every time the location changes
  useEffect(() => {
    console.log("inside useEffect [location] ProtectedRouteMachine");
    checkIfDeviceIsValid();
  }, [location]);

  if (isMachineValid == null) {
    return (
      <div>
        <p>Loading</p>
      </div>
    );
  }

  return isMachineValid ? <Outlet /> : <Navigate to="/machine_registration" />;
};

export default ProtectedRouteMachine;
