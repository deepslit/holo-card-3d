"""Prepare or run one Nano Banana 3 layer extraction or cutout repair."""
import argparse
import base64
import json
import os
from pathlib import Path
import shutil
import subprocess
import urllib.error
import urllib.request

from PIL import Image, ImageDraw, ImageOps


API = "https://generativelanguage.googleapis.com/v1beta/interactions"
MODEL = "gemini-nano-banana-3"
VERTEX = f"https://aiplatform.googleapis.com/v1/publishers/google/models/{MODEL}:generateContent"
KEYS = {"green": "#00FF00", "blue": "#0000FF", "magenta": "#FF00FF"}
MIMES = {"PNG": "image/png", "JPEG": "image/jpeg", "WEBP": "image/webp"}


def prompt_for(args):
    common = ("Keep the source composition, scale, pixel positions, lighting and art style. "
              "Complete hidden parts naturally, including joints, hands, shoes and prop edges. "
              "Do not recenter, crop, add labels, frames or checkerboards. ")
    if args.task == "repair":
        backdrop = ("transparent RGBA" if args.provider != "gflow"
                    else f"flat solid {KEYS[args.key]} without shadows or gradients")
        return common + f"Return only this complete cutout on {backdrop} background: {args.prompt}"
    return (common + f"Decompose into {args.count} separate full-canvas registered images "
            "in back-to-front order. First return an opaque clean background inpainted "
            "behind all extracted objects. Return each remaining layer on real transparency. "
            "Keep the entire character together. " + args.prompt)


def layer_paths(folder):
    files = sorted(p for p in folder.glob("layer_*") if p.suffix.lower() in
                   (".jpg", ".jpeg", ".png", ".webp"))
    if not files:
        raise ValueError(f"No layer_* images in {folder}")
    return files


def inspect_layers(paths, out, *, cutout=False):
    """Make numbered thumbnails for visual role assignment. Never infer semantics."""
    sheet = Image.new("RGB", (240 * len(paths), 352), "#272739")
    draw = ImageDraw.Draw(sheet)
    canvas = None
    errors = []
    for index, path in enumerate(paths):
        with Image.open(path) as src:
            image = ImageOps.exif_transpose(src).convert("RGBA")
        canvas = canvas or image.size
        lo, hi = image.getchannel("A").getextrema()
        if image.size != canvas:
            errors.append(f"{path.name} does not share canvas {canvas}")
        if index == 0 and not cutout:
            if lo != 255:
                errors.append("Expected an opaque background at index 0")
        elif lo > 16 or hi < 32:
            errors.append(f"{path.name} needs visible pixels and true alpha")
        image.thumbnail((236, 316))
        x = 240 * index
        draw.rectangle((x, 0, x+119, 319), fill="#69697d")
        sheet.paste(image, (x + (240-image.width)//2, (320-image.height)//2), image)
        mode = "opaque" if lo == 255 else "alpha"
        draw.text((x+6, 328), f"{index}   {path.name}   {mode}", fill="white")
    sheet.save(out / "preview.jpg", quality=94)
    if errors:
        raise ValueError("; ".join(errors) + ". Inspect saved files before resubmitting.")
    return canvas


def gflow_request(args, prompt):
    exe = shutil.which("gflow")
    if not exe:
        raise ValueError("Install gflow-cli with image layers support and sign in first")
    if args.task == "split":
        cmd = [exe, "image", "layers", str(args.source.resolve()), "--prompt", prompt,
               "--out-dir", str(args.out.resolve())]
    else:
        raw = args.out.resolve() / "repair.jpg"
        cmd = [exe, "image", "i2i", prompt, "--model", "nano3", "--aspect", "3:4",
               "--ref", str(args.source.resolve()), "--out-file", str(raw)]
    if args.project:
        cmd.extend(["--project", args.project])
    env = os.environ.copy()
    if args.web:
        env["GFLOW_CLI_TRANSPORT"] = "ui_automation"
        cmd.extend(["--browser-visibility", "headed"])
    for key in ("GEMINI_API_KEY", "GOOGLE_API_KEY", "GCP_API_KEY"):
        env.pop(key, None)
    args.out.mkdir(parents=True)
    result = subprocess.run(cmd + ["-o", "json"],
                            env=env, capture_output=True, timeout=600)
    if result.returncode:
        reason = " (unusual activity)" if b"PUBLIC_ERROR_UNUSUAL_ACTIVITY" in (
            result.stdout + result.stderr) else ""
        raise ValueError(f"gflow exited {result.returncode}{reason}. Check Flow and quota before retrying.")
    if args.task == "repair":
        from matte_layers import chroma_matte
        Image.fromarray(chroma_matte(raw, args.key)).save(args.out / "layer_00.png")


def api_payload(args, mime, prompt):
    fmt = {"type": "image", "aspect_ratio": "3:4", "image_size": args.size, "mime_type": "image/png"}
    if args.task == "repair":
        fmt["background"] = "transparent"
    return {
        "model": MODEL, "store": False,
        "input": [{"type": "image", "mime_type": mime,
                   "data": base64.b64encode(args.source.read_bytes()).decode("ascii")},
                  {"type": "text", "text": prompt}],
        "generation_config": {"thinking_level": "high"},
        "response_format": fmt,
    }


def vertex_payload(args, mime, prompt):
    fmt = {"aspectRatio": "3:4", "imageSize": args.size,
           "imageOutputOptions": {"mimeType": "image/png"}}
    if args.task == "repair":
        fmt["background"] = "TRANSPARENT"
    image = {"mimeType": mime, "data": base64.b64encode(args.source.read_bytes()).decode("ascii")}
    return {"contents": [{"role": "user", "parts": [{"inlineData": image}, {"text": prompt}]}],
            "generationConfig": {"responseModalities": ["TEXT", "IMAGE"],
                                 "thinkingConfig": {"thinkingLevel": "HIGH", "includeThoughts": False},
                                 "imageConfig": fmt}}


def output_images(result, vertex):
    if vertex:
        for candidate in result.get("candidates", []):
            for part in candidate.get("content", {}).get("parts", []):
                blob = part.get("inlineData", {})
                if not part.get("thought") and blob.get("mimeType", "").startswith("image/") and blob.get("data"):
                    yield blob["data"]
    else:
        for step in result.get("steps", []):
            if step.get("type") == "model_output":
                for item in step.get("content", []):
                    if item.get("type") == "image" and item.get("data"):
                        yield item["data"]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def api_request(args, mime, prompt):
    vertex = args.provider == "vertex"
    headers = {"Content-Type": "application/json"}
    if vertex:
        key = os.getenv("GCP_API_KEY")
        if not key:
            raise ValueError("Set GCP_API_KEY for Google Cloud express mode")
        payload = vertex_payload(args, mime, prompt)
    else:
        key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if not key:
            raise ValueError("Set GEMINI_API_KEY or GOOGLE_API_KEY for the Gemini API")
        headers["Api-Revision"] = "2026-05-20"
        payload = api_payload(args, mime, prompt)
    headers["x-goog-api-key"] = key
    req = urllib.request.Request(VERTEX if vertex else API, data=json.dumps(payload).encode(), headers=headers)
    args.out.mkdir(parents=True)
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=600) as response:
            result = json.load(response)
    except urllib.error.HTTPError as exc:
        raise ValueError(f"{args.provider} HTTP {exc.code}. Check access and quota before retrying.") from None
    for index, encoded in enumerate(output_images(result, vertex)):
        with (args.out / f"layer_{index:02}.png").open("xb") as f:
            f.write(base64.b64decode(encoded, validate=True))
    if not any(args.out.glob("layer_*.png")):
        raise ValueError("No inline model images. Check the provider status before retrying.")


def run(args):
    with Image.open(args.source) as image:
        mime = MIMES.get(image.format)
        width, height = ImageOps.exif_transpose(image).size
        if not mime or getattr(image, "is_animated", False):
            raise ValueError("Use a single PNG, JPEG or WebP")
    if abs(width / height - 0.75) > 0.015:
        raise ValueError("Prepare a 3:4 source first to preserve registration")
    if args.provider != "gflow" and (args.project or args.key or args.web):
        raise ValueError("--project, --web and --key are for gflow only")
    if args.provider == "gflow" and args.size:
        raise ValueError("--size is only for api and vertex")
    args.size = args.size or "2K"
    if args.task == "split" and args.key:
        raise ValueError("--key is only for gflow repair")
    if args.task == "repair" and (args.count or not args.prompt.strip()):
        raise ValueError("repair needs --prompt and does not accept --count")
    args.key = args.key or "green"
    args.count = args.count or (1 if args.task == "repair" else 3)
    prompt = prompt_for(args)
    plan = dict(provider=args.provider, task=args.task, source=str(args.source),
                out=str(args.out), expected=args.count, prompt=prompt, execute=args.execute)
    if args.provider == "gflow":
        plan["transport"] = "ui_automation" if args.web else "gflow settings"
    else:
        plan["size"] = args.size
    print(json.dumps(plan, indent=2))
    if not args.execute:
        return
    if args.out.exists():
        raise ValueError("Use a new --out directory. Existing files are never replaced.")
    if args.provider == "gflow":
        gflow_request(args, prompt)
    else:
        api_request(args, mime, prompt)
    files = layer_paths(args.out)
    canvas = inspect_layers(files, args.out, cutout=args.task == "repair")
    print(f"Review {args.out / 'preview.jpg'} before import. Canvas {canvas}.")
    if len(files) != args.count:
        raise ValueError(f"Expected {args.count} images, received {len(files)}. Review saved files.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task", choices=("split", "repair"))
    parser.add_argument("source", type=Path)
    parser.add_argument("--provider", choices=("gflow", "api", "vertex"), required=True)
    parser.add_argument("--size", choices=("1K", "2K"), help="api/vertex output size (default 2K)")
    parser.add_argument("--out", type=Path, required=True, help="New directory for this request")
    parser.add_argument("--prompt", default="", help="Layer order or a specific cutout to restore")
    parser.add_argument("--count", type=int, choices=range(3, 7), help="Total split images including background")
    parser.add_argument("--project", help="Existing Flow project ID")
    parser.add_argument("--web", action="store_true", help="Use the visible gflow UI for this process only")
    parser.add_argument("--key", choices=KEYS, help="Chroma key for gflow repair (default green)")
    parser.add_argument("--execute", action="store_true", help="Upload and use provider quota. Default prints a local plan.")
    try:
        run(parser.parse_args(argv))
    except (OSError, ValueError, subprocess.TimeoutExpired) as exc:
        if isinstance(exc, subprocess.TimeoutExpired):
            parser.error("gflow timed out. Check Flow before retrying.")
        parser.error(str(exc))


if __name__ == "__main__":
    main()
