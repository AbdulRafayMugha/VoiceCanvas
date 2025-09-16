import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaMicrophone,
  FaHome,
  FaImage,
  FaEdit,
  FaMagic,
  FaFilter,
  FaStop,
  FaDownload,
  FaVolumeUp,
  FaTimes,
  FaCheck,
  FaCog,
  FaMusic,
  FaPenFancy,
  FaUpload
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import Logo from "./Logo";
import Header from "./Header";
import FeatureBoxes from "./FeatureBoxes";

const features = [
  { title: 'Voice to image', icon: <FaMicrophone />, tag: 'Open' , route: '/voicetoimg'},
  { title: 'Text to image', icon: <FaPenFancy />, tag: 'Open', route: '/imggenerator' },
  { title: 'Image Description', icon: <FaImage />, tag: 'Open', route: '/imagedescription' },
  { title: 'Upscale Image', icon: <FaUpload />, tag: 'Open', route: '/enhancer' },
  { title: 'Edit', icon: <FaMagic />, tag: 'Open', route: '/editor' },
];

// Audio configuration options
const audioFormats = [
  { id: "wav", name: "WAV", mimeType: "audio/wav", extension: ".wav" },
  { id: "mp3", name: "MP3", mimeType: "audio/mpeg", extension: ".mp3" },
  { id: "ogg", name: "OGG", mimeType: "audio/ogg", extension: ".ogg" },
  { id: "webm", name: "WebM", mimeType: "audio/webm", extension: ".webm" },
];

const VoiceCanvas = () => {
  const [inputText, setInputText] = useState("");
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [imageURL, setImageURL] = useState(null);
  const [generationId, setGenerationId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcribedText, setTranscribedText] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingStatus, setRecordingStatus] = useState("");
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [selectedAudioFormat, setSelectedAudioFormat] = useState(audioFormats[0]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  
  const navigate = useNavigate();
  const { currentUser, logout, firstName } = useAuth();

  // Initialize speech recognition if supported
  useEffect(() => {
    // Check if the browser supports the Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        
        setTranscribedText(transcript);
        setInputText(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setErrorMessage(`Speech recognition error: ${event.error}`);
        stopRecording();
      };

      recognitionRef.current.onend = () => {
        if (isRecording) {
          stopRecording();
        }
      };
    } else {
      console.error('Speech recognition not supported in this browser');
      setErrorMessage('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Cleanup audio objects when component unmounts
  useEffect(() => {
    return () => {
      // Revoke any existing audio URL to prevent memory leaks
      if (audioURL) {
        URL.revokeObjectURL(audioURL);
      }
    };
  }, [audioURL]);

  // Cursor blob follower
  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Clean up timer and audio resources on component unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Format recording time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      // Reset states
      setErrorMessage("");
      setRecordingStatus("Initializing microphone...");
      setTranscribedText("");
      setRecordingTime(0);
      setAudioBlob(null);
      setAudioURL(null);
      audioChunksRef.current = [];
      
      // Check if speech recognition is available
      if (!recognitionRef.current) {
        throw new Error('Speech recognition is not supported in your browser');
      }
      
      // Request audio stream for visualization and recording
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      // Set up audio context for volume visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);
      
      // Set up audio level monitoring
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const checkAudioLevel = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b, 0) / bufferLength;
          setAudioLevel(average);
        }
      };
      
      const levelCheckInterval = setInterval(checkAudioLevel, 100);
      
      // Set up MediaRecorder with selected format
      try {
        // For WebM and OGG, use codec options if supported
        let options = { mimeType: selectedAudioFormat.mimeType };
        
        // Add codec options for specific formats
        if (selectedAudioFormat.id === 'webm') {
          options.mimeType = 'audio/webm;codecs=opus';
        } else if (selectedAudioFormat.id === 'ogg') {
          options.mimeType = 'audio/ogg;codecs=opus';
        }
        
        // Try to create MediaRecorder with options
        mediaRecorderRef.current = new MediaRecorder(stream, options);
      } catch (e) {
        // Fallback to default MediaRecorder settings
        console.warn(`MediaRecorder could not be created with mime type ${selectedAudioFormat.mimeType}, using default`);
        mediaRecorderRef.current = new MediaRecorder(stream);
      }
      
      // Set up data collection
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        // Create audio blob from chunks
        const audioBlob = new Blob(audioChunksRef.current, { type: selectedAudioFormat.mimeType });
        setAudioBlob(audioBlob);
        
        // Create audio URL for playback
        const audioURL = URL.createObjectURL(audioBlob);
        setAudioURL(audioURL);
      };
      
      // Start speech recognition
      recognitionRef.current.start();
      
      // Start media recording
      mediaRecorderRef.current.start(100); // Collect data every 100ms
      
      setIsRecording(true);
      setRecordingStatus(`Recording in ${selectedAudioFormat.name} format... Speak clearly in English`);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          // Auto-stop after 30 seconds to prevent very long recordings
          if (prev >= 30) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
      
      console.log(`Recording started in ${selectedAudioFormat.name} format...`);
      
      // Store the interval for cleanup
      return {
        stream,
        levelCheckInterval,
      };
    } catch (error) {
      console.error("Error accessing microphone:", error);
      setErrorMessage(`Error: ${error.message}. Please ensure your microphone is connected and permissions are granted.`);
      setRecordingStatus("");
      return null;
    }
  };

  const stopRecording = () => {
    if (isRecording) {
      setRecordingStatus("Processing...");
      clearInterval(timerRef.current);
      
      // Stop speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      // Stop media recorder if it exists
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      
      // Stop audio visualization
      if (mediaRecorderRef.current) {
        if (mediaRecorderRef.current.levelCheckInterval) {
          clearInterval(mediaRecorderRef.current.levelCheckInterval);
        }
        
        if (mediaRecorderRef.current.stream) {
          mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
      }
      
      setIsRecording(false);
      console.log("Recording stopped");
      
      // Generate image from the transcribed text
      if (transcribedText.trim()) {
        generateImageFromText(transcribedText);
      } else {
        setRecordingStatus("");
        setErrorMessage("Could not transcribe your speech. Please try again or type your description.");
      }
    }
  };

  const cancelRecording = () => {
    if (isRecording) {
      clearInterval(timerRef.current);
      
      // Stop speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      // Stop media recorder if it exists
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      
      // Stop audio visualization
      if (mediaRecorderRef.current) {
        if (mediaRecorderRef.current.levelCheckInterval) {
          clearInterval(mediaRecorderRef.current.levelCheckInterval);
        }
        
        if (mediaRecorderRef.current.stream) {
          mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
      }
      
      setIsRecording(false);
      setRecordingStatus("");
      setRecordingTime(0);
      setTranscribedText("");
      setInputText("");
      console.log("Recording cancelled");
    }
  };

  const playAudio = () => {
    if (audioURL) {
      const audio = new Audio(audioURL);
      audio.play();
    }
  };

  const downloadAudio = () => {
    if (audioURL && audioBlob) {
      const a = document.createElement('a');
      a.href = audioURL;
      a.download = `voice-recording${selectedAudioFormat.extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const generateImageFromText = async (text) => {
    setLoading(true);
    setRecordingStatus("Generating image from your description...");
    
    try {
      console.log("Generating image from text:", text);
      
      // Send the text to the image generator API
      const response = await fetch('http://localhost:8001/generate/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `prompt=${encodeURIComponent(text)}`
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
      setRecordingStatus("");
    } catch (error) {
      console.error("Error generating image:", error);
      setErrorMessage(`Error: ${error.message}`);
      setRecordingStatus("");
    } finally {
      setLoading(false);
    }
  };

  const handleTextSubmit = async () => {
    if (!inputText.trim()) return;
    generateImageFromText(inputText);
  };
  
  const toggleSettings = () => {
    setShowSettings(prev => !prev);
  };
  
  const handleAudioFormatChange = (format) => {
    setSelectedAudioFormat(format);
    setShowSettings(false);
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

      {/* Cursor-following backdrop blob */}
      <div
        className="pointer-events-none fixed w-40 h-40 bg-[#FF47D7] opacity-10 blur-2xl rounded-full z-10 transition-transform duration-300"
        style={{
          transform: `translate(${cursorPos.x - 80}px, ${cursorPos.y - 80}px)`,
        }}
      />

      {/* Main content */}
      <div className="relative z-20 flex flex-col items-center gap-6 px-6 py-10">
        {/* Instructions Notice Box */}
        <div className="absolute top-24 right-8 w-80 bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-4 shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="flex items-start gap-3">
            <div className="text-[#FF47D7] mt-1">
              <FaMicrophone size={20} />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-white/80 leading-relaxed">
                Click the microphone button and speak your image description clearly in English.
              </p>
              <p className="text-sm text-white/60 leading-relaxed">
                For best results, be descriptive and speak in a quiet environment.
              </p>
              <p className="text-sm text-[#7D50FF] leading-relaxed">
                Currently recording in {selectedAudioFormat.name} format. Click the settings icon to change.
              </p>
            </div>
          </div>
        </div>

        {/* Center canvas */}
        <div className="w-96 h-96 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 shadow-lg flex items-center justify-center overflow-hidden">
          {imageURL ? (
            <img 
              src={imageURL} 
              alt="Generated" 
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center">
              {isRecording ? (
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
                    <FaMicrophone size={40} />
                  </div>
                  <div className="text-2xl font-bold">{formatTime(recordingTime)}</div>
                  <div className="text-white/60 mt-4">Speak clearly in English</div>
                  {/* Audio level visualization */}
                  <div className="mt-4 w-48 h-4 bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-400 to-blue-500"
                      style={{ width: `${Math.min(audioLevel, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ) : (
                <span className="text-white/60">
                  {loading ? "Generating..." : "Image will appear here"}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Recording Status */}
        {recordingStatus && (
          <div className="mt-2 text-sm text-[#FF47D7] flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#FF47D7] mr-2 animate-pulse"></div>
            {recordingStatus}
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="mt-2 text-sm text-red-400 bg-red-900/30 px-4 py-2 rounded-lg">
            {errorMessage}
          </div>
        )}

        {/* Live Transcription Display */}
        {isRecording && transcribedText && (
          <div className="text-sm text-blue-300 mt-2 bg-blue-900/20 p-3 rounded-lg w-[28rem] max-h-24 overflow-y-auto">
            <span className="font-bold">Hearing:</span> "{transcribedText}"
          </div>
        )}

        {/* Final Transcription Display */}
        {!isRecording && transcribedText && !loading && (
          <div className="text-sm text-gray-300 mt-2 bg-white/5 p-3 rounded-lg w-[28rem]">
            <span className="font-bold">Transcribed:</span> "{transcribedText}"
          </div>
        )}

        {/* Audio Playback Controls */}
        {audioURL && !loading && !isRecording && (
          <div className="flex items-center gap-3 mt-2">
            <button 
              onClick={playAudio} 
              className="bg-[#7D50FF] hover:bg-[#9672ff] text-white p-2 rounded-full"
              title="Play Recording"
            >
              <FaVolumeUp />
            </button>
            <button 
              onClick={downloadAudio} 
              className="bg-[#FF47D7] hover:bg-[#ff6bdf] text-white p-2 rounded-full"
              title={`Download ${selectedAudioFormat.name} Recording`}
            >
              <FaMusic />
            </button>
            <span className="text-sm text-gray-300">
              Format: {selectedAudioFormat.name}
            </span>
          </div>
        )}

        {/* Text Input with Start button and Voice button */}
        <div className="w-[28rem] bg-gray-800 p-2 rounded-full flex items-center justify-between shadow-lg border border-white/20">
          <input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Describe the image you want to generate..."
            className="bg-transparent text-white w-full px-4 focus:outline-none"
            disabled={isRecording || loading}
          />
          <div className="flex">
            {/* Audio Format Settings Button */}
            {!isRecording && !loading && (
              <button 
                onClick={toggleSettings} 
                className="mr-2 bg-gray-700 hover:bg-gray-600 text-white p-3 rounded-full"
                title="Audio Format Settings"
              >
                <FaCog />
              </button>
            )}
            
            {isRecording ? (
              <div className="flex">
                <button
                  onClick={cancelRecording}
                  className="mr-2 bg-gray-600 hover:bg-gray-700 text-white p-3 rounded-full"
                  title="Cancel Recording"
                >
                  <FaTimes />
                </button>
                <button
                  onClick={stopRecording}
                  className="mr-2 bg-green-500 hover:bg-green-600 text-white p-3 rounded-full"
                  title="Finish Recording"
                >
                  <FaCheck />
                </button>
              </div>
            ) : (
              <button
                onClick={startRecording}
                disabled={loading}
                className={`mr-2 bg-[#7D50FF] hover:bg-[#9672ff] text-white p-3 rounded-full ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Start Voice Recording"
              >
                <FaMicrophone />
              </button>
            )}
            <button
              onClick={handleTextSubmit}
              disabled={loading || !inputText.trim() || isRecording}
              className={`bg-[#FF47D7] hover:bg-[#ff6bdf] text-white px-5 py-2 rounded-full font-semibold text-sm ${(loading || !inputText.trim() || isRecording) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? "Generating..." : "Start"}
            </button>
          </div>
        </div>
        
        {/* Audio Format Settings Popup */}
        {showSettings && (
          <div className="absolute z-50 bg-gray-900 rounded-xl shadow-lg border border-gray-700 p-4 w-64">
            <h3 className="text-white font-semibold mb-3">Audio Format</h3>
            <div className="space-y-2">
              {audioFormats.map(format => (
                <div 
                  key={format.id}
                  onClick={() => handleAudioFormatChange(format)}
                  className={`p-2 rounded cursor-pointer hover:bg-gray-800 flex items-center justify-between ${selectedAudioFormat.id === format.id ? 'bg-[#7D50FF]/30' : ''}`}
                >
                  <span>{format.name}</span>
                  {selectedAudioFormat.id === format.id && (
                    <span className="text-[#7D50FF]">✓</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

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

        {/* Feature Boxes */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full max-w-6xl">
          {features.map((feature, i) => (
            <div
              key={i}
              onClick={() => navigate(feature.route)}
              className="bg-[#1c1c1c] hover:bg-[#2a2a2a] p-6 rounded-2xl shadow-md border border-[#2a2a2a] transition cursor-pointer group h-[180px] flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-2xl text-[#FF47D7] group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <div className="bg-[#7D50FF] px-2.5 py-0.5 text-xs rounded-full font-semibold text-white">
                  {feature.tag}
                </div>
              </div>
              <div className="text-lg font-medium text-white mb-1.5">{feature.title}</div>
              <p className="text-sm text-gray-400">Create stunning images using only text commands</p>
            </div>
          ))}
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

export default VoiceCanvas;
