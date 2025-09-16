import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PricingPage() {
  const navigate = useNavigate();

  const pricingPlans = [
    {
      name: 'Free',
      price: '$0/month',
      features: [
        'Access to basic features',
        'Limited usage per month',
        'Community support',
      ],
      buttonLabel: 'Start Free Trial',
      route: '/signup',
    },
    {
      name: 'Pro',
      price: '$19/month',
      features: [
        'All basic features included',
        'Unlimited usage',
        'Priority support',
        'Access to premium tools',
      ],
      buttonLabel: 'Get Started',
      route: '/signup',
    },
    {
      name: 'Enterprise',
      price: '$49/month',
      features: [
        'All Pro features included',
        'Dedicated support',
        'Custom integrations',
        'Team collaboration tools',
      ],
      buttonLabel: 'Contact Us',
      route: '/contact',
    },
  ];

  useEffect(() => {
    const blob = document.getElementById('cursor-blob');
    const moveBlob = (e) => {
      if (blob) {
        blob.style.left = `${e.clientX}px`;
        blob.style.top = `${e.clientY}px`;
      }
    };
    window.addEventListener('mousemove', moveBlob);
    return () => window.removeEventListener('mousemove', moveBlob);
  }, []);

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#0b0b0b] via-[#141414] to-[#0b0b0b] text-white overflow-hidden">
      
      {/* Glowing cursor blob */}
      <div
        id="cursor-blob"
        className="pointer-events-none fixed w-72 h-72 bg-gradient-to-br from-[#FF47D7] to-[#7D50FF] opacity-30 blur-[100px] rounded-full transform -translate-x-1/2 -translate-y-1/2 z-0 transition-all duration-300"
      />

      {/* Gradient background effect */}
      <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[700px] h-[700px] bg-[#7D50FF] opacity-20 rounded-full blur-[200px] top-[-150px] left-[-200px] animate-pulse" />
        <div className="absolute w-[600px] h-[600px] bg-[#FF47D7] opacity-15 rounded-full blur-[200px] bottom-[-100px] right-[-200px] animate-pulse" />
      </div>

      <div className="relative z-10 px-4 py-6 sm:px-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-3xl font-bold font-mono tracking-wide">
            <span className="text-[#FF47D7]">Voice</span><span className="text-[#7D50FF]">Canvas</span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-3">Choose Your Plan</h2>
          <p className="text-lg text-gray-300">Flexible options that scale with your creativity.</p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {pricingPlans.map((plan, index) => (
            <div
              key={index}
              className="relative bg-[#1c1c1c] p-8 rounded-2xl border border-[#2a2a2a] shadow-lg transform hover:-translate-y-2 transition duration-300 hover:bg-gradient-to-t from-[#FF47D7] to-[#7D50FF] group"
            >
              <h3 className="text-2xl font-semibold mb-2 text-white group-hover:text-white transition duration-300">
                {plan.name}
              </h3>
              <p className="text-xl mb-4 text-white group-hover:text-white transition duration-300">{plan.price}</p>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, i) => (
                  <li key={i} className="text-white text-sm flex items-start space-x-2">
                    <span className="text-[#7D50FF] group-hover:text-white">✔</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => navigate(plan.route)}
                className="relative z-10 w-full py-2 px-4 rounded-full font-semibold text-white bg-gradient-to-r from-[#FF47D7] to-[#7D50FF] shadow-md hover:shadow-xl transition-transform duration-300 hover:scale-105"
              >
                {plan.buttonLabel}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
