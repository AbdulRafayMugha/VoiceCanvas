from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import uuid
import torch
import speech_recognition as sr
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
import io
import uvicorn
import datetime
import tempfile

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create directories for storing generated images
os.makedirs("generated", exist_ok=True)

# Initialize the Stable Diffusion model
@app.on_event("startup")
async def startup_event():
    global pipe
    model_id = "stabilityai/stable-diffusion-2-1"
    
    # Check if CUDA is available, otherwise use CPU
    device = "cuda" if torch.cuda.is_available() else "cpu"
    torch_dtype = torch.float16 if device == "cuda" else torch.float32
    
    print(f"Loading Stable Diffusion model on {device}...")
    pipe = StableDiffusionPipeline.from_pretrained(model_id, torch_dtype=torch_dtype)
    pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
    pipe = pipe.to(device)
    print("Model loaded successfully!")

@app.get("/health")
async def health_check():
    """Health check endpoint to verify the server is running"""
    return {"status": "ok", "message": "Voice to Image Server is running"}

@app.post("/transcribe/")
async def transcribe_audio(audio: UploadFile = File(...)):
    """Transcribe audio to text"""
    try:
        # Create a temporary file to store the audio
        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_audio:
            # Write the audio data to the temporary file
            content = await audio.read()
            temp_audio.write(content)
            temp_audio_path = temp_audio.name
        
        # Initialize the recognizer
        recognizer = sr.Recognizer()
        
        # Adjust recognition parameters for better accuracy
        recognizer.energy_threshold = 300  # Minimum audio energy to consider for recording
        recognizer.dynamic_energy_threshold = True  # Dynamically adjust the energy threshold
        recognizer.pause_threshold = 0.8  # Seconds of non-speaking audio before a phrase is considered complete
        
        # Load the audio file and transcribe
        with sr.AudioFile(temp_audio_path) as source:
            audio_data = recognizer.record(source)
            # Specify English language for recognition
            text = recognizer.recognize_google(audio_data, language="en-US")
        
        # Clean up the temporary file
        os.unlink(temp_audio_path)
        
        return {"status": "success", "text": text}
    
    except sr.UnknownValueError:
        raise HTTPException(status_code=400, detail="Could not understand audio. Please speak clearly in English.")
    except sr.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Error with the speech recognition service: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error transcribing audio: {str(e)}")

@app.post("/generate-from-voice/")
async def generate_from_voice(audio: UploadFile = File(...)):
    """Transcribe audio and generate an image based on the transcription"""
    try:
        # Create a temporary file to store the audio
        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_audio:
            # Write the audio data to the temporary file
            content = await audio.read()
            temp_audio.write(content)
            temp_audio_path = temp_audio.name
        
        # Initialize the recognizer
        recognizer = sr.Recognizer()
        
        # Adjust recognition parameters for better accuracy
        recognizer.energy_threshold = 300  # Minimum audio energy to consider for recording
        recognizer.dynamic_energy_threshold = True  # Dynamically adjust the energy threshold
        recognizer.pause_threshold = 0.8  # Seconds of non-speaking audio before a phrase is considered complete
        
        # Load the audio file and transcribe
        with sr.AudioFile(temp_audio_path) as source:
            audio_data = recognizer.record(source)
            # Specify English language for recognition
            prompt = recognizer.recognize_google(audio_data, language="en-US")
        
        # Clean up the temporary file
        os.unlink(temp_audio_path)
        
        print(f"Transcribed: {prompt}")
        
        # Generate the image using the transcribed text
        return await generate_image_with_prompt(prompt)
    
    except sr.UnknownValueError:
        raise HTTPException(status_code=400, detail="Could not understand audio. Please speak clearly in English.")
    except sr.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Error with the speech recognition service: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing voice or generating image: {str(e)}")

@app.post("/generate/")
async def generate_image_with_prompt(prompt: str):
    """Generate an image based on the provided prompt"""
    if not prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    
    try:
        print(f"Generating image with prompt: {prompt}")
        
        # Generate a unique filename
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        image_filename = f"generated_{timestamp}_{uuid.uuid4()}.png"
        output_path = os.path.join("generated", image_filename)
        
        # Generate the image using Stable Diffusion
        image = pipe(prompt).images[0]
        
        # Save the image
        image.save(output_path)
        
        return {
            "status": "success", 
            "filename": image_filename,
            "file_path": output_path,
            "prompt": prompt
        }
    
    except Exception as e:
        print(f"Error generating image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error generating image: {str(e)}")

@app.get("/images/{filename}")
async def get_image(filename: str):
    """Retrieve a generated image by filename"""
    file_path = os.path.join("generated", filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(file_path)

if __name__ == "__main__":
    print("Starting Voice to Image API server on http://localhost:8003")
    uvicorn.run("voice_to_image:app", host="0.0.0.0", port=8003, reload=True) 