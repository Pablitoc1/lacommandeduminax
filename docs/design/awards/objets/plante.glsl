// La plante du comptoir : elle pousse avec les réponses. ETAPE de 1 à 4.
const int ETAPE=4;
//FEUILLAGE
H map(vec3 p){H h=H(1e3,0);
 float r=length(p.xz),po=smax(r-mix(.27,.37,smoothstep(0.,.5,p.y)),max(-p.y,p.y-.5),.03);po=smax(po,-smax(r-.31,.42-p.y,.02),.02);U(h,po*.9,3);U(h,max(r-.315,abs(p.y-.4)-.02),4);
 vec3 b=vec3(0,.4,0);float g=1e3,k=1e3;
 g=min(g,feuille(p,b,.9,.75,1.05,.27,.42,0));g=min(g,feuille(p,b,-1.1,.8,.9,.23,.36,0));
 if(ETAPE>1){g=min(g,feuille(p,b,-.25,1.1,1.2,.3,.5,0));k=min(k,feuille(p,b,2.5,1.5,1.45,.17,.5,1));}
 if(ETAPE>2){g=min(g,feuille(p,b,1.5,1.3,1.5,.33,.75,0));k=min(k,feuille(p,b,-1.9,1.5,1.6,.19,.55,1));g=min(g,feuille(p,b,-2.8,1.6,1.65,.34,.85,0));}
 if(ETAPE>3){k=min(k,feuille(p,b,.35,1.9,1.75,.2,.7,1));vec3 f=p-vec3(-.2,1.2,.42);float fl=1e3;for(int i=0;i<5;i++){float a=float(i)*1.2566;vec3 q=f;q.xy=rot(a)*q.xy;fl=min(fl,ell(q-vec3(0,.12,.02+.2*q.y*q.y),vec3(.075,.12,.03)));}U(h,fl*.8,5);U(h,length(f-vec3(0,0,.04))-.05,6);U(h,cap(p,vec3(0,.4,0),vec3(-.2,1.19,.4),.02),2);}
 U(h,g,1);U(h,k,2);return h;}
vec3 mat(int m,vec3 p,out float g){g=.7;if(m==1)return vec3(.03,.2,.085);if(m==2)return vec3(.12,.36,.07);if(m==3){g=.5;return vec3(.74,.055,.03);}if(m==4){g=.1;return vec3(.06,.03,.02);}if(m==5){g=.5;return vec3(.85,.2,.13);}return vec3(.85,.5,.05);}
