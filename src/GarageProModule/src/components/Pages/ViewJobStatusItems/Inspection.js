import React, { useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";

const Inspection = () => {
  const { StatusId } = useParams();
  const jobNo = StatusId;
  const navigate = useNavigate();
  const [images, setImages] = useState([]);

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
      const cleanedImages = data.map((item) => item.img.trim());
      setImages(cleanedImages);
    } catch (error) {
      console.error("Error fetching images:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-t from-blue-500 to-gray-900 flex flex-col">
      <div className="flex items-center px-4 py-4 text-white">
        <button onClick={onHomeClick} className="mr-4">
          <FaArrowLeft size={20} />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold">Damage Images</h1>
      </div>

      <div className="flex-grow bg-gray-100 rounded-t-3xl px-4 py-6 sm:px-6">
        {images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((imgName, index) => (
              <img
                key={index}
                // src={`${BASE_URL}/api/Image/image/${imgName.trim()}`}
                // temporary solution 
                src={`https://cubixweberp.com:319/api/Image/image/${imgName.trim()}`}
                alt={`Damage ${index + 1}`}
                className="w-full h-auto rounded-xl shadow-sm object-cover"
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-10 text-sm">
            No damage images available.
          </div>
        )}
      </div>
    </div>
  );
};

export default Inspection;
