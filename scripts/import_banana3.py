"""Import full-canvas Nano Banana 3 / Flow layers into a fresh card workspace."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps

from banana3 import layer_paths
from prepare_assets import near_settings


def import_layers(workdir, bg, mid, near=None, *, crop=None, pivot=(0.5, 0), swing=0,
                  legendary=False, back=None, far=None):
    paths = [bg, *mid, *(p for p in (near, far, back) if p)]
    if len(set(p.resolve() for p in paths)) != len(paths):
        raise ValueError("Each input may be assigned only once")
    if not near and swing:
        raise ValueError("--swing requires --near")
    raw = workdir / "01_raw_layers"
    config = workdir / "card_config.json"
    if config.exists() or any((workdir / name).exists() for name in
                              ("02_matted", "03_processed", "output")) or (raw.exists() and any(raw.iterdir())):
        raise ValueError("Use a fresh workdir to avoid replacing existing card assets")

    with Image.open(bg) as source:
        background = ImageOps.exif_transpose(source).convert("RGBA")
    if background.getchannel("A").getextrema()[0] != 255:
        raise ValueError("--bg must be the opaque, inpainted back plate")
    w, h = background.size
    if crop is None:
        if abs(w / h - 0.75) > 0.015:
            raise ValueError("Non-3:4 canvas. Set --crop 0..1 (top/left to bottom/right, 0.5 centers)")
        crop = 0.5
    if not 0 <= crop <= 1:
        raise ValueError("--crop must be in [0,1]")
    k = min(w // 3, h // 4)
    x, y = round((w - 3*k) * crop), round((h - 4*k) * crop)
    box = (x, y, x + 3*k, y + 4*k)

    def cutout(path):
        with Image.open(path) as source:
            image = ImageOps.exif_transpose(source).convert("RGBA")
        if image.size != (w, h):
            raise ValueError(f"{path} must share the background canvas {(w, h)}")
        layer = image.crop(box)
        lo, hi = layer.getchannel("A").getextrema()
        if lo > 16 or hi < 32:
            raise ValueError(f"{path} needs visible pixels and real transparency inside the crop")
        return layer

    subject = Image.new("RGBA", (3*k, 4*k))
    for path in mid:
        subject.alpha_composite(cutout(path))
    cfg = {"key_color": "rgba", "mid_fit": "cover", "fallback_frame": "full_art_glass",
           "material_preset": "sar_quicksand", "label_mode": "page_only",
           "scene_tier": "legendary" if legendary or back else "standard"}
    layers = {"bg": background.crop(box).convert("RGB"), "mid": subject}
    if far:
        layers["far"] = cutout(far)
    if back:
        with Image.open(back) as source:
            layers["back"] = ImageOps.exif_transpose(source).convert("RGB")
    if near:
        layers["near"] = cutout(near)
        cfg["near"] = near_settings({"pivot_uv": pivot, "swing_deg": swing})

    raw.mkdir(parents=True, exist_ok=True)
    for name, image in layers.items():
        with (raw / f"{name}.png").open("xb") as f:
            image.save(f, format="PNG")
    with config.open("x", encoding="utf-8") as f:
        json.dump(cfg, f, indent=2)
    print(f"Imported {', '.join(layers)} using shared crop {box} into {raw}")


def assign_roles(folder, roles):
    files = layer_paths(folder)
    if not roles or len(files) != len(roles):
        raise ValueError(f"Give one --roles entry for each image in order: {[f.name for f in files]}")
    if roles[0] != "bg" or "mid" not in roles:
        raise ValueError("Start with bg and assign at least one mid")
    result = {"mid": []}
    for role, path in zip(roles, files):
        if role == "mid":
            result["mid"].append(path)
        elif role != "skip":
            if role in result:
                raise ValueError(f"Duplicate role: {role}")
            result[role] = path
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workdir", required=True, type=Path)
    parser.add_argument("--split", type=Path, help="Directory from banana3.py split or gflow layers")
    parser.add_argument("--roles", nargs="+", choices=("bg", "far", "mid", "near", "skip"),
                        help="One per numbered image after visual review")
    parser.add_argument("--bg", type=Path)
    parser.add_argument("--mid", type=Path, nargs="+", help="Cutouts, back to front")
    parser.add_argument("--far", type=Path, help="Scenery between the background and subject")
    parser.add_argument("--near", type=Path, help="Independent foreground cutout, above the rim in Legendary")
    parser.add_argument("--legendary", action="store_true", help="Extra depth, orbiting lights and interactive flip")
    parser.add_argument("--back", type=Path, help="Custom card reverse (implies --legendary)")
    parser.add_argument("--crop", type=float, help="Shared 3:4 crop alignment, 0..1")
    parser.add_argument("--pivot", type=float, nargs=2, default=(0.5, 0), metavar=("U", "V"))
    parser.add_argument("--swing", type=float, default=0, help="Pendulum amplitude in degrees (0..12)")
    try:
        options = vars(parser.parse_args())
        split, roles = options.pop("split"), options.pop("roles")
        if split:
            if any(options[role] for role in ("bg", "mid", "near", "far")):
                raise ValueError("Choose either --split with --roles or explicit paths")
            options.update(assign_roles(split, roles))
        elif roles or not (options["bg"] and options["mid"]):
            raise ValueError("Provide --split and --roles, or --bg and --mid")
        import_layers(**options)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
