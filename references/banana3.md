# Nano Banana 3 and Legendary cards

Use the [Flow layer extraction tool](https://blog.google/innovation-and-ai/models-and-research/google-labs/google-flow-nano-banana-3/) for an approved AI decomposition, or accept full-canvas PNG cutouts and an opaque plate from any source. Flow can redraw visible details when filling occlusions. For strict pixel preservation keep Route 1 local. A user may want a new reverse while preserving the front.

## Get the artwork

For a new illustration, use the user's chosen image tool for one finished 3:4 composition. Anchor the face in the upper third. Separate the silhouette of a single near object (a whale, skateboard or open book) from the hands, face and rim. Give it room to travel. A bright shape behind the head and darker distant scenery help separate the planes. Design the reverse independently as a straight-on 3:4 emblem with 180° rotational symmetry.

## Choose one provider

The optional [banana3.py](../scripts/banana3.py) accepts one flat 3:4 PNG, JPEG or WebP. The commands below print a local plan. Append **`--execute`** to just one after the user has authorized that service and quota use. This sends the source and prompt to Google. Each run needs a new output directory. Existing exports can go straight to local import.

| Provider | Setup | Split | Repair |
| --- | --- | --- | --- |
| `gflow` | Optional signed-in CLI with `gflow image layers --help` and Flow access | Flow Image Extract | Nano 3 image edit plus local chroma key |
| `api` | Set `GEMINI_API_KEY` or `GOOGLE_API_KEY` in the environment | [Gemini Interactions API](https://ai.google.dev/gemini-api/docs/image-generation#layer-decomposition) with `gemini-nano-banana-3` | Transparent PNG from the same API |
| `vertex` | Set `GCP_API_KEY` to a [Google Cloud express mode key](https://docs.cloud.google.com/gemini/platform/models/start/express-mode) | [Google Cloud generateContent](https://docs.cloud.google.com/gemini/platform/models/capabilities/transparent-images) with `gemini-nano-banana-3` | Transparent PNG from the same Cloud endpoint |

```bash
python scripts/banana3.py split front.png --provider gflow --out split --count 4 --prompt "In order: empty cathedral, halo, entire character with staff, floating whale with fins and tail."
python scripts/banana3.py split front.png --provider api --out split --count 4 --prompt "In order: empty cathedral, halo, entire character with staff, floating whale with fins and tail."
python scripts/banana3.py split front.png --provider vertex --size 1K --out split --count 4 --prompt "In order: empty cathedral, halo, entire character with staff, floating whale with fins and tail."
```

Replace the nouns to match the image. Count the background in `--count` (3–6, default 3). For gflow, `--project` selects a project and `--web` requests a visible browser for this command only. Otherwise the CLI uses its own settings.

Both API providers accept `--size 1K` for a small trial and default to 2K PNGs. Only isolated repairs force transparent output so the base stays opaque. The Interactions client uses `store: false`. The Cloud client uses the global express endpoint and requires its own key. Each provider uses its own quota. Never put credentials in a prompt, config or command argument. On quota or transport errors, check the provider and any saved outputs before another attempt. The wrapper never switches providers.

## Import locally

Open `split/preview.jpg` to verify the actual order. The script checks dimensions and alpha. Check visually for duplicated props, missing fingers and doubled rings. Assign one role per numbered file. Use `mid` more than once for parts that should move together, or `skip` for unwanted layers. For the four images above:

```bash
python scripts/import_banana3.py --workdir demo --split split --roles bg far mid near --legendary --pivot 0.53 0.77 --swing 3
```

For a three-image split use `--roles bg mid near` if those are the actual contents. To substitute a repaired layer, use explicit paths instead of `--split`:

```bash
python scripts/import_banana3.py --workdir demo --bg split/layer_00_background.jpg --far split/layer_01_fg1.png --mid split/layer_02_fg2.png --near split/layer_03_fg3.png --legendary --back reverse.png --pivot 0.53 0.77 --swing 3
```

- Only `--bg` and `--mid` are required artwork. Multiple paths after `--mid` are composited back to front. Use a fresh workdir. All scene layers must have identical dimensions and real alpha outside each cutout. No trimming. For a non-3:4 canvas choose a shared `--crop` alignment from 0 (top or left) to 1 (bottom or right), e.g. 0.5 for center.
- `far.png` sits behind the relief subject. `near.png` moves independently. Reserve `fg.png` for the actual rim. A separate `--back` implies Legendary. Without it, Legendary uses a procedural foil emblem. To upgrade an existing project, add `"scene_tier": "legendary"` to its config, optionally place `back.png`, `far.png` and `near.png` in `01_raw_layers`, and rerun prepare through verify. Keep all registration-sensitive files on the same 3:4 canvas.
- Edit the generated config for title, face protection, frame, palette and motion. For a floating whale try `"near": {"pivot_uv":[0.53,0.77],"swing_deg":3,"lift":0.022,"depth":0.13}`. Pivot is normalized from top left after cropping. Swing is 0–12 degrees twice per loop. Lift is 0–0.06 of card height once per loop. Depth is 0.055–0.16 card widths. For a hanging ornament set lift to zero and pivot at the top of its string. For fixed scenery leave swing and lift at zero.

## Inspect and deliver

Before compositing, inspect the subject alone in `03_processed/cutout_check.png` with the near prop hidden. Trace each occluded limb from joint to extremity. Check the isolated prop for missing parts too. An incomplete limb can pass technical verification and appear intact in a still. When reconstruction is needed, use the original illustration as the reference and specify the missing joint, direction and endpoint. For example, preserve the foreshortened shoe at left and continue the other bent knee to a connected shin and shoe at right. Recheck the exposed silhouette before adding the board back.

For a repair, select one provider and review the plan before adding `--execute`:

```bash
python scripts/banana3.py repair front.png --provider gflow --web --out fixed --key green --prompt "Full character without the skateboard. Complete the bent knee, shin and rear sneaker."
python scripts/banana3.py repair front.png --provider api --out fixed --prompt "Full character without the skateboard. Complete the bent knee, shin and rear sneaker."
python scripts/banana3.py repair front.png --provider vertex --out fixed --prompt "Full character without the skateboard. Complete the bent knee, shin and rear sneaker."
```

Inspect `fixed/layer_00.png` on its own. Flow also keeps the unkeyed image. Select `--key magenta` or `--key blue` for a green subject. Check scale and placement against the original before using the replacement as `--mid` or `--near`. A repair may change resolution or placement. Register it to the original full canvas first.

Run the normal matte, prepare and preview stages. Standard keeps the near layer under the rim. Legendary deepens the background, adds orbiting lights occluded by the subject, and draws the near layer with a moving shadow above the rim, clipped at the outer silhouette. Check both tilt extremes for cut edges and disconnected props. The HTML adds continuous horizontal rotation, a flip button and **F**. Pause orbit to hold a face and double-click to return to front. WebP and GIF use the front orbit. Check the interactive reverse separately from technical verification.
