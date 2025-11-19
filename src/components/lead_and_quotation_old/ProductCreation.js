import React from "react";
import { useState } from "react";
import { MenuItem } from "@mui/material";
import TextField from "@mui/material/TextField";

function ProductCreation(props) {
  const {
    objectToSendToState,
    handleInputChangeProductCreation,
    groupList,
    subgroupList,
    categoryList,
    subCategoryList,
    unitList,
    itemCodeAlreadyPresentInDb,
  } = props;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div class="relative z-0 m-2" style={{ flexGrow: 1 }}>
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="code"
            name="code"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="code"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Code
          </label>
          {itemCodeAlreadyPresentInDb && (
            <span style={{ color: "#f00" }}>
              item code already present, please type another one
            </span>
          )}
        </div>

        <div class="relative z-0 m-2" style={{ flexGrow: 1 }}>
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="oem"
            name="oem"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="oem"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            OEM
          </label>
        </div>

        <div class="relative z-0 m-2" style={{ flexGrow: 1 }}>
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="model_no"
            name="model_no"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="model_no"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Model No
          </label>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div class="relative z-0 m-2" style={{ flexGrow: 1 }}>
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="description"
            name="description"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="description"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Description
          </label>
        </div>
        <div class="relative z-0 m-2" style={{ flexGrow: 1 }}>
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="specification"
            name="specification"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="specification"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Specification
          </label>
        </div>
      </div>

      <div className="p-3">
        <h5>Item Details</h5>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 px-3">
        <div class="relative z-0 ">
          {/* <input onChange={(e) => handleInputChangeProductCreation(e)} type="text" id="group" name="group" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="group" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Group</label> */}

          <TextField
            select
            label="Group"
            name="group"
            value={objectToSendToState.group}
            onChange={handleInputChangeProductCreation}
            fullWidth
            variant="standard"
            id="standard"
            sx={{
              "& .MuiInputLabel-root": {
                fontFamily: "Figtree, sans-serif", // Force Figtree font for label
              },
              "& .MuiInputBase-input:focus": {
                boxShadow: "none !important", // Removes any shadow applied
              },
            }}
          >
            <MenuItem value="" disabled>
              Select Group
            </MenuItem>

            {groupList?.map((item) => {
              return (
                <MenuItem value={item["GRP CODE"]?.trim()}>
                  {item.DESCRIPTION}
                </MenuItem>
              );
            })}
          </TextField>
        </div>

        <div class="relative z-0 ">
          {/* <input onChange={(e) => handleInputChangeProductCreation(e)} type="text" id="sub_group" name="sub_group" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="sub_group" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Sub Group</label> */}

          <TextField
            select
            label="Sub Group"
            name="sub_group"
            value={objectToSendToState.sub_group}
            onChange={handleInputChangeProductCreation}
            fullWidth
            variant="standard"
            id="standard"
            sx={{
              "& .MuiInputLabel-root": {
                fontFamily: "Figtree, sans-serif", // Force Figtree font for label
              },
              "& .MuiInputBase-input:focus": {
                boxShadow: "none !important", // Removes any shadow applied
              },
            }}
          >
            <MenuItem value="" disabled>
              Select Sub Group
            </MenuItem>

            {subgroupList?.map((item) => {
              return (
                <MenuItem value={item["GRP CODE"]?.trim()}>
                  {item.DESCRIPTION}
                </MenuItem>
              );
            })}
          </TextField>
        </div>

        <div class="relative z-0 ">
          {/* <input onChange={(e) => handleInputChangeProductCreation(e)} type="text" id="category" name="category" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="category" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Category</label> */}

          <TextField
            select
            label="Category"
            name="category"
            value={objectToSendToState.category}
            onChange={handleInputChangeProductCreation}
            fullWidth
            variant="standard"
            id="standard"
            sx={{
              "& .MuiInputLabel-root": {
                fontFamily: "Figtree, sans-serif", // Force Figtree font for label
              },
              "& .MuiInputBase-input:focus": {
                boxShadow: "none !important", // Removes any shadow applied
              },
            }}
          >
            <MenuItem value="" disabled>
              Select Category
            </MenuItem>

            {categoryList?.map((item) => {
              return (
                <MenuItem value={item["GRP CODE"]?.trim()}>
                  {item.DESCRIPTION}
                </MenuItem>
              );
            })}
          </TextField>
        </div>

        <div class="relative z-0 ">
          {/* <input onChange={(e) => handleInputChangeProductCreation(e)} type="text" id="category" name="category" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="category" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Sub Category</label> */}

          <TextField
            select
            label="Sub Category"
            name="sub_category"
            value={objectToSendToState.sub_category}
            onChange={handleInputChangeProductCreation}
            fullWidth
            variant="standard"
            id="standard"
            sx={{
              "& .MuiInputLabel-root": {
                fontFamily: "Figtree, sans-serif", // Force Figtree font for label
              },
              "& .MuiInputBase-input:focus": {
                boxShadow: "none !important", // Removes any shadow applied
              },
            }}
          >
            <MenuItem value="" disabled>
              Select Sub Category
            </MenuItem>

            {subCategoryList?.map((item) => {
              return (
                <MenuItem value={item["GRP CODE"]?.trim()}>
                  {item.DESCRIPTION}
                </MenuItem>
              );
            })}
          </TextField>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="volume"
            name="volume"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="volume"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Volume
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="weight"
            name="weight"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="weight"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Weight
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="hscode"
            name="hscode"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="hscode"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            HSCode
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="origin"
            name="origin"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="origin"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Origin
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="class"
            name="class"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="class"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Class
          </label>
        </div>

        <div class="relative z-0 ">
          {/* <input onChange={(e) => handleInputChangeProductCreation(e)} type="text" id="unit" name="unit" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="unit" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Unit</label> */}

          <TextField
            select
            label="Unit"
            name="unit"
            value={objectToSendToState.unit}
            onChange={handleInputChangeProductCreation}
            fullWidth
            variant="standard"
            id="standard"
            sx={{
              "& .MuiInputLabel-root": {
                fontFamily: "Figtree, sans-serif", // Force Figtree font for label
              },
              "& .MuiInputBase-input:focus": {
                boxShadow: "none !important", // Removes any shadow applied
              },
            }}
          >
            <MenuItem value="" disabled>
              Select Unit
            </MenuItem>

            {unitList?.map((item) => {
              return (
                <MenuItem value={item["UNIT"]?.trim()}>{item.UNIT}</MenuItem>
              );
            })}
          </TextField>
        </div>
        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="weblink"
            name="weblink"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="weblink"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Weblink
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="op_qty"
            name="op_qty"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="op_qty"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Op Qty
          </label>
        </div>

        {/* <div class="relative z-0 ">
                    <input onChange={(e) => handleInputChangeProductCreation(e)} type="number" id="bal_qty" name="bal_qty" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="bal_qty" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Bal Qty</label>
                </div> */}

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="cash_price"
            name="cash_price"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="cash_price"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Cash Price
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="credit_price"
            name="credit_price"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="credit_price"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Credit Price
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="spl_price"
            name="spl_price"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="spl_price"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Spl Price
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="block_price"
            name="block_price"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="block_price"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Block Price
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="cost_open"
            name="cost_open"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="cost_open"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Cost Open
          </label>
        </div>
        {/* 
                <div class="relative z-0 ">
                    <input onChange={(e) => handleInputChangeProductCreation(e)} type="number" id="cost_avg" name="cost_avg" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="cost_avg" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Cost Avg</label>
                </div> */}

        {/* <div class="relative z-0 ">
                    <input onChange={(e) => handleInputChangeProductCreation(e)} type="number" id="last_pcost" name="last_pcost" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="last_pcost" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Last P cost</label>
                </div> */}

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="dcp"
            name="dcp"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="dcp"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            DCP
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="min_qty"
            name="min_qty"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="min_qty"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Min Qty
          </label>
        </div>

        {/* <div class="relative z-0 ">
                    <input onChange={(e) => handleInputChangeProductCreation(e)} type="number" id="reorder_qty" name="reorder_qty" class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer" placeholder=" " />
                    <label for="reorder_qty" class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto">Reorder Qty</label>
                </div> */}

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="number"
            min="0"
            id="fixed_cost"
            name="fixed_cost"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="fixed_cost"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Fixed Cost
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="message"
            name="message"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="message"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Message
          </label>
        </div>

        <div class="relative z-0 ">
          <input
            onChange={(e) => handleInputChangeProductCreation(e)}
            type="text"
            id="message_2"
            name="message_2"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-300 appearance-none  focus:outline-none focus:ring-0 focus:border-blue-600 peer"
            placeholder=" "
          />
          <label
            for="message_2"
            class="absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-blue-600 peer-focus:dark:text-blue-500 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
          >
            Message2
          </label>
        </div>

        <fieldset className="mt-4" style={{ display: "flex" }}>
          <div class="flex items-center mb-4">
            <input
              onChange={(e) => handleInputChangeProductCreation(e)}
              id="country-option-1"
              type="radio"
              name="product_type"
              value="inventory"
              class="w-4 h-4 border-gray-300 focus:ring-2 focus:ring-blue-300 dark:focus:ring-blue-600 dark:focus:bg-blue-600 dark:bg-gray-700 dark:border-gray-600"
              checked={objectToSendToState.product_type == "inventory"}
            />
            <label
              for="country-option-1"
              class="block ms-2  text-sm font-medium text-gray-900 dark:text-black-300"
            >
              INVENTORY
            </label>
          </div>

          <div class="flex items-center mb-4 ms-3">
            <input
              onChange={(e) => handleInputChangeProductCreation(e)}
              id="country-option-2"
              type="radio"
              name="product_type"
              value="service"
              class="w-4 h-4 border-gray-300 focus:ring-2 focus:ring-blue-300 dark:focus:ring-blue-600 dark:focus:bg-blue-600 dark:bg-gray-700 dark:border-gray-600"
              checked={objectToSendToState.product_type == "service"}
            />
            <label
              for="country-option-2"
              class="block ms-2 text-sm font-medium text-gray-900 dark:text-black-300"
            >
              SERVICE
            </label>
          </div>
        </fieldset>
      </div>
    </div>
  );
}

export default ProductCreation;
