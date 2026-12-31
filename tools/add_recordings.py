"""Puts voice lines and short recorded sounds into the game: python3 tools/add_recordings.py FOLDER [OUTPUT]
File names are the names in AUDIO_FILES.md (voice_start.m4a, horn.wav ...); any format ffmpeg can read. Needs ffmpeg.
Silence at both ends is cut, loudness is evened out, and all files in FOLDER are written to js/recordings.js.
Loops (engine, gravel ...) also need their ends joined, which this does not do."""
import base64,json,pathlib,re,subprocess,sys
NAME=re.compile(r'(voice_(start|edge|khai|ledge|wall|hot|fading|pass|bay|back|nose|walk|done)(_\d+)?|horn|(rock_fall|bushes_rustle|stone_ping|chassis_creak|impact_big|impact_small|glass)_\d+|engine_(start|stop))$')
TRIM='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
folder=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else pathlib.Path(__file__).parent.parent/'js/recordings.js'
sounds={}
for f in sorted(folder.iterdir()):
    if not NAME.match(f.stem):print('skipped, not a known name:',f.name);continue
    level='-16' if f.stem.startswith('voice_') else '-18'
    r=subprocess.run(['ffmpeg','-v','error','-i',str(f),'-vn','-af',f'highpass=f=70,{TRIM},areverse,{TRIM},areverse,loudnorm=I={level}:TP=-1.5','-ac','1','-ar','24000','-b:a','64k','-f','mp3','-'],capture_output=True)
    if r.returncode or not r.stdout:sys.exit(f'could not read {f.name}: {r.stderr.decode()}')
    sounds[f.stem]={'src':'data:audio/mpeg;base64,'+base64.b64encode(r.stdout).decode()};print(f'{f.stem}: {len(r.stdout)//1024} KB')
out.write_text('// Recorded sounds, written by tools/add_recordings.py\nwindow.SOUNDS='+json.dumps(sounds,indent=0)+';\n');print(len(sounds),'sounds written to',out)
