"""Offline contract checks for both optional Nano Banana 3 providers."""
import base64
from contextlib import redirect_stdout, redirect_stderr
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import banana3
from import_banana3 import assign_roles, import_layers


def part(image):
    data = io.BytesIO()
    image.save(data, format="PNG")
    return {"type": "image", "data": base64.b64encode(data.getvalue()).decode()}


class Providers(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.source = self.root / "front image.png"
        self.out = self.root / "split"
        self.bg = Image.new("RGB", (60, 80), "navy")
        self.bg.save(self.source)
        self.mid = Image.new("RGBA", self.bg.size)
        self.mid.paste("red", (10, 10, 28, 60))
        self.near = Image.new("RGBA", self.bg.size)
        self.near.paste("white", (3, 43, 21, 56))
        self.log = io.StringIO()
        for ctx in (redirect_stdout(self.log), redirect_stderr(self.log),
                    patch.dict(os.environ, {"GEMINI_API_KEY": "test-secret"})):
            ctx.__enter__()
            self.addCleanup(ctx.__exit__, None, None, None)
        self.opener = self.mock("banana3.urllib.request.build_opener").return_value.open
        self.cli = self.mock("banana3.subprocess.run")
        self.mock("banana3.shutil.which").return_value = "gflow"

    def mock(self, target):
        p = patch(target)
        self.addCleanup(p.stop)
        return p.start()

    def invoke(self, provider, *options, task="split", execute=True):
        banana3.main([task, str(self.source), "--provider", provider, "--out", str(self.out),
                      *options, *(["--execute"] if execute else [])])

    def response(self, *images):
        steps = [{"type": "user_input", "content": [part(self.bg)]}]
        for im in images:
            steps.append({"type": "model_output", "content": [{"type": "text"}, part(im)]})
        self.opener.return_value = io.BytesIO(json.dumps({"steps": steps}).encode())

    def test_preview_only(self):
        for provider in ("api", "gflow", "vertex"):
            self.invoke(provider, execute=False)
        self.opener.assert_not_called()
        self.cli.assert_not_called()
        self.assertFalse(self.out.exists())
        self.assertNotIn("test-secret", self.log.getvalue())

    def test_api_split_to_card(self):
        self.response(self.bg, self.mid, self.near)
        self.invoke("api")
        req = self.opener.call_args.args[0]
        self.assertEqual(req.full_url, banana3.API)
        self.assertEqual(req.get_header("X-goog-api-key"), "test-secret")
        data = json.loads(req.data)
        self.assertEqual(data["model"], "gemini-nano-banana-3")
        self.assertFalse(data["store"])
        self.assertNotIn("background", data["response_format"])
        self.assertEqual(data["input"][0]["mime_type"], "image/png")
        self.assertTrue((self.out / "preview.jpg").is_file())
        card = self.root / "card"
        import_layers(card, **assign_roles(self.out, ["bg", "mid", "near"]))
        with Image.open(card / "01_raw_layers/mid.png") as image:
            self.assertEqual(image.tobytes(), self.mid.tobytes())
        for bad in (["bg", "mid"], ["bg", "far", "near"], ["bg", "bg", "mid"]):
            with self.assertRaises(ValueError):
                assign_roles(self.out, bad)
        with self.assertRaises(SystemExit):
            self.invoke("api")
        self.opener.assert_called_once()

    def test_api_repair(self):
        self.response(self.mid)
        self.invoke("api", "--prompt", "Restore both shoes", task="repair")
        data = json.loads(self.opener.call_args.args[0].data)
        self.assertEqual(data["response_format"]["background"], "transparent")
        self.assertEqual(len(banana3.layer_paths(self.out)), 1)

    def test_vertex_split_and_credentials(self):
        parts = [{"text": "Layers"}, {"thought": True, "inlineData": part(self.bg)}]
        for im in (self.bg, self.mid, self.near):
            parts.append({"inlineData": {"mimeType": "image/png", "data": part(im)["data"]}})
        self.opener.return_value = io.BytesIO(json.dumps(
            {"candidates": [{"content": {"parts": parts}}]}).encode())
        with patch.dict(os.environ, {"GCP_API_KEY": "cloud-test-key"}):
            self.invoke("vertex", "--size", "1K")
        req = self.opener.call_args.args[0]
        self.assertEqual(req.full_url, banana3.VERTEX)
        self.assertEqual(req.get_header("X-goog-api-key"), "cloud-test-key")
        self.assertNotIn("cloud-test-key", self.log.getvalue())
        self.assertNotIn(b"cloud-test-key", req.data)
        config = json.loads(req.data)["generationConfig"]["imageConfig"]
        self.assertEqual(config["imageSize"], "1K")
        self.assertNotIn("background", config)
        self.assertEqual(len(banana3.layer_paths(self.out)), 3)

    def test_vertex_does_not_borrow_developer_key(self):
        with patch.dict(os.environ, {"GEMINI_API_KEY": "developer-only"}, clear=True):
            with self.assertRaises(SystemExit):
                self.invoke("vertex")
        self.opener.assert_not_called()
        self.assertFalse(self.out.exists())

    def test_vertex_repair(self):
        blob = {"mimeType": "image/png", "data": part(self.mid)["data"]}
        self.opener.return_value = io.BytesIO(json.dumps(
            {"candidates": [{"content": {"parts": [{"inlineData": blob}]}}]}).encode())
        with patch.dict(os.environ, {"GCP_API_KEY": "cloud-test-key"}):
            self.invoke("vertex", "--prompt", "Entire whale", task="repair")
        fmt = json.loads(self.opener.call_args.args[0].data)["generationConfig"]["imageConfig"]
        self.assertEqual(fmt["background"], "TRANSPARENT")
        self.assertEqual(fmt["imageSize"], "2K")

    def test_api_quota_does_not_resubmit(self):
        self.opener.side_effect = HTTPError(banana3.API, 429, "quota", {}, None)
        with self.assertRaises(SystemExit):
            self.invoke("api")
        self.opener.assert_called_once()
        self.cli.assert_not_called()
        self.assertNotIn("test-secret", self.log.getvalue())

    def test_bad_alpha_and_canvas(self):
        self.response(self.bg, self.bg, Image.new("RGBA", (15, 20)))
        with self.assertRaises(SystemExit):
            self.invoke("api")
        self.assertIn("true alpha", self.log.getvalue())
        self.assertIn("canvas", self.log.getvalue())
        self.assertTrue((self.out / "preview.jpg").exists())

    def test_gflow_split_respects_config(self):
        def split(cmd, **kwargs):
            self.bg.save(self.out / "layer_00_background.jpg")
            self.mid.save(self.out / "layer_01_fg1.png")
            self.near.save(self.out / "layer_02_fg2.png")
            return subprocess.CompletedProcess(cmd, 0)
        self.cli.side_effect = split
        with patch.dict(os.environ, {"GFLOW_CLI_TRANSPORT": "direct_http"}):
            self.invoke("gflow", "--project", "demo")
        cmd = self.cli.call_args.args[0]
        self.assertEqual(cmd[1:4], ["image", "layers", str(self.source)])
        env = self.cli.call_args.kwargs["env"]
        self.assertEqual(env["GFLOW_CLI_TRANSPORT"], "direct_http")
        self.assertNotIn("GEMINI_API_KEY", env)
        self.assertNotIn("GCP_API_KEY", env)
        self.assertNotIn("--transport", cmd)
        self.assertEqual(len(assign_roles(self.out, ["bg", "mid", "mid"])["mid"]), 2)

    def test_gflow_web_repair(self):
        def repair(cmd, **kwargs):
            img = Image.new("RGB", (60, 80), "#00ff00")
            img.paste("red", (10, 10, 50, 70))
            img.save(cmd[cmd.index("--out-file")+1], quality=98)
            return subprocess.CompletedProcess(cmd, 0)
        self.cli.side_effect = repair
        with patch.dict(os.environ, {"GFLOW_CLI_TRANSPORT": "direct_http"}):
            self.invoke("gflow", "--prompt", "The whole prop", "--web", task="repair")
            self.assertEqual(os.environ["GFLOW_CLI_TRANSPORT"], "direct_http")
        self.assertIn("nano3", self.cli.call_args.args[0])
        self.assertEqual(self.cli.call_args.kwargs["env"]["GFLOW_CLI_TRANSPORT"], "ui_automation")
        with Image.open(self.out / "layer_00.png") as im:
            self.assertEqual(im.getchannel("A").getextrema(), (0, 255))

    def test_missing_credentials_and_bad_options(self):
        with patch.dict(os.environ, {}, clear=True):
            for opts in ([], ["--web"], ["--count", "7"]):
                with self.assertRaises(SystemExit):
                    self.invoke("api", *opts)
        self.assertFalse(self.out.exists())
        self.opener.assert_not_called()
