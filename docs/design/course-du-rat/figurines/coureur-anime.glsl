// Coureur en mouvement, pour La course du rat : le coureur de coureur.glsl, articulé.
// Les poses se règlent ici ; rendu.js remplace ces valeurs pour chaque image.
const float PHI=0.;    // foulée, de 0 à 6.2832
const float FOULEE=1.; // amplitude de la foulée (0 = debout)
const float GROUPE=0.; // saut : genoux repliés, bras levés (0 à 1)
const float GLISSE=0.; // glissade à plat ventre, bras devant (0 à 1)
const float REGARD=0.; // tête tournée (radians, + = regarde par-dessus son épaule droite)
const float CHUTE=0.;  // bascule en avant (radians)
vec3 LOC; // repère du corps, pour poser le numéro du maillot au bon endroit
vec3 fw(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,v.y*c+v.z*s,-v.y*s+v.z*c);} // tourne vers l'avant (le bas part devant)
void jambe(inout H h,vec3 p,float s,float th,float ka,float bob){
 vec3 a=vec3(.14*s,.58+bob,0.),b=a+fw(vec3(0,-.22,0),-th),c=b+fw(vec3(0,-.19,0),-(th-ka));
 U(h,os(p,a,b,c,.12,.095,.08),1);
 vec3 up=normalize(b-c);U(h,cap(p,c+up*.03,c+up*.085,.074),9);
 vec3 g=fw(p-c,(th-ka));vec3 o=vec3(0,-.07,.06);
 U(h,smax(ell(g-o,vec3(.15,.125,.26)),-(g.y-o.y+.121),.03),8);U(h,max(ell(g-o,vec3(.16,.135,.27)),abs(g.y-o.y+.095)-.032),9);
}
void bras(inout H h,vec3 p,float s,float ps,out vec3 M){
 vec3 S=vec3(.34*s,.84,.03),E=S+fw(vec3(.15*s,-.17,0),-ps);M=E+fw(vec3(0,.03,.2),-ps);
 U(h,os(p,S,E,M,.075,.07,.065),1);U(h,length(p-M-fw(vec3(0,.03,.05),-ps))-.095,1);
}
H map(vec3 p){H h=H(1e3,0);
 // poses d'ensemble : glissade (à plat ventre) et chute (en avant)
 p.z+=.45*GLISSE;float L=-1.25*GLISSE-CHUTE;vec3 piv=vec3(0,.3,0);p=fw(p-piv,-L)+piv;p.y+=.08*GLISSE;
 float A=FOULEE*(1.-GROUPE)*(1.-GLISSE);
 float bob=-.035*cos(2.*PHI)*A+.04*GROUPE;
 vec3 pu=p-vec3(0,bob,0);LOC=pu;vec3 q=vec3(abs(pu.x),pu.yz);
 // jambes
 float thR=.75*A*sin(PHI)+GROUPE*1.1-GLISSE*.12,kaR=(.3+1.1*max(0.,cos(PHI)))*A+GROUPE*1.9+GLISSE*.1;
 float thL=.75*A*sin(PHI+3.1416)+GROUPE*.7-GLISSE*.25,kaL=(.3+1.1*max(0.,cos(PHI+3.1416)))*A+GROUPE*1.6+GLISSE*.7;
 if(A<.01&&GROUPE<.01&&GLISSE<.01){kaR=.3;kaL=.3;}
 jambe(h,p,1.,thR,kaR,bob);jambe(h,p,-1.,thL,kaL,bob);
 vec3 hR=vec3(.14,.56+bob,0),hL=vec3(-.14,.56+bob,0);
 U(h,smin(cap(p,hR,hR+fw(vec3(0,-.11,0),-thR),.15),cap(p,hL,hL+fw(vec3(0,-.11,0),-thL),.15),.06),4);
 // maillot
 float ma=rc(pu,vec3(0,.68,0),vec3(0,.9,0),.29,.245);ma=smax(ma,.54-pu.y,.04);U(h,ma,7);U(h,length(vec2(length(pu.xz)-.2,(pu.y-1.04)))-.035,4);
 U(h,cap(q,vec3(.26,.93,0),vec3(.35,.83,.03),.105),7);
 // bras : ils balancent à l'opposé des jambes ; le droit tient le graphique
 float psR=.5-.8*A*sin(PHI)+GROUPE*2.+GLISSE*2.3,psL=.5+.8*A*sin(PHI)+GROUPE*1.6+GLISSE*2.5;
 vec3 MR,ML;bras(h,pu,1.,psR,MR);bras(h,pu,-1.,psL,ML);
 vec3 b=fw(pu-MR-fw(vec3(-.03,.14,.07),-psR),psR-.5);b.xz=rot(.25)*b.xz;b.yz=rot(.22)*b.yz;U(h,box(b,vec3(.2,.16,.014),.012),10);float gr=min(min(cap(b,vec3(-.13,-.08,.018),vec3(-.05,0,.018),.012),cap(b,vec3(-.05,0,.018),vec3(.02,-.035,.018),.012)),cap(b,vec3(.02,-.035,.018),vec3(.12,.085,.018),.012));gr=min(gr,min(cap(b,vec3(.12,.085,.018),vec3(.06,.085,.018),.012),cap(b,vec3(.12,.085,.018),vec3(.12,.025,.018),.012)));U(h,gr,8);
 // queue, qui fouette au rythme de la course
 float qu=1e3,w=sin(PHI)*A;vec3 a0=vec3(0,.6,-.26);for(int i=1;i<17;i++){float t=float(i)/16.;vec3 a1=vec3(-.5*sin(t*2.6)+.35*w*t*t,.6-.28*sin(t*3.1)+.5*t*t-.25*GLISSE*t,-.26-.36*sin(t*2.2));qu=min(qu,cap(pu,a0,a1,.034-.016*t));a0=a1;}U(h,qu,6);
 //@tete
 // tête, qui peut se tourner
 vec3 ph=pu;ph.xz=rot(REGARD)*ph.xz;q=vec3(abs(ph.x),ph.yz);p=ph;
 float te=ell(p-vec3(0,1.46,0),vec3(.49,.45,.45));te=smin(te,ell(p-vec3(0,1.3,.2),vec3(.25,.16,.22)),.14);U(h,te,1);U(h,ell(q-vec3(.49,1.42,-.02),vec3(.065,.1,.07)),1);
 float ch=ell(p-vec3(0,1.49,-.03),vec3(.515,.475,.48));ch=smax(ch,1.6-.3*smoothstep(.1,-.3,p.z)-p.y,.03);ch+=.012*sin(p.x*34.+sin(p.z*20.))*smoothstep(1.6,1.8,p.y);U(h,ch*.7,2);
 float ba=abs(p.y-1.63-.09*p.z)-.06;U(h,smax(ell(p-vec3(0,1.49,-.02),vec3(.535,.49,.5)),ba,.025),8);
 vec3 o=q-vec3(.36,1.93,-.04);U(h,smax(length(o)-.19,abs(o.z)-.05,.04),5);U(h,ell(o-vec3(0,0,.045),vec3(.12,.12,.03)),6);
 yeux(h,p,.175,1.47,.41,1.,11,12);U(h,rc(q,vec3(.1,1.565,.42),vec3(.25,1.6,.36),.024,.016),2);U(h,ell(p-vec3(0,1.385,.455),vec3(.06,.045,.05)),6);
 U(h,sourire(p,te,vec2(0,1.35),.11,.014,.045),13);U(h,box(q-vec3(.03,1.215,.415),vec3(.028,.045,.016),.012),9);
 for(int i=0;i<2;i++){float k=float(i);U(h,cap(q,vec3(.2,1.33-.05*k,.37),vec3(.42,1.35-.1*k,.35),.0065),2);}
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.55;
 if(m==1)return vec3(.62,.32,.17);if(m==2){g=.4;return vec3(.022,.012,.008);}if(m==4){g=.2;return vec3(.02,.035,.085);}if(m==5){g=.25;return vec3(.3,.3,.34);}if(m==6)return vec3(.72,.33,.31);
 if(m==7){g=.25;vec3 a=vec3(.74,.4,.04);vec3 l=LOC;if(abs(l.z)>.12){vec2 c=vec2(l.x*sign(l.z),l.y)-vec2(0,.78);float un=max(abs(c.x+.075)-.019,abs(c.y)-.085),z=abs(length((c-vec2(.05,0))*vec2(1.35,1.))-.067)-.019;if(min(un,z)<0.)return vec3(.02,.035,.085);}return a;}
 if(m==8){g=.5;return vec3(.68,.05,.035);}if(m==9){g=.4;return vec3(.85,.83,.8);}if(m==10){g=.4;return vec3(.85,.85,.83);}if(m==13)return vec3(.1,.02,.015);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
