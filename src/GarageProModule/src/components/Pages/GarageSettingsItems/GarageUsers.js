import React, { useEffect, useState } from "react";
import { 
  Box, 
  Tabs, 
  Tab, 
  useMediaQuery, 
  useTheme,
  Button,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton
} from "@mui/material";
import {
  Person,
  Phone,
  Email,
  WhatsApp
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { BASE_URL, companyCode } from "../../databaseName";
import axios from "axios";


// const users = [
//   {
//     name: "Ankit GP",
//     phone: "9876",
//     email: "ankit.pathak@garageplug.com",
//     role: "GARAGE_OWNER",
//   },
//   {
//     name: "Jayesh",
//     phone: "9952013241",
//     email: "jayesh@garageplug.com",
//     role: "GARAGE_OWNER",
//   },
//   {
//     name: "Jean Clement Harel",
//     phone: "57290915",
//     email: "jeanclement.harel@fleetpro.mu",
//     role: "GARAGE_OWNER",
//   },
//   {
//     name: "Prem Kumar",
//     phone: "561778423",
//     email: "prem.kumar@awrostamani.com",
//     role: "GARAGE_OWNER",
//   },
// ];

const GarageUsers = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [activeTab, setActiveTab] = useState(0);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(()=>{
    fetchGarageUsers()
  },[])
  const fetchGarageUsers=async()=>{
    try{

      const response =await axios.get(`${BASE_URL}/api/JobCard/${companyCode}?mode=USERLIST&deptno=HO&JobNo=NA&searchKey=NA`)
      const data = response.data
      console.log('garage users data',data)
      setUsers(data)
    }catch(error){
      console.error(error)
    }
  }

  const handleTabChange = (event, newValue) => setActiveTab(newValue);
  // const onAddGarageUser = () => navigate('/garage-settings/add-garage-users');
  const onAddGarageUser = () => navigate('/add-garage-users');
    // const onBackClick = () => navigate("/garage-settings");
    const onBackClick = () => navigate("/garageSettings");

  return (
    <Box className="p-2 sm:p-4 bg-white">
      {/* Tabs and Add Button */}
      <Box 
        sx={{ 
          borderBottom: 1, 
          // background:'red',
          borderColor: "divider",
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          justifyContent:'space-between',
          gap: isMobile ? 2 : 4,
          mb: 4
        }}
      >
        {/* <Tabs 
          value={activeTab} 
          onChange={handleTabChange} 
          variant={isMobile ? "fullWidth" : "standard"}
          sx={{ flex: 1 }}
        >
          <Tab label={isMobile ? "ACTIVE" : "ACTIVE USERS"} />
          <Tab label={isMobile ? "INACTIVE" : "INACTIVE USERS"} />
        </Tabs> */}



<button
  className="flex justify-center items-center gap-2 w-28 h-12 text-sm cursor-pointer rounded-md shadow-2xl text-white font-semibold bg-gradient-to-r from-[#14b8a6] via-[#059669] to-[#047857] hover:shadow-xl hover:shadow-green-500 hover:scale-105 duration-300 hover:from-[#047857] hover:to-[#14b8a6]"
    onClick={onAddGarageUser}
>
  <svg className="w-5 fill-white" viewBox="0 0 15 15">
    <svg
      className="w-6 h-6"
      stroke="currentColor"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
        strokeLinejoin="round"
        strokeLinecap="round"
      ></path>
    </svg>
  </svg>Add User
</button>


        {/* <Button
onClick={onAddGarageUser}
          variant="contained"
          color="success"
          size={isMobile ? "small" : "medium"}
          sx={{ 
            ml: isMobile ? 0 : 2,
            mb: isMobile ? 1 : 2,
            whiteSpace: 'nowrap'

          }}
        >
          + {!isMobile && 'Add'} User
        </Button> */}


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
      </Box>

      {/* Active Users */}
      {/* {activeTab === 0 && ( */}
        <Box className="space-y-3 sm:space-y-4">
          {users.map((user, index) => (
            <Card key={index} className="shadow-sm hover:shadow-md transition">
              <CardContent className="p-3 sm:p-4">
                {/* Name and Role */}
                <Box className="flex items-center justify-between gap-2 mb-2">
                  <Typography variant="subtitle1" className="flex items-center gap-1">
                    <Person fontSize="small" color="action" />
                    {user?.USERNAME}
                  </Typography>
                  <Chip 
                    label={user?.ROLE} 
                    size="small" 
                    color="primary"
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Box>

                {/* Contact Info - Stacked on mobile */}
                <Box className={`${isMobile ? 'space-y-2' : 'flex justify-between items-center'} mb-2`}>
                  {/* <Typography variant="body2" className="flex items-center gap-1 text-gray-600">
                    <Phone fontSize="small" color="action" />
                    {user.phone}
                  </Typography> */}
                  <Typography variant="body2" className="flex items-center gap-1 text-gray-600">
                    <Email fontSize="small" color="action" />
                    {isMobile ? user.email.split('@')[0] + '...' : user?.EMAIL}
                  </Typography>
                </Box>

                {/* WhatsApp Action */}
                <Box className="flex justify-between items-center">
                  <Typography variant="caption" color="textSecondary">
                    User Role: {user?.ROLE?.trim()?.toUpperCase() || "N/A"}
                  </Typography>
                  {/* <IconButton
                    component="a"
                    href={`https://wa.me/${user.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    color="success"
                    size="small"
                  >
                    <WhatsApp fontSize={isMobile ? "small" : "medium"} />
                    {!isMobile && (
                      <Typography variant="caption" sx={{ ml: 0.5 }}>
                        WhatsApp
                      </Typography>
                    )}
                  </IconButton> */}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      {/* )} */}

      {/* Inactive Users */}
      {/* {activeTab === 1 && (
        <Box className="text-center py-4">
          <Typography color="textSecondary">
            No inactive users
          </Typography>
        </Box>
      )} */}
    </Box>
  );
};

export default GarageUsers;