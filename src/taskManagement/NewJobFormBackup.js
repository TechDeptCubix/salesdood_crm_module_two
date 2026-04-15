import React, { useState } from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";

const initialForm = {
  customerName: "",
  customerPhone: "",
  jobDescription: "",
  jobType: "",
  subJob: "",
  createdBy: "",
  createdAt: "",
  scheduleAt: "",
  assignee: "",
  instructions: "",
  status: "",
  comments: "",
};

const NewJobFormBackuo = () => {
  const [formData, setFormData] = useState(initialForm);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClear = () => {
    setFormData(initialForm);
  };

  const cancelForm = () => {
    setFormData(initialForm);
  };

  const backForm = () => {
    navigate("/jobs");
  };

  const handleSubmit=()=>{
    console.log('formData',formData)
  }

  const isFormValid = Object.values(formData).every((val) => val.trim() !== "");



  return (
    <div className="flex justify-center items-center">
      <form className="bg-white rounded-lg px-4 pt-4 pb-6 w-full max-w-5xl shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-700">New Job Entry</h2>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={cancelForm}
              className="text-gray-700 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={backForm}
              className="text-gray-700 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
            >
              Back
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Customer Name"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            required
            fullWidth
            variant="standard"
          />
          <TextField
            label="Customer Phone"
            name="customerPhone"
            value={formData.customerPhone}
            onChange={handleChange}
            required
            fullWidth
            variant="standard"
          />
          <TextField
            label="Job Description"
            name="jobDescription"
            value={formData.jobDescription}
            onChange={handleChange}
            className="col-span-2"
            required
            fullWidth
            multiline
            rows={3}
            variant="standard"
          />
          <TextField
            label="Sub Job"
            name="subJob"
            value={formData.subJob}
            onChange={handleChange}
            fullWidth
            variant="standard"
          />
          <TextField
            select
            label="Job Type"
            name="jobType"
            value={formData.jobType}
            onChange={handleChange}
            required
            fullWidth
            variant="standard"
          >
            <MenuItem value="" disabled>Select Job Type</MenuItem>
            <MenuItem value="maintenance">Maintenance</MenuItem>
            <MenuItem value="repair">Repair</MenuItem>
            <MenuItem value="inspection">Inspection</MenuItem>
            <MenuItem value="installation">Installation</MenuItem>
          </TextField>
          <TextField
            label="Created By"
            name="createdBy"
            value={formData.createdBy}
            onChange={handleChange}
            fullWidth
            variant="standard"
          />
          <TextField
            label="Created At"
            name="createdAt"
            type="datetime-local"
            value={formData.createdAt}
            onChange={handleChange}
            fullWidth
            variant="standard"
            InputLabelProps={{ shrink: true }}
          />
                    <TextField
            label="Assignee"
            name="assignee"
            value={formData.assignee}
            onChange={handleChange}
            fullWidth
            variant="standard"
          />
          <TextField
            label="Schedule At"
            name="scheduleAt"
            type="datetime-local"
            value={formData.scheduleAt}
            onChange={handleChange}
            fullWidth
            variant="standard"
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label="Instructions"
            name="instructions"
            value={formData.instructions}
            onChange={handleChange}
            fullWidth
            multiline
            rows={2}
            variant="standard"
          />
         
          <TextField
            label="Comments"
            name="comments"
            value={formData.comments}
            onChange={handleChange}
            fullWidth
            multiline
            rows={2}
            variant="standard"
          />

          <div className="col-span-2 mt-2">

          <div className="flex justify-between items-center gap-4">

             <TextField
            select
            label="Status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            // fullWidth
            className="w-[300px]"
            variant="standard"
          >
            <MenuItem value="" disabled>Select Status</MenuItem>
            <MenuItem value="unassigned">
            <span className="bg-red-500 px-2 py-1 rounded text-white "> 

            Unassigned
            </span>
            </MenuItem>
            <MenuItem value="assigned">
            <span className="bg-blue-500 px-2 py-1 rounded text-white "> 
            Assigned
            
            </span>
            </MenuItem>
            <MenuItem value="pending">
            <span className="bg-orange-500 px-2 py-1 rounded text-white "> 
            Pending
            </span>
            </MenuItem>
            <MenuItem value="completed">
            <span className="bg-green-500 px-2 py-1 rounded text-white "> 
            Completed
            </span>
            </MenuItem>
          </TextField>

                      <button
              type="button"
              onClick={() =>
                window.open(
                  "https://maps.app.goo.gl/u9XdHqL1qqh9PSM6A",
                  "_blank"
                )
              }
              className="inline-flex items-center gap-2 bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
            >
              <FaMapMarkerAlt />
              View on Map
            </button>

          </div>
          </div>
        </div>

        <div className="flex justify-center mt-6">
          <button
            type="submit"
            onClick={(e) => {
              e.preventDefault();
              handleSubmit(formData);
            }}
            disabled={!isFormValid}
            className={`px-6 py-2 rounded text-white ${
              isFormValid
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Submit Job
          </button>
        </div>
      </form>
    </div>
  );




      // <div className="flex  justify-center items-center ">
      //   <form className="bg-white rounded-lg px-4 pt-2 w-full  shadow">
      //     <div className="flex   justify-between items-center">
      //       <div></div>
      //       <button
      //         onClick={(e) => cancelForm(e)}
      //         className="text-gray-700 bg-gray-200 hover:bg-gray-300 px-4 py-2 my-2 rounded w-40 transition"
      //       >
      //         Clear All Data
      //       </button>
      //     </div>
      //     <div className="allEntriesDivHeading flex justify-between items-center ">
      //       <h2 className="text-2xl font-normal text-center my-2 text-gray-600">
      //         {formData.isEditinglead ? "Edit Lead" : "Lead Entry Form"}
  
      //       </h2>
  
  
  
      //       {
      //         <span> Customer Account : {formData.account}</span>
      //       }
  
  
      //     </div>
  
      //     {console.log("productEntries in allEntriesForm", productEntries)}
  
      //     {
      //       productEntries != undefined &&
      //         productEntries?.some(
      //           (prod) => !prod.isSelectedItemCodeCorrect && prod.itemCode.length > 0
      //         ) ? (
      //         <Snackbar
      //           open={openSnackbar}
      //           autoHideDuration={3000}
      //           onClose={handleCloseSnackbar}
      //           anchorOrigin={{ vertical: "top", horizontal: "center" }}
      //         >
      //           <MuiAlert
      //             onClose={handleCloseSnackbar}
      //             severity="error"
      //             sx={{ width: "100%" }}
      //           >
      //             {`Item Code is not Correct at row ${errorRow} `}
      //           </MuiAlert>
      //         </Snackbar>
      //       ) : (
      //         <Snackbar
      //           open={openSubmitSnackbar}
      //           autoHideDuration={3000}
      //           onClose={handleCloseSubmitSnackbar}
      //           anchorOrigin={{ vertical: "top", horizontal: "center" }}
      //         >
      //           <MuiAlert
      //             onClose={handleCloseSnackbar}
      //             severity="success"
      //             sx={{ width: "100%" }}
      //           >
      //             Form Submitted Successfully!
      //           </MuiAlert>
      //         </Snackbar>
      //       )
      //     }
  
      //     {
      //       duplicateItemCodeSnackbar && (
      //         <Snackbar
      //           open={duplicateItemCodeSnackbar}
      //           autoHideDuration={3000}
      //           onClose={handleCloseSubmitSnackbar}
      //           anchorOrigin={{ vertical: "top", horizontal: "center" }}
      //         >
      //           <MuiAlert
      //             onClose={handleCloseSnackbar}
      //             severity="error"
      //             sx={{ width: "100%" }}
      //           >
      //             This item is already selected. Duplicate entries are not allowed!
      //           </MuiAlert>
      //         </Snackbar>
      //       )
      //     }
  
      //     <div className="leadFormDivAllEntries grid grid-cols-4 gap-4">
      //       <div className="mb-0 relative" ref={dropdownRef}>
      //         <TextField
      //           label="Customer / Organization"
      //           name="organization"
      //           required
      //           value={formData.organization}
      //           onChange={(e) => {
      //             handleChange(e);
      //             setShowDropdown(true); // Show dropdown when typing
      //           }}
      //           // placeholder="Enter lead Organization"
      //           placeholder="Enter Customer Organization"
      //           fullWidth
      //           variant="standard"
      //           id="standard"
      //           autoComplete="off"
      //           color="red-500"
      //           error={!formData.organization}
      //           // error={
      //           //   formData.organization && !nameRegex.test(formData.organization)
      //           // }
      //           // helperText={
      //           //   formData.organization && !nameRegex.test(formData.organization)
      //           //     ? "Organization Name must contain 2-50 characters long"
      //           //     : ""
      //           // }
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
  
      //         {organizationList &&
      //           showDropdown &&
      //           formData.organization?.length > 0 && (
      //             <div className="absolute top-15 left-0 w-64 bg-gray-100 max-h-[300px] overflow-y-auto scrollbar-thin shadow-lg z-50 border border-gray-300">
      //               {console.log("organizationList:", organizationList)}
      //               {organizationList
      //                 // ?.filter((product) => product.Code) // Filter matching products
      //                 .map((organization, index) => (
      //                   <div
      //                     onClick={() => {
      //                       selectCustomerOrganization(organization);
      //                       setShowDropdown(false);
      //                     }}
      //                     key={index}
      //                     className="px-1 py-0.5 border bg-white hover:bg-gray-200"
      //                   >
      //                     <p className="font-normal">{organization.Custname}</p>
      //                     {/* <p className="text-xs text-gray-500">
      //                             {product.Description}
      //                           </p>
      //                           <p className="text-xs text-gray-500">
      //                             {product.Imagepath}
      //                           </p> */}
      //                   </div>
      //                 ))}
      //             </div>
      //           )}
      //       </div>
  
      //       <div className="mb-0 ">
      //         <TextField
      //           label="Email"
      //           name="email"
      //           type="email"
      //           value={formData.email}
      //           onChange={handleChange}
      //           placeholder="Enter lead Email"
      //           fullWidth
      //           required
      //           variant="standard"
      //           id="standard"
      //           error={!formData.email || !emailRegex.test(formData.email)}
      //           helperText={
      //             formData.email && !emailRegex.test(formData.email)
      //               ? "Enter a valid email address (e.g., example@domain.com)"
      //               : ""
      //           }
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important",
      //             },
      //           }}
      //         />
      //       </div>
  
      //       <div className="flex justify-between items-center ">
      //         <div className="mb-0 w-[85%]">
      //           <TextField
      //             label="Phone"
      //             name="phone"
      //             value={formData.phone}
      //             onChange={handleChange}
      //             placeholder="Enter lead Phone Number"
      //             fullWidth
      //             required
      //             variant="standard"
      //             id="standard"
      //             error={!formData.phone}
      //             // error={formData.phone && !/^\d{10}$/.test(formData.phone)} // Only 10 digits allowed
      //             // helperText={
      //             //   formData.phone && !/^\d{10}$/.test(formData.phone)
      //             //     ? "Phone number must be 10 digits"
      //             //     : ""
      //             // }
      //             sx={{
      //               "& .MuiInputLabel-root": {
      //                 fontFamily: "Figtree, sans-serif",
      //               },
      //               "& .MuiInputBase-input:focus": {
      //                 boxShadow: "none !important", // Removes any shadow applied
      //               },
      //               width: "100%",
      //             }}
      //           />
      //         </div>
      //         <div>
      //           <div className="flex justify-center items-center gap-2">
      //             <img
      //               src={whatsapp}
      //               alt="whatsapp-icon"
      //               className="w-5 h-5 object-contain"
      //             />
      //             <input
      //               type="checkbox"
      //               className="rounded border border-sm shadow cursor-pointer"
      //               name="isPhoneWhatsApp"
      //               checked={formData.isPhoneWhatsApp}
      //               onChange={handleCheckboxChange}
      //             />
      //           </div>
      //         </div>
      //       </div>
  
      //       <div className="flex justify-between items-center">
      //         <div className="mb-0 w-[85%]">
      //           <TextField
      //             label="Alternate Phone"
      //             name="alternatePhone"
      //             type="number"
      //             value={formData.alternatePhone}
      //             onChange={handleChange}
      //             placeholder="Enter Alt Phone Number"
      //             fullWidth
      //             variant="standard"
      //             id="standard"
      //             // error={formData.alternatePhone && !/^\d{10}$/.test(formData.alternatePhone)} // Only 10 digits allowed
      //             // helperText={
      //             //   formData.alternatePhone && !/^\d{10}$/.test(formData.alternatePhone)
      //             //     ? "Phone number must be 10 digits"
      //             //     : ""
      //             // }
      //             sx={{
      //               "& .MuiInputLabel-root": {
      //                 fontFamily: "Figtree, sans-serif",
      //               },
      //               "& .MuiInputBase-input:focus": {
      //                 boxShadow: "none !important", // Removes any shadow applied
      //               },
      //               width: "100%",
      //             }}
      //           />
      //         </div>
  
      //         <div className="flex justify-center items-center gap-2">
      //           <img
      //             src={whatsapp}
      //             alt="whatsapp-icon"
      //             className="w-5 h-5 object-contain"
      //           />
      //           <input
      //             type="checkbox"
      //             className="rounded border border-sm shadow cursor-pointer"
      //             name="isAlternatePhoneWhatsApp"
      //             checked={formData.isAlternatePhoneWhatsApp}
      //             onChange={handleCheckboxChange}
      //           />
      //         </div>
      //       </div>
  
      //       <div className="mb-0 relative" ref={dropdownListRef}>
      //         <TextField
      //           label="Contact Person"
      //           name="lead"
      //           // value={formData.name}
      //           value={formData.lead}
      //           // onChange={handleChange}
  
      //           onChange={(e) => {
      //             handleChange(e);
      //             setShowNameListDropdown(true); // Show dropdown when typing
      //           }}
      //           placeholder="Enter Contact Name"
      //           fullWidth
      //           required
      //           variant="standard"
      //           id="standard"
      //           error={!formData.lead}
      //           // error={formData.lead && !nameRegex.test(formData.lead)}
      //           // helperText={
      //           //   formData.lead && !nameRegex.test(formData.lead)
      //           //     ? "Name must contain only letters and be 2-50 characters long"
      //           //     : ""
      //           // }
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important",
      //             },
      //           }}
      //         />
      //         {/* {organizationList &&
      //           showNameListDropdown &&
      //           formData.organization?.length > 0 && (
      //             <div className="absolute top-15 left-0 w-64 bg-gray-100 max-h-[300px] overflow-y-auto scrollbar-thin shadow-lg z-50 border border-gray-300">
      //               // {/* {console.log("organizationList:", organizationList)} 
      //               {organizationList
      //                 // ?.filter((product) => product.Code) // Filter matching products
      //                 .map((organization, index) => (
      //                   <div
      //                     onClick={() => {
      //                       selectCustomerName(organization);
      //                       setShowNameListDropdown(false);
      //                     }}
      //                     key={index}
      //                     className="px-1 py-0.5 border bg-white hover:bg-gray-200"
      //                   >
      //                     <p className="font-normal">{organization.Custname}</p>
      //                     {/* <p className="text-xs text-gray-500">
      //                             {product.Description}
      //                           </p>
      //                           <p className="text-xs text-gray-500">
      //                             {product.Imagepath}
      //                           </p> 
      //                   </div>
      //                 ))}
      //             </div>
      //           )} */}
      //       </div>
  
      //       <div className="mb-0">
      //         <TextField
      //           select
      //           label="Status"
      //           name="status"
      //           value={formData.status}
      //           onChange={handleChange}
      //           fullWidth
      //           required
      //           variant="standard"
      //           id="standard"
      //           error={!formData.status}
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           {/* <MenuItem value="" disabled>
      //             Select Status
      //           </MenuItem> */}
      //           <MenuItem value="newLead">
      //             <button className="w-full bg-orange-400 text-white px-4 py-0 rounded">
      //               New Lead
      //             </button>
      //           </MenuItem>
  
      //           <MenuItem value="contacted">
      //             <button className="w-full bg-blue-600 text-white px-4 py-0 rounded">
      //               Contacted
      //             </button>
      //           </MenuItem>
  
      //           <MenuItem value="attemptedToContact">
      //             <button className="w-full bg-red-400 text-white px-4 py-0 rounded">
      //               Attempted to Contact
      //             </button>
      //           </MenuItem>
  
      //           <MenuItem value="qualified">
      //             <button className="w-full bg-green-400 text-white px-4 py-0 rounded">
      //               Qualified
      //             </button>
      //           </MenuItem>
  
      //           <MenuItem value="unQualified">
      //             <button className="w-full bg-red-600 text-white px-4 py-0 rounded">
      //               Unqualified
      //             </button>
      //           </MenuItem>
      //         </TextField>
      //       </div>
  
      //       <div className="mb-0">
      //         <TextField
      //           label="Title"
      //           name="title"
      //           value={formData.title}
      //           onChange={handleChange}
      //           placeholder="Enter lead Title"
      //           fullWidth
      //           variant="standard"
      //           id="standard"
  
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       <div className="mb-0">
      //         <TextField
      //           label="Lead Notes"
      //           name="notes"
      //           value={formData.notes}
      //           onChange={handleChange}
      //           placeholder="Enter lead Notes"
      //           fullWidth
      //           variant="standard"
      //           id="standard"
  
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       <div className="mb-0">
      //         <TextField
      //           select
      //           label="Lead Source"
      //           name="leadSource"
      //           value={formData.leadSource}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="standard"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           <MenuItem value="" disabled>
      //             Select Status
      //           </MenuItem>
      //           <MenuItem value="walkin">Walk-in</MenuItem>
      //           <MenuItem value="phone">Phone</MenuItem>
      //           <MenuItem value="whatsapp">Whatsapp</MenuItem>
      //           <MenuItem value="email">E-mail</MenuItem>
      //           <MenuItem value="online">Online</MenuItem>
      //           <MenuItem value="otherSource">Others</MenuItem>
      //         </TextField>
      //       </div>
  
      //       <div className="mb-0">
      //         {/* <TextField
      //           select
      //           label="Coordinator"
      //           name="coordinator"
      //           value={formData.coordinator}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="standard"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           <MenuItem value="" disabled>
      //             Select Coordinator
      //           </MenuItem>
  
      //           {coordinatorList?.map((item) => {
      //             return <MenuItem value={item.EMP_ID}>{item.NAME}</MenuItem>;
      //           })}
      //         </TextField> */}
      //         <p>Coordinator</p>
      //         <h4>{(accessgroupFromLocal === "COORDINATOR" || accessgroupFromLocal === "ADMIN") ? userName : "GENERAL"}</h4>
      //       </div>
  
      //       <div className="mb-0">
      //         <TextField
      //           disabled={accessgroupFromLocal != "ADMIN" && accessgroupFromLocal != "COORDINATOR"}
      //           select
      //           label="Sales Person"
      //           name="salesperson"
      //           value={formData.salesperson}
      //           onChange={handleChange}
      //           fullWidth
      //           required
      //           variant="standard"
      //           id="standard"
      //           error={!formData.salesperson}
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           <MenuItem value="" disabled>
      //             Select Sales Person
      //           </MenuItem>
  
      //           {salespersonList?.map((item) => {
      //             return <MenuItem value={item.EMP_ID?.trim()}>{item.NAME}</MenuItem>;
      //           })}
      //         </TextField>
      //       </div>
  
      //       <div className="mb-0">
  
      //         <TextField
      //           label="Project/Campaign"
      //           name="campaignId"
      //           // value={formData.name}
      //           value={formData.campaignId}
      //           onChange={handleChange}
      //           placeholder="Project or Campaign"
      //           fullWidth
      //           required
      //           variant="standard"
      //           id="standard"
      //           error={!formData.campaignId}
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important",
      //             },
      //           }}
      //         />
  
      //       </div>
  
      //       <div className="mb-0">
      //         <TextField
      //           select
      //           key={formData.departmentNo}
      //           label="Department No"
      //           name="departmentNo"
      //           value={formData.departmentNo}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="standard"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           <MenuItem value="" disabled>
      //             Select Department
      //           </MenuItem>
      //           <MenuItem value="dept101">Sales</MenuItem>
      //           <MenuItem value="dept102">Marketing</MenuItem>
      //           <MenuItem value="dept103">Customer Support</MenuItem>
      //           <MenuItem value="dept104">IT</MenuItem>
      //           <MenuItem value="dept105">Finance</MenuItem>
      //           <MenuItem value="dept106">HR</MenuItem>
      //           <MenuItem value="dept107">Logistics</MenuItem>
      //           <MenuItem value="dept108">R&D</MenuItem>
      //         </TextField>
      //       </div>
  
      //       {/* <div className="mb-0">
      //         <TextField
      //           label="Lead Probability (%)"
      //           name="probability"
      //           type="number"
      //           value={formData.probability || ""}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="leadProbability"
      //           InputProps={{
      //             inputProps: { min: 0, max: 100 }, // Restricts input to between 0 and 100
      //           }}
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Apply Figtree font for the label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div> */}
  
      //       <div className="mb-0">
      //         <FormControl fullWidth variant="standard">
      //           <InputLabel id="leadProbability-label">
      //             Lead Probability (%)
      //           </InputLabel>
      //           <Select
      //             labelId="leadProbability-label"
      //             id="leadProbability"
      //             name="probability"
      //             value={formData.probability || ""}
      //             onChange={handleChange}
      //           >
      //             {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((value) => (
      //               <MenuItem key={value} value={value}>
      //                 {value}
      //               </MenuItem>
      //             ))}
      //           </Select>
      //         </FormControl>
      //       </div>
  
      //       <div className="mb-4 flex items-center space-x-4">
      //         {/* Currency Selector */}
      //         <TextField
      //           select
      //           label="Currency"
      //           name="currency"
      //           value={formData.currency || ""} // Separate state for currency
      //           onChange={handleChange}
      //           variant="standard"
      //           sx={{
      //             width: "100px",
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //               fontSize: "13px",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           <MenuItem value="AED">AED</MenuItem>
      //           <MenuItem value="USD">USD</MenuItem>
      //           <MenuItem value="EUR">EUR</MenuItem>
      //           <MenuItem value="GBP">GBP</MenuItem>
      //           <MenuItem value="INR">INR</MenuItem>
      //           <MenuItem value="JPY">JPY</MenuItem>
      //           <MenuItem value="AUD">AUD</MenuItem>
      //         </TextField>
  
      //         {/* Booked Amount */}
      //         <TextField
      //           label="Booked Amount"
      //           name="bookedAmount"
      //           type="number"
      //           value={formData.bookedAmount || ""} // Separate state for booked amount
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           InputProps={{
      //             inputProps: { min: 0 }, // Prevent negative amounts
      //           }}
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       {/* Country Field */}
      //       <div className="mb-0">
      //         <TextField
      //           select
      //           label="Country"
      //           name="country"
      //           value={formData.country || ""}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="country"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           <MenuItem value="unitedArabEmirates">
      //             United Arab Emirates
      //           </MenuItem>
      //           <MenuItem value="unitedStates">United States</MenuItem>
      //           <MenuItem value="unitedKingdom">United Kingdom</MenuItem>
      //           <MenuItem value="india">India</MenuItem>
      //           <MenuItem value="canada">Canada</MenuItem>
      //           <MenuItem value="australia">Australia</MenuItem>
      //           <MenuItem value="OtherCurrency">Others</MenuItem>
      //         </TextField>
      //       </div>
  
      //       {/* Territory Field */}
      //       <div className="mb-0">
      //         <TextField
      //           select
      //           label={territoryLabel} // Dynamically updated label
      //           name="territory"
      //           value={formData.territory}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="territory"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         >
      //           <MenuItem value="" disabled>
      //             Select {territoryLabel}
      //           </MenuItem>
      //           <MenuItem value="dubai">Dubai</MenuItem>
      //           <MenuItem value="abudhabi">Abu Dhabi</MenuItem>
      //           <MenuItem value="sharjah">Sharjah</MenuItem>
      //           <MenuItem value="ajman">Ajman</MenuItem>
      //           <MenuItem value="otherTerritory">Others</MenuItem>
      //         </TextField>
      //       </div>
  
      //       {/* Street Address Field */}
      //       <div className="mb-0">
      //         <TextField
      //           label="Street Address"
      //           name="streetAddress"
      //           value={formData.streetAddress || ""}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="streetAddress"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       {/* City Field */}
      //       <div className="mb-0">
      //         <TextField
      //           label="City"
      //           name="city"
      //           value={formData.city || ""}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="city"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       {/* Apartment Field */}
      //       <div className="mb-0">
      //         <TextField
      //           label="Apartment (Optional)"
      //           name="apartment"
      //           value={formData.apartment || ""}
      //           onChange={handleChange}
      //           fullWidth
      //           variant="standard"
      //           id="apartment"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif",
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       {/* Area Name */}
      //       <div className="mb-0">
      //         <TextField
      //           label="Area Name"
      //           name="area"
      //           type="text"
      //           value={formData.area}
      //           onChange={handleChange}
      //           placeholder="Enter lead Area name"
      //           fullWidth
      //           variant="standard"
      //           id="standard"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       <div className="mb-0">
      //         <TextField
      //           label="Location"
      //           name="location"
      //           type="text"
      //           value={formData.location}
      //           onChange={handleChange}
      //           placeholder="Enter lead Location"
      //           fullWidth
      //           variant="standard"
      //           id="standard"
      //           sx={{
      //             "& .MuiInputLabel-root": {
      //               fontFamily: "Figtree, sans-serif", // Force Figtree font for label
      //             },
      //             "& .MuiInputBase-input:focus": {
      //               boxShadow: "none !important", // Removes any shadow applied
      //             },
      //           }}
      //         />
      //       </div>
  
      //       {/* Priority Selection */}
      //       <div className=" flex gap-4 items-center justify-left mt-4 ">
      //         <label className="block font-normal text-base text-black text-opacity-60">
      //           Priority
      //         </label>
      //         <div className="flex space-x-2">
      //           {[1, 2, 3].map((level, index) => (
      //             <button
      //               key={`${level}-${index}`}
      //               type="button"
      //               className={`text-2xl transition-all duration-300 ease-in-out ${formData.priority >= level
      //                 ? "text-yellow-500 transform scale-110"
      //                 : "text-gray-400 transform scale-100"
      //                 } hover:scale-125 hover:text-yellow-500`}
      //               onClick={() => handlePriorityClick(level)}
      //             >
      //               ★
      //             </button>
      //           ))}
      //         </div>
      //       </div>
  
      //       <div></div>
      //       <div className=" flex gap-4 items-center justify-end mt-4 ">
      //         <div>
      //           <button
      //             type="button"
      //             className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-700"
      //             onClick={onAddProduct}
      //           >
      //             Add Product
      //           </button>
      //         </div>
      //       </div>
      //     </div>
      //     {
      //       addProduct && (
      //         <ProductsInfo
      //           lead={formData.lead}
      //           productEntryInAllEntries={productEntryInAllEntries}
      //           onAddProducts={addProduct}
      //           clearProductsList={clearProductsList}
      //           productEntries={productEntries}
      //           setProductEntries={setProductEntries}
      //           handleAddRow={handleAddRow}
      //           handleDeleteSelected={handleDeleteSelected}
      //           handleInputChange={handleInputChange}
      //           selectProduct={selectProduct}
      //           selectedRows={selectedRows}
      //           setSelectedRows={setSelectedRows}
      //           currentProductEntryRowId={currentProductEntryRowId}
      //           productData={productData}
      //           setCurrentF2ItemForSearchPopup={setCurrentF2ItemForSearchPopup}
      //         />
      //       )
      //     }
  
      //     <div className="flex justify-center pt-3 pb-0  gap-4 ">
      //       <button
      //         type="submit"
      //         className={`text-white px-4 py-2 my-2 rounded w-40 ${formData.organization &&
      //           formData.lead &&
      //           formData.email && emailRegex.test(formData.email) &&
      //           formData.phone &&
      //           formData.salesperson &&
      //           formData.status
      //           ? "bg-blue-500 hover:bg-blue-700"
      //           : "bg-gray-400 hover:bg-gray-500 cursor-not-allowed"
      //           }`}
      //         onClick={(e) => handleSubmit(e)}
      //         disabled={
      //           !formData.organization ||
      //           !formData.lead ||
      //           !formData.email || !emailRegex.test(formData.email) ||
      //           !formData.status ||
      //           !formData.salesperson ||
      //           !formData.phone
      //         }
      //       >
      //         Submit
      //       </button>
  
  
      //     </div>
      //   </form >
  
  
      //   {
      //     f2PopupViewToggle && currentF2ItemForSearchPopup &&
      //     <ItemSearchPopup
      //       lead={formData.lead}
      //       productEntryInAllEntries={productEntryInAllEntries}
      //       onAddProducts={addProduct}
      //       clearProductsList={clearProductsList}
      //       productEntries={productEntries}
      //       setProductEntries={setProductEntries}
      //       handleAddRow={handleAddRow}
      //       handleDeleteSelected={handleDeleteSelected}
      //       handleInputChange={handleInputChange}
      //       selectProduct={selectProduct}
      //       selectedRows={selectedRows}
      //       setSelectedRows={setSelectedRows}
      //       currentProductEntryRowId={currentProductEntryRowId}
      //       productData={productData}
      //       setF2PopupViewToggle={setF2PopupViewToggle}
      //       currentF2ItemForSearchPopup={currentF2ItemForSearchPopup}
      //       setDuplicateItemCodeSnackbar={setDuplicateItemCodeSnackbar}
      //     />
  
      //   }
  
      //   {
      //     f2CustomerSearch &&
      //     <CustomerSearchF2Popup userDepartment={userDepartment} selectCustomerOrganization={selectCustomerOrganization} setF2CustomerSearch={setF2CustomerSearch} />
      //   }
      // </div >
};

export default NewJobFormBackup;
