from pathlib import Path
import subprocess as sp
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d

ROOT = Path(__file__).resolve().parents[1]/"production/son"
SR, SECONDS, JOIN = 32000, 38, 4
N = SR * (SECONDS+JOIN)
U = lambda a=0, b=1: rng.uniform(a, b)
def rms(v): return np.sqrt(np.mean(v*v, dtype='float64'))
def norm(v): return v/max(1e-10, rms(v))
def time(sec): return np.arange(int(sec*SR),dtype=float)/SR
def band(n, f1, f2, order=2):
    # Allons au-delà de la zone à conserver pour laisser s’établir le filtre.
    cut=1200
    w=rng.standard_normal(n+cut,dtype=np.float32)
    sos=signal.butter(order,[f1,f2],fs=SR,output='sos',btype='band')
    return norm(signal.sosfilt(sos,w)[cut:]).astype(np.float32)
def drift(n,step):
    k=max(3,round(n/SR/step)+1)
    y=rng.uniform(-1,1,k+3)
    x=np.arange(n,dtype='float32')*(k/n)
    i=x.astype('int32');u=x-i
    return (y[i]+(y[i+1]-y[i])*u*u*(3-2*u)).astype(np.float32)
def layer():
    return np.zeros((N,2),dtype='float32')
def bed(a,lo,hi,gain,width=0.5,speed=2.1,depth=.35):
    mono=band(N,lo,hi)
    env=gain*(1+depth*drift(N,speed)+.11*drift(N,speed*.18))
    for c in range(2):
        v=mono*np.sqrt(1-width**2)+band(N,lo,hi)*width
        a[:,c]+=v*env*(1+.09*drift(N,speed*.5))
def place(a,sec,v,pan,amp):
    # Source stéréo : retard interaural et atténuation modérés.
    for c in range(2):
        rel=(c*2-1)*pan
        i=int(SR*sec)+int(max(0,-rel)*26)
        j=max(0,i);end=min(N,i+len(v))
        if end>j: a[j:end,c]+=v[j-i:end-i]*(amp*np.sqrt(1+.85*rel))
def shower(a,start,spread,pan,level,lo,hi):
    t=time(spread)
    envelope=np.sin(np.pi*t/spread)**(U(1.3,3.8))
    rain=band(len(t),lo,hi)*envelope*(1+.21*drift(len(t),.11))
    place(a,start,rain,pan,level)
def chime(a,at,base,pan,level,tail=3.,bell=False):
    # Modes inharmoniques d’une cloche ou d'une lamelle frappée.
    t=time(tail*2);v=np.zeros_like(t)
    modes=[(.50,.45),(1,.81),(1.2,.23),(1.485,.17),(2.01,.31),(2.53,.07),(3.1,.05)] if bell else [(1,.90),(2.008,.34),(2.96,.14),(4.13,.052),(5.32,.014)]
    for ratio,amp in modes:
        f=base*ratio
        decay=np.exp(-t*(1.9+.55*ratio)/tail)
        v+=amp*decay*(np.sin(2*np.pi*f*t+U(0,6))+.41*np.sin(2*np.pi*(f+U(.13,1.05))*t+U(0,6)))
    v*=1-np.exp(-t/(.055 if bell else .016))
    v*=np.minimum(1,(2*tail-t)*5)
    place(a,at,v,pan,level)
    place(a,at+.189,v,-pan*.73,level*.18)
def droplets(a,count,span,volume):
    # Petites poches d’air sous l’eau, hauteur montante et bruit de surface.
    pan0=U(-.45,.45)
    for k in range(count):
        sec=U(0,SECONDS+JOIN)
        depth=U()
        f=span[0]*(span[1]/span[0])**depth
        decay=U(.012,.046)*(250/f)**.47
        t=time(decay*8)
        phase=2*np.pi*f*(t+t*t*U(.02,.11)/decay)
        env=np.exp(-t/decay)*(1-np.exp(-t*1900))
        v=env*(np.sin(phase)+.17*np.sin(phase*1.95)+.11*rng.normal(size=len(t)))
        amp=volume*U(.32,1.)**2*(1-depth*.48)
        pan=np.clip(np.sin(.73*sec)*pan0+U(-.55,.55),-.95,.95)
        place(a,sec,v,pan,amp)
def room(a,wet,sec):
    # Première réflexion diffuse, queue irrégulière absorbante.
    t=time(sec);ret=layer()
    for c in range(2):
        ir=band(len(t),110,2950)*np.exp(-5.4*t/sec)*(1-np.exp(-20*t))
        ir[:int(.051*SR)]=0
        ir=ir/np.linalg.norm(ir)
        ret[:,c]=signal.oaconvolve(.74*a[:,c]+.26*a[:,1-c],ir)[:N]
    return a+norm(ret)*(wet*rms(a))
def db(x): return 20*np.log10(max(float(x),1e-10))
def export(name,a):
    # Égalisation de sécurité, marge pour la compression et le mixage en jeu.
    a=signal.sosfilt(signal.butter(2,[47,8200],fs=SR,btype='band',output='sos'),a,axis=0)
    k=SR*JOIN
    phi=np.linspace(0,np.pi/2,k)[:,None]
    a[:k]=a[-k:]*np.cos(phi)+a[:k]*np.sin(phi)
    a=a[:-k]
    a=norm(a)
    peak=maximum_filter1d(np.max(np.abs(a),axis=1),int(.62*SR),mode='wrap')
    gain=uniform_filter1d(np.minimum(1,6/peak),int(.36*SR),mode='wrap')
    a=norm(a*gain[:,None])*10**(-22.6/20)
    # L'encodage MP3 n'assure pas une jonction parfaite dans tous les lecteurs.
    # Coutures près de zéro sur quelques millisecondes uniquement.
    m=int(.050*SR);ease=np.sin(np.maximum(0,np.linspace(-1.1,np.pi/2,m)))[:,None]**2
    a[:m]*=ease;a[-m:]*=ease[::-1]
    path=ROOT/(name+'.mp3')
    ctl=['ffmpeg','-hide_banner','-loglevel','error','-y']
    sp.run(ctl+['-f','f32le','-ar',str(SR),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','72k','-write_xing','1',str(path)],input=a.astype('<f4').tobytes(),check=True)
    b=np.frombuffer(sp.check_output(ctl+['-i',str(path),'-f','f32le','-']),dtype='<f4').reshape(-1,2)
    assert len(b)==SECONDS*SR
    p=db(np.abs(b).max());level=db(rms(b));jump=db(np.max(np.abs(b[0]-b[-1])))
    window=[db(rms(x)) for x in np.array_split(b,SECONDS)]
    info=f'| {name}.mp3 | {level:.1f} | {p:.1f} | {min(window):.1f} à {max(window):.1f} | {jump:.1f} |'
    print(info,flush=True)
    assert p<=-3 and abs(level+23)<.7 and jump< -53
    return info
def foyer(a,poele=False):
    for lo,hi,g in [(75,178,.37),(270,650,.16),(1100,3130,.085)]:bed(a,lo,hi,g,.44,.47,.44)
    for i in range(1110 if poele else 730):
        s=U(.014,.15);x=time(s)
        tap=band(len(x),380,U(1600,5400))*np.exp(-x*6/s)*(1-np.exp(-4200*x))
        place(a,U(0,42),tap,U(-.8,.8),.07+U()**4*1.16)
    if poele:
        # Grincements irréguliers des membrures, aucune phrase musicale.
        for at in [5,13,22,32]:
            shower(a,at,U(.28,1.18),U(-.9,.9),.29,U(190,275),U(290,417))
            shower(a,at+.27,.11,U(-.8,.8),.41,104,219)
    else:
        for i in range(24):
            x=time(.73);f=U(2450,3340)
            place(a,U(0,42),band(len(x),f*.97,f*1.028)*np.sin(x*46)**6*np.sin(x*np.pi/.73)**2,U(-1,1),.061)
def son(id):
    a=layer()
    bed(a,64,127,.23,.27,2.6,.39)
    bed(a,148,340,.12,.58,1.75,.41)
    if id in ('camp','auberge'):foyer(a,id=='auberge')
    if id=='pres':
        bed(a,440,2800,.093,.7,.98,.46)
        b=layer()
        for at in [4.1,4.59,13.2,25,26.1,34]:chime(b,at,U(457,468),.35,U(.51,.89),.81,True)
        a+=.042*norm(room(b,.62,1.4))
        for at in [2,8,13,22,32,36]:
            for j in range(3):
                x=time(.22);f=[1730,2190,1980][j]
                place(a,at+j*.245,np.sin(2*np.pi*f*(x-.35*x*x))*np.sin(x*np.pi/.22)**3,-.67,.039)
    if id=='passerelle':
        bed(a,290,1130,.2,.72,1.52,.84);bed(a,1160,2490,.061,.63,2.1,.81)
        for i in range(28):
            s=U(.38,1.17);x=time(s);f=U(172,293)
            v=np.sin(2*np.pi*f*(x+.112*x**2)+.55*np.sin(x*85))*np.sin(x*np.pi/s)**3
            place(a,U(0,42),v*(.68+.21*band(len(v),8,45)),U(-.9,.9),U(.04,.17))
    if id in ('crypte','veilleur'):
        h=layer();droplets(h,143 if id=='crypte' else 660,(232,1240),1)
        a+=.066*norm(room(h,1.48,3))
        bed(a,72,81,.16,.41,4.3,.73)
        if id=='veilleur':
            for at in [4.1,14.7,30.2]:
                shower(a,at,4.6,.48,.12,175,580)
                shower(a,at+1.4,2.4,.51,.076,470,2350)
    if id=='averse':
        bed(a,425,1200,.75,.73,1.8,.17)
        bed(a,1310,4800,.39,.87,2.9,.14)
        for i in range(1450):
            x=time(.032)
            f=U(940,3790)
            tap=band(len(x),f*.76,f*1.3)*np.exp(-x*177)*(1-np.exp(-4200*x))
            place(a,U(0,42),tap,U(-1,1),U(.36,2.8))
    if id=='vent':
        bed(a,180,585,.21,.6,3,.77)
        bed(a,551,2300,.043,.6,3,.81)
        for i in range(14):shower(a,U(0,42),U(1.7,6),U(-1,1),.093,301,880)
    return a
if __name__=='__main__':
    for j,key in enumerate(['auberge','pres','passerelle','camp','crypte','veilleur','averse','vent']):
        rng=np.random.default_rng(42+j);export(key,son(key))
