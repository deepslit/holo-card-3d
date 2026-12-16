"""Local import and animation invariants. No Flow account required."""
import json
import math
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from import_banana3 import import_layers
from prepare_assets import near_settings
from render_card import near_uv


class SceneTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.card = self.root / "card"
        self.bg = self.root / "bg.png"
        Image.new("RGB", (60, 100), "navy").save(self.bg)
        self.layers = []
        for i in range(4):
            layer = Image.new("RGBA", (60, 100))
            layer.putpixel((18, 30), (i, 100, 255, 255))
            self.layers.append(self.root / f"{i}.png")
            layer.save(self.layers[-1])

    def test_aligned_crop_layer_order_and_reimport(self):
        mid, top, far, near = self.layers
        import_layers(self.card, self.bg, [mid, top], near, far=far, crop=0.5, legendary=True)
        for name, index in (("mid", 1), ("far", 2), ("near", 3)):
            with Image.open(self.card / "01_raw_layers" / f"{name}.png") as im:
                self.assertEqual(im.size, (60, 80))
                self.assertEqual(im.getpixel((18, 20)), (index, 100, 255, 255))
        cfg = self.card / "card_config.json"
        self.assertEqual(json.loads(cfg.read_text())["scene_tier"], "legendary")
        with self.assertRaises(ValueError):
            import_layers(self.card, self.bg, [mid], crop=0.5)
        self.assertEqual(json.loads(cfg.read_text())["scene_tier"], "legendary")

    def test_bad_inputs_leave_no_card(self):
        mid, opaque, small, blank = self.layers
        Image.new("RGB", (60, 100)).save(opaque)
        Image.new("RGBA", (42, 50)).save(small)
        Image.new("RGBA", (60, 100)).save(blank)
        for args in ({}, {"crop": 0.5, "near": mid}, {"crop": -1},
                     {"crop": 0.5, "far": small}, {"crop": 0.5, "near": opaque},
                     {"crop": 0.5, "near": blank}):
            with self.subTest(args=args), self.assertRaises(ValueError):
                import_layers(self.card, self.bg, [mid], **args)
        self.assertFalse(self.card.exists())

    def test_periodic_motion_and_anchor(self):
        pivot = (0.73, 0.10)
        settings = near_settings({"pivot_uv": pivot, "swing_deg": 6})
        self.assertEqual(near_uv(*pivot, settings, 0.75), pivot)
        self.assertGreater(near_uv(0.73, 0.4, settings, math.pi / 4)[0], 0.73)
        settings["lift"] = 0.025
        for phase in (0, 0.5, 2.8):
            a = near_uv(0.68, 0.5, settings, phase)
            b = near_uv(0.68, 0.5, settings, phase + math.tau)
            for x, y in zip(a, b):
                self.assertAlmostEqual(x, y)
        for invalid in ({"depth": 0.9}, {"lift": -0.3}, {"pivot_uv": [1.2, 0]}):
            with self.assertRaises(ValueError):
                near_settings(invalid)
