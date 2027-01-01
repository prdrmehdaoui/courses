import json,sys,os,subprocess,numpy as np,difflib
sys.path.insert(0,'/tmp/voix'); from voix import *; from norme import *; from faster_whisper import WhisperModel
import scipy.signal as sg
sid,nom,vit=int(sys.argv[1]),sys.argv[2],float(sys.argv[3]); O=f'/tmp/voix/sortie/{nom}'; os.makedirs(O,exist_ok=True)
T=json.load(open('/tmp/voix/textes.json')); t=moteur(1); w=WhisperModel('/tmp/voix/whisper',compute_type='int8',cpu_threads=1)
log=open(f'/tmp/voix/{nom}.log','a'); tot=0
def energie(y,sr):
    n=sr//100; return np.sqrt(np.array([(y[i:i+n]**2).mean() for i in range(0,len(y)-n,n)])+1e-12),n
for k in T:
    for i,e in enumerate(T[k]):
        f=f'{O}/{k}-{i}.mp3'
        if os.path.exists(f): continue
        q=parler(e[1]); best=(-1,None,'')
        for essai in range(4):
            a=dire(t,q,sid,vit*(1 if essai<2 else .93),10+2*essai); y=np.array(a.samples,dtype='f4'); sr=a.sample_rate
            seg,_=w.transcribe(sg.resample_poly(y,160,441).astype('f4'),language='fr',beam_size=1,condition_on_previous_text=False); h=''.join(x.text for x in seg)
            r=difflib.SequenceMatcher(None,comparer(e[1]),comparer(h),autojunk=False).ratio()
            if r>best[0]: best=(r,y,h)
            if r>=.955: break
        r,y,h=best; E,n=energie(y,sr); on=np.where(E>.012)[0]; a0=max(0,on[0]*n-int(.05*sr)); z=min(len(y),on[-1]*n+int(.16*sr)); y=y[a0:z]
        E,_=energie(y,sr); y=y*(.115/np.sqrt((E[E>.02]**2).mean()))
        p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af','alimiter=limit=0.89:level=false,afade=t=in:d=0.02','-ar','32000','-b:a','48k',f],input=y.astype('<f4').tobytes()); assert p.returncode==0
        tot+=len(y)/sr; print(json.dumps([round(r,3),k,i,round(len(y)/sr,2),essai+1,e[1],h],ensure_ascii=False),file=log,flush=True)
print('FIN',round(tot),file=log,flush=True)
