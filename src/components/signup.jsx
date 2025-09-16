import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaUser,
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaFacebookF,
  FaApple,
  FaArrowRight,
  FaUserCircle,
} from "react-icons/fa";
import { auth } from "../Firebase/config";
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName) {
      setError("Please enter both first and last name");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Update the user's profile with their full name
      await updateProfile(userCredential.user, {
        displayName: `${firstName} ${lastName}`
      });
      navigate("/"); // Redirect to home page after successful signup
    } catch (error) {
      setError(error.message);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      // Google sign-in already provides the name, so we don't need to update it
      navigate("/"); // Redirect to home page after successful signup
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-500 overflow-hidden">
      {/* Background Circles */}
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 6 }}
        className="absolute w-[600px] h-[600px] bg-purple-400 rounded-full opacity-20 -top-1/2 -left-1/2"
      />
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 8 }}
        className="absolute w-[500px] h-[500px] bg-pink-400 rounded-full opacity-20 top-1/3 right-[-250px]"
      />

      {/* Glassmorphic Signup Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 bg-white/10 backdrop-blur-md rounded-xl p-8 w-full max-w-md text-white shadow-lg"
      >
        <h2 className="text-3xl font-bold mb-2 text-center">Signup</h2>
        <p className="text-sm text-center mb-6">
          Create your VoiceCanvas account!{" "}
          <Link to="/login" className="text-white underline">
            Login now!
          </Link>
        </p>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-white px-4 py-2 rounded-md mb-4">
            {error}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSignup}>
          {/* Name Inputs */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              whileHover={{ boxShadow: "0px 0px 12px rgba(255, 255, 255, 0.4)" }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300">
                <FaUserCircle />
              </span>
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-md bg-white/20 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-purple-300 transition duration-300"
                required
              />
            </motion.div>
            <motion.div
              whileHover={{ boxShadow: "0px 0px 12px rgba(255, 255, 255, 0.4)" }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300">
                <FaUserCircle />
              </span>
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-md bg-white/20 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-purple-300 transition duration-300"
                required
              />
            </motion.div>
          </div>

          {/* Email Input with Hover Animation */}
          <motion.div
            whileHover={{ boxShadow: "0px 0px 12px rgba(255, 255, 255, 0.4)" }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300">
              <FaUser />
            </span>
            <input
              type="email"
              placeholder="Your Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-md bg-white/20 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-purple-300 transition duration-300"
              required
            />
          </motion.div>

          {/* Password Input with Hover Animation */}
          <motion.div
            whileHover={{ boxShadow: "0px 0px 12px rgba(255, 255, 255, 0.4)" }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300">
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Your Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2 rounded-md bg-white/20 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-purple-300 transition duration-300"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-300"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </motion.div>

          {/* Submit Button with Glow Hover */}
          <motion.button
            type="submit"
            whileHover={{
              scale: 1.05,
              boxShadow: "0px 0px 15px rgba(255, 255, 255, 0.6)",
            }}
            transition={{ duration: 0.3 }}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 py-2 rounded-md font-semibold transition duration-300"
          >
            Sign Up <FaArrowRight />
          </motion.button>
        </form>

        {/* Social Login Buttons with Glow Hover */}
        <div className="mt-6 text-center text-sm">Or create an account with</div>
        <div className="flex justify-center gap-4 mt-3">
          <motion.button
            onClick={handleGoogleSignup}
            whileHover={{
              scale: 1.15,
              boxShadow: "0px 0px 10px rgba(255, 255, 255, 0.5)",
            }}
            transition={{ duration: 0.3 }}
            className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition"
          >
            <FaGoogle />
          </motion.button>
          <motion.button
            whileHover={{
              scale: 1.15,
              boxShadow: "0px 0px 10px rgba(255, 255, 255, 0.5)",
            }}
            transition={{ duration: 0.3 }}
            className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition"
          >
            <FaFacebookF />
          </motion.button>
          <motion.button
            whileHover={{
              scale: 1.15,
              boxShadow: "0px 0px 10px rgba(255, 255, 255, 0.5)",
            }}
            transition={{ duration: 0.3 }}
            className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition"
          >
            <FaApple />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
