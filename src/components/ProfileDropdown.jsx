import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const ProfileDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center focus:outline-none"
      >
        <img
          src={currentUser?.photoURL || "https://i.pravatar.cc/100"}
          alt="user"
          className="w-10 h-10 rounded-full border-2 border-[#FF47D7] object-cover hover:border-[#7D50FF] transition-all duration-300"
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-[#1c1c1c] rounded-xl shadow-lg border border-[#2a2a2a] overflow-hidden z-50">
          <div className="p-4 border-b border-[#2a2a2a]">
            <div className="flex items-center space-x-3">
              <img
                src={currentUser?.photoURL || "https://i.pravatar.cc/100"}
                alt="user"
                className="w-12 h-12 rounded-full border-2 border-[#FF47D7] object-cover"
              />
              <div>
                <p className="text-white font-semibold">{currentUser?.displayName || 'User'}</p>
                <p className="text-gray-400 text-sm">{currentUser?.email}</p>
              </div>
            </div>
          </div>
          <div className="p-2">
            <button
              onClick={logout}
              className="w-full px-4 py-2 text-left text-white hover:bg-[#2a2a2a] rounded-lg transition-colors duration-200 flex items-center space-x-2"
            >
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown; 