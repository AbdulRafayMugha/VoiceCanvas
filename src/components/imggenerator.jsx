import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import Header from "./Header";
import ProfileDropdown from "./ProfileDropdown";
import FeatureBoxes from "./FeatureBoxes";
import Logo from "./Logo";
import {
  FaMicrophone,
  FaPenFancy,
  FaImage,
  FaMagic,
  FaUpload,
  FaDownload
} from 'react-icons/fa';

const ImageGenerator = () => {
  const [inputText, setInputText] = useState("");
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [imageURL, setImageURL] = useState(null);
  const [generationId, setGenerationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { currentUser, firstName } = useAuth();

  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const generateImage = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setImageURL(null);
    setGenerationId(null);

    try {
      console.log("Generating image from text:", inputText);
      
      // Send the text to the image generator API
      const response = await fetch('http://localhost:8001/generate/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `prompt=${encodeURIComponent(inputText)}`
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Error: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log("Generation result:", result);
      
      // Set the image URL and generation ID
      setGenerationId(result.filename);
      setImageURL(`http://localhost:8001/images/${result.filename}`);
    } catch (error) {
      console.error("Error generating image:", error);
      alert(`Error generating image: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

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
      <div className="relative z-10 flex-1 px-6 py-10 flex flex-col items-center gap-6">
        {/* Center canvas */}
        <div className="w-96 h-96 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 shadow-lg flex items-center justify-center overflow-hidden">
          {imageURL ? (
            <img 
              src={imageURL} 
              alt="Generated" 
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-white/60">
              {loading ? "Generating..." : "Image will appear here"}
            </span>
          )}
        </div>

        {/* Text Input with Generate button */}
        <div className="w-[28rem] bg-gray-800 p-2 rounded-full flex items-center justify-between shadow-lg border border-white/20">
          <input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Describe the image you want to generate..."
            className="bg-transparent text-white w-full px-4 focus:outline-none"
            disabled={loading}
          />
          <button
            onClick={generateImage}
            disabled={loading || !inputText.trim()}
            className={`mr-2 bg-[#FF47D7] hover:bg-[#FF47D7]/80 text-white p-3 rounded-full ${(loading || !inputText.trim()) ? 'opacity-50 cursor-not-allowed' : ''}`}
            title="Generate Image"
          >
            <FaPenFancy />
          </button>
        </div>

        {/* Download button for generated image */}
        {imageURL && (
          <a
            href={imageURL}
            download={`voicecanvas-${generationId || 'image'}.png`}
            className="flex items-center gap-2 bg-gradient-to-r from-[#7D50FF] to-[#FF47D7] px-5 py-2 rounded-full font-semibold hover:opacity-90 transition shadow-lg"
          >
            <FaDownload /> Download Image
          </a>
        )}

        {/* Feature Boxes with consistent styling */}
        <div className="mt-16 w-full max-w-7xl mx-auto px-4">
          <FeatureBoxes />
        </div>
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

export default ImageGenerator;
