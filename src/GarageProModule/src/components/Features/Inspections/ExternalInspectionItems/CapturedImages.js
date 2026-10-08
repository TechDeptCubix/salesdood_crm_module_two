import axios from "axios";
import React, { useEffect, useState } from "react";
import { BASE_URL, companyCode } from "../../../databaseName";
import { useParams } from "react-router-dom";

const CapturedImages = ({ jno }) => {
  // const { jobNo } = useParams();
  console.log('jobNo in captured images:', jno)

  useEffect(() => {
    fetchImages();
  }, [companyCode, jno]);

  const [images, setImages] = useState([]);

  const fetchImages = async () => {
    try {
      const response = await axios.get(
        // `${BASE_URL}/api/Search_Customer/${companyCode}?Mode=JIMG&deptno=HO&SEARCH=${jno}`
        // temporary solution 
        `https://cubixweberp.com:319/api/Search_Customer/${companyCode}?Mode=JIMG&deptno=HO&SEARCH=${jno}`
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
    <div>
      {/* <h2 className="text-lg font-semibold">Captured Images</h2> */}
      <h2 className="text-sm font-semibold text-slate-700">
        Captured Images / Videos
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {images.map((imgName, index) => (
          <img
            key={index}
            // src={`${BASE_URL}/api/Image/image/${imgName.trim()}`}
            // temporary solution 
            src={`https://cubixweberp.com:319/api/Image/image/${imgName.trim()}`}
            alt={`Job Image ${index + 1}`}
            className="w-full h-auto rounded shadow"
          />
        ))}
      </div>
    </div>
  );
};

export default CapturedImages;
