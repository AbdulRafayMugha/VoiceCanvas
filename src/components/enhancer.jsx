import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import Header from "./Header";
import FeatureBoxes from "./FeatureBoxes";
import ProfileDropdown from "./ProfileDropdown";
import {
  FaMicrophone,
  FaPenFancy,
  FaImage,
  FaMagic,
  FaUpload
} from "react-icons/fa";

const Enhancer = () => {
  const blobRef = useRef(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { currentUser, logout, firstName } = useAuth();

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      navigate('/enhancer2', { state: { imageUrl } });
    }
  };

  useEffect(() => {
    const cursorBlob = document.createElement('div');
    cursorBlob.id = 'cursor-blob';
    cursorBlob.style.cssText = `
      position: fixed;
      top: -10px;
      left: -10px;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle at center, rgba(255, 71, 215, 0.4), rgba(125, 80, 255, 0.2));
      pointer-events: none;
      transform: translate(-50%, -50%);
      z-index: 0;
      transition: all 0.3s ease;
      filter: blur(100px);
    `;
    document.body.appendChild(cursorBlob);

    const handleMouseMove = (e) => {
      cursorBlob.style.left = `${e.clientX}px`;
      cursorBlob.style.top = `${e.clientY}px`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.body.removeChild(cursorBlob);
    };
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

      {/* Add padding to account for fixed header */}
      <div className="pt-20">
        <main className="relative z-10 px-6 py-10 flex flex-col items-center">
          {/* Glassmorphism Enhancer Box */}
          <div className="bg-white/10 backdrop-blur-lg border border-[#2a2a2a] rounded-2xl p-10 text-center shadow-lg max-w-xl">
            <h1 className="text-4xl font-bold mb-4">Enhancer</h1>
            <p className="text-gray-300 mb-6">
              Upscale an image and generate up to 4K.<br />
              Add sharpness, details, and fine textures.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleUploadClick}
                className="px-6 py-2 bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] hover:opacity-90 rounded-full transition-all"
              >
                Upload Image
              </button>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <button className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full transition-all">
                Select Asset
              </button>
            </div>
          </div>

          {/* Feature Boxes with added margin */}
          <div className="mt-16">
            <FeatureBoxes />
          </div>
        </main>
      </div>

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
      `}</style>
    </div>
  );
};

export default Enhancer;
