"""Rebuild the fictional listening-desk reels with FFmpeg's offline Flite voices.

This is an optional offline authoring tool. The player uses only the exported MP3s.
"""

from array import array
import json
import math
from pathlib import Path
import random
import shutil
import subprocess
import tempfile
import wave


ROOT = Path(__file__).resolve().parents[3]
RATE = 22050

# Each event is scheduled against the fictional recorder's clock. The captions
# describe the audible information, including the interruptions shared by Tape 19.
REELS = {
    'c01a16': (
        [(0, 'Don’t come home.'), (2.3, 'I’m there.'), (4.1, '[Two taps. Heavy rain.]')],
        [(0, 'water', 6.8), (.4, 'low', "Don't come home."), (2.3, 'low', "I'm there."), (4.1, 'knock', 170), (4.55, 'knock', 155)],
    ),
    'c02a20': (
        [(0, 'Sasi: I know nothing about this.'), (3, 'Sasi: He still owes me for two chayas. The second one was full.'), (8, '[Two taps on a glass. A chair scrapes.]'), (10.1, 'Background voice: Chetta, where’s the bus token?')],
        [(0, 'water', 13.5), (.2, 'voice', 'I know nothing about this.'), (3.1, 'voice', 'He still owes me for two cups of tea. The second one was full.'), (8, 'knock', 460), (8.35, 'knock', 435), (8.9, 'paper', .9), (10.1, 'low', 'Chetta, where is the bus token?')],
    ),
    'c06a16': (
        [(0, 'ORION: Independent witness.'), (2.7, 'Reconstructed investigator: The paper border still says seventeen.'), (6.6, '[Two taps.]')],
        [(.1, 'playback', 'Independent witness.'), (2.8, 'low', 'The paper border still says seventeen.'), (6.6, 'knock', 170), (7.05, 'knock', 155)],
    ),
    'archivist-cassette': (
        [(0, '[Tape hiss.]'), (1.4, 'Don’t come home.'), (4, 'I’m there.'), (5.8, '[Two taps. Tape stops.]')],
        [(0, 'static', 7.3), (1.4, 'voice', "Don't come home."), (4, 'voice', "I'm there."), (5.8, 'knock', 170), (6.25, 'knock', 155)],
    ),
    'line-check': (
        [(0, 'Reading room to archive desk.'), (2.2, 'The rain has stopped.'), (4.4, 'I am returning the spare key to its hook.'), (8.2, 'End of line check.')],
        [(0.15, 'voice', 'Reading room to archive desk.'), (2.3, 'voice', 'The rain has stopped.'), (4.5, 'voice', 'I am returning the spare key to its hook.'), (8.3, 'voice', 'End of line check.')],
    ),
    'c02a07': (
        [(0, "I've passed under the iron fish."), (3, 'Four green tiles missing from its tail.'), (6, '[Two ferry chimes under an awning.]'), (9, "I'll get back to Lower Junction on foot. Don't wait on the platform.")],
        [(0.12, 'low', "I've passed under the iron fish."), (3, 'low', 'Four green tiles missing from its tail.'), (6, 'bell', 540), (7.3, 'bell', 540), (9, 'low', "I'll get back to Lower Junction on foot. Don't wait on the platform.")],
    ),
    'c06a03': (
        [(2, 'First bell. A tray touches wood.'), (11, 'Second bell. Clerk: “Cup received.”'), (14, 'Two taps from the tray. Running water stops.'), (23, 'Third bell. The door opens.')],
        [(0, 'water', 14.1), (2, 'bell', 760), (2.8, 'knock', 150), (11, 'bell', 760), (11.8, 'voice', 'Cup received.'), (14, 'knock', 520), (14.3, 'knock', 510), (23, 'bell', 760), (23.9, 'door', .9)],
    ),
    'c09a11': (
        [(0, 'What should the printed copy keep?'), (4, 'Keep the [dropout] in the account.'), (9, 'What comes off the public copy?'), (12, '[Dropout] comes off. They did not volunteer to be found.')],
        [(0.1, 'voice', 'What should the printed copy keep?'), (4, 'low', 'Keep the'), (4.8, 'static', .7), (5.6, 'low', 'in the account.'), (9, 'voice', 'What comes off the public copy?'), (12, 'static', 1.2), (13.3, 'low', 'comes off. They did not volunteer to be found.')],
    ),
    'c09a12': (
        [(0, '[Paper movement.]'), (4, '… correction …'), (9, '[Dropout.]'), (12, 'Their address …'), (16, '[Two people move away from the table.]')],
        [(0.1, 'paper', 1.9), (4.8, 'low', 'correction'), (9, 'static', 1.9), (12.05, 'low', 'Their address'), (16, 'knock', 180), (16.23, 'knock', 120), (16.8, 'knock', 118), (17.15, 'knock', 95)],
    ),
    'c09a18': (
        [(0, 'Fathima, if this reached you, it is after the withdrawal.'), (4.3, 'I have a room with a window. I am alive.'), (8.2, 'The torn card I sent with this cuts through a streetlamp. I kept the piece with the railing.'), (15.8, 'No address, please. Tell Anu the pencil rolled under the table again.')],
        [(0.12, 'low', 'Fathima, if this reached you, it is after the withdrawal.'), (4.3, 'low', 'I have a room with a window. I am alive.'), (8.2, 'low', 'The torn card I sent with this cuts through a streetlamp. I kept the piece with the railing.'), (15.8, 'low', 'No address, please. Tell Anu the pencil rolled under the table again.')],
    ),
    'c10a09': (
        [(0, 'Examiner: What are you hoping to get from today?'), (3, 'Anu: My own description of the day, even the parts Nikhil remembers differently.'), (8.7, 'Examiner: Would you endorse a product?'), (11.4, 'Anu: No. That is not why I came.')],
        [(0.1, 'low', 'What are you hoping to get from today?'), (3, 'voice', 'My own description of the day, even the parts Nikhil remembers differently.'), (8.7, 'low', 'Would you endorse a product?'), (11.4, 'voice', 'No. That is not why I came.')],
    ),
    'c10a11': (
        [(0, 'The railing was cold enough that I took my hand away.'), (4.1, 'If you ask me what time we were there, I can tell you the colour of my sleeve, not the hour.')],
        [(0.1, 'voice', 'The railing was cold enough that I took my hand away.'), (4.1, 'voice', 'If you ask me what time we were there, I can tell you the colour of my sleeve, not the hour.')],
    ),
    'c11a06': (
        [(2, 'Volunteer: I put the letter in a green envelope.'), (12, 'Playback: I put the letter in a grey envelope.'), (19, 'Meera: Which word should we keep?'), (22, 'Volunteer: Green. I am correcting the machine. Keep the old reading beside it in case someone asks.')],
        [(2, 'low', 'I put the letter in a green envelope.'), (12, 'playback', 'I put the letter in a grey envelope.'), (19, 'voice', 'Which word should we keep?'), (22, 'low', 'Green. I am correcting the machine. Keep the old reading beside it in case someone asks.')],
    ),
}

def speech_samples(path, kind):
    with wave.open(str(path), 'rb') as source:
        if source.getsampwidth() != 2 or source.getnchannels() != 1:
            raise ValueError('Expected mono, signed 16-bit PCM from the local voice.')
        voice_rate = source.getframerate()
        pcm = array('h', source.readframes(source.getnframes()))
    ratio = voice_rate / RATE * {'low': .99, 'voice': 1.02, 'playback': 1.08}[kind]
    result = []
    for index in range(int((len(pcm)-1)/ratio)):
        offset = int(index*ratio)
        sample = pcm[offset] / 32768
        if kind == 'playback':
            sample = round(sample*42)/42 * (.9+.1*math.sin(index*56/RATE))
        result.append(sample * .84)
    return result


def sound(kind, value, rng):
    duration = {'bell':1.7, 'knock':.18}.get(kind, value)
    signal = []
    smooth = 0
    for i in range(int(RATE*duration)):
        t=i/RATE
        if kind == 'bell':
            sample = .19 * math.exp(-3.8*t) * (math.sin(2*math.pi*value*t)+.4*math.sin(2*math.pi*value*2.73*t))
        elif kind == 'knock':
            sample = math.exp(-39*t)*(.19*math.sin(2*math.pi*value*t)+.12*rng.uniform(-1,1))
        else:
            smooth=.84*smooth+.16*rng.uniform(-1,1)
            edge=min(1,t*20,(duration-t)*20)
            level = {'water':.06,'static':.2,'paper':.23,'door':.2}[kind]
            envelope=.4+.6*abs(math.sin(t*(15 if kind in ('door','paper') else 2.7)))
            sample=smooth*edge*level*envelope
        signal.append(sample)
    return signal


def main():
    ffmpeg=shutil.which('ffmpeg')
    if not ffmpeg:
        raise SystemExit('Rebuilding requires FFmpeg with its Flite audio source.')
    output=ROOT/'public'/'assets'/'apps'/'voice'
    output.mkdir(parents=True,exist_ok=True)
    manifest={}
    with tempfile.TemporaryDirectory(prefix='escape-recordings-') as temp:
        work=Path(temp)
        pieces={(kind,words):f'part-{index}.wav' for index,(kind,words) in enumerate(dict.fromkeys((kind,words) for _,events in REELS.values() for _,kind,words in events if kind in ('low','voice','playback')))}
        for (kind,words),name in pieces.items():
            textfile=Path(name).with_suffix('.txt')
            (work/textfile).write_text(words,encoding='utf-8')
            voice={'low':'rms','voice':'slt','playback':'kal'}[kind]
            subprocess.run([ffmpeg,'-nostdin','-hide_banner','-loglevel','error','-y','-f','lavfi','-i',f'flite=voice={voice}:textfile={textfile}','-ar',str(RATE),'-ac','1','-c:a','pcm_s16le',name],cwd=work,check=True)
        for name,(captions,events) in REELS.items():
            rng=random.Random(name)
            mix=array('f')
            for start,kind,value in events:
                clip=speech_samples(work/pieces[(kind,value)],kind) if kind in ('voice','low','playback') else sound(kind,value,rng)
                offset=int(start*RATE)
                need=offset+len(clip)+int(.33*RATE)-len(mix)
                if need>0: mix.extend(array('f',[0])*need)
                for i,sample in enumerate(clip): mix[offset+i]+=sample
            pcm=array('h',(int(max(-1,min(1,v))*30500) for v in mix))
            wav=work/f'{name}.wav'
            with wave.open(str(wav),'wb') as w:
                w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(pcm.tobytes())
            file=output/f'{name}.mp3'
            subprocess.run([ffmpeg,'-nostdin','-hide_banner','-loglevel','error','-y','-i',str(wav),'-map_metadata','-1','-codec:a','libmp3lame','-b:a','48k',str(file)],check=True)
            block=max(1,len(mix)//84)
            wave_values=[max(3,min(100,round(math.sqrt(sum(x*x for x in mix[i:i+block])/block)*550))) for i in range(0,len(mix),block)][:84]
            manifest[name]={'url':f'/assets/apps/voice/{name}.mp3','duration':round(len(mix)/RATE,2),'wave':wave_values,'starts':[s for s,_ in captions],'captions':[t for _,t in captions]}
    (ROOT/'components'/'apps'/'audio-index.ts').write_text('export interface Reel { url:string; duration:number; wave:number[]; starts:number[]; captions:string[] }\nexport const recordings: Record<string, Reel> = '+json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'Exported {len(manifest)} authored recordings.')


if __name__=='__main__':
    main()
