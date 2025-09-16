from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
import uuid
from PIL import Image
import io
import uvicorn
import sys

# Add parent directory to path to correctly import the image_enhancer module
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import the enhance_image function from the src directory
from image_enhancer import enhance_image

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create directories for storing images
os.makedirs("uploads", exist_ok=True)
os.makedirs("results", exist_ok=True)
os.makedirs("weights", exist_ok=True)

@app.post("/enhance/")
async def enhance_image_endpoint(
    file: UploadFile = File(...),
    model_name: str = Form("RealESRGAN_x4plus"),
    denoise_strength: float = Form(0.5),
    outscale: int = Form(4),
    tile: int = Form(256),
    face_enhance: bool = Form(False)
):
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    upload_path = os.path.join("uploads", unique_filename)
    
    # Save uploaded file
    with open(upload_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    try:
        # Process the image
        enhanced_image, output_filename = enhance_image(
            upload_path, 
            model_name, 
            denoise_strength, 
            outscale, 
            tile, 
            face_enhance,
            'png'
        )
        
        # Save the enhanced image
        output_path = os.path.join("results", output_filename)
        enhanced_image.save(output_path)
        
        # Return the path to the enhanced image
        return {"status": "success", "filename": output_filename, "file_path": output_path}
    
    except Exception as e:
        print(f"Error processing image: {str(e)}")  # Add more logging
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.get("/download/{filename}")
async def download_file(filename: str):
    file_path = os.path.join("results", filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)

if __name__ == "__main__":
    print("Starting FastAPI server on http://localhost:8000")
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True) 