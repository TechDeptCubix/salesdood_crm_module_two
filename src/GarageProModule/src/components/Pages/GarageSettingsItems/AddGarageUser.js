import React, { useState } from "react";
import axios from "axios";
import {
  Snackbar,
  Alert,
  useMediaQuery,
  useTheme,
} from "@mui/material";


// import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlineIcon";
// import PersonIcon from "@mui/icons-material/PersonIcon";
import EngineeringIcon from "@mui/icons-material/Engineering";
import HandymanIcon from "@mui/icons-material/Handyman";
import BuildIcon from "@mui/icons-material/Build";
import { useNavigate } from "react-router-dom";
import { BASE_URL, companyCode } from "../../databaseName";

const AddGarageUser = () => {
  const [formData, setFormData] = useState({
    User: "",
    Password: "",
    email: "",
    role: "", // default role
    // role: "technician", // default role
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success", // 'success', 'error', 'warning', 'info'
  });

  // const generatePassCode = () => {
  //   const randomCode = Math.floor(1000 + Math.random() * 9000);
  //   setFormData({ ...formData, passCode: randomCode.toString() });
  // };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!formData.User || !formData.Password || !formData.email || !formData.role) {
        throw new Error("Please fill in all required fields");
      }


      // Replace with your actual API endpoint
      const response = await axios.post(
        `${BASE_URL}/add-user?compcode=${companyCode}&Opmode=ADD`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
            // "Authorization": `Bearer ${yourAuthToken}`
          }
        }
      );

      setSnackbar({
        open: true,
        // message: response.message,
        message: "User added successfully!",
        severity: "success",
      });

      // Reset form
      setFormData({
        User: "",
        Password: "",
        email: "",
        role: "",
        // role: "technician",
      });
    } catch (error) {
      console.error("Error adding user:", error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || error.message || "Failed to add user",
        severity: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate()

  // const onBackClick = () => navigate("/garage-settings/garage-users");
  const onBackClick = () => navigate("/garage-users");


  return (
    <div className="h-screen bg-gray-100 p-6 rounded-lg shadow-md">
      {/* Profile Avatar */}
      <div className="flex justify-between items-center mb-6">
        <div></div>
        <div className="w-20 h-20 shadow rounded-full bg-[#2563EB] flex items-center justify-center text-gray-500 text-4xl">
          <EngineeringIcon fontSize="large" className="text-white" />
        </div>
        <button
          onClick={onBackClick}
          className={`
    flex items-center justify-center
    border border-gray-200 dark:border-gray-600
    bg-white dark:bg-gray-800
    text-gray-700 dark:text-gray-200
    hover:bg-gray-50 dark:hover:bg-gray-700
    px-3 py-1.5 rounded-lg
    transition-all duration-200 ease-in-out
    shadow-sm hover:shadow-md
    active:scale-95
    group
    ${isMobile ? "text-sm" : "text-base"}
  `}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 mr-1.5 group-hover:-translate-x-0.5 transition-transform duration-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          {!isMobile && (
            <span className="font-medium tracking-wide">Back</span>
          )}
        </button>
      </div>

      {/* Form Fields */}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          type="text"
          name="User"
          placeholder="Username"
          value={formData.User}
          onChange={handleInputChange}
          className="w-full shadow p-2 rounded focus:outline-none focus:ring"
          required
        />

        <input
          // type="password"
          name="Password"
          placeholder="Password"
          value={formData.Password}
          onChange={handleInputChange}
          className="w-full shadow p-2 rounded focus:outline-none focus:ring"
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleInputChange}
          className="w-full shadow p-2 rounded focus:outline-none focus:ring"
          required
        />

        <select
          name="role"
          value={formData.role}
          onChange={handleInputChange}
          // placeholder='Role'
          className="w-full shadow p-2 rounded focus:outline-none focus:ring"
        >
          <option>Select Role</option>
          <option value="technician">Technician</option>
          <option value="senior-technician">Senior Technician</option>
          <option value="diagnostic-technician">Diagnostic Technician</option>
          <option value="bodyshop-technician">Bodyshop Technician</option>
          <option value="service-advisor">Service Advisor</option>
          <option value="service-manager">Service Manager</option>
          <option value="workshop-supervisor">Workshop Supervisor</option>
          <option value="quality-controller">Quality Controller</option>
          <option value="parts-coordinator">Parts Coordinator</option>
          <option value="receptionist">Receptionist</option>
        </select>





        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#2563EB] text-white px-3 py-2 rounded hover:bg-teal-600 disabled:opacity-50"
        >
          {isSubmitting ? "Adding..." : "ADD USER"}
        </button>
      </form>

      {/* MUI Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default AddGarageUser;