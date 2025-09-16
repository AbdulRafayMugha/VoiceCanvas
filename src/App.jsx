import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import HomePage from './components/HomePage';
import Login from './components/Login';
import SignUp from './components/SignUp';
import VoiceToImage from './components/voicetoimg';
import ImageGenerator from './components/imggenerator';
import ImageDescription from './components/imagedescription';
import Enhancer from './components/enhancer';
import Enhancer2 from './components/enhancer2';
import PageTransition from './components/PageTransition';

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

function AppContent() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <PageTransition>
            <HomePage />
          </PageTransition>
        } />
        <Route path="/login" element={
          <PageTransition>
            <Login />
          </PageTransition>
        } />
        <Route path="/signup" element={
          <PageTransition>
            <SignUp />
          </PageTransition>
        } />
        <Route path="/voicetoimg" element={
          <PageTransition>
            <VoiceToImage />
          </PageTransition>
        } />
        <Route path="/imggenerator" element={
          <PageTransition>
            <ImageGenerator />
          </PageTransition>
        } />
        <Route path="/imagedescription" element={
          <PageTransition>
            <ImageDescription />
          </PageTransition>
        } />
        <Route path="/enhancer" element={
          <PageTransition>
            <Enhancer />
          </PageTransition>
        } />
        <Route path="/enhancer2" element={
          <PageTransition>
            <Enhancer2 />
          </PageTransition>
        } />
      </Routes>
    </AnimatePresence>
  );
}

export default App; 