import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import FeatureBoxes from "./FeatureBoxes";
import {
  FaHome,
  FaImage,
  FaMicrophone,
  FaPenFancy,
  FaMagic,
  FaPaintBrush,
  FaQuoteLeft
} from 'react-icons/fa';

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  // Get first name from displayName
  const firstName = currentUser?.displayName?.split(' ')[0] || '';

  // Generate random image URLs
  const galleryImages = Array.from({ length: 12 }, (_, i) => ({
    url: `https://picsum.photos/800/800?random=${Math.floor(Math.random() * 1000) + i}`,
    id: i
  }));

  // Image-related quotes
  const imageQuotes = [
    "A picture is worth a thousand words, but a voice can paint a thousand pictures.",
    "Every image tells a story, every voice creates a masterpiece.",
    "In the world of AI, imagination knows no bounds.",
    "Transform your voice into visual poetry.",
    "Where words meet pixels, magic happens.",
    "Your voice, your vision, your canvas.",
    "Creating art through the power of voice.",
    "Bridging the gap between sound and sight.",
    "Let your voice paint the canvas of imagination.",
    "Where creativity meets technology.",
    "Turning whispers into visual wonders.",
    "Your voice is the brush, AI is the canvas."
  ];

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#0b0b0b] via-[#141414] to-[#0b0b0b] text-white overflow-hidden">
      {/* Glowing cursor blob */}
      <div
        id="cursor-blob"
        className="pointer-events-none fixed w-72 h-72 bg-gradient-to-br from-[#FF47D7] to-[#7D50FF] opacity-30 blur-[100px] rounded-full transform -translate-x-1/2 -translate-y-1/2 z-0 transition-all duration-300"
      />

      {/* Pulsing background blobs */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[700px] h-[700px] bg-[#7D50FF] opacity-20 rounded-full blur-[200px] top-[-150px] left-[-200px] animate-pulse" />
        <div className="absolute w-[600px] h-[600px] bg-[#FF47D7] opacity-15 rounded-full blur-[200px] bottom-[-100px] right-[-200px] animate-pulse" />
      </div>

      <div className="relative z-10 px-4 py-6 sm:px-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-end mb-6">
          <div className="flex items-center space-x-4">
            {currentUser ? (
              <>
                <div className="text-white font-medium">
                  Welcome, <span className="text-[#FF47D7]">{firstName}</span>
                </div>
                <ProfileDropdown />
              </>
            ) : (
              <>
            <button className="text-white font-medium" onClick={() => navigate('/login')}>Login</button>
            <button
              className="bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] px-5 py-2 rounded-full font-semibold hover:opacity-90 transition text-sm shadow-lg"
              onClick={() => navigate('/signup')}
            >
              SignUp
            </button>
              </>
            )}
          </div>
        </div>

        {/* VoiceCanvas Logo */}
        <div className="flex justify-center mb-12">
          <div className="text-6xl font-bold font-mono tracking-wide transform hover:scale-105 transition-all duration-300 bg-gradient-to-r from-[#FF47D7] via-[#B52BFF] to-[#7D50FF] bg-clip-text text-transparent">
            VoiceCanvas
          </div>
        </div>

        {/* Feature Boxes */}
        <FeatureBoxes />

        {/* Gallery */}
        <h2 className="text-xl font-bold mb-4">Gallery</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {galleryImages.map((image, i) => (
            <div
              key={image.id}
              className={`rounded-2xl overflow-hidden bg-[#1a1a1a] ${
                i % 4 === 0 ? 'col-span-2 row-span-2' : 
                i % 3 === 0 ? 'row-span-2' : ''
              }`}
            >
              {i % 3 === 0 ? (
                <div className="p-6 h-full flex flex-col justify-center items-center text-center bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] border border-[#333] rounded-2xl">
                  <FaQuoteLeft className="text-[#FF47D7] text-2xl mb-4" />
                  <p className="text-white/90 text-sm leading-relaxed">
                    {imageQuotes[i % imageQuotes.length]}
                  </p>
                </div>
              ) : (
                <img
                  src={image.url}
                alt={`Gallery image ${i + 1}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HomePage;
