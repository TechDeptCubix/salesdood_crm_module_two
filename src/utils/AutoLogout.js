import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const AutoLogoutAndGuard = ({ children }) => {
  const navigate = useNavigate();

  const timeoutRef = useRef(null);
  const intervalRef = useRef(null);

  // 5 Minutes
  const INACTIVITY_LIMIT = 5 * 60 * 1000;

  // Logout Function
  const performLogout = () => {
    console.log("==================================");
    console.log("🚪 Auto Logout Triggered");
    console.log("Logout Time :", new Date().toLocaleString());
    console.log("==================================");

    localStorage.removeItem("currentUser");
    localStorage.removeItem("currentUserName");
    localStorage.removeItem("currentUserEmployeeID");
    localStorage.removeItem("currentSelectedDepartment");
    localStorage.removeItem("currentUserLoginStatus");

    navigate("/");
  };

  useEffect(() => {
    const resetTimer = (event) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);

      const logoutAt = new Date(Date.now() + INACTIVITY_LIMIT);

      console.log("----------------------------------");
      console.log("Activity :", event?.type || "Initial Load");
      console.log("Current Time :", new Date().toLocaleTimeString());
      console.log("Logout Scheduled At :", logoutAt.toLocaleTimeString());
      console.log(
        "Inactivity Limit :",
        INACTIVITY_LIMIT / 1000,
        "seconds"
      );
      console.log("----------------------------------");

      let remaining = INACTIVITY_LIMIT / 1000;

      intervalRef.current = setInterval(() => {
        remaining--;

        console.log(
          `⏳ Remaining Time: ${Math.floor(remaining / 60)}m ${remaining % 60}s`
        );

        if (remaining <= 0) {
          clearInterval(intervalRef.current);
        }
      }, 1000);

      timeoutRef.current = setTimeout(() => {
        performLogout();
      }, INACTIVITY_LIMIT);
    };

    const activityEvents = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
    ];

    const isLoggedIn = localStorage.getItem("currentUserLoginStatus");

    console.log("Component Mounted");
    console.log("Is Logged In :", isLoggedIn);

    if (isLoggedIn) {
      resetTimer();

      activityEvents.forEach((event) => {
        window.addEventListener(event, resetTimer);
      });

      console.log("Activity Listeners Added");
    }

    return () => {
      console.log("Cleaning up timers and listeners");

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);

      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [navigate]);

  // useEffect(() => {
  //   const handleBeforeUnload = (event) => {
  //     const isLoggedIn = localStorage.getItem("currentUserLoginStatus");

  //     console.log("beforeunload Event Triggered");
  //     console.log("Is Logged In :", isLoggedIn);

  //     if (isLoggedIn) {
  //       event.preventDefault();
  //       event.returnValue = "";
  //     }
  //   };

  //   window.addEventListener("beforeunload", handleBeforeUnload);

  //   console.log("beforeunload Listener Added");

  //   return () => {
  //     console.log("beforeunload Listener Removed");
  //     window.removeEventListener("beforeunload", handleBeforeUnload);
  //   };
  // }, []);

  return <>{children}</>;
};

export default AutoLogoutAndGuard;