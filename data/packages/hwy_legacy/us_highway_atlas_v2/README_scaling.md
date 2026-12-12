`scale = fontSize / 36` keeps v1 visual size.
Solid cap height is 35 (upper) / 34 (digits).
Baseline in uv is offset from top of glyph image to SOLID baseline (thresh 0.5).
Draw `y = baselineY - baseline * scale`, draw `h = glyph_h * scale`.
