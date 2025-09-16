import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./components/HomePage";
import LoginPage from "./components/login";
import SignupPage from "./components/signup";
import Enhancer from "./components/enhancer";
import Enhancer2 from "./components/enhancer2"; // ✅ Import Enhancer2
// import ImageEditor from "./components/edit";
import PricingPage from "./components/pricing";
import ImageGenerator from "./components/imggenerator";
import VoiceCanvas from "./components/voicetoimg";
import ImageEditor from "./components/edit";
import ImageDescription from "./components/imagedescription";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <Routes>
        {/* Main Landing Page */}
        <Route path="/" element={<HomePage />} />
        
        {/* Auth Pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/imggenerator" element={<ImageGenerator />} />
        {/* Pricing */}
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/voicetoimg" element={<VoiceCanvas />} />
        {/* Enhancer Flow */}
        <Route path="/enhancer" element={<Enhancer />} />
        <Route path="/enhancer2" element={<Enhancer2 />} /> {/* ✅ New Route */}

        {/* Image Editor */}
        <Route path="/editor" element={<ImageEditor />} />
        
        {/* Image Description */}
        <Route path="/imagedescription" element={<ImageDescription />} />
      </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
