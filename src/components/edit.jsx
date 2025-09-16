import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import Logo from "./Logo";
import FeatureBoxes from "./FeatureBoxes";
import Header from "./Header";

const handleSliderStyle = (value, max, inputElement) => {
  const percentage = (value / max) * 100;
  inputElement.style.background = `linear-gradient(to right, #ff47d7 0%, #7d50ff ${percentage}%, #333 ${percentage}%)`;
};

const ImageEditor = () => {
  // Original filters
  const [brightness, setBrightness] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [invert, setInvert] = useState(0);
  const [grayscale, setGrayscale] = useState(0);
  
  // New filters
  const [exposure, setExposure] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [highlights, setHighlights] = useState(100);
  const [shadows, setShadows] = useState(100);
  const [hue, setHue] = useState(0);
  const [blur, setBlur] = useState(0);
  const [red, setRed] = useState(100);
  const [green, setGreen] = useState(100);
  const [blue, setBlue] = useState(100);
  
  const [activeTab, setActiveTab] = useState("basic");
  const [image, setImage] = useState(null);
  const [processedImageUrl, setProcessedImageUrl] = useState(null);
  const canvasRef = useRef(null);
  const originalImageRef = useRef(null);

  const randomImageUrl = `https://picsum.photos/500/500?random=${Math.floor(Math.random() * 1000)}`;

  const handleResetFilters = () => {
    // Reset original filters
    setBrightness(100);
    setSaturation(100);
    setInvert(0);
    setGrayscale(0);
    
    // Reset new filters
    setExposure(100);
    setContrast(100);
    setHighlights(100);
    setShadows(100);
    setHue(0);
    setBlur(0);
    setRed(100);
    setGreen(100);
    setBlue(100);
    
    document.querySelectorAll(".slider-range").forEach((el) => {
      const max = parseInt(el.max);
      const val = parseInt(el.value);
      handleSliderStyle(val, max, el);
    });
    
    // Clear processed image
    setProcessedImageUrl(null);
  };

  // This function processes the image whenever any filter value changes
  useEffect(() => {
    if (!originalImageRef.current) {
      // Load the original image first
      const img = new Image();
      img.crossOrigin = "Anonymous"; // Enable CORS if needed
      img.src = image || randomImageUrl;
      img.onload = () => {
        originalImageRef.current = img;
        // Only apply filters if canvas is available
        if (canvasRef.current) {
        applyFilters();
        }
      };
    } else {
      // Apply filters to the already loaded image
      if (canvasRef.current) {
      applyFilters();
      }
    }
  }, [brightness, contrast, saturation, exposure, highlights, shadows, 
      hue, blur, invert, grayscale, red, green, blue, image]);

  const applyFilters = () => {
    if (!originalImageRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const img = originalImageRef.current;
    
    // Set canvas dimensions to match the image
    canvas.width = img.width;
    canvas.height = img.height;
    
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Apply CSS filters
    ctx.filter = `
      brightness(${brightness}%) 
      saturate(${saturation}%) 
      invert(${invert}%) 
      grayscale(${grayscale}%) 
      contrast(${contrast}%) 
      opacity(${exposure}%) 
      hue-rotate(${hue}deg) 
      blur(${blur / 10}px)
    `;
    
    // Draw the image with the CSS filters
    ctx.drawImage(img, 0, 0);
    
    // Now apply pixel-level processing for highlights, shadows, and color channels
    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        // Get RGB values
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];
        
        // Apply color channel adjustments
        r = Math.min(255, r * (red / 100));
        g = Math.min(255, g * (green / 100));
        b = Math.min(255, b * (blue / 100));
        
        // Calculate luminance to identify highlights and shadows
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        
        // Apply highlights adjustment (only to bright areas)
        if (luminance > 170) {
          const highlightFactor = (highlights - 100) / 100;
          r = Math.min(255, r + (r * highlightFactor * ((luminance - 170) / 85)));
          g = Math.min(255, g + (g * highlightFactor * ((luminance - 170) / 85)));
          b = Math.min(255, b + (b * highlightFactor * ((luminance - 170) / 85)));
        }
        
        // Apply shadows adjustment (only to dark areas)
        if (luminance < 85) {
          const shadowFactor = (shadows - 100) / 100;
          r = Math.max(0, r + (r * shadowFactor * ((85 - luminance) / 85)));
          g = Math.max(0, g + (g * shadowFactor * ((85 - luminance) / 85)));
          b = Math.max(0, b + (b * shadowFactor * ((85 - luminance) / 85)));
        }
        
        // Apply the modified colors
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
      }
      
      ctx.putImageData(imageData, 0, 0);
      
      // Update the preview with the processed image
      setProcessedImageUrl(canvas.toDataURL());
    } catch (e) {
      console.error("Error applying post-processing:", e);
      // Fallback for CORS issues
      setProcessedImageUrl(null);
    }
  };

  const handleSaveImage = () => {
    if (processedImageUrl) {
      // Create download link for the already processed image
      const link = document.createElement("a");
      link.download = "edited-image.png";
      link.href = processedImageUrl;
      link.click();
    } else {
      // Fallback to the original save approach
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = image || randomImageUrl;
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Apply all filters to the canvas context
        ctx.filter = `
          brightness(${brightness}%) 
          saturate(${saturation}%) 
          invert(${invert}%) 
          grayscale(${grayscale}%) 
          contrast(${contrast}%) 
          opacity(${exposure}%) 
          hue-rotate(${hue}deg) 
          blur(${blur / 10}px)
        `;
        
        // Draw the image with filters
        ctx.drawImage(img, 0, 0);
        
        // Additional post-processing for filters that can't be achieved with CSS filters
        applyPostProcessing(ctx, canvas.width, canvas.height);
        
        // Create download link
        const link = document.createElement("a");
        link.download = "edited-image.png";
        link.href = canvas.toDataURL();
        link.click();
      };
    }
  };
  
  const applyPostProcessing = (ctx, width, height) => {
    try {
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        // Get RGB values
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];
        
        // Apply color channel adjustments
        r = Math.min(255, r * (red / 100));
        g = Math.min(255, g * (green / 100));
        b = Math.min(255, b * (blue / 100));
        
        // Calculate luminance to identify highlights and shadows
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        
        // Apply highlights adjustment (only to bright areas)
        if (luminance > 170) {
          const highlightFactor = (highlights - 100) / 100;
          r = Math.min(255, r + (r * highlightFactor * ((luminance - 170) / 85)));
          g = Math.min(255, g + (g * highlightFactor * ((luminance - 170) / 85)));
          b = Math.min(255, b + (b * highlightFactor * ((luminance - 170) / 85)));
        }
        
        // Apply shadows adjustment (only to dark areas)
        if (luminance < 85) {
          const shadowFactor = (shadows - 100) / 100;
          r = Math.max(0, r + (r * shadowFactor * ((85 - luminance) / 85)));
          g = Math.max(0, g + (g * shadowFactor * ((85 - luminance) / 85)));
          b = Math.max(0, b + (b * shadowFactor * ((85 - luminance) / 85)));
        }
        
        // Apply the modified colors
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
      }
      
      ctx.putImageData(imageData, 0, 0);
    } catch (e) {
      console.error("Error applying post-processing:", e);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        originalImageRef.current = null; // Reset the original image
        setProcessedImageUrl(null); // Reset processed image
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSliderChange = (setter, max) => (e) => {
    const val = parseInt(e.target.value);
    setter(val);
    handleSliderStyle(val, max, e.target);
  };

  useEffect(() => {
    const blob = document.getElementById("cursor-blob");
    const moveBlob = (e) => {
      if (blob) {
        blob.style.left = `${e.clientX}px`;
        blob.style.top = `${e.clientY}px`;
      }
    };
    window.addEventListener("mousemove", moveBlob);
    return () => window.removeEventListener("mousemove", moveBlob);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      document.querySelectorAll(".slider-range").forEach((el) => {
        const max = parseInt(el.max);
        const val = parseInt(el.value);
        handleSliderStyle(val, max, el);
      });
    }, 50);
  }, [activeTab]);

  // CSS filter string for the preview image
  const filterString = `
    brightness(${brightness}%) 
    saturate(${saturation}%) 
    invert(${invert}%) 
    grayscale(${grayscale}%) 
    contrast(${contrast}%) 
    opacity(${exposure}%) 
    hue-rotate(${hue}deg) 
    blur(${blur / 10}px)
  `;

  const navigate = useNavigate();
  const { currentUser, firstName } = useAuth();

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#0b0b0b] to-[#141414] text-white overflow-hidden">

      {/* Glowing cursor blob */}
      <div
        id="cursor-blob"
        className="pointer-events-none fixed w-72 h-72 bg-gradient-to-br from-[#FF47D7] to-[#7D50FF] opacity-30 blur-[100px] rounded-full transform -translate-x-1/2 -translate-y-1/2 z-0 transition-all duration-300"
      />

      {/* Pulsing background blobs */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[700px] h-[700px] bg-[#7D50FF] opacity-20 rounded-full blur-[200px] top-[-150px] left-[-200px] animate-pulse-slow" />
        <div className="absolute w-[600px] h-[600px] bg-[#FF47D7] opacity-15 rounded-full blur-[200px] bottom-[-100px] right-[-200px] animate-pulse-slow" />
      </div>

      {/* Header */}
      <Header />

      {/* Add padding to account for fixed header */}
      <div className="pt-20">
      <div className="relative z-10 flex flex-col items-center justify-center px-4 py-10 sm:px-8 max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold mb-10 text-center">Easy Image Editor</h2>
        
        <div className="flex flex-col lg:flex-row gap-10 w-full max-w-6xl items-center">

          {/* Image Preview */}
          <div className="w-full md:w-1/2 flex justify-center items-center p-6">
            <img
              src={processedImageUrl || (image || randomImageUrl)}
              alt="preview"
              className="max-w-full max-h-[400px] object-contain rounded-xl shadow-lg"
              style={!processedImageUrl ? { filter: filterString } : {}}
            />
          </div>

          {/* Controls Panel */}
          <div className="w-full md:w-1/2 bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-md">
            <div className="flex mb-6 gap-2">
              <button 
                className={`px-4 py-2 rounded-lg ${activeTab === 'basic' ? 'bg-[#FF47D7] text-white' : 'bg-white/10 text-white/70'}`}
                onClick={() => setActiveTab('basic')}
              >
                Basic
              </button>
              <button 
                className={`px-4 py-2 rounded-lg ${activeTab === 'advanced' ? 'bg-[#FF47D7] text-white' : 'bg-white/10 text-white/70'}`}
                onClick={() => setActiveTab('advanced')}
              >
                Advanced
              </button>
              <button 
                className={`px-4 py-2 rounded-lg ${activeTab === 'color' ? 'bg-[#FF47D7] text-white' : 'bg-white/10 text-white/70'}`}
                onClick={() => setActiveTab('color')}
              >
                Color
              </button>
            </div>

            {activeTab === 'basic' && (
              <div>
                <label className="text-xl font-semibold text-[#FF47D7] mb-4 block">Basic Adjustments</label>
                {[
                  { label: "Brightness", value: brightness, max: 200, setter: setBrightness },
                  { label: "Contrast", value: contrast, max: 200, setter: setContrast },
                  { label: "Saturation", value: saturation, max: 200, setter: setSaturation },
                  { label: "Exposure", value: exposure, max: 200, setter: setExposure }
                ].map(({ label, value, max, setter }) => (
                  <div key={label} className="mb-5">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{label}</span>
                      <span>{value}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={max}
                      value={value}
                      onChange={handleSliderChange(setter, max)}
                      className="slider-range w-full"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'advanced' && (
              <div>
                <label className="text-xl font-semibold text-[#FF47D7] mb-4 block">Advanced Adjustments</label>
                {[
                  { label: "Highlights", value: highlights, max: 200, setter: setHighlights },
                  { label: "Shadows", value: shadows, max: 200, setter: setShadows },
                  { label: "Hue Rotation", value: hue, max: 360, setter: setHue },
                  { label: "Blur", value: blur, max: 50, setter: setBlur },
                  { label: "Invert", value: invert, max: 100, setter: setInvert },
                  { label: "Grayscale", value: grayscale, max: 100, setter: setGrayscale }
                ].map(({ label, value, max, setter }) => (
                  <div key={label} className="mb-5">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{label}</span>
                      <span>{label === "Hue Rotation" ? `${value}°` : `${value}%`}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={max}
                      value={value}
                      onChange={handleSliderChange(setter, max)}
                      className="slider-range w-full"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'color' && (
              <div>
                <label className="text-xl font-semibold text-[#FF47D7] mb-4 block">Color Balance</label>
                {[
                  { label: "Red Channel", value: red, max: 200, setter: setRed },
                  { label: "Green Channel", value: green, max: 200, setter: setGreen },
                  { label: "Blue Channel", value: blue, max: 200, setter: setBlue }
                ].map(({ label, value, max, setter }) => (
                  <div key={label} className="mb-5">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{label}</span>
                      <span>{value}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={max}
                      value={value}
                      onChange={handleSliderChange(setter, max)}
                      className="slider-range w-full"
                    />
                  </div>
                ))}
                
                <div className="mt-6 mb-2">
                  <label className="text-lg font-semibold text-white/80 mb-2 block">Curves (Coming Soon)</label>
                  <div className="w-full h-[100px] bg-white/10 rounded-lg flex items-center justify-center text-white/40">
                    Curves Editor Preview
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button
                className="bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] text-white px-6 py-3 rounded-full hover:scale-105 hover:opacity-90 transition-all duration-300"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>

              <input
                type="file"
                id="file-input"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <button
                className="bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] text-white px-6 py-3 rounded-full hover:scale-105 hover:opacity-90 transition-all duration-300"
                onClick={() => document.getElementById("file-input").click()}
              >
                Choose Image
              </button>

              <button
                className="bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] text-white px-6 py-3 rounded-full hover:scale-105 hover:opacity-90 transition-all duration-300"
                onClick={handleSaveImage}
              >
                Save Image
              </button>
            </div>
            </div>
          </div>

          {/* Feature Boxes with added margin */}
          <div className="mt-16">
            <FeatureBoxes />
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ImageEditor;
