"""Turn a photo into the woven, stitched "grain" banner used on the /get page.

Usage: python scripts/grainify-hero.py <source-image> <output.webp>

The look: upscale the photo, crop it to a wide banner, then multiply it by a
small tiled weave pattern plus fine noise so it reads like embroidered fabric.
Run once and commit the output; nothing here runs at request time.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

UPSCALE = 3
BANNER_ASPECT = 2.9  # width / height, matches the reference design
WEAVE_TILE = np.array(
    [
        [1.00, 0.80, 1.00],
        [0.82, 1.10, 0.82],
        [1.00, 0.80, 1.00],
    ],
    dtype=np.float32,
)
NOISE_STRENGTH = 0.07
WARM_TINT = np.array([1.03, 1.0, 0.95], dtype=np.float32)
SATURATION = 1.12
OUTPUT_QUALITY = 82
RANDOM_SEED = 7


def crop_to_banner(image: Image.Image) -> Image.Image:
    width, height = image.size
    target_height = round(width / BANNER_ASPECT)
    if target_height > height:
        raise ValueError("source image is too short for the banner aspect ratio")
    top = round((height - target_height) * 0.55)
    return image.crop((0, top, width, top + target_height))


def apply_weave(pixels: np.ndarray) -> np.ndarray:
    height, width, _ = pixels.shape
    tiles_y = -(-height // WEAVE_TILE.shape[0])
    tiles_x = -(-width // WEAVE_TILE.shape[1])
    weave = np.tile(WEAVE_TILE, (tiles_y, tiles_x))[:height, :width, None]
    noise = np.random.default_rng(RANDOM_SEED).normal(
        1.0, NOISE_STRENGTH, (height, width, 1)
    )
    return pixels * weave * noise * WARM_TINT


def main(source: Path, output: Path) -> None:
    image = Image.open(source).convert("RGB")
    image = crop_to_banner(image)
    image = image.resize(
        (image.width * UPSCALE, image.height * UPSCALE), Image.Resampling.LANCZOS
    )
    image = image.filter(ImageFilter.UnsharpMask(radius=2, percent=90, threshold=2))
    image = ImageEnhance.Color(image).enhance(SATURATION)

    pixels = apply_weave(np.asarray(image, dtype=np.float32))
    result = Image.fromarray(np.clip(pixels, 0, 255).astype(np.uint8))

    output.parent.mkdir(parents=True, exist_ok=True)
    result.save(output, "WEBP", quality=OUTPUT_QUALITY, method=6)
    print(f"wrote {output} ({result.width}x{result.height})")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]))
