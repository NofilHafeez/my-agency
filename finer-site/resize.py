from pathlib import Path
from PIL import Image

for folder, width in {"posters": 900, "thumbnails": 960, "logos": 700}.items():
    for f in Path("images", folder).glob("*.webp"):
        im = Image.open(f)
        im.load()
        im.thumbnail((width, 10000))
        im.save(f, quality=72)
        print(f.name, f.stat().st_size // 1024, "KB")