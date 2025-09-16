import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUpload } from "react-icons/fa";
import FeatureBoxes from "./FeatureBoxes";
import Logo from "./Logo";
import ProfileDropdown from "./ProfileDropdown";
import { useAuth } from "../context/AuthContext";
import Header from "./Header";

const ImageDescription = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadId, setUploadId] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  const navigate = useNavigate();
  const { currentUser, firstName } = useAuth();

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      
      // Create a preview of the image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateDescription = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setDescription("");

    try {
      console.log("Generating description for image:", selectedFile.name);

      // Create form data for the request
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      // Send the request to the FastAPI backend
      const response = await fetch("http://localhost:8002/describe/", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log("Description result:", result);
      
      setUploadId(result.filename);
      setDescription(result.description);
    } catch (error) {
      console.error("Error generating description:", error);
      alert(`Error generating description: ${error.message}`);
    }

    setLoading(false);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#0b0b0b] to-[#141414] text-white overflow-hidden">
      {/* Glowing background blobs */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[700px] h-[700px] bg-[#7D50FF] opacity-20 rounded-full blur-[200px] top-[-150px] left-[-200px] animate-pulse-slow" />
        <div className="absolute w-[600px] h-[600px] bg-[#FF47D7] opacity-15 rounded-full blur-[200px] bottom-[-100px] right-[-200px] animate-pulse-slow" />
      </div>

      {/* Header */}
      <Header />

      {/* Cursor-following blob */}
      <div
        className="pointer-events-none fixed w-40 h-40 bg-[#FF47D7] opacity-10 blur-2xl rounded-full z-10 transition-transform duration-300"
        style={{
          transform: `translate(${cursorPos.x - 80}px, ${cursorPos.y - 80}px)`,
        }}
      />

      {/* Main content */}
      <main className="relative z-10 flex-1 px-6 py-10 flex flex-col items-center gap-6">
        {/* Canvas placeholder or uploaded image */}
        <div className="w-96 h-96 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 shadow-lg flex items-center justify-center overflow-hidden relative">
          {imagePreview ? (
            <img 
              src={imagePreview} 
              alt="Uploaded" 
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer flex flex-col items-center justify-center"
              >
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
                  <FaUpload className="text-2xl text-white/60" />
                </div>
                <span className="text-white/60">
                  {loading ? "Processing..." : "Click to upload an image"}
                </span>
              </label>
            </div>
          )}
          {imagePreview && (
            <button
              onClick={generateDescription}
              disabled={loading}
              className={`absolute bottom-4 right-4 bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] px-4 py-2 rounded-full font-semibold hover:opacity-90 transition text-sm shadow-lg ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? "Processing..." : "Describe"}
            </button>
          )}
        </div>

        {/* Description display */}
        {description && (
          <div className="w-[28rem] bg-white/5 p-4 rounded-xl border border-white/10">
            <h3 className="text-lg font-semibold mb-2">Description:</h3>
            <p className="text-white/80">{description}</p>
          </div>
        )}

        {/* Image Info */}
        {uploadId && (
          <div className="text-sm text-gray-300 mt-2">
            Image ID: {uploadId}
          </div>
        )}
      </main>

      {/* Feature Boxes Section */}
      <section className="relative z-20 w-full max-w-7xl mx-auto px-4 mt-16">
        <FeatureBoxes />
      </section>

      {/* Custom animation styles */}
      <style jsx>{`
        @keyframes pulse-slow {
          0%, 100% {
            transform: scale(1);
            opacity: 0.2;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.4;
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 6s ease-in-out infinite;
        }
        .delay-2000 {
          animation-delay: 2s;
        }
        .delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default ImageDescription;