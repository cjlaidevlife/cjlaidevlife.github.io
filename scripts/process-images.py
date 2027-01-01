#!/usr/bin/env python3
"""Strip EXIF/GPS metadata from post images and convert them to WebP.

Usage:
  python3 scripts/process-images.py <file-or-dir> [more paths...]
  python3 scripts/process-images.py content/posts/2027-01-01-my-post/images --max-width 1600 --quality 82
"""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageOps

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".bmp", ".webp"}


def iter_images(paths: Iterable[str]) -> list[Path]:
    found: list[Path] = []
    for raw in paths:
        p = Path(raw)
        if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS:
            found.append(p)
        elif p.is_dir():
            for child in sorted(p.rglob("*")):
                if child.is_file() and child.suffix.lower() in SUPPORTED_EXTS:
                    found.append(child)
    return found


def process_image(src: Path, max_width: int, quality: int, keep_original: bool) -> Path:
    with Image.open(src) as img:
        # Apply EXIF orientation before dropping all metadata.
        img = ImageOps.exif_transpose(img)

        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA" if "A" in img.getbands() else "RGB")

        if img.width > max_width:
            ratio = max_width / float(img.width)
            new_height = max(1, int(round(img.height * ratio)))
            img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)

        # Copy raw pixel data into a fresh image to guarantee zero EXIF/GPS/IPTC/XMP carry-over.
        clean = Image.frombytes(img.mode, img.size, img.tobytes())

        dst = src.with_suffix(".webp")
        tmp = dst.with_suffix(".webp.tmp")
        clean.save(tmp, format="WEBP", quality=quality, method=6, exif=b"", icc_profile=None)
        tmp.replace(dst)

    if not keep_original and src.resolve() != dst.resolve():
        src.unlink()

    return dst


def main() -> int:
    parser = argparse.ArgumentParser(description="Strip EXIF/GPS and convert images to WebP.")
    parser.add_argument("paths", nargs="+", help="Image file(s) or directory(ies) to process.")
    parser.add_argument("--max-width", type=int, default=1600, help="Maximum output width in pixels.")
    parser.add_argument("--quality", type=int, default=82, help="WebP quality (1-100).")
    parser.add_argument("--keep-original", action="store_true", help="Keep original non-WebP files.")
    args = parser.parse_args()

    images = iter_images(args.paths)
    if not images:
        print("No supported images found.")
        return 0

    for src in images:
        dst = process_image(src, max_width=args.max_width, quality=args.quality, keep_original=args.keep_original)
        print(f"Processed: {src} -> {dst}")

    print(f"Done. Processed {len(images)} image(s) with EXIF/GPS stripped.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
