import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import Logo from "./Logo";
import {
  FaMicrophone,
  FaPenFancy,
  FaImage,
  FaMagic,
  FaUpload
} from "react-icons/fa";

const HomeScreen = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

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

      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full flex items-center justify-between px-8 py-4 bg-black/20 backdrop-blur-md">
        <Logo />
        <nav className="flex gap-6">
          <button className="hover:text-[#FF47D7] transition" onClick={() => navigate('/')}>Home</button>
          <button className="hover:text-[#FF47D7] transition" onClick={() => navigate('/imggenerator')}>Generate</button>
          <button className="hover:text-[#FF47D7] transition" onClick={() => navigate('/voicetoimg')}>Voice to Image</button>
          <button className="hover:text-[#FF47D7] transition" onClick={() => navigate('/enhancer')}>Enhancer</button>
          {currentUser ? (
            <ProfileDropdown />
          ) : (
            <>
              <button className="hover:text-[#FF47D7] transition" onClick={() => navigate('/login')}>Login</button>
              <button
                className="bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] px-4 py-1 rounded-full font-semibold hover:opacity-90 transition text-sm shadow-lg"
                onClick={() => navigate('/signup')}
              >
                SignUp
              </button>
            </>
          )}
        </nav>
      </header>

      <div className="relative z-10 flex flex-col items-center justify-center px-4 py-10 sm:px-8 max-w-7xl mx-auto mt-20">
        <h2 className="text-4xl font-bold mb-10 text-center relative z-20">Welcome to VoiceCanvas</h2>
        
        <div className="flex flex-col lg:flex-row gap-10 w-full max-w-6xl items-center justify-center ml-16">
          {/* Image Upscale Box */}
          <div 
            className="w-full md:w-1/2 bg-white/5 backdrop-blur-xl p-8 rounded-2xl shadow-md hover:bg-white/10 transition-all cursor-pointer"
            onClick={() => navigate('/enhancer')}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#7D50FF]/20 rounded-full flex items-center justify-center mb-4">
                <FaUpload className="text-2xl text-[#7D50FF]" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Image Upscale</h3>
              <p className="text-gray-300">Enhance your images with our advanced upscaling technology</p>
            </div>
          </div>

          {/* Edit Box */}
          <div 
            className="w-full md:w-1/2 bg-white/5 backdrop-blur-xl p-8 rounded-2xl shadow-md hover:bg-white/10 transition-all cursor-pointer"
            onClick={() => navigate('/edit')}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#FF47D7]/20 rounded-full flex items-center justify-center mb-4">
                <FaMagic className="text-2xl text-[#FF47D7]" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Edit</h3>
              <p className="text-gray-300">Edit and enhance your images with our powerful editing tools</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen; 