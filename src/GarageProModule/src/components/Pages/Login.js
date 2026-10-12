import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../utils/AuthProvider";
import CarMainLogo from "../../assets/car-main-logo.png";
// import CarLoginBg from "../../assets/login-bg.jpg";
// import CarLoginBg from "../../assets/download.png";
// import CarLoginBg from "../../assets/blueMclaren.jpg";
// import CarLoginBg from "../../assets/loginBgCar.png";
import CarLoginBg from "../../assets/loginBgHd.jpg";
import { BASE_URL, companyCode } from "../databaseName";

const LoginPage = () => {
  const [loginUserName, setLoginUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(""); // Error state
  const [accessGroup, setAccessGroup] = useState(""); // Error state
  // console.log("loginUserName:", loginUserName);
  // console.log("password:", password);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser");
    // console.log("Current User:", JSON.parse(currentUser));
    if (currentUser) {

      const parsedUser = JSON.parse(currentUser)
      // const userName = parsedUser?.userName || "User Name";

      setAccessGroup(
        // JSON.parse(currentUser)?.userDataLogin[0]?.accessgrp || "User Name"
        parsedUser?.userDataLogin?.[0]?.accessgrp || "User Name"
      );
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault(); // Prevent form from refreshing
    // navigate("/dashboard");
    // if (accessGroup === "ADMIN") {
    //   navigate("/enquiry");
    // } else if (accessGroup === "technician") {
    //   navigate("/mechanic-assignment");
    // }

    try {
      const response = await axios.get(
        `${BASE_URL}/api/LoginUser?user=${loginUserName}&pass=${password}&cmpcode=${companyCode}`
      );

      const loginData = response.data;
      const userSalesMan = loginData[0]?.sales_man;
      const accessG = loginData[0]?.accessgrp;
      const userDeptNo = loginData[0]?.DEPTNO;
      const currentUser = {
        userName: loginUserName,
        userDataLogin: loginData,
      };
      console.log("Success! loginData:", loginData);
      console.log("userSalesMan:", userSalesMan);
      console.log("userDeptNo:", userDeptNo);

      if (userDeptNo && userDeptNo.trim() !== "") {
        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        login("dummyToken");
        navigate("/gatePassIn");
        // if (accessG === "ADMIN") {
        //   navigate("/enquiry");
        // } else if (accessG === "technician") {
        //   navigate("/mechanic-assignment");
        // } else {
        //   navigate("/dashboard"); // fallback
        // }
      } else {
        setErrorMessage("Department number is missing. Please contact admin.");
      }

      // const successUser = loginData.find((user) => user.Userlogin === "Sucess");

      // console.log("Success! loginDept:", userFirstDeptNo);

      // if (successUser) {
      //   if (userFirstDeptNo && userFirstDeptNo.trim() !== "") {
      //     localStorage.setItem("currentUser", JSON.stringify(loginData));
      //     localStorage.setItem("currentUserName", loginUserName?.trim());
      //     localStorage.setItem("currentUserEmployeeID", userEmployeeID?.trim());
      //     localStorage.setItem("currentSelectedDepartment", userFirstDeptNo?.trim());

      //     navigate("/"); // Navigate to the homepage on successful login
      //   } else {
      //     // Show snackbar if DEPTNO is missing
      //     setErrorMessage("Department number is missing. Please contact admin.");
      //   }
      // } else {
      //   setErrorMessage("Invalid credentials. Please try again.");
      // }
    } catch (error) {
      console.error("Error while logging in:", error);
      setErrorMessage("Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full">
      {/* Image Section */}
      <div className="w-full lg:w-1/2 h-64 lg:h-full relative">
        <img
          src={CarLoginBg}
          alt="Car background"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40"></div>
      </div>

      {/* Login Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10 bg-white/80 backdrop-blur-sm">
        <div className="w-full max-w-md">
          {/* Logo Section */}
          <div className="mb-6 flex flex-col items-center">
            <img
              src={CarMainLogo}
              alt="AutoCare logo"
              className="mb-3 h-16 w-auto filter drop-shadow-lg"
            />
            <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
              AutoCare Login
            </h2>
            <p className="text-gray-900 font-thin mt-1 text-center">
              Welcome back! Please sign in to continue
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-4 rounded-lg bg-red-900/80 p-3 text-center text-sm text-red-100">
              {errorMessage}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-thin text-gray-900 mb-1">
                Username
              </label>
              <input
                type="text"
                className="w-full rounded-lg bg-white px-4 py-3 text-black shadow-md placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:outline-none focus:ring-blue-500/30"
                placeholder="Enter your username"
                value={loginUserName}
                onChange={(e) => setLoginUserName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-thin text-gray-900 mb-1">
                Password
              </label>
              <input
                type="password"
                className="w-full rounded-lg bg-white px-4 py-3 text-black shadow-md placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:outline-none focus:ring-blue-500/30"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-gray-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 mr-2 border-gray-700 bg-gray-800 text-blue-500 focus:ring-blue-500"
                />
                Remember me
              </label>
              <button
                type="button"
                className="text-gray-500 hover:text-blue-500 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loginUserName.length <= 2 || password.length <= 2}
              className={`w-full mt-4 py-3 px-4 rounded-lg font-thin text-white shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${loginUserName.length <= 2 || password.length <= 2
                  ? "bg-blue-400 cursor-not-allowed text-gray-300"
                  : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600"
                }`}
            >
              Sign In
            </button>
          </form>

          <p className="mt-6 text-center text-sm font-thin text-gray-500">
            Don't have an account?
            <button
              type="button"
              className="ml-2 font-medium text-gray-500 hover:text-gray-600 hover:underline"
            >
              Create account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
