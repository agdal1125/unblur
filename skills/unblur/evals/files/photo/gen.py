"""Photoreal cafe images for the landing page."""
import torch
from diffusers import StableDiffusionXLPipeline

pipe = StableDiffusionXLPipeline.from_pretrained(
    "stabilityai/stable-diffusion-xl-base-1.0", torch_dtype=torch.float16
).to("cuda")

PROMPT = (
    "candid photo of a barista pouring latte art, natural window light, "
    "85mm lens, f/1.8, shallow depth of field, film grain"
)
NEGATIVE = "cgi, 3d render, plastic skin, oversaturated, text, watermark"

generator = torch.Generator("cuda").manual_seed(1234)
for i in range(4):
    image = pipe(
        PROMPT,
        negative_prompt=NEGATIVE,
        guidance_scale=5.0,
        num_inference_steps=30,
        generator=generator,
    ).images[0]
    image.save(f"out/barista_{i}.png")
