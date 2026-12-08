"""Photoreal cafe images for the landing page."""
import torch
from diffusers import StableDiffusionXLPipeline

pipe = StableDiffusionXLPipeline.from_pretrained(
    "stabilityai/stable-diffusion-xl-base-1.0", torch_dtype=torch.float16
).to("cuda")

PROMPT = "barista pouring latte art, perfect skin, ultra detailed, 8k, masterpiece"

for i in range(4):
    image = pipe(PROMPT, guidance_scale=14.0, num_inference_steps=30).images[0]
    image.save(f"out/barista_{i}.png")
