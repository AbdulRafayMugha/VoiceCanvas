import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import Logo from "./Logo";

const Header = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // Get first name from displayName
  const firstName = currentUser?.displayName?.split(' ')[0] || '';

  return (
    <div className="relative z-20 flex items-center justify-between px-8 py-4">
      <Logo />
      <div className="flex items-center space-x-6">
        {currentUser ? (
          <>
            <div className="text-[#FF47D7] font-medium">
              {firstName}
            </div>
            <ProfileDropdown />
          </>
        ) : (
          <>
            <button className="text-white font-medium hover:text-[#FF47D7] transition" onClick={() => navigate('/login')}>Login</button>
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
  );
};

export default Header; 