// Contrôleur, l'agent des impôts qui court après le rat (La course du rat). Pas un membre : un personnage du jeu.
const float PHI=0.;    // foulée, de 0 à 6.2832
const float FOULEE=1.; // amplitude de la foulée (0 = debout)
const float TAMPON=0.; // bras du tampon levé (0 à 1)
vec3 LOC;
vec3 fw(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,v.y*c+v.z*s,-v.y*s+v.z*c);}
void jambe(inout H h,vec3 p,float s,float th,float ka,float bob){
 vec3 a=vec3(.13*s,.56+bob,0.),b=a+fw(vec3(0,-.22,0),-th),c=b+fw(vec3(0,-.19,0),-(th-ka));
 U(h,os(p,a,b,c,.115,.1,.09),4);
 vec3 g=fw(p-c,(th-ka));vec3 o=vec3(0,-.075,.07);
 U(h,smax(ell(g-o,vec3(.135,.105,.25)),-(g.y-o.y+.1),.025),5);U(h,max(ell(g-o,vec3(.145,.115,.26)),abs(g.y-o.y+.085)-.022),9);
}
void bras(inout H h,vec3 p,float s,float ps,out vec3 M){
 vec3 S=vec3(.32*s,.86,.02),E=S+fw(vec3(.14*s,-.18,0),-ps);M=E+fw(vec3(0,.02,.19),-ps);
 U(h,os(p,S,E,M,.1,.085,.075),3);U(h,length(p-M-fw(vec3(0,.02,.05),-ps))-.085,1);
}
H map(vec3 p){H h=H(1e3,0);
 float A=FOULEE,bob=-.03*cos(2.*PHI)*A;
 vec3 pu=p-vec3(0,bob,0);LOC=pu;vec3 q=vec3(abs(pu.x),pu.yz);
 // jambes de pantalon gris et souliers vernis
 float thR=.7*A*sin(PHI),kaR=(.3+1.*max(0.,cos(PHI)))*A,thL=.7*A*sin(PHI+3.1416),kaL=(.3+1.*max(0.,cos(PHI+3.1416)))*A;
 if(A<.01){kaR=.25;kaL=.25;}
 jambe(h,p,1.,thR,kaR,bob);jambe(h,p,-1.,thL,kaL,bob);
 vec3 hR=vec3(.13,.55+bob,0),hL=vec3(-.13,.55+bob,0);
 U(h,smin(cap(p,hR,hR+fw(vec3(0,-.1,0),-thR),.14),cap(p,hL,hL+fw(vec3(0,-.1,0),-thL),.14),.06),4);
 // veste de costume, chemise et cravate (dessinées par la couleur)
 float ve=rc(pu,vec3(0,.6,0),vec3(0,.93,0),.31,.26);ve=smax(ve,.47-pu.y,.04);U(h,ve,3);
 U(h,length(vec2(length(pu.xz)-.19,(pu.y-1.05)))-.04,7);
 U(h,ell(pu-vec3(0,.66,.305),vec3(.024,.024,.012)),9);U(h,ell(pu-vec3(0,.56,.3),vec3(.024,.024,.012)),9);
 // bras : la main droite tient la mallette, la gauche le tampon
 float psR=.35-.7*A*sin(PHI),psL=.7+.7*A*sin(PHI);
 vec3 MR;bras(h,pu,1.,psR,MR);
 vec3 m=pu-MR-vec3(.02,-.24,0);m.yz=rot(.15*sin(PHI)*A)*m.yz;U(h,box(m,vec3(.065,.17,.25),.03),14);U(h,max(tor((pu-MR-vec3(.02,-.07,0)).zyx,.07,.016),-(pu.y-MR.y+.075)),9);
 U(h,box(m-vec3(.07,.06,0),vec3(.008,.03,.04),.006),15);
 // le tampon : tenu devant en courant, brandi au-dessus de la tête quand il attrape
 vec3 S=vec3(-.32,.86,.02),E0=S+fw(vec3(-.14,-.18,0),-psL),M0=E0+fw(vec3(0,.02,.19),-psL),E1=S+vec3(-.17,.3,.05),M1=E1+vec3(.04,.28,.05);
 vec3 E=mix(E0,E1,TAMPON),M=mix(M0,M1,TAMPON),u=normalize(M-E);
 U(h,os(pu,S,E,M,.1,.085,.075),3);U(h,length(pu-M-u*.04)-.085,1);
 U(h,cap(pu,M+u*.06,M+u*.2,.035),10);U(h,length(pu-M-u*.06)-.055,10);U(h,cap(pu,M+u*.22,M+u*.27,.1)-.01,9);U(h,cap(pu,M+u*.285,M+u*.29,.1),8);
 //@tete
 // tête : crâne dégarni, couronne de cheveux gris, moustache, lunettes, sourcils froncés
 p=pu;q=vec3(abs(p.x),p.yz);
 float te=ell(p-vec3(0,1.37,0),vec3(.47,.44,.43));te=smin(te,ell(p-vec3(0,1.19,.08),vec3(.34,.17,.28)),.12);U(h,te,1);U(h,ell(q-vec3(.47,1.34,-.01),vec3(.065,.1,.07)),1);
 float ch=ell(p-vec3(0,1.37,-.02),vec3(.495,.46,.455));ch=smax(ch,p.y-1.44+.08*p.z,.05);ch=smax(ch,p.z-.1,.06);ch=smax(ch,1.17-p.y,.05);ch+=.01*sin(atan(p.x,p.z)*30.+p.y*24.)+.006*sin(p.y*70.);U(h,ch*.75,2);
 yeux(h,p,.17,1.37,.4,.9,11,12);
 U(h,rc(q,vec3(.07,1.47,.41),vec3(.26,1.52,.35),.028,.02),2);
 U(h,anneau(q-vec3(.17,1.37,.455),.115,.014),15);U(h,cap(q,vec3(0,1.38,.48),vec3(.055,1.375,.47),.012),15);U(h,cap(q,vec3(.285,1.38,.44),vec3(.465,1.39,.05),.011),15);
 U(h,ell(p-vec3(0,1.29,.46),vec3(.07,.06,.065)),1);
 vec3 s=q-vec3(0,1.215,.445);float mo=smin(ell(s-vec3(.07,0,0),vec3(.1,.04,.05)),rc(s,vec3(.12,-.01,-.02),vec3(.19,-.06,-.06),.03,.014),.04);U(h,mo*.85,2);
 //@corps
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.5;vec3 l=LOC;
 if(m==1)return vec3(.6,.37,.25);if(m==2){g=.4;return vec3(.42,.42,.44);}
 if(m==3){g=.25;vec3 a=vec3(.16,.18,.2);if(l.z>.12&&l.y>.5&&l.y<1.08){float v=abs(l.x)-(l.y-.52)*.4;if(abs(l.x)<.032+.03*smoothstep(.75,.6,l.y)&&l.y>.6)return vec3(.62,.03,.03);if(v<0.)return vec3(.86,.86,.84);if(v<.06)return vec3(.1,.11,.13);}return a;}
 if(m==4){g=.25;return vec3(.14,.155,.17);}if(m==5){g=.85;return vec3(.012,.01,.01);}if(m==7)return vec3(.86,.86,.84);if(m==8){g=.3;return vec3(.55,.04,.03);}
 if(m==9){g=.4;return vec3(.04,.04,.045);}if(m==10){g=.45;return vec3(.42,.24,.1);}if(m==13)return vec3(.2,.06,.04);if(m==14){g=.55;return vec3(.24,.12,.05);}if(m==15){g=1.6;return vec3(.75,.62,.3);}
 g=1.;if(m==12)return vec3(.95);return vec3(.008);}
