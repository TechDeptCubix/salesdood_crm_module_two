import React, { useEffect, useState } from "react";
import axios from "axios";
import Logo from "../../utils/salesDood2.png";
import useApi from "../../hooks/useApi";
import {
  API_PATHS,
  CURRENT_USER_LOGIN_STATUS,
} from "../../utils/constants";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  MapPin,
  Phone,
  Shield,
  Users,
  Zap,
} from "lucide-react";
const LoginPage = () => {
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const [loginUserName, setLoginUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  console.log("loginUserName:", loginUserName);
  console.log("password:", password);
  console.log("API PATHS from local storage", API_PATHS);
  console.log("COMPANY CODE from local storage", COMPANY_CODE);

  const checkIfAlreadyLoggedIn = () => {
    console.log("already logged in ");

    let token = false;

    const loginStatus = JSON.parse(
      localStorage.getItem("currentUserLoginStatus"),
    );

    if (loginStatus) {
      token = true;
    }

    if (token) {
      // navigate("/leads");  //erlier like this but now we are showing home page first
      navigate("/home");
    }
  };
  const togglePasswordVisibility = (e) => {
    e.preventDefault();
    setShowPassword((prevState) => !prevState);
  };
  const getApiPaths = async () => {
    let result = new Promise((resolve) => {
      axios
        .get(
          `${process.env.REACT_APP_BASE_URL}:301/api/clientmanager/${COMPANY_CODE}`,
        )
        .then((res) => {
          if (res.data?.length > 0) {
            localStorage.setItem("apiPaths", JSON.stringify(res.data));
            resolve(true);
          } else {
            localStorage.setItem("apiPaths", JSON.stringify([]));
            resolve(false);
          }
        })
        .catch((err) => {
          resolve(false);
        });
    });

    let returnResultOfAPIPath = await result;
    return returnResultOfAPIPath;
  };

  const getApiPathAndLoginCheck = async () => {
    console.log("Inside LoginPage component");

    console.log("calling api path ");
    //first call cubot api to get api url , image saving retrieving path etc placed the function here because if any change in this api path , user just have to logout and login then it will be reset in local storage
    let result = await getApiPaths();

    console.log(" result of api path", result);

    checkIfAlreadyLoggedIn();
  };

  useEffect(() => {
    getApiPathAndLoginCheck();
  }, []);
  const { request, error, loading, cancel } = useApi();

  const handleLogin = async (e) => {
    e.preventDefault();

    const apiurl = `${API_PATHS[0].API_CONFIG}/api/LoginUser?user=${loginUserName}&pass=${password}&cmpcode=${COMPANY_CODE}`;

    try {
      const loginData = await request({
        url: apiurl,
        method: "GET",
        timeout: 5000,
      });

      const successUser = loginData.find((user) => user.Userlogin === "Sucess");
      console.log("Sucess user LOGIn", successUser);
      const userEmployeeID = loginData[0]?.EMPID;
      const userFirstDeptNo = loginData[0]?.DEPTNO;

      if (successUser) {
        if (userFirstDeptNo?.trim()) {
          localStorage.setItem("currentUser", JSON.stringify(loginData));
          localStorage.setItem("currentUserName", loginUserName?.trim());
          localStorage.setItem("currentUserEmployeeID", userEmployeeID?.trim());
          localStorage.setItem(
            "currentSelectedDepartment",
            userFirstDeptNo?.trim(),
          );
          localStorage.setItem("currentUserLoginStatus", JSON.stringify(true));
          console.log("Login successful, navigating...");
          console.log({ loginData });
          // navigate("/leads"); // earlier like this but now we are giving home page

          navigate("/home");
          // window.location.href = "/leads";
        } else {
          setErrorMessage(
            "Department number is missing. Please contact admin.",
          );
        }
      } else {
        setErrorMessage("Invalid credentials. Please try again.");
      }
    } catch (err) {
      if (err.code === "ECONNABORTED") {
        setErrorMessage("Login request timed out. Please try again.");
      } else if (err.name === "CanceledError") {
        setErrorMessage("Login request was canceled.");
      } else {
        setErrorMessage("Login failed. Please check your credentials.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
        <div className="grid md:grid-cols-2 gap-0">
          <div
            className="p-8 text-white relative overflow-hidden "
            style={{
              background: `
                radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px),
                linear-gradient(to bottom right, #2563eb, #4f46e5)
              `,
              backgroundSize: "20px 20px, auto",
            }}
          >
            <div className="flex items-center justify-center mb-6">
              <img src={Logo} alt="salesdood-logo" className="h-14" />
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-bold mb-3">Welcome Back,</h2>
              <p className="text-indigo-100 text-sm leading-relaxed mb-4">
                Empower your sales team with our cutting-edge CRM platform.
                Optimize workflows and close deals faster.
              </p>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-indigo-200" />
                  <span className="text-sm text-indigo-100">
                    15,000+ Active Users
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-indigo-200" />
                  <span className="text-sm text-indigo-100">
                    Advanced Security
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Zap className="w-5 h-5 text-indigo-200" />
                  <span className="text-sm text-indigo-100">
                    Instant Insights
                  </span>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3">Why Choose Us?</h3>
              <ul className="space-y-2 text-sm text-indigo-100">
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-indigo-200 rounded-full"></span>
                  <span>Seamless Lead Tracking</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-indigo-200 rounded-full"></span>
                  <span>Automated Workflows</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-indigo-200 rounded-full"></span>
                  <span>Customizable Dashboards</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-indigo-200 rounded-full"></span>
                  <span>Cross-Platform Access</span>
                </li>
              </ul>
            </div>

            <div className="border-t border-indigo-200 pt-4">
              <button
                onClick={() => setShowContact(!showContact)}
                className="text-sm text-indigo-100 hover:text-white underline mb-3"
              >
                {showContact ? "Hide Contact Info" : "Show Contact Info"}
              </button>

              {showContact && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-indigo-200" />
                    <span className="text-indigo-100">+1 (555) 123-4567</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-indigo-200" />
                    <span className="text-indigo-100">
                      info@cubixitsolutions.com
                    </span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-indigo-200 mt-0.5" />
                    <span className="text-indigo-100">
                      Al Nazriya Buildings - Suite 129 - <br /> Damascus Street
                      - Al Qusais - Dubai
                    </span>
                  </div>
                  <p className="text-xs text-indigo-200 mt-2">
                    Business Hours: Mon-Sat 9AM-6PM EST
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="p-8 bg-gray-50 flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign In</h2>
              <p className="text-gray-600 text-sm">
                Log in to access your Salesdood account
              </p>
            </div>

            {errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-red-600">{errorMessage}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Username *
                </label>
                <input
                  type="text"
                  value={loginUserName}
                  onChange={(e) => setLoginUserName(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                  required
                  id="loginUsername"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password *
                </label>
                <div className=" relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                    required
                    id="loginPassword"
                  />
                  <button
                    onClick={togglePasswordVisibility}
                    className=" absolute right-2 text-indigo-600 text-lg"
                  >
                    {showPassword ? <Eye /> : <EyeOff />}{" "}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <button
                  type="button"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-indigo-600 text-white py-3 px-4 rounded-lg text-sm font-medium transition-colors
                  ${
                    loading
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-indigo-700"
                  }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Logging In...</span>
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <button
                  type="button"
                  className="text-indigo-600 hover:underline"
                >
                  Sign up
                </button>
              </p>
              <p className="text-xs text-gray-400 mt-2">
                @2021 Cubix IT Solutions LLC. All rights reserved.{" "}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
