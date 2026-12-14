# QA still times per CLAUDE.md: start (+0.05), middle, end (-0.05), action beats, and ~1 s steps in shots > 2.5 s
import sys
T0 = [0, 2.22, 4.15, 6.35, 8.55, 10.15, 11.45, 13.55, 15.55, 17.55, 19.25, 21.35, 23.55, 26.55, 28.6, 30.55]; END = 33.4
BEATS = [1.8, 2.1, 3.7, 4.65, 5.6, 7.5, 9.1, 9.5, 10.5, 10.7, 17.9, 21.7, 26.9, 29.4, 30.2]
ts = set()
for i, a in enumerate(T0):
    b = T0[i + 1] if i + 1 < len(T0) else END
    ts |= {round(a + 0.05, 2), round((a + b) / 2, 2), round(b - 0.05, 2)}
    if b - a > 2.5:
        k = a + 1.0
        while k < b - 0.3: ts.add(round(k, 2)); k += 1.0
ts |= set(BEATS)
sec = sys.argv[1] if len(sys.argv) > 1 else 'all'
lo, hi = {'a': (0, 11.45), 'b': (11.45, 23.55), 'c': (23.55, 40), 'all': (0, 40)}[sec]
print(' '.join(f'{t:g}' for t in sorted(ts) if lo <= t < hi))
