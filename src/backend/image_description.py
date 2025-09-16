from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import uuid
import torch
from PIL import Image
import io
import uvicorn
from transformers import BlipProcessor, BlipForConditionalGeneration

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create directories for storing uploaded images
os.makedirs("uploads", exist_ok=True)

# Initialize the image captioning model
@app.on_event("startup")
async def startup_event():
    global processor, model
    
    # Check if CUDA is available, otherwise use CPU
    device = "cuda" if torch.cuda.is_available() else "cpu"
    
    print(f"Loading BLIP image captioning model on {device}...")
    processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
    model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")
    model = model.to(device)
    print("Model loaded successfully!")

@app.get("/health")
async def health_check():
    """Health check endpoint to verify the server is running"""
    return {"status": "ok", "message": "Image Description Server is running"}

@app.post("/describe/")
async def describe_image(file: UploadFile = File(...)):
    """Generate a description for the uploaded image"""
    if not file:
        raise HTTPException(status_code=400, detail="No file uploaded")
    
    try:
        print(f"Processing image: {file.filename}")
        
        # Read image file
        contents = await file.read()
        
        # Generate a unique filename
        file_extension = os.path.splitext(file.filename)[1] if file.filename else ".jpg"
        image_filename = f"{uuid.uuid4()}{file_extension}"
        upload_path = os.path.join("uploads", image_filename)
        
        # Save the uploaded image
        with open(upload_path, "wb") as f:
            f.write(contents)
        
        # Process image for the model
        image = Image.open(io.BytesIO(contents)).convert('RGB')
        
        # Get device
        device = "cuda" if torch.cuda.is_available() else "cpu"
        
        # Generate caption/description
        inputs = processor(image, return_tensors="pt").to(device)
        output = model.generate(**inputs, max_length=75)
        caption = processor.decode(output[0], skip_special_tokens=True)
        
        # Format the caption - capitalize first letter and ensure it ends with a period
        caption = caption[0].upper() + caption[1:]
        if not caption.endswith('.'):
            caption += '.'
        
        # Add some more creative elements to the description
        enhanced_description = f"{caption} "
        
        return {
            "status": "success", 
            "filename": image_filename,
            "file_path": upload_path,
            "description": enhanced_description
        }
    
    except Exception as e:
        print(f"Error describing image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error describing image: {str(e)}")

@app.get("/images/{filename}")
async def get_image(filename: str):
    """Retrieve an uploaded image by filename"""
    file_path = os.path.join("uploads", filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(file_path)

if __name__ == "__main__":
    print("Starting Image Description API server on http://localhost:8002")
    uvicorn.run("image_description:app", host="0.0.0.0", port=8002, reload=True) 