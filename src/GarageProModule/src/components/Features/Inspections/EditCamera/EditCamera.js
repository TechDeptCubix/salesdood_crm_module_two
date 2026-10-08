import axios from "axios";
import React, { useEffect, useState } from "react";
import { BASE_URL, companyCode } from "../../../databaseName";
import { useParams } from "react-router-dom";

const EditCameraComponent = ({ jno }) => {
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

export default EditCameraComponent;




// import React, { useEffect, useRef, useState } from "react";
// import { addEditedImages } from "../../../Redux/editedImage";
// import { useNavigate } from "react-router-dom";

// import {
//   BiTrash,
//   BiUndo,
//   BiRedo,
//   BiZoomIn,
//   BiZoomOut,
// } from "react-icons/bi";
// import { FcOldTimeCamera, FcCancel } from "react-icons/fc";
// import { BsArrowRight, BsPenFill, BsEraserFill } from "react-icons/bs";
// import { MdOutlineCleaningServices } from "react-icons/md";
// import { FaCheckCircle } from "react-icons/fa";
// import noImage from "../../../../assets/noImage.png";
// import { useDispatch, useSelector } from "react-redux";
// import { ReactSketchCanvas } from "react-sketch-canvas";
// import axios from "axios";
// import { BASE_URL } from "../../../databaseName";

// const EditCameraComponent = () => {
//   // Redux state
//   const {
//     imageArray,
//     estimation,
//     insuranceClaim: insuranceRedux,
//   } = useSelector((state) => state.editedImage);
//   const dispatch = useDispatch();
//   const navigate = useNavigate();

//   // Refs
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const sketchCanvasRef = useRef(null);

//   // State
//   const [startCameraView, setStartCameraView] = useState(false);
//   const [giveEstimation, setGiveEstimation] = useState(false);
//   const [insuranceClaim, setInsuranceClaim] = useState(false);
//   const [editedImages, setEditedImages] = useState([]);
//   const [takenImages, setTakenImages] = useState([]);
//   const [activeImageIndex, setActiveImageIndex] = useState(0);
//   const [brushColor, setBrushColor] = useState("#FF0000");
//   const [brushSize, setBrushSize] = useState(5);
//   const [isErasing, setIsErasing] = useState(false);
//   const [zoomLevel, setZoomLevel] = useState(1);
//   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
//   const [imageToDelete, setImageToDelete] = useState(null);
//   const [damageSeverity, setDamageSeverity] = useState("minor");

//   // Initialize with Redux data
//   // useEffect(() => {
//   //   setEditedImages(imageArray);
//   //   setGiveEstimation(estimation);
//   //   setInsuranceClaim(insuranceRedux);
//   // }, [imageArray]);

//   // Camera functions
//   const startCamera = async () => {
//     setStartCameraView(true);
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: "environment" },
//       });
//       videoRef.current.srcObject = stream;
//     } catch (err) {
//       console.error("Error accessing camera:", err);
//       alert("Could not access camera. Please check permissions.");
//     }
//   };

//   const takePhoto = async () => {
//     const canvas = canvasRef.current;
//     const context = canvas.getContext("2d");
//     const video = videoRef.current;

//     // Set canvas size
//     canvas.width = video.videoWidth;
//     canvas.height = video.videoHeight;

//     // Draw video frame on base canvas
//     context.drawImage(video, 0, 0, canvas.width, canvas.height);

//     // If there's a sketch canvas, draw its content on top
//     if (sketchCanvasRef.current) {
//       const sketchImg = new Image();
//       sketchImg.src = await sketchCanvasRef.current.exportImage("png");

//       // Wait for sketch image to load
//       sketchImg.onload = () => {
//         context.drawImage(sketchImg, 0, 0, canvas.width, canvas.height);

//         // Now export final image from base canvas (video + sketch overlay)
//         const finalImage = canvas.toDataURL("image/png");

//         setTakenImages([...takenImages, finalImage]);
//         setEditedImages([...editedImages, finalImage]);
//         setActiveImageIndex(editedImages.length);
//         stopCamera();
//         setStartCameraView(false);

//         // Clear sketch after capture
//         sketchCanvasRef.current.clearCanvas();
//       };
//     } else {
//       // If no sketch, just use the video frame
//       const image = canvas.toDataURL("image/png");

//       setTakenImages([...takenImages, image]);
//       setEditedImages([...editedImages, image]);
//       setActiveImageIndex(editedImages.length);
//       stopCamera();
//       setStartCameraView(false);
//     }
//   };

//   const stopCamera = () => {
//     const video = videoRef.current;
//     if (video && video.srcObject) {
//       video.srcObject.getTracks().forEach((track) => track.stop());
//       video.srcObject = null;
//     }
//   };

//   // Image management
//   const deleteImage = (index) => {
//     const newImages = [...editedImages];
//     newImages.splice(index, 1);
//     setEditedImages(newImages);
//     if (activeImageIndex >= newImages.length) {
//       setActiveImageIndex(newImages.length - 1);
//     }
//     setShowDeleteConfirm(false);
//   };

//   const clearAllImages = () => {
//     if (window.confirm("Are you sure you want to delete all images?")) {
//       setEditedImages([]);
//       setTakenImages([]);
//       setActiveImageIndex(0);
//     }
//   };

//   const handleImageSelect = (index) => {
//     setActiveImageIndex(index);
//   };

//   // Zoom functionality
//   const zoomIn = () => {
//     setZoomLevel((prev) => Math.min(prev + 0.25, 3));
//   };

//   const zoomOut = () => {
//     setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));
//   };

//   // Submit handler

// const handleSubmit = async () => {
//   dispatch(
//     addEditedImages({
//       editedImages,
//       giveEstimation,
//       insuranceClaim,
//     })
//   );

//   try {
//     const formData = new FormData();

//     editedImages.forEach((base64Image, index) => {
//       const base64Data = base64Image.split(",")[1];
//       const byteArray = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
//       const blob = new Blob([byteArray], { type: "image/png" });
//       const file = new File([blob], `damage_${index + 1}.png`, {
//         type: "image/png",
//       });

//       console.log('file',file)
//       formData.append("images", file);
//     });

//     // Optional metadata
//     // formData.append("giveEstimation", giveEstimation);
//     // formData.append("insuranceClaim", insuranceClaim);

//     const response = await axios.post(
//       `${BASE_URL}/api/Posts`,
//       formData,
//       {
//         headers: { "Content-Type": "multipart/form-data" },
//       }
//     );

//     console.log("Upload Success:", response.data);

//     if (response.data.imagepath) {
//       console.log("Image Path:", response.data.imagepath);
//     }

//     // Optionally redirect or notify user
//     // navigate("/services");
//   } catch (error) {
//     console.error(
//       "Upload Error:",
//       error.response ? error.response.data : error.message
//     );
//     alert("Failed to upload images. Please try again.");
//   }
// };


//   useEffect(() => {
//     if (editedImages[activeImageIndex] && canvasRef.current) {
//       const context = canvasRef.current.getContext("2d");
//       const image = new Image();
//       image.src = editedImages[activeImageIndex];
//       image.onload = () => {
//         canvasRef.current.width = image.width;
//         canvasRef.current.height = image.height;
//         context.clearRect(0, 0, image.width, image.height);
//         context.drawImage(image, 0, 0);
//       };
//     }
//   }, [activeImageIndex]);



// const saveEditedImage = async () => {
//   const canvas = canvasRef.current;
//   if (!canvas) {
//     console.error("Canvas not available.");
//     return;
//   }

//   const context = canvas.getContext("2d");
//   if (!context) {
//     console.error("Canvas context not available.");
//     return;
//   }

//   if (sketchCanvasRef.current) {
//     const sketchImg = new Image();
//     sketchImg.src = await sketchCanvasRef.current.exportImage("png");
//     await new Promise((resolve) => (sketchImg.onload = resolve));
//     context.drawImage(sketchImg, 0, 0);
//   }

//   const imageURI = canvas.toDataURL("image/png");

//   const downloadLink = document.createElement("a");
//   downloadLink.href = imageURI;
//   downloadLink.download = "edited-image.png";
//   document.body.appendChild(downloadLink);
//   downloadLink.click();
//   document.body.removeChild(downloadLink);

//   const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));

//   const formData = new FormData();
//   formData.append("file", blob, "edited-image.png");

//   try {
//     const response = await axios.post("https://your-backend.com/upload", formData, {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     });

//     console.log("Image uploaded successfully:", response.data);
//   } catch (error) {
//     console.error("Error uploading image:", error);
//   }
// };


//     const onBackClick = () => {
//       // navigate(`/dashboard`);
//       navigate(`/enquiryDashboard`);
//     };

//   return (
//     <div className="space-y-6 w-full">
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-sm font-semibold text-slate-700">
//           Vehicle Damage Assessment
//         </h2>
//         {/* <button
//           onClick={onBackClick}
//           className="flex items-center justify-center border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 group text-xs font-semibold"
//         >
//           <svg
//             xmlns="http://www.w3.org/2000/svg"
//             className="h-4 w-4 mr-1 group-hover:-translate-x-0.5 transition-transform duration-200"
//             fill="none"
//             viewBox="0 0 24 24"
//             stroke="currentColor"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M10 19l-7-7m0 0l7-7m-7 7h18"
//             />
//           </svg>
//           <span className="font-medium tracking-wide">Back</span>
//         </button> */}
//       </div>

//       {/* Image Preview Section */}
//       <div className="rounded-xl  border border-slate-200 bg-white p-5">
//         {editedImages.length > 0 ? (
//           <div
//             className="w-full h-64 flex justify-center items-center"
//             style={{
//               transform: `scale(${zoomLevel})`,
//               transformOrigin: "center center",
//             }}
//           >
//             <img
//               src={editedImages[activeImageIndex]}
//               alt={`Damage ${activeImageIndex + 1}`}
//               className="max-w-full max-h-full object-contain"
//             />
//           </div>
//         ) : (
//           <div className="h-64 flex flex-col justify-center items-center text-slate-400">
//             <img
//               src={noImage}
//               alt="No image captured"
//               className="w-24 h-24 opacity-50"
//             />
//             <p className="mt-2 text-xs font-semibold text-slate-500">No images captured yet</p>
//           </div>
//         )}

//         {/* <div className="flex justify-center mt-4">
//           {!startCameraView ? (
//             <button
//               className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all"
//               onClick={startCamera}
//             >
//               <FcOldTimeCamera size={20} />
//               <span>Open Camera</span>
//             </button>
//           ) : (
//             <div className="flex gap-3">
//               <button
//                 className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-all"
//                 onClick={takePhoto}
//               >
//                 <FaCheckCircle size={16} />
//                 <span>Capture</span>
//               </button>
//               <button
//                 className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-lg shadow-sm transition-all"
//                 onClick={() => {
//                   stopCamera();
//                   setStartCameraView(false);
//                 }}
//               >
//                 <FcCancel size={16} />
//                 <span>Cancel</span>
//               </button>
//             </div>
//           )}
//         </div> */}
//       </div>

//       {/* Camera Feed */}
//       {startCameraView && (
//         <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
//           <video
//             ref={videoRef}
//             autoPlay
//             muted
//             playsInline
//             className="w-full h-64 object-cover"
//           />
//           <canvas ref={canvasRef} className="hidden" />
//         </div>
//       )}

//       {/* Sketch Canvas for Drawing */}
//       {editedImages.length > 0 && (
//         <div className="relative w-full h-64 rounded-xl border border-slate-200 bg-white overflow-hidden">
//           <img
//             src={editedImages[activeImageIndex]}
//             alt={`Editable ${activeImageIndex + 1}`}
//             className="absolute inset-0 w-full h-full object-contain pointer-events-none"
//           />
//           <ReactSketchCanvas
//             ref={sketchCanvasRef}
//             width="100%"
//             height="100%"
//             strokeWidth={brushSize}
//             strokeColor={brushColor}
//             eraserWidth={brushSize}
//             canvasColor="transparent"
//             style={{ position: "absolute", top: 0, left: 0 }}
//             withTimestamp={true}
//           />
//         </div>
//       )}

//       {/* Drawing Tools */}
//       {editedImages.length > 0 && (
//         <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
//           <div className="flex flex-col gap-4">
//             <div className="flex gap-2">
//               <button
//                 className={`p-2 rounded-lg transition-all ${
//                   !isErasing
//                     ? "bg-indigo-600 text-white shadow-sm"
//                     : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-100"
//                 }`}
//                 onClick={() => {
//                   setIsErasing(false);
//                   sketchCanvasRef.current?.eraseMode(false);
//                 }}
//               >
//                 <BsPenFill size={16} />
//               </button>

//               <button
//                 className={`p-2 rounded-lg transition-all ${
//                   isErasing
//                     ? "bg-indigo-600 text-white shadow-sm"
//                     : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-100"
//                 }`}
//                 onClick={() => {
//                   setIsErasing(true);
//                   sketchCanvasRef.current?.eraseMode(true);
//                 }}
//               >
//                 <BsEraserFill size={16} />
//               </button>

//               <button
//                 className="p-2 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all"
//                 onClick={() => sketchCanvasRef.current?.undo()}
//               >
//                 <BiUndo size={16} />
//               </button>

//               <button
//                 className="p-2 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all"
//                 onClick={() => sketchCanvasRef.current?.redo()}
//               >
//                 <BiRedo size={16} />
//               </button>
//             </div>

//             <div className="flex items-center gap-4 flex-wrap">
//               <div className="flex items-center gap-2">
//                 <label className="text-[11px] font-semibold text-slate-500">Color:</label>
//                 <input
//                   type="color"
//                   value={brushColor}
//                   onChange={(e) => {
//                     setBrushColor(e.target.value);
//                     sketchCanvasRef.current?.eraseMode(false);
//                     setIsErasing(false);
//                   }}
//                   className="w-8 h-8 p-0 border-none cursor-pointer rounded"
//                 />
//               </div>

//               <div className="flex items-center gap-2 flex-1 min-w-[120px]">
//                 <label className="text-[11px] font-semibold text-slate-500">Size:</label>
//                 <input
//                   type="range"
//                   min="1"
//                   max="20"
//                   value={brushSize}
//                   onChange={(e) => setBrushSize(parseInt(e.target.value))}
//                   className="flex-1 accent-indigo-600"
//                 />
//                 <span className="w-8 text-center text-xs text-slate-500">{brushSize}px</span>
//               </div>
//             </div>

//             <div className="flex items-center gap-2">
//               <button
//                 className="p-2 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all"
//                 onClick={zoomIn}
//               >
//                 <BiZoomIn size={16} />
//               </button>
//               <span className="w-12 text-center text-xs font-semibold text-slate-500">
//                 {zoomLevel.toFixed(1)}x
//               </span>
//               <button
//                 className="p-2 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all"
//                 onClick={zoomOut}
//               >
//                 <BiZoomOut size={16} />
//               </button>
//               <button
//                 className="ml-auto px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all"
//                 onClick={saveEditedImage}
//               >
//                 Save Markings
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Image Thumbnails */}
//       {editedImages.length > 0 && (
//         <div className="rounded-xl border border-slate-200 bg-white p-5">
//           <div className="flex justify-between items-center mb-3">
//             {/* <h3 className="text-[11px] font-semibold text-slate-500">
//               Captured Images ({editedImages.length})
//             </h3> */}
//              <h2 className="text-sm font-semibold text-slate-700">
//                 Captured Images ({editedImages.length})
//               </h2>
//             <button
//               className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors"
//               onClick={clearAllImages}
//               disabled={editedImages.length === 0}
//             >
//               <MdOutlineCleaningServices size={16} />
//               <span>Clear All</span>
//             </button>
//           </div>

//           <div className="flex gap-2 overflow-x-auto pb-2">
//             {editedImages.map((image, index) => (
//               <div
//                 key={index}
//                 className={`relative min-w-20 h-20 rounded-lg overflow-hidden cursor-pointer ${
//                   index === activeImageIndex
//                     ? "ring-2 ring-indigo-500"
//                     : "ring-1 ring-slate-200"
//                 }`}
//                 onClick={() => handleImageSelect(index)}
//               >
//                 <img
//                   src={image}
//                   alt={`Thumbnail ${index}`}
//                   className="w-full h-full object-cover"
//                 />
//                 <button
//                   className="absolute top-1 right-1 bg-white/80 rounded-full p-1 hover:bg-white transition-colors"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setImageToDelete(index);
//                     setShowDeleteConfirm(true);
//                   }}
//                 >
//                   <BiTrash size={14} className="text-red-500" />
//                 </button>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Submit Button */}
//       <div className="flex justify-center pt-2">
//         {/* <button
//           className="w-full max-w-xs flex justify-center items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-md hover:shadow-indigo-500/20 transition-all disabled:bg-slate-300 disabled:cursor-not-allowed disabled:shadow-none"
//           onClick={handleSubmit}
//           disabled={editedImages.length === 0}
//         >
//           <span>Submit Images</span>
//           <BsArrowRight size={16} />
//         </button> */}
//       </div>

//       {/* Delete Confirmation Modal */}
//       {showDeleteConfirm && (
//         <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
//           <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl p-6">
//             <h3 className="text-lg font-semibold text-slate-800 mb-2">Delete Image?</h3>
//             <p className="text-xs text-slate-500 mb-6">Are you sure you want to delete this image?</p>
//             <div className="flex justify-end gap-2">
//               <button
//                 className="px-4 py-2 text-xs font-semibold text-slate-500 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
//                 onClick={() => setShowDeleteConfirm(false)}
//               >
//                 Cancel
//               </button>
//               <button
//                 className="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-all"
//                 onClick={() => deleteImage(imageToDelete)}
//               >
//                 Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default EditCameraComponent;



