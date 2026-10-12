import React, { use, useEffect, useState } from "react";

import {
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Chip,
  //   Select,
  //   MenuItem,
} from "@mui/material";
import HandymanIcon from "@mui/icons-material/Handyman";
// import SettingsIcon from '@mui/icons-material/SettingsIcon';
import AssignmentIcon from "@mui/icons-material/Assignment";
import ListAltIcon from "@mui/icons-material/ListAlt";
import BuildIcon from "@mui/icons-material/Build";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import SelectTechnicianModal from "../../../Modals/SelectTechnicianModal";
import { Edit } from "lucide-react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { BASE_URL, companyCode } from "../../../databaseName";

const TechnicianWorklog = () => {
  const { jno } = useParams();
  const jobNumber = jno;
  // console.log("Job Number:", jobNumber);

  const [jobItems, setJobItems] = useState([]);
  const [serviceItems, setServiceItems] = useState(null);
  const [technicians, setTechnicians] = useState(null);
  const [partsItems, setPartsItems] = useState(null);

  useEffect(() => {
    fetchWorklogData();
  }, []);

  const fetchWorklogData = async () => {
    try {

      const response = await axios(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOB_ITEMS&deptno=HO&JobNo=${jobNumber}&searchKey=NA`
      );
      if (response.status === 200) {
        const data = response.data;
        console.log("Worklog Data:", data);
        setJobItems(data);
      } else {
        console.error("Error fetching worklog data:", response.statusText);
      }
    } catch (error) {
      console.error("Error fetching worklog data:", error);
    }
  };

  useEffect(() => {
    if (jobItems.length === 0) return;
    const servItems = jobItems.filter((item) => item.Categ == "SERVICE");
    setServiceItems(servItems);
    // setTechnicians(servItems);
    console.log("Service Items:", serviceItems);

    const prtItems = jobItems.filter((item) => item.Categ == "PARTS");
    setPartsItems(prtItems);
    console.log("Parts Items:", prtItems);
  }, [jobItems]);

  const [value, setValue] = useState("1");
  const [assignedTechnician, setAssignedTechnician] = useState([]);
  const [technicianPopup, setTechnicianPopup] = useState(false);

  const handleTabChange = (event, newValue) => {
    setValue(newValue);
  };

  const [selectedServiceCode, setSelectedServiceCode] = useState(null);

  const onAssignTechnician = (serviceCode) => {
    setSelectedServiceCode(serviceCode);
    setTechnicianPopup(true);
  };

  // {
  //   "jno": "string",
  //   "deptno": "string",
  //   "serviceCode": "string",
  //   "technicians": [
  //     {
  //       "techName": "string"
  //     }
  //   ]
  // }

  const handleAssign = async (technicianModalData) => {
    console.log("Technician Modal Data:", technicianModalData);
    if (technicianModalData && technicianModalData.length > 0) {
      const technicianServiceData = {
        technicianData: technicianModalData,
        serviceItems: serviceItems,
      };
      console.log("Assigned technician Modal Data:", technicianServiceData);
      setAssignedTechnician(technicianServiceData.technicianData);
      setTechnicianPopup(false);
    } else alert("Assign a Technician!");
    

    const techniciansArray = technicianModalData.map((tech) => ({
      techName: tech.technicianName?.trim(),
      esthr:tech.hours?.trim()
    }));

    const postData = {
      jno: jobNumber,
      deptno: "HO",
      serviceCode: selectedServiceCode,
      technicians: techniciansArray,
    };
    try {
      const response = await axios.post(
        // `${BASE_URL}/assign-tech?CmpCode=${companyCode}`,
        `${BASE_URL}/api/Assigntechnician/assign-tech?CmpCode=${companyCode}`,
        
        postData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Technician assigned successfully:", response.data);
      alert('Technician assigned successfully')
      fetchWorklogData()
      setTechnicianPopup(false);
    } catch (error) {
      console.error("Error assigning technician:", error);
      alert('Error assigning technician')
    }
  };

  // console.log("Assigned technician Data:", technicianData.technicianName);
  console.log(
    "Assigned technician:",
    assignedTechnician.map((item, index) => item.technicianName)
  );

  const closeAssign = () => {
    setTechnicianPopup(false);
  };

  const handleQuantityChange = (e, index) => {
    const updatedPartsItems = [...partsItems];
    updatedPartsItems[index].REQ_QTY = e.target.value;
    setPartsItems(updatedPartsItems);
  };

  return (
    <div className="tabContainer ">
      <Box sx={{ width: "100%", typography: "body1" }}>
        <TabContext value={value}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <TabList
              onChange={handleTabChange}
              aria-label="lab API tabs example"
              variant="fullWidth"
            >
              <Tab
                label={
                  <div className="flex items-center">
                    <AssignmentIcon className="mr-2 text-blue-500" />
                    <Typography variant="subtitle1" className="font-semibold">
                      SERVICE ALLOCATION
                    </Typography>
                  </div>
                }
                value="1"
                sx={{
                  textTransform: "none",
                }}
              />
              <Tab
                label={
                  <div className="flex items-center mb-2">
                    <ListAltIcon className="mr-2 text-green-500" />
                    <Typography variant="subtitle1" className="font-semibold">
                      PARTS SELECTION
                    </Typography>
                  </div>
                }
                value="2"
                sx={{ textTransform: "none" }}
              />
            </TabList>
          </Box>
          <TabPanel value="1" sx={{ padding: 0 }}>
            {/* <Paper className="p-6 shadow-md "> */}
            <div className="my-4 ">
              <div className="flex justify-center items-center mb-4">
                <BuildIcon className="mr-2 text-orange-500" />
                <Typography variant="h6" className="font-bold">
                  Services
                </Typography>
              </div>

              <TableContainer component={Paper} className="shadow-sm">
                <Table size="small">
                  <TableHead>
                    <TableRow className="bg-gray-100">
                      <TableCell className="font-bold">Service Code</TableCell>
                      <TableCell className="font-bold">Service Name</TableCell>
                      <TableCell className="font-bold">
                        Benchmark (hr)
                      </TableCell>
                      <TableCell className="font-bold">Actual (hr)</TableCell>
                      <TableCell className="font-bold">Status</TableCell>
                      <TableCell className="font-bold">Assigned to</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {serviceItems?.map((service, index) => (
                      <TableRow key={index}>
                        <TableCell>{service.MatCode}</TableCell>
                        <TableCell>{service.Remarks}</TableCell>
                        <TableCell>
                          {/* <TextField
                              size="small"
                              type="number"
                              value={service.benchmark}
                              className="w-20"
                              variant="outlined"
                            /> */}
                          {service.EST_HRS}
                        </TableCell>
                        <TableCell>
                          {/* <TextField
                              size="small"
                              type="number"
                              value={service.allocated}
                              className="w-20"
                              variant="outlined"
                            /> */}
                          {service.ACT_HRS}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Chip
                              color="error"
                              size="small"
                              label={service.STATUS}
                              className="text-xs"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {/* {assignedTechnician.map((item, index) => ( */}
                              {service.Assigned.split("-").map((item, index) => (
                                <Chip
                                  key={index}
                                  // label={assignedTechnician.map((item, index) =>item.technicianName) || service.Assigned  }
                                  label={item}
                                  size="small"
                                  color="primary"
                                />
                              ))}

                            {/* ))} */}
                            <Edit
                              onClick={() =>
                                onAssignTechnician(service.MatCode)
                              }
                              className="w-4 h-4 md:w-5 cursor-pointer text-gray-500"
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {/* <div className="flex items-center justify-center mt-12 ">
                <button className="px-6 py-3  rounded-lg text-white  bg-[#1D4ED8] hover:bg-blue-900 ">
                  Save Assignment
                </button>
              </div> */}
            </div>
          </TabPanel>
          <TabPanel value="2">
            {/* Parts Section */}
            <div>
              <div className="flex justify-center items-center mb-4">
                {/* <BuildIcon className="mr-2 text-orange-500" /> */}
                {/* <SettingsIcon className="mr-2 text-orange-500" /> */}
                <HandymanIcon className="mr-2 text-orange-500" />
                <Typography variant="h6" className="font-bold">
                  Parts
                </Typography>
              </div>

              <TableContainer component={Paper} className="shadow-sm">
                <Table size="small">
                  <TableHead>
                    <TableRow className="bg-gray-100">
                      <TableCell className="font-bold">Part Code</TableCell>
                      <TableCell className="font-bold">Description</TableCell>
                      <TableCell className="font-bold">Price</TableCell>
                      <TableCell className="font-bold">Quantity</TableCell>
                      <TableCell className="font-bold">
                        Request Quantity
                      </TableCell>
                      {/* <TableCell className="font-bold">Assigned to</TableCell> */}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {partsItems?.map((part, index) => (
                      <TableRow>
                        <TableCell>
                          <p>{part?.MatCode}</p>
                        </TableCell>
                        <TableCell>
                          <p>{part?.Remarks}</p>
                        </TableCell>
                        <TableCell>
                          <p>{part?.Price}</p>
                        </TableCell>
                        <TableCell>
                          <p>{part?.Qty}</p>
                        </TableCell>
                        <TableCell>
                          {/* <TextField
                            size="small"
                            type="number"
                            value={part?.REQ_QTY}
                            className="w-20"
                            variant="outlined"
                            onChange={(e) => handleQuantityChange(e, index)}
                            /> */}
                            <p>{part?.REQ_QTY}</p>
                        </TableCell>
                        {/* <TableCell>
                          <Edit
                            onClick={onAssignTechnician}
                            className="w-4 h-4 md:w-5 md:h-5 cursor-pointer text-gray-500"
                          />
                        </TableCell> */}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {/* <div className="flex items-center justify-center mt-12 ">
                <button className="px-6 py-3  rounded-lg text-white  bg-[#1D4ED8] hover:bg-blue-900 ">
                  Save Assignment
                </button>
              </div> */}
            </div>
          </TabPanel>
        </TabContext>
      </Box>

      {technicianPopup && (
        <div className="inset-0 absolute flex justify-center items-center bg-black bg-opacity-50">
          <div className="bg-white p-4 rounded-lg w-34">
            <SelectTechnicianModal
              onAssign={handleAssign}
              onClose={closeAssign}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TechnicianWorklog;
