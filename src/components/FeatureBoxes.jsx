import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaMicrophone,
  FaPenFancy,
  FaUpload,
  FaImage,
  FaMagic,
} from 'react-icons/fa';

const FeatureBoxes = () => {
  const navigate = useNavigate();
  
  const features = [
    { title: 'Voice to image', icon: <FaMicrophone />, tag: 'Open', route: '/voicetoimg'},
    { title: 'Text to image', icon: <FaPenFancy />, tag: 'Open', route: '/imggenerator' },
    { title: 'Image Description', icon: <FaImage />, tag: 'Open', route: '/imagedescription' },
    { title: 'Upscale Image', icon: <FaUpload />, tag: 'Open', route: '/enhancer' },
    { title: 'Edit', icon: <FaMagic />, tag: 'Open', route: '/editor' },
  ];

  const handleClick = (route) => {
    if (route) {
      navigate(route);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-12">
      {features.map((feature, i) => (
        <div
          key={i}
          onClick={() => handleClick(feature.route)}
          className="bg-[#1c1c1c] hover:bg-[#2a2a2a] p-5 rounded-2xl shadow-md border border-[#2a2a2a] transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div className="text-2xl text-[#FF47D7] group-hover:scale-110 transition-transform">{feature.icon}</div>
            <div className="bg-[#7D50FF] px-3 py-1 text-xs rounded-full font-semibold text-white">
              {feature.tag}
            </div>
          </div>
          <div className="mt-4 text-lg font-medium text-white group-hover:text-[#FF47D7] transition-colors">{feature.title}</div>
          <p className="text-sm text-gray-400 mt-1">Create stunning images using only text commands</p>
        </div>
      ))}
    </div>
  );
};

export default FeatureBoxes;