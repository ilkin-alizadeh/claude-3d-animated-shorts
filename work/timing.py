# Word timings for the voiceover from silence-detected speech segments (no ASR reachable):
# each line = one or more measured speech spans; words are spread over a span by syllable-ish weight.
import json, re
SEG = [  # (text, [(start, end), ...]) measured with ffmpeg silencedetect (-30/-38 dB)
 ("You walk into a doctor's office.", [(0.11, 1.74)]),
 ('"I\'m here to prove I\'m dead."', [(2.32, 3.71)]),
 ("You're breathing.", [(4.28, 4.85)]),
 ("You're talking.", [(5.31, 5.88)]),
 ("You're certain your brain died.", [(6.43, 8.10)]),
 ("So you stop eating.", [(8.64, 9.77)]),
 ("Stop sleeping.", [(10.24, 10.97)]),
 ("You spend your days in a cemetery,", [(11.55, 13.27)]),
 ("the closest place to death.", [(13.69, 14.96)]),
 ("Police have to walk you home.", [(15.65, 17.12)]),
 ("Doctors scan your brain.", [(17.68, 18.93)]),
 ("It looks like a patient in a coma.", [(19.46, 20.95)]),
 ("One scientist says he's never seen anyone", [(21.51, 23.45)]),
 ("walking around with a scan this abnormal.", [(23.60, 26.22)]),
 ("The feeling was real.", [(26.90, 28.17)]),
 ("Your brain had gone quiet.", [(28.74, 30.09)]),
 ("And it convinced you the silence was death.", [(30.68, 33.07)]),
]
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()); n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith('e') and n > 1 and not w.endswith('le'): n -= 1
    return max(1, n) + len(w) * 0.08
words, lines = [], []
for text, spans in SEG:
    ws = text.split(); a, b = spans[0][0], spans[-1][1]
    wt = [syl(w) for w in ws]; tot = sum(wt); t = a
    for w, k in zip(ws, wt):
        d = (b - a) * k / tot; words.append({'w': w, 'start': round(t, 3), 'end': round(t + d - 0.02, 3)}); t += d
    lines.append({'text': text, 'start': a, 'end': b})
json.dump(words, open('words.json', 'w'), indent=0); json.dump(lines, open('lines.json', 'w'), indent=0)
print(len(words), 'words', len(lines), 'lines')
