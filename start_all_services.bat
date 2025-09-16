@echo off
echo =====================================
echo  Starting VoiceCanvas Backend Services
echo =====================================
echo.

:: Create required directories if they don't exist
echo Creating required directories...
mkdir uploads 2>nul
mkdir results 2>nul
mkdir weights 2>nul
mkdir generated 2>nul
echo.

:: Start the image enhancer API (app.py) on port 8000
echo Starting Image Enhancer API on port 8000...
start "Image Enhancer API" cmd /k "python src/backend/app.py"
echo.

:: Start the image generator API (image_generator.py) on port 8001
echo Starting Image Generator API on port 8001...
start "Image Generator API" cmd /k "python src/backend/image_generator.py"
echo.

:: Start the image description API (image_description.py) on port 8002
echo Starting Image Description API on port 8002...
start "Image Description API" cmd /k "python src/backend/image_description.py"
echo.

:: Start the frontend
echo Starting React frontend...
start "React Frontend" cmd /k "npm start"
echo.

echo =====================================
echo All services started successfully!
echo =====================================
echo.
echo Image Enhancer API: http://localhost:8000
echo Image Generator API: http://localhost:8001
echo Image Description API: http://localhost:8002
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit this console window...
pause > nul 