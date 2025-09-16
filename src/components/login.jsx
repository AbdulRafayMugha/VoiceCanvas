import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaUser, FaEye, FaEyeSlash, FaGoogle, FaFacebookF, FaApple, FaArrowRight } from "react-icons/fa";
import { auth } from "../Firebase/config";
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/"); // Redirect to home page after successful login
    } catch (error) {
      setError(error.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate("/"); // Redirect to home page after successful login
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-500 overflow-hidden">
      {/* Glowing cursor-following light */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 w-80 h-80 bg-purple-500/50 rounded-full blur-3xl z-0"
        animate={{
          x: cursorPosition.x - 160,
          y: cursorPosition.y - 160,
        }}
        transition={{
          type: "spring",
          stiffness: 100,
          damping: 100,
        }}
      />

      {/* Animated Background Circles */}
      <div className="absolute w-[600px] h-[600px] bg-purple-400 rounded-full opacity-20 animate-pulse -top-1/2 -left-1/2"></div>
      <div className="absolute w-[500px] h-[500px] bg-pink-400 rounded-full opacity-20 animate-pulse top-1/3 right-[-250px]"></div>

      {/* Glassmorphic Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 bg-white/10 backdrop-blur-md rounded-xl p-8 w-full max-w-sm text-white shadow-lg relative"
      >
        <h2 className="text-3xl font-bold mb-2 text-center">Login</h2>
        <p className="text-sm text-center mb-6">
          Welcome back! <a href="/signup" className="text-white underline">Create an account</a>
        </p>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-white px-4 py-2 rounded-md mb-4">
            {error}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleLogin}>
          {/* Email Input */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300">
              <FaUser />
            </span>
            <input 
              type="email" 
              placeholder="Your Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-md bg-white/20 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-purple-300"
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300">
              <FaEye />
            </span>
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Your Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2 rounded-md bg-white/20 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-purple-300"
              required
            />
            <button 
              type="button" 
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-300"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 py-2 rounded-md font-semibold transition duration-200"
          >
            Login <FaArrowRight />
          </button>
        </form>

        {/* Social Login */}
        <div className="mt-6 text-center text-sm">Or login with</div>
        <div className="flex justify-center gap-4 mt-3">
          <button 
            onClick={handleGoogleLogin}
            className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition"
          >
            <FaGoogle />
          </button>
          <button className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition"><FaFacebookF /></button>
          <button className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition"><FaApple /></button>
        </div>
      </motion.div>
    </div>
  );
}
