"""Bruitages originaux en une prise stéréo : air, choc sourd, déclic sec."""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io.wavfile import write
sr=44100
rng=np.random.default_rng(8142)
t=np.arange(round(sr*1.52))/sr
def bruit(lo,hi):
    s=signal.butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos')
    v=signal.sosfilt(s,rng.standard_normal(len(t)))
    return v/v.std()
def env(debut,attaque,queue):
    u=np.maximum(0,t-debut)
    return (1-np.exp(-u/attaque))*np.exp(-u/queue)
v=np.zeros((len(t),2))
droite=np.clip(.85-1.6*t,.17,.85)
for f,a,b,c in [(160,.20,.14,.085),(620,.16,.265,.074),(2240,.072,.317,.052)]:
    souffle=bruit(f,2*f)*np.exp(-((t-b)/c)**2)*a
    v[:,1]+=souffle*np.sqrt(droite)
    v[:,0]+=np.roll(souffle,10)*np.sqrt(1-droite)
u=np.maximum(0,t-.395)
choc=.76*np.sin(2*np.pi*(50*u+3.1*(1-np.exp(-u*34))))*env(.395,.002,.131)
choc+=bruit(73,240)*.36*env(.395,.003,.106)+bruit(190,1070)*.20*env(.395,.001,.05)
for ch in range(2):
    v[:,ch]+=choc+bruit(94,306)*.087*env(.429,.018,.22)
    for at,f in [(.381,1400),(.408,2700),(.493,1850)]:
        v[:,ch]+=.125*bruit(f,2*f)*env(at,.00055,.009)
    for j in range(11):
        v[:,ch]+=.032*np.roll(choc,int(sr*rng.uniform(.034,.32)))
v*=np.clip(t[:,None]*35,0,1)*np.clip((1.52-t[:,None])*10,0,1)
v=np.tanh(v*1.57)*.79
print('Durée',len(t)/sr,'Crête',20*np.log10(abs(v).max()),'RMS',20*np.log10(np.mean(v**2)**.5))
write(Path(__file__).resolve().parents[1]/'pack/son/entree.wav',sr,(v*32767).astype('<i2'))
