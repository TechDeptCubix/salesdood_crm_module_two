import React from "react";
import ProductCreation from "../components/lead_and_quotation/ProductCreation";
import { CircleX } from "lucide-react";

const AddNewProductModal = ({
  clickedOnShowHideModalPopup,
  handleInputChangeProductCreation,
  objectToSendToState,
  groupList,
  subCategoryList,
  callProductSavingAPI,
  subGroupList,
  categoryList,
  unitList,
  itemCodeAlreadyPresentInDb,
}) => {
  return (
    <div
      className=" bg-[#00000080] p-5 fixed top-0 left-0"
      style={{
        width: "100vw",
        height: "100vh",
        zIndex: 100,
      }}
    >
      <div className=" bg-white h-[90%] relative">
        <div className=" h-[60px] flex p-2.5 justify-between items-center bg-[#f7f7f7]">
          <div>
            <h2 className=" text-lg">Add product</h2>
          </div>
          <button
            onClick={() => clickedOnShowHideModalPopup()}
            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-4 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800"
          >
            <CircleX />
          </button>
        </div>

        <div
          style={{
            overflowY: "scroll",
            height: "calc(100% - 130px)",
            padding: "10px",
          }}
        >
          <ProductCreation
            handleInputChangeProductCreation={handleInputChangeProductCreation}
            objectToSendToState={objectToSendToState}
            groupList={groupList}
            subgroupList={subGroupList}
            categoryList={categoryList}
            subCategoryList={subCategoryList}
            unitList={unitList}
            itemCodeAlreadyPresentInDb={itemCodeAlreadyPresentInDb}
          />
        </div>

        <div
          className="h-[70px] absolute p-2.5 flex justify-end bg-[#f7f7f7]"
          style={{
            width: "100%",
          }}
        >
          <button
            className="text-white bg-gray-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2  focus:outline-none dark:focus:ring-blue-800"
            onClick={() => clickedOnShowHideModalPopup()}
          >
            Cancel
          </button>
          <button
            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800"
            onClick={() => callProductSavingAPI("ENTRY")}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddNewProductModal;
