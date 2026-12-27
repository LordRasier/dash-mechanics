from math import sin,cos,pi,sqrt
def sat(v):return min(1,max(0,v))
def smooth(v):
    u=sat(v);return u*u*(3-2*u)
def pulse(u):return sin(pi*sat(u))
def hump(t,a,b):return pulse((t-a)/(b-a))
def wall(f):
    # Scale parallel to the wall, normal to the wall, and up.
    controls=[(0,1,1,1),(25,1,1,1),(30,1.09,1.03,.87),(32,1,1,1),
        (36,1.21,1.03,.86),(40,1.17,1,.90),(42,1.07,.99,.96),
        (43,1.17,.78,1.08),(44,1.31,.69,1.075),(46,1.54,.78,.86),
        (48,1.55,.83,.82),(51,1.40,.88,.86),(54,1.17,.965,.925),
        (55,.91,1,1.12),(57,.97,1,1.04),(59,1.025,1,.98),(62,1,1,1),(80,1,1,1)]
    for a,b in zip(controls,controls[1:]):
        if f<=b[0]:
            q=smooth((f-a[0])/(b[0]-a[0]))
            return tuple(x+(y-x)*q for x,y in zip(a[1:],b[1:]))
    return (1,1,1)
def pose(i,t):
    # A pass lasts 1.6 seconds. Movement and visual deformation have separate transforms.
    t=(t-1)%160+1
    sign=1 if t<=80 else -1
    f=t if sign==1 else t-80
    u=sat((f-32)/23)
    x=-3.85+7.7*u;y=z=0
    run=pulse(u);hit=hump(f,54,60);wind=hump(f,25,32)
    if i==1:y=0
    if i==2:y=-1.88*sin(pi*u)+.52
    if i==4:
        y=-1.92+2.8*sat((f-32)/11)-2.8*smooth((f-65)/14)
    if i==5:
        t1=sat((f-32)/10);t2=sat((f-50)/11)
        x=-3.85+3.85*(t1+t2);y=-1.05+2.48*(t1-t2)
        run=max(pulse(t1),pulse(t2));hit=hump(f,41,46)+hump(f,60,66)
        wind+=hump(f,46,50)
    if i==6:
        x=-3.85+4.05*sat((f-32)/12)+3.65*(1-(1-sat((f-44)/23))**2)
        run=hump(f,32,47);hit=0
    if i==8:x=-3.85+7.7*(1-(1-u)**2.25)
    if i==9:x=-3.85+7.7*u**2.25
    if i==10:
        x=-3.85+1.04*sat((f-18)/14)+5.62*sat((f-32)/15)+1.04*sat((f-47)/17)
        z=2.32*(1-(1-sat((f-18)/14))**2-sat((f-47)/17)**2)
        run=hump(f,32,47);hit=hump(f,63,69);wind=hump(f,12,18)
    if i==11:
        q=sat((f-40)/30)
        x=-3.85+2.05*sat((f-32)/8)+5.65*q*(1.25-.25*q)
        z=2.4*4*q*(1-q)
        run=hump(f,32,41);hit=hump(f,69,75)
    if i==12:
        x=-3.85+1.02*sat((f-18)/14)+2.83*sat((f-32)/10)+2.84*sat((f-51)/10)+1.01*sat((f-61)/16)
        z=2.48*(1-(1-sat((f-18)/14))**2)-.34*sat((f-42)/9)**2-2.14*sat((f-61)/16)**2
        run=hump(f,32,42)+hump(f,51,61);hit=hump(f,76,80);wind=hump(f,12,18)
    if i==4:scale=wall(f)
    else:
        amount=.18 if i<=6 else .085 if i<=9 else .235 if i<=12 else .91 if i==13 else .09
        w=1+amount*run+.105*wind+.122*hit
        scale=(w,1/sqrt(w),1/sqrt(w)-.072*(hit+wind))
    return (sign*x,y,z),scale
