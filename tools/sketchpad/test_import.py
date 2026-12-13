import copy
import json
import subprocess
import tempfile
import unittest
from pathlib import Path

import core
from cli import run
from preview import render

HERE = Path(__file__).resolve().parent
graph = dict(
    nodes=[
        dict(id="a", label="Portal", x=100, y=120),
        dict(id="b", label="LLM", x=480, y=120),
    ],
    edges=[dict(source="a", target="b", label="Send")],
)


class Conversion(unittest.TestCase):
    def test_catalog(self):
        self.assertEqual(
            json.loads(subprocess.check_output(["node", HERE / "catalog.cjs"])),
            core.CAT,
        )
        self.assertEqual(len(core.INDEX), 251)
        for uid, n in core.INDEX.items():
            self.assertEqual(core.search(n["title"])[0]["id"], uid)

    def test_rank(self):
        for term, title in [
            ("LLM", "Language model"),
            ("vector database", "Vector index"),
            ("enterprise document repository", "Document store"),
            ("human review", "Manual review"),
            ("knowledge base", "Knowledge"),
        ]:
            self.assertEqual(core.search(term)[0]["title"], title)

    def test_modes(self):
        for m in ["standardised", "faithful", "optimised"]:
            b = core.build(graph, m)["board"]
            self.assertIn("Send", render(b))
            self.assertEqual(b["nodes"][0]["x"], 0 if m == "optimised" else 100)
            if m == "faithful":
                self.assertEqual(b["nodes"][-1]["b"], "n2")
            else:
                self.assertEqual(b["nodes"][1]["k"], 14)

    def test_long(self):
        g = copy.deepcopy(graph)
        g["nodes"][0]["label"] = "A very long label for the first node"
        r = core.build(g)
        self.assertEqual(r["report"]["editor"], "blank")
        self.assertEqual(r["board"]["nodes"][0]["t"], g["nodes"][0]["label"])

    def test_invalid(self):
        for k, v in [
            ("target", "c"),
            ("target", "a"),
            ("label", "<svg>"),
            ("relation", "Bad"),
        ]:
            g = copy.deepcopy(graph)
            g["edges"][0][k] = v
            with self.assertRaises(ValueError):
                core.build(g)
        for t in [
            "flowchart LR\nA --> B --> C",
            "graph LR\nclick a",
            "flowchart LR\nA --> A",
        ]:
            with self.assertRaises(ValueError):
                core.convert(t, "mermaid")

    def test_csv(self):
        b = core.convert(
            "source,target,label,relation\nPortal,AI agent,Start,Approval", "csv"
        )["board"]
        self.assertEqual(b["edges"][0]["rel"], 4)

    def test_mermaid(self):
        for direction in ["LR", "TD"]:
            b = core.convert(
                "flowchart " + direction + "\nA[Portal] -->|Go| B[LLM]\nB --> A",
                "mermaid",
            )["board"]
            self.assertEqual(len(b["edges"]), 2)
            self.assertEqual(b["nodes"][1]["x"] == 0, direction == "TD")

    def test_excel(self):
        import openpyxl

        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "sample.xlsx"
            w = openpyxl.Workbook()
            w.active.append(["source", "target", "label"])
            w.active.append(["Portal", "LLM", "Request"])
            w.save(f)
            self.assertEqual(
                run(f, "standardised")["board"]["edges"][0]["t"], "Request"
            )
            w.active["C2"] = "=1+1"
            w.save(f)
            with self.assertRaises(ValueError):
                run(f, "standardised")

    def test_screenshot(self):
        from PIL import Image, ImageDraw, ImageFont

        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "screen.png"
            img = Image.new("RGB", (1100, 300), "white")
            draw = ImageDraw.Draw(img)
            for x, t in [(200, "Portal"), (850, "Database")]:
                draw.rounded_rectangle(
                    (x - 170, 70, x + 170, 230), radius=12, outline="black", width=3
                )
                draw.text(
                    (x, 150),
                    t,
                    anchor="mm",
                    font=ImageFont.truetype("DejaVuSans.ttf", 42),
                    fill="black",
                )
            draw.line((370, 150, 680, 150), fill="black", width=3)
            draw.polygon([(680, 150), (656, 142), (656, 158)], fill="black")
            img.save(f)
            r = run(f, "faithful")
            self.assertEqual(
                [n["t"] for n in r["board"]["nodes"] if n["kind"] != "Arrow"],
                ["Portal", "Database"],
            )
            self.assertTrue(r["report"]["review"])
            self.assertEqual(r["report"]["edges"], 1)
            self.assertEqual(
                r["source_graph"]["edges"],
                [dict(source="1", target="2", uncertain=True)],
            )
            from arrows import detect

            nodes = r["source_graph"]["nodes"]
            self.assertEqual(
                detect(img.transpose(Image.Transpose.FLIP_LEFT_RIGHT), nodes)[0][
                    "source"
                ],
                "2",
            )
            self.assertEqual(
                detect(
                    img.transpose(Image.Transpose.TRANSPOSE),
                    [dict(id=n["id"], x=n["y"], y=n["x"]) for n in nodes],
                )[0]["target"],
                "2",
            )
            draw.rectangle((371, 130, 679, 170), fill="white")
            self.assertEqual(detect(img, nodes), [])
            draw.line((370, 150, 680, 150), fill="black", width=3)
            self.assertEqual(detect(img, nodes), [])


if __name__ == "__main__":
    unittest.main()
