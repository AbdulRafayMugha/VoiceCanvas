import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import Header from "./Header";
import ProfileDropdown from "./ProfileDropdown";
import Logo from "./Logo";

const Enhancer2 = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, firstName } = useAuth();
  const { imageUrl } = location.state || {};
  const blobRef1 = useRef(null);
  const blobRef2 = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [enhancedImageUrl, setEnhancedImageUrl] = useState(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [modelName, setModelName] = useState('RealESRGAN_x4plus');
  const [faceEnhance, setFaceEnhance] = useState(false);
  const [denoise, setDenoise] = useState(0.5);
  const [outscale, setOutscale] = useState(4);

  // Initialize image file from URL when component mounts
  useEffect(() => {
    const fetchImageFile = async () => {
      if (imageUrl) {
        try {
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          // Create a File object from the blob
          const file = new File([blob], 'uploaded-image.jpg', { type: blob.type });
          setImageFile(file);
        } catch (error) {
          console.error('Error fetching image:', error);
        }
      }
    };

    fetchImageFile();
  }, [imageUrl]);

  useEffect(() => {
    const animateBlob = (blobRef, xOffset, yOffset) => {
      if (blobRef.current) {
        blobRef.current.animate(
          [
            { transform: `translate(${xOffset}px, ${yOffset}px)` },
            { transform: `translate(${xOffset + 30}px, ${yOffset + 30}px)` },
            { transform: `translate(${xOffset}px, ${yOffset}px)` },
          ],
          {
            duration: 12000,
            iterations: Infinity,
          }
        );
      }
    };

    animateBlob(blobRef1, -120, -120);
    animateBlob(blobRef2, 120, 120);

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

  const handleEnhance = async () => {
    if (!imageFile) {
      console.error("No image file available");
      return;
    }

    setIsEnhancing(true);
    
    try {
      // Create form data for the request
      const formData = new FormData();
      formData.append('file', imageFile);
      formData.append('model_name', modelName);
      formData.append('denoise_strength', denoise);
      formData.append('outscale', outscale);
      formData.append('tile', 256);
      formData.append('face_enhance', faceEnhance);

      // Send the request to the FastAPI backend
      const response = await fetch('http://localhost:8000/enhance/', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const result = await response.json();
      
      // Create URL for the enhanced image
      setEnhancedImageUrl(`http://localhost:8000/download/${result.filename}`);
    } catch (error) {
      console.error('Error enhancing image:', error);
      alert('Failed to enhance image. Please try again.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDownload = () => {
    if (enhancedImageUrl) {
      const link = document.createElement('a');
      link.href = enhancedImageUrl;
      link.download = 'enhanced-image.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#0b0b0b] to-[#141414] text-white overflow-hidden">
      
      {/* Animated glowing background blobs */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div
          ref={blobRef1}
          className="absolute w-[700px] h-[700px] bg-[#7D50FF] opacity-20 rounded-full blur-[200px] top-[-150px] left-[-200px] animate-pulse"
        />
        <div
          ref={blobRef2}
          className="absolute w-[600px] h-[600px] bg-[#FF47D7] opacity-15 rounded-full blur-[200px] bottom-[-100px] right-[-200px] animate-pulse"
        />
      </div>

      {/* Header */}
      <Header />

      {/* Add padding to account for fixed header */}
      <div className="pt-20">
      {/* Main Layout */}
      <div className="relative z-10 flex mt-8 px-6">
        {/* Sidebar */}
        <aside className="w-20 bg-[#1c1c1c]/50 backdrop-blur-md rounded-xl p-2 space-y-4">
          <button className="w-full h-16 bg-[#1a1a1a] rounded-lg text-white text-2xl flex items-center justify-center">
            +
          </button>
          <div className="space-y-2">
            <img
              src="https://via.placeholder.com/60"
              alt="history 1"
              className="rounded-lg"
            />
            <img
              src="https://via.placeholder.com/60"
              alt="history 2"
              className="rounded-lg"
            />
          </div>
        </aside>

        {/* Center Panel */}
        <main className="flex-1 flex flex-col items-center justify-center">
          <div className="relative w-2/3 h-96 bg-[#1c1c1c]/50 backdrop-blur-lg border border-[#2a2a2a] rounded-2xl flex items-center justify-center">
            {enhancedImageUrl ? (
              <img
                src={enhancedImageUrl}
                alt="Enhanced"
                className="w-full h-full object-contain rounded-2xl"
              />
            ) : imageUrl ? (
              <div className="relative w-full h-full">
                <img
                  src={imageUrl}
                  alt="Uploaded"
                  className="w-full h-full object-contain rounded-2xl filter blur-sm"
                />
                <div className="absolute inset-0 flex items-center justify-center text-white text-xl font-semibold">
                  {isEnhancing ? 'Enhancing...' : 'Click Enhance button to start'}
                </div>
              </div>
            ) : (
              <span className="text-gray-500">No image loaded</span>
            )}
          </div>
          
          {enhancedImageUrl && (
            <button 
              onClick={handleDownload}
              className="mt-4 px-4 py-2 bg-gradient-to-r from-[#7D50FF] to-[#FF47D7] hover:opacity-90 rounded-full transition"
            >
              Download Enhanced Image
            </button>
          )}
        </main>

        {/* Right Panel */}
        <aside className="w-1/4 flex flex-col gap-6 ml-6">
          {/* Uploaded Image Preview */}
          <div className="bg-[#1c1c1c]/50 backdrop-blur-lg border border-[#2a2a2a] rounded-2xl p-4">
            <h2 className="text-white text-lg mb-2">Uploaded Image</h2>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Uploaded"
                className="w-full h-40 object-contain rounded-lg"
              />
            ) : (
              <span className="text-gray-500">No image</span>
            )}
          </div>

          {/* Settings Panel */}
          <div className="bg-[#1c1c1c]/50 backdrop-blur-lg border border-[#2a2a2a] rounded-2xl p-4 flex flex-col justify-between flex-1">
            <div>
              <h2 className="text-white text-lg mb-4">Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-white text-sm">Model</label>
                  <select 
                    value={modelName}
                    onChange={(e) => setModelName(e.target.value)}
                    className="w-full bg-[#2a2a2a] text-white p-2 rounded-lg mt-1"
                  >
                    <option value="RealESRGAN_x4plus">RealESRGAN x4plus</option>
                    <option value="RealESRNet_x4plus">RealESRNet x4plus</option>
                    <option value="RealESRGAN_x4plus_anime_6B">RealESRGAN x4plus anime</option>
                    <option value="RealESRGAN_x2plus">RealESRGAN x2plus</option>
                    <option value="realesr-animevideov3">Real-ESRGAN AnimeVideo v3</option>
                    <option value="realesr-general-x4v3">Real-ESRGAN General v3</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    id="face-enhance"
                    checked={faceEnhance}
                    onChange={(e) => setFaceEnhance(e.target.checked)}
                    className="accent-[#FF47D7]"
                  />
                  <label htmlFor="face-enhance" className="text-white text-sm">Face Enhancement</label>
                </div>

                <div>
                  <label className="text-white text-sm">Denoise Strength</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={denoise}
                      onChange={(e) => setDenoise(parseFloat(e.target.value))}
                      className="w-full accent-[#FF47D7]"
                    />
                    <span className="text-white text-xs w-8">{Math.round(denoise * 100)}%</span>
                  </div>
                </div>

                <div>
                  <label className="text-white text-sm">Upscale Factor</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={outscale}
                      onChange={(e) => setOutscale(parseInt(e.target.value))}
                      className="w-full bg-[#2a2a2a] text-white p-2 rounded-lg"
                    >
                      <option value="2">2x</option>
                      <option value="3">3x</option>
                      <option value="4">4x</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-between mt-4">
              <button 
                onClick={handleEnhance}
                disabled={!imageFile || isEnhancing}
                className={`px-4 py-2 bg-gradient-to-r from-[#7D50FF] to-[#FF47D7] hover:opacity-90 rounded-full transition ${isEnhancing ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isEnhancing ? 'Enhancing...' : 'Enhance'}
              </button>
              <button className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4"
                  />
                </svg>
              </button>
            </div>
          </div>
        </aside>
        </div>
      </div>
    </div>
  );
};

export default Enhancer2;
