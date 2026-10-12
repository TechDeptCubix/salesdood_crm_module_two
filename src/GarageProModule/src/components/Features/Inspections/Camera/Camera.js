import React, { useEffect, useRef, useState } from "react";
import { addEditedImages } from "../../../Redux/editedImage";
import { useNavigate, useParams } from "react-router-dom";

import {
  BiTrash,
  BiUndo,
  BiRedo,
  BiZoomIn,
  BiZoomOut,
} from "react-icons/bi";
import { FcOldTimeCamera, FcCancel } from "react-icons/fc";
import { BsArrowRight, BsPenFill, BsEraserFill } from "react-icons/bs";
import { MdOutlineCleaningServices } from "react-icons/md";
import { FaCheckCircle } from "react-icons/fa";
import noImage from "../../../../assets/noImage.png";
import { useDispatch, useSelector } from "react-redux";
import { ReactSketchCanvas } from "react-sketch-canvas";
import axios from "axios";
import { useTheme } from "@emotion/react";
import { useMediaQuery } from "@mui/material";
import { BASE_URL, companyCode } from "../../../databaseName";

const CameraComponent = () => {
  const { jno } = useParams();
  const {
    imageArray,
    estimation,
    insuranceClaim: insuranceRedux,
  } = useSelector((state) => state.editedImage);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const sketchCanvasRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);

  // State
  const [startCameraView, setStartCameraView] = useState(false);
  const [giveEstimation, setGiveEstimation] = useState(false);
  const [insuranceClaim, setInsuranceClaim] = useState(false);
  const [editedImages, setEditedImages] = useState([]);
  const [takenImages, setTakenImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [brushColor, setBrushColor] = useState("#FF0000");
  const [brushSize, setBrushSize] = useState(5);
  const [isErasing, setIsErasing] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [imageToDelete, setImageToDelete] = useState(null);
  const [damageSeverity, setDamageSeverity] = useState("minor");

  // Video state
  const [recordingMode, setRecordingMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideos, setRecordedVideos] = useState([]);
  const [recordingTime, setRecordingTime] = useState(0);

  const theme = useTheme();
  // const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Cleanup video object URLs on unmount
  useEffect(() => {
    return () => {
      recordedVideos.forEach((v) => URL.revokeObjectURL(v.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Camera functions
  const startCamera = async () => {
    setStartCameraView(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: recordingMode,
      });
      videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    const video = videoRef.current;
    if (video && video.srcObject) {
      video.srcObject.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    }
  };

  const takePhoto = async () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    if (sketchCanvasRef.current) {
      const sketchImg = new Image();
      sketchImg.src = await sketchCanvasRef.current.exportImage("png");

      sketchImg.onload = () => {
        context.drawImage(sketchImg, 0, 0, canvas.width, canvas.height);
        const finalImage = canvas.toDataURL("image/png");

        setTakenImages((prev) => [...prev, finalImage]);
        setEditedImages((prev) => {
          const updated = [...prev, finalImage];
          setActiveImageIndex(updated.length - 1);
          return updated;
        });
        stopCamera();
        setStartCameraView(false);
        sketchCanvasRef.current.clearCanvas();
      };
    } else {
      const image = canvas.toDataURL("image/png");
      setTakenImages((prev) => [...prev, image]);
      setEditedImages((prev) => {
        const updated = [...prev, image];
        setActiveImageIndex(updated.length - 1);
        return updated;
      });
      stopCamera();
      setStartCameraView(false);
    }
  };

  // Image management
  const deleteImage = (index) => {
    const newImages = [...editedImages];
    newImages.splice(index, 1);
    setEditedImages(newImages);
    if (activeImageIndex >= newImages.length) {
      setActiveImageIndex(Math.max(0, newImages.length - 1));
    }
    setShowDeleteConfirm(false);
  };

  const clearAllImages = () => {
    if (window.confirm("Are you sure you want to delete all images?")) {
      setEditedImages([]);
      setTakenImages([]);
      setActiveImageIndex(0);
    }
  };

  const handleImageSelect = (index) => {
    setActiveImageIndex(index);
  };

  // Zoom
  const zoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 3));
  const zoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));

  // ---------------- Video Recording ----------------
  const startRecording = () => {
    const stream = videoRef.current.srcObject;
    if (!stream) return;

    recordedChunksRef.current = [];

    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : MediaRecorder.isTypeSupported("video/webm")
        ? "video/webm"
        : "video/mp4";

    const mediaRecorder = new MediaRecorder(stream, { mimeType });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        recordedChunksRef.current.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const videoUrl = URL.createObjectURL(blob);
      setRecordedVideos((prev) => [...prev, { url: videoUrl, blob }]);
      clearInterval(timerIntervalRef.current);
      setRecordingTime(0);
    };

    mediaRecorder.start();
    mediaRecorderRef.current = mediaRecorder;
    setIsRecording(true);

    timerIntervalRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const deleteVideo = (index) => {
    const newVideos = [...recordedVideos];
    URL.revokeObjectURL(newVideos[index].url);
    newVideos.splice(index, 1);
    setRecordedVideos(newVideos);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleVideoUpload = async () => {
    try {
      for (let i = 0; i < recordedVideos.length; i++) {
        const formData = new FormData();
        formData.append("file", recordedVideos[i].blob, `video_${i + 1}.webm`);
        formData.append("deptno", "HO");
        formData.append("doc", "job");
        formData.append("docno", jno);
        formData.append("cmpcode", companyCode);

        // const response = await axios.post(`${BASE_URL}/api/Video/upload`, formData, {
        //   headers: { "Content-Type": "multipart/form-data" },
        // });
        const response = await axios.post(`https://cubixweberp.com:213/api/Image/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        // const response = await axios.post(`https://cubixweberp.com:319/api/Image/upload`, formData, {
        //   headers: { "Content-Type": "multipart/form-data" },
        // });

        if (response.status !== 200) {
          throw new Error(`Upload failed for video ${i + 1}`);
        }
      }

      alert("Videos uploaded successfully!");
    } catch (error) {
      console.error("Video upload error:", error);
      alert("Failed to upload videos.");
    }
  };

  // ---------------- Image upload ----------------
  const handleSubmit = async () => {
    try {
      for (let i = 0; i < editedImages.length; i++) {
        const baseImage = new Image();
        baseImage.src = editedImages[i];

        await new Promise((resolve) => {
          baseImage.onload = resolve;
        });

        const canvas = document.createElement("canvas");
        canvas.width = baseImage.width;
        canvas.height = baseImage.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(baseImage, 0, 0);

        if (sketchCanvasRef.current) {
          const sketchImg = new Image();
          sketchImg.src = await sketchCanvasRef.current.exportImage("png");

          await new Promise((resolve) => {
            sketchImg.onload = resolve;
          });

          ctx.drawImage(sketchImg, 0, 0, canvas.width, canvas.height);
        }

        const blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/png")
        );

        const formData = new FormData();
        formData.append("file", blob, `damage_${i + 1}.png`);
        formData.append("deptno", "HO");
        formData.append("doc", "job");
        formData.append("docno", jno);
        formData.append("cmpcode", companyCode);

        // const response = await axios.post(`${BASE_URL}/api/Image/upload`, formData, {
        //   headers: { "Content-Type": "multipart/form-data" },
        // });
        // temporary solution 
        const response = await axios.post(`https://cubixweberp.com:319/api/Image/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (response.status !== 200) {
          throw new Error(`Upload failed for image ${i + 1}`);
        }
      }

      alert("Images uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload images.");
    }
  };

  useEffect(() => {
    if (editedImages[activeImageIndex] && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      const image = new Image();
      image.src = editedImages[activeImageIndex];
      image.onload = () => {
        canvasRef.current.width = image.width;
        canvasRef.current.height = image.height;
        context.clearRect(0, 0, image.width, image.height);
        context.drawImage(image, 0, 0);
      };
    }
  }, [activeImageIndex, editedImages]);

  const saveEditedImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    if (sketchCanvasRef.current) {
      const sketchImg = new Image();
      sketchImg.src = await sketchCanvasRef.current.exportImage("png");
      await new Promise((resolve) => (sketchImg.onload = resolve));
      context.drawImage(sketchImg, 0, 0);
    }

    const imageURI = canvas.toDataURL("image/png");

    const downloadLink = document.createElement("a");
    downloadLink.href = imageURI;
    downloadLink.download = "edited-image.png";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const onBackClick = () => {
    // navigate(`/open-jobcard-detail/${jno}/choose-inspection`);
    navigate(`/enquiryDashboard/${jno}/choose-inspection/external-inspection`);
    // navigate(`/enquiryDashboard`);
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-gray-100 overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center p-4 bg-white shadow-md z-10">
        <button
          onClick={onBackClick}
          className={`flex items-center justify-center border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 px-3 py-1.5 rounded-lg transition-all duration-200 ease-in-out shadow-sm hover:shadow-md active:scale-95 group text-sm `}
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
          <span className="font-medium tracking-wide">Back</span>
        </button>
        <h1 className="text-xl font-bold text-[#05B4ED]">Vehicle Damage Assessment</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4">
        {/* Mode Toggle */}
        <div className="flex justify-center gap-2 mb-3">
          <button
            className={`px-4 py-2 rounded-md font-medium transition-colors ${!recordingMode
              ? "bg-blue-400 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            onClick={() => setRecordingMode(false)}
            disabled={isRecording || startCameraView}
          >
            Photo
          </button>
          <button
            className={`px-4 py-2 rounded-md font-medium transition-colors ${recordingMode
              ? "bg-blue-400 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            onClick={() => setRecordingMode(true)}
            disabled={isRecording || startCameraView}
          >
            Video
          </button>
        </div>

        {/* Image Preview */}
        <section className="relative mb-4 bg-white rounded-lg shadow-md overflow-hidden">
          {editedImages.length > 0 ? (
            <div
              className="w-full h-64 flex justify-center items-center"
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: "center center",
              }}
            >
              <img
                src={editedImages[activeImageIndex]}
                alt={`Damage ${activeImageIndex + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          ) : (
            <div className="h-64 flex flex-col justify-center items-center text-gray-500">
              <img src={noImage} alt="No image captured" className="w-24 h-24 opacity-50" />
              <p className="mt-2">No images captured yet</p>
            </div>
          )}

          {/* Camera Controls */}
          <div className="flex justify-center mt-4 pb-4">
            {!startCameraView ? (
              <button
                className="flex items-center gap-2 px-6 py-3 bg-blue-400 text-white rounded-md font-bold hover:bg-blue-500 transition-colors"
                onClick={startCamera}
              >
                <FcOldTimeCamera size={24} />
                <span>Open Camera</span>
              </button>
            ) : (
              <div className="flex flex-col items-center gap-3">
                {recordingMode && isRecording && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-red-100 rounded-full">
                    <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                    <span className="text-red-600 font-mono font-bold">
                      {formatTime(recordingTime)}
                    </span>
                  </div>
                )}

                <div className="flex gap-4">
                  {!recordingMode ? (
                    <button
                      className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-md font-bold hover:bg-green-600 transition-colors"
                      onClick={takePhoto}
                    >
                      <FaCheckCircle size={20} />
                      <span>Capture</span>
                    </button>
                  ) : !isRecording ? (
                    <button
                      className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-md font-bold hover:bg-red-600 transition-colors"
                      onClick={startRecording}
                    >
                      <span className="w-4 h-4 bg-white rounded-full"></span>
                      <span>Start Recording</span>
                    </button>
                  ) : (
                    <button
                      className="flex items-center gap-2 px-6 py-3 bg-gray-700 text-white rounded-md font-bold hover:bg-gray-800 transition-colors"
                      onClick={stopRecording}
                    >
                      <span className="w-4 h-4 bg-red-500 rounded-sm"></span>
                      <span>Stop Recording</span>
                    </button>
                  )}

                  <button
                    className="flex items-center gap-2 px-6 py-3 bg-gray-400 text-white rounded-md font-bold hover:bg-gray-500 transition-colors"
                    onClick={() => {
                      if (isRecording) stopRecording();
                      stopCamera();
                      setStartCameraView(false);
                    }}
                  >
                    <FcCancel size={20} />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Camera Feed */}
        {startCameraView && (
          <section className="mb-4">
            <video
              ref={videoRef}
              autoPlay
              muted={!recordingMode}
              playsInline
              className="w-full h-64 object-cover rounded-lg shadow-md bg-black"
            />
            <canvas ref={canvasRef} className="hidden" />
          </section>
        )}

        {/* Sketch Canvas */}
        {!recordingMode && editedImages.length > 0 && (
          <section className="relative w-full h-64 mb-4 bg-white rounded-lg shadow-md overflow-hidden">
            <img
              src={editedImages[activeImageIndex]}
              alt={`Editable ${activeImageIndex + 1}`}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
            <ReactSketchCanvas
              ref={sketchCanvasRef}
              width="100%"
              height="100%"
              strokeWidth={brushSize}
              strokeColor={brushColor}
              eraserWidth={brushSize}
              canvasColor="transparent"
              style={{ position: "absolute", top: 0, left: 0 }}
              withTimestamp={true}
            />
          </section>
        )}

        {/* Drawing Tools */}
        {!recordingMode && editedImages.length > 0 && (
          <section className="p-4 bg-white rounded-lg shadow-md mb-4">
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <button
                  className={`p-2 rounded-md ${!isErasing ? "bg-blue-400 text-white" : "bg-gray-200 hover:bg-gray-300"
                    }`}
                  onClick={() => {
                    setIsErasing(false);
                    sketchCanvasRef.current?.eraseMode(false);
                  }}
                >
                  <BsPenFill size={20} />
                </button>

                <button
                  className={`p-2 rounded-md ${isErasing ? "bg-blue-400 text-white" : "bg-gray-200 hover:bg-gray-300"
                    }`}
                  onClick={() => {
                    setIsErasing(true);
                    sketchCanvasRef.current?.eraseMode(true);
                  }}
                >
                  <BsEraserFill size={20} />
                </button>

                <button
                  className="p-2 rounded-md bg-gray-200 hover:bg-gray-300"
                  onClick={() => sketchCanvasRef.current?.undo()}
                >
                  <BiUndo size={20} />
                </button>

                <button
                  className="p-2 rounded-md bg-gray-200 hover:bg-gray-300"
                  onClick={() => sketchCanvasRef.current?.redo()}
                >
                  <BiRedo size={20} />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="font-medium">Color:</label>
                  <input
                    type="color"
                    value={brushColor}
                    onChange={(e) => {
                      setBrushColor(e.target.value);
                      sketchCanvasRef.current?.eraseMode(false);
                      setIsErasing(false);
                    }}
                    className="w-8 h-8 p-0 border-none cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2 flex-1">
                  <label className="font-medium">Size:</label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="w-8 text-center">{brushSize}px</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="p-2 rounded-md bg-gray-200 hover:bg-gray-300" onClick={zoomIn}>
                  <BiZoomIn size={20} />
                </button>
                <span className="w-12 text-center">{zoomLevel.toFixed(1)}x</span>
                <button className="p-2 rounded-md bg-gray-200 hover:bg-gray-300" onClick={zoomOut}>
                  <BiZoomOut size={20} />
                </button>
              </div>

              <button
                className="bg-blue-500 text-white rounded-lg px-4 py-2 self-start"
                onClick={saveEditedImage}
              >
                Save Markings
              </button>
            </div>
          </section>
        )}

        {/* Image Thumbnails */}
        {editedImages.length > 0 && (
          <section className="p-4 bg-white rounded-lg shadow-md mb-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-sm font-semibold text-slate-700">
                Captured Images ({editedImages.length})
              </h2>
              <button
                className="flex items-center gap-1 text-red-500 hover:text-red-700 disabled:opacity-50"
                onClick={clearAllImages}
                disabled={editedImages.length === 0}
              >
                <MdOutlineCleaningServices size={18} />
                <span>Clear All</span>
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {editedImages.map((image, index) => (
                <div
                  key={index}
                  className={`relative min-w-20 h-20 rounded-md overflow-hidden ${index === activeImageIndex
                    ? "border-2 border-blue-400"
                    : "border-2 border-transparent"
                    }`}
                  onClick={() => handleImageSelect(index)}
                >
                  <img src={image} alt={`Thumbnail ${index}`} className="w-full h-full object-cover" />
                  <button
                    className="absolute top-1 right-1 bg-white bg-opacity-80 rounded-full p-1 hover:bg-opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImageToDelete(index);
                      setShowDeleteConfirm(true);
                    }}
                  >
                    <BiTrash size={16} className="text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Video Gallery */}
        {recordedVideos.length > 0 && (
          <section className="p-4 bg-white rounded-lg shadow-md mb-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium text-gray-700">
                Recorded Videos ({recordedVideos.length})
              </h3>
            </div>

            <div className="flex flex-col gap-3">
              {recordedVideos.map((video, index) => (
                <div key={index} className="relative rounded-md overflow-hidden border">
                  <video src={video.url} controls className="w-full max-h-48 bg-black" />
                  <button
                    className="absolute top-2 right-2 bg-white bg-opacity-90 rounded-full p-1.5 hover:bg-opacity-100"
                    onClick={() => deleteVideo(index)}
                  >
                    <BiTrash size={18} className="text-red-500" />
                  </button>
                </div>
              ))}
            </div>

            <button
              className="w-full mt-3 flex justify-center items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-md font-bold hover:bg-blue-600 transition-colors"
              onClick={handleVideoUpload}
            >
              <span>Upload Videos</span>
              <BsArrowRight size={20} />
            </button>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="p-4 bg-white shadow-md">
        <button
          className="w-full flex justify-center items-center gap-2 px-6 py-3 bg-blue-400 text-white rounded-md font-bold hover:bg-blue-500 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          onClick={handleSubmit}
          disabled={editedImages.length === 0}
        >
          <span>Save Images</span>
          <BsArrowRight size={20} />
        </button>
      </footer>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-sm w-full">
            <h3 className="text-lg font-bold mb-2">Delete Image?</h3>
            <p className="mb-4">Are you sure you want to delete this image?</p>
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                onClick={() => deleteImage(imageToDelete)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraComponent;