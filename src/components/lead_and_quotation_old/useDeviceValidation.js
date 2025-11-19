import { Navigate, Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./sidebar";
import axios from "axios";
import { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import {
  COMPANY_CODE,
  COMPANY_PRIVATE_KEY,
  COMPANY_PUBLIC_KEY,
} from "../../utils/constants";

const useDeviceValidation = () => {
  const [isAuth, setisAuth] = useState(false);

  // first check for machine validation, if validation ok then check for login status
  // check for local storage values, if any of key missing machine_token remains false
  // if all local storage values present call validation api url
  const { request, loading } = useApi();
  const checkIfDeviceIsValid = async (result) => {
    const checkDeviceValidateApiPromise = new Promise((resolve) => {
      const url = `${process.env.REACT_APP_BASE_URL}:199/CheckStatus?cmpcode=${result.companyCode}&publick=${result.companyPublicKey}&privatek=${result.companyPrivateKey}`;
      console.log(url);

      try {
        const response = request({
          url: url,
          method: "GET",
          timeout: 5000,
        });
        console.log("Testing debug..........", response);
        if (response?.length > 0) {
          if (response[0]?.Column1 === "VALIDATED") {
            resolve(true);
          } else {
            resolve(false);
          }
        } else {
          resolve(false);
        }
      } catch (err) {
        console.log("err", err);
        resolve(false);
      }
    });

    const resultOfAPI = await checkDeviceValidateApiPromise;

    console.log("result of checkDeviceValidateApiPromise ", resultOfAPI);
    return resultOfAPI;
  };

  const checkIfLocalStorageValuesPresent = async () => {
    const localStorageCheckingForKeys = new Promise((resolve) => {
      const localStorageCompanyCode = COMPANY_CODE;
      const localStorageCompanyPublicKey = COMPANY_PUBLIC_KEY;
      const localStorageCompanyPrivateKey = COMPANY_PRIVATE_KEY;

      if (
        localStorageCompanyCode &&
        localStorageCompanyPublicKey &&
        localStorageCompanyPrivateKey
      ) {
        const companyCode = localStorageCompanyCode;
        const companyPublicKey = localStorageCompanyPublicKey;
        const companyPrivateKey = localStorageCompanyPrivateKey;

        console.log(
          "deviceValidation keys ",
          companyCode,
          companyPublicKey,
          companyPrivateKey
        );

        resolve({
          companyCode: companyCode,
          companyPublicKey: companyPublicKey,
          companyPrivateKey: companyPrivateKey,
        });
      } else {
        resolve(null);
      }
    });

    const result = await localStorageCheckingForKeys;

    if (result) {
      const deviceValidationResult = await checkIfDeviceIsValid(result);
      console.log("deviceValidationResult", deviceValidationResult);
      if (deviceValidationResult) {
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  };

  const firstCheckForKeysInLocalStorage = async () => {
    const machine_token = await checkIfLocalStorageValuesPresent();

    console.log("machine_token", machine_token);

    if (machine_token) {
      setisAuth(true);
    } else {
      setisAuth(false);
    }
  };

  useEffect(() => {
    firstCheckForKeysInLocalStorage();
  }, []);

  return isAuth;
};

export default useDeviceValidation;
