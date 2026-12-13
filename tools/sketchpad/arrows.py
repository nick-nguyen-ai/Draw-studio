"""Suggest straight links between adjacent OCR centres. Never infer semantic labels."""


def detect(image, nodes):
    if len(nodes) > 80:
        return []
    px = image.convert("L").load()
    width, height = image.size
    edges = []
    for axis, other in [("x", "y"), ("y", "x")]:
        for a in nodes:
            candidates = [
                b
                for b in nodes
                if b[axis] - a[axis] > 100 and abs(b[other] - a[other]) <= 12
            ]
            if not candidates:
                continue
            b = min(candidates, key=lambda n: n[axis])
            mid = (a[other] + b[other]) // 2

            def dark(i, j):
                x, y = (i, j) if axis == "x" else (j, i)
                return 0 <= x < width and 0 <= y < height and px[x, y] < 115

            left, right = a[axis], b[axis]
            centre = (left + right) // 2

            def thickness(i):
                return sum(dark(i, j) for j in range(mid - 16, mid + 17))

            # Require a continuous shaft through the gap and an asymmetric triangular head.
            rows = [
                j
                for j in range(mid - 7, mid + 8)
                if all(dark(i, j) for i in range(centre - 14, centre + 15))
            ]
            if not rows or len(rows) > 6:
                continue
            j = rows[len(rows) // 2]
            start = end = centre
            while start > left + 20 and dark(start - 1, j):
                start -= 1
            while end < right - 20 and dark(end + 1, j):
                end += 1
            if end - start < 50:
                continue
            span = {i: thickness(i) for i in range(start + 1, end)}
            if span[centre] > 6:
                continue

            def head(tip, step):
                values = [
                    span[tip + step * i] for i in range(1, min(36, (end - start) // 2))
                ]
                while values and values[0] > 29:
                    values.pop(0)
                peaks = [
                    (i, v) for i, v in enumerate(values) if len(rows) + 4 <= v <= 29
                ]
                if len(peaks) < 4:
                    return False
                i, v = max(peaks, key=lambda it: it[1])
                return (
                    i >= 4 and v >= values[0] + 3 and min(values[i:]) <= len(rows) + 2
                )

            forward, reverse = head(end, -1), head(start, 1)
            if forward == reverse:
                continue
            src, dst = (a, b) if forward else (b, a)
            edges.append(dict(source=src["id"], target=dst["id"], uncertain=True))
    return edges
