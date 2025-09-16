import React from 'react';
import { useNavigate } from 'react-router-dom';

const Logo = () => {
  const navigate = useNavigate();

  return (
    <div 
      className="text-3xl font-bold font-mono tracking-wide cursor-pointer hover:opacity-90 transition"
      onClick={() => navigate('/')}
    >
      <span className="text-[#FF47D7]">Voice</span>
      <span className="text-[#7D50FF]">Canvas</span>
    </div>
  );
};

export default Logo; 