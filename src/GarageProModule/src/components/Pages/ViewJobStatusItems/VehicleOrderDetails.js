import React, { useEffect, useState } from "react";
import { FaArrowLeft, FaWhatsapp } from "react-icons/fa";
import { HiOutlineHome } from "react-icons/hi";
import { HiOutlineDocumentText } from "react-icons/hi2";
import { useNavigate, useParams } from "react-router-dom";
import { BASE_URL, companyCode } from "../../databaseName";
import axios from "axios";

const VehicleOrderDetails = () => {
  const [activeTab, setActiveTab] = useState("details");
  const [images, setImages] = useState([]);

  const services = [
    { name: "PDR", quantity: 1 },
    { name: "Polishing Exterior (Parts)", quantity: 1 },
  ];

  const { StatusId } = useParams();
  const jobNo = StatusId;
  const navigate = useNavigate();
  const onHomeClick = () => {
    navigate(`/view-status/${jobNo}`);
  };

  useEffect(() => {
    fetchImages();
  }, [companyCode, jobNo]);

  const fetchImages = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=JIMG&deptno=HO&SEARCH=${jobNo}`
      );
      const data = response.data;

      console.log(
        "fetched images data1",
        data.map((item) => item)
      );
      const cleanedImages = data.map((item) => item.img.trim());
      setImages(cleanedImages);
      // Handle the fetched images data
      console.log("fetched images data", cleanedImages);
    } catch (error) {
      console.error("Error fetching images:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-t from-blue-500 to-gray-900 flex flex-col">
      {/* Header */}
      <div className="flex items-center px-4 py-4 text-white">
        <button onClick={onHomeClick} className="mr-4">
          <FaArrowLeft size={20} />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold">
          Vehicle Order Details
        </h1>
      </div>

      {/* Content */}
      <div className="flex-grow bg-gray-100 rounded-t-3xl px-4 py-6 sm:px-6">
        {/* Tabs */}
        <div className="flex gap-3 mb-4">
          <button
            className={`flex-1 text-center px-3 py-2 rounded-lg text-sm sm:text-base transition-all ${
              activeTab === "details"
                ? "bg-yellow-400 shadow font-medium"
                : "bg-white text-gray-600"
            }`}
            onClick={() => setActiveTab("details")}
          >
            All Details
          </button>
          <button
            className={`flex-1 text-center px-3 py-2 rounded-lg text-sm sm:text-base transition-all ${
              activeTab === "images"
                ? "bg-yellow-400 shadow font-medium"
                : "bg-white text-gray-600"
            }`}
            onClick={() => setActiveTab("images")}
          >
            Images
          </button>
        </div>

        {/* Table */}
        {activeTab === "details" && (
          <div className="bg-white rounded-lg overflow-hidden">
            <div className="flex px-3 py-2 font-semibold border-b text-xs sm:text-base">
              <div className="w-3/4">SERVICES</div>
              <div className="w-1/4 text-right">QUANTITY</div>
            </div>
            {services.map((item, idx) => (
              <div
                key={idx}
                className="flex px-3 py-3 border-b last:border-b-0 text-xs sm:text-base"
              >
                <div className="w-3/4">{item.name}</div>
                <div className="w-1/4 text-right">{item.quantity}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "images" && (
          // <div className="text-center text-gray-500 mt-10 text-sm">No images uploaded.</div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((imgName, index) => (
              <img
                key={index}
                // src={`${BASE_URL}/JOBIMAGES/${imgName.trim()}`}
                src={`${BASE_URL}/api/Image/image/${imgName.trim()}`}
                alt={`Job Image ${index + 1}`}
                className="w-full h-auto rounded shadow"
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="fixed bottom-4 left-0 right-0 px-4 sm:px-6">
        <div className="bg-white rounded-full shadow-lg flex justify-around items-center w-full max-w-md mx-auto px-6 py-3">
          <HiOutlineHome
            onClick={onHomeClick}
            className="cursor-pointer text-gray-500 text-xl sm:text-2xl"
          />
          <FaWhatsapp className="cursor-pointer text-teal-600 text-xl sm:text-2xl" />
          <HiOutlineDocumentText className="cursor-pointer text-yellow-500 text-xl sm:text-2xl" />
        </div>
      </div>
    </div>
  );
};

export default VehicleOrderDetails;
