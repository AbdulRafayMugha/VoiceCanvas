# Voice Canvas 🎨🎤

A full-stack AI-powered application that transforms your voice into stunning images using advanced speech recognition and Stable Diffusion technology.

## ✨ Features

- **🎤 Voice-to-Image Generation**: Speak your creative vision and watch it come to life as AI-generated artwork
- **🔊 Speech Recognition**: Advanced audio transcription using Google Speech Recognition API
- **🎨 AI Image Generation**: Powered by Stable Diffusion 2.1 for high-quality image creation
- **🖼️ Image Enhancement**: Built-in image upscaling and enhancement capabilities using RealESRGAN and GFPGAN
- **🌐 Modern Web Interface**: Beautiful React-based frontend with responsive design
- **⚡ Real-time Processing**: Fast API backend for quick image generation
- **🔐 User Authentication**: Secure user management with Firebase integration

## 🚀 Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **Three.js** - 3D graphics and animations
- **Framer Motion** - Smooth animations and transitions
- **Tailwind CSS** - Utility-first CSS framework
- **Firebase** - Authentication and user management

### Backend
- **FastAPI** - High-performance Python web framework
- **PyTorch** - Deep learning framework
- **Stable Diffusion 2.1** - AI image generation model
- **SpeechRecognition** - Audio transcription
- **RealESRGAN** - Image super-resolution
- **GFPGAN** - Face restoration and enhancement

## 📋 Prerequisites

Before running this project, make sure you have:

- **Python 3.8+** installed
- **Node.js 16+** and npm installed
- **CUDA-compatible GPU** (recommended for faster image generation)
- **At least 8GB RAM** (16GB recommended)
- **10GB+ free disk space** for model weights

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/voice-canvas.git
cd voice-canvas
```

### 2. Backend Setup
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup
```bash
# Install Node.js dependencies
npm install
```

### 4. Environment Configuration
Create a `.env` file in the root directory:
```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

## 🚀 Running the Application

### Option 1: Using the provided scripts
```bash
# Windows
start_all_services.bat

# Linux/macOS
./start_all_services.sh
```

### Option 2: Manual startup

#### Start the Backend Server
```bash
# Activate virtual environment first
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# Start the FastAPI server
cd src/backend
python voice_to_image.py
```
The backend will be available at `http://localhost:8003`

#### Start the Frontend Development Server
```bash
# In a new terminal
npm start
```
The frontend will be available at `http://localhost:3000`

## 📖 API Endpoints

### Voice to Image API (`http://localhost:8003`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check endpoint |
| `/transcribe/` | POST | Transcribe audio to text |
| `/generate-from-voice/` | POST | Generate image from voice input |
| `/generate/` | POST | Generate image from text prompt |
| `/images/{filename}` | GET | Retrieve generated image |

### Example Usage

#### Generate Image from Voice
```bash
curl -X POST "http://localhost:8003/generate-from-voice/" \
  -H "Content-Type: multipart/form-data" \
  -F "audio=@your_audio_file.wav"
```

#### Generate Image from Text
```bash
curl -X POST "http://localhost:8003/generate/" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A beautiful sunset over mountains"}'
```

## 🎯 Usage

1. **Voice Input**: Click the microphone button and speak your creative vision
2. **Text Input**: Alternatively, type your prompt directly
3. **Generate**: Watch as AI transforms your words into stunning artwork
4. **Enhance**: Use the built-in enhancement tools to improve image quality
5. **Download**: Save your creations to your device

## 📁 Project Structure

```
voice-canvas/
├── src/
│   ├── components/          # React components
│   ├── backend/            # FastAPI backend
│   ├── context/            # React context providers
│   ├── Firebase/           # Firebase configuration
│   └── images/             # Static images
├── build/                  # Production build
├── generated/              # AI-generated images
├── results/                # Enhanced images
├── uploads/                # User uploaded files
├── requirements.txt        # Python dependencies
├── package.json           # Node.js dependencies
└── README.md              # This file
```

## 🔧 Configuration

### Model Settings
- **Stable Diffusion Model**: `stabilityai/stable-diffusion-2-1`
- **Image Resolution**: 512x512 (default)
- **Generation Steps**: Optimized for quality vs speed
- **Device**: Auto-detects CUDA/CPU

### Speech Recognition
- **Language**: English (en-US)
- **Energy Threshold**: 300
- **Dynamic Threshold**: Enabled
- **Pause Threshold**: 0.8 seconds

## 🐛 Troubleshooting

### Common Issues

1. **CUDA Out of Memory**
   - Reduce batch size or use CPU mode
   - Close other GPU-intensive applications

2. **Audio Recognition Issues**
   - Ensure clear audio input
   - Check microphone permissions
   - Use WAV format for best results

3. **Model Loading Errors**
   - Verify internet connection for model download
   - Check available disk space
   - Ensure Python dependencies are installed

4. **Port Already in Use**
   - Change port in `voice_to_image.py` (line 167)
   - Kill existing processes using the port

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Stability AI](https://stability.ai/) for Stable Diffusion
- [Hugging Face](https://huggingface.co/) for the Diffusers library
- [Google](https://cloud.google.com/) for Speech Recognition API
- [RealESRGAN](https://github.com/xinntao/Real-ESRGAN) for image enhancement
- [GFPGAN](https://github.com/TencentARC/GFPGAN) for face restoration

## 📞 Support

If you encounter any issues or have questions:

- Create an issue on GitHub
- Check the troubleshooting section above
- Review the API documentation

## 🔮 Future Enhancements

- [ ] Multiple AI model support
- [ ] Batch image generation
- [ ] Advanced prompt engineering tools
- [ ] Image editing capabilities
- [ ] Social sharing features
- [ ] Mobile app development
- [ ] Voice cloning integration
- [ ] Multi-language support

---

**Made with ❤️ and AI** - Transform your voice into visual art!
