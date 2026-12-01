"""Compose the original NEXUS OS sound set. Run with the Python standard library."""
from array import array
from math import exp, pi, sin
from pathlib import Path
import wave

ROOT = Path(__file__).resolve().parents[1] / 'public/assets/audio'
RATE = 16000


def render(name, duration, voices, loop=False):
    samples = array('h')
    for i in range(int(duration * RATE)):
        t = i / RATE
        level = 0
        for start, hz, gain, decay in voices:
            age = t - start
            if age < 0:
                continue
            envelope = (1 - exp(-age * 55)) * exp(-age / decay)
            tone = sin(2 * pi * hz * age) + 0.13 * sin(2 * pi * hz * 2 * age)
            level += gain * envelope * tone
        if loop:
            level += 0.035 * sin(2 * pi * 44 * t) * (0.6 + 0.4 * sin(2 * pi * t / duration))
        level *= min(1, t / 0.02, (duration - t) / (1 if loop else 0.12))
        samples.append(int(max(-1, min(1, level)) * 32767))
    ROOT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(ROOT / (name + '.wav')), 'wb') as file:
        file.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        file.writeframes(samples.tobytes())


if __name__ == '__main__':
    render('night-shift', 14, [(0, 110, .13, 3), (1.8, 164.81, .08, 3), (4.3, 130.81, .1, 4), (7.1, 196, .055, 3), (9.5, 146.83, .1, 2.5)], True)
    render('click', .13, [(0, 380, .15, .025)])
    render('pin', .46, [(0, 440, .16, .08), (.09, 659.26, .12, .1)])
    render('solve', 1.1, [(0, 329.63, .16, .18), (.17, 493.88, .15, .2), (.34, 659.26, .12, .27)])
    render('chapter', 1.7, [(0, 130.81, .19, .55), (.3, 196, .14, .42), (.6, 293.66, .12, .5)])
    render('ending', 3.1, [(0, 130.81, .18, .72), (.45, 196, .15, .7), (.9, 246.94, .12, .9), (1.6, 293.66, .12, .8)])
    render('alert', .47, [(0, 220, .12, .08), (.18, 185, .1, .1)])
