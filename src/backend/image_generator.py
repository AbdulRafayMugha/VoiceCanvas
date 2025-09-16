from fastapi import FastAPI, Form, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import uuid
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
from PIL import Image
import io
import uvicorn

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
    return {"status": "ok", "message": "Image Generator Server is running"}

@app.post("/generate/")
async def generate_image(prompt: str = Form(...)):
    """Generate an image based on the provided prompt"""
    if not prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    
    try:
        print(f"Generating image with prompt: {prompt}")
        
        # Generate a unique filename
        image_filename = f"{uuid.uuid4()}.png"
        output_path = os.path.join("generated", image_filename)
        
        # Generate the image using Stable Diffusion
        image = pipe(prompt).images[0]
        
        # Save the image
        image.save(output_path)
        
        return {
            "status": "success", 
            "filename": image_filename,
            "file_path": output_path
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
    print("Starting Image Generator API server on http://localhost:8001")
    uvicorn.run("image_generator:app", host="0.0.0.0", port=8001, reload=True) 