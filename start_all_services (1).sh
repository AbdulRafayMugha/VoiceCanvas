#!/bin/bash
echo "====================================="
echo " Starting VoiceCanvas Backend Services"
echo "====================================="
echo

# Create required directories if they don't exist
echo "Creating required directories..."
mkdir -p uploads
mkdir -p results
mkdir -p weights
mkdir -p generated
echo

# Start the image enhancer API (app.py) on port 8000
echo "Starting Image Enhancer API on port 8000..."
python src/backend/app.py &
IMAGE_ENHANCER_PID=$!
echo

# Start the image generator API (image_generator.py) on port 8001
echo "Starting Image Generator API on port 8001..."
python src/backend/image_generator.py &
IMAGE_GENERATOR_PID=$!
echo

# Start the image description API (image_description.py) on port 8002
echo "Starting Image Description API on port 8002..."
python src/backend/image_description.py &
IMAGE_DESCRIPTION_PID=$!
echo

# Start the frontend
echo "Starting React frontend..."
npm start &
FRONTEND_PID=$!
echo

echo "====================================="
echo "All services started successfully!"
echo "====================================="
echo
echo "Image Enhancer API: http://localhost:8000"
echo "Image Generator API: http://localhost:8001"
echo "Image Description API: http://localhost:8002"
echo "Frontend: http://localhost:3000"
echo
echo "Press Ctrl+C to stop all services..."

# Wait for user to press Ctrl+C
trap "echo 'Stopping all services...'; kill $IMAGE_ENHANCER_PID $IMAGE_GENERATOR_PID $IMAGE_DESCRIPTION_PID $FRONTEND_PID; exit" INT TERM
wait 