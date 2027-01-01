"""Cuts the engine recording into js/diesel.js: python3 tools/make_engine.py diesel.wav   (needs ffmpeg)
The recording is "Diesel engine starting, revving and stopping" by chlund, Freesound 500193, CC0 (public domain).
The loop is saved with 0.1 s spare at both ends, because some phones add a little silence when they unpack a sound;
js/engine.js cuts that off and joins the ends."""
import base64,json,pathlib,subprocess,sys
CLIPS={'engine_start':(.95,4.3),'engine_loop':(4.7,10.3),'engine_stop':(16.2,17.3)}
out={}
for name,(a,b) in CLIPS.items():
    r=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,volume=1.5dB','-ac','1','-ar','44100','-b:a','128k','-f','mp3','-'],capture_output=True)
    if r.returncode or not r.stdout:sys.exit(r.stderr.decode())
    out[name]={'src':'data:audio/mpeg;base64,'+base64.b64encode(r.stdout).decode()};print(name,f'{b-a:.2f} s,',len(r.stdout)//1024,'KB')
(pathlib.Path(__file__).parent.parent/'js/diesel.js').write_text('// The engine, cut from a recording by chlund (Freesound 500193, CC0) by tools/make_engine.py\nObject.assign(window.SOUNDS,'+json.dumps(out,indent=0)+');\n')
