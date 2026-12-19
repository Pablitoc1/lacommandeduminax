// Arbitre, maillot rayé, sifflet et carton rouge (La lucarne). Pas un membre : un personnage du jeu.
H map(vec3 p){H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 // chaussures à crampons, chaussettes hautes, short noir
 vec3 f=vec3(.18,.13,.08);U(h,basket(q,f),5);U(h,semelle(q,f),6);U(h,cap(q,vec3(.16,.2,0),vec3(.15,.4,0),.1),7);U(h,cap(q,vec3(.15,.38,0),vec3(.15,.43,0),.105),9);
 U(h,smin(cap(q,vec3(.15,.42,0),vec3(.14,.52,0),.13),ell(p-vec3(0,.54,0),vec3(.29,.14,.24)),.07),4);
 // maillot rayé, col
 U(h,smax(rc(p,vec3(0,.62,0),vec3(0,.88,0),.3,.25),.47-p.y,.04),3);U(h,length(vec2(length(p.xz)-.2,p.y-1.03))-.05,4);
 // sifflet au cou
 U(h,smax(length(vec2(length(p.xz*vec2(1.,.92))-.235,(p.y-.98)*.5))-.008,-p.z,.01),8);U(h,cap(p,vec3(0,.86,.29),vec3(0,.86,.36),.035),8);U(h,box(p-vec3(0,.86,.27),vec3(.04,.035,.03),.02),8);
 // bras gauche le long du corps, bras droit qui montre le carton
 U(h,os(p,vec3(-.27,.9,0),vec3(-.47,.7,.05),vec3(-.43,.53,.2),.1,.09,.075),3);U(h,ell(p-vec3(-.42,.47,.25),vec3(.085,.085,.085)),1);
 U(h,os(p,vec3(.27,.9,0),vec3(.5,.74,.12),vec3(.46,.86,.36),.1,.09,.075),3);U(h,ell(p-vec3(.45,.89,.41),vec3(.085,.085,.085)),1);
 vec3 c=p-vec3(.46,1.0,.44);c.xy=rot(-.2)*c.xy;U(h,box(c,vec3(.1,.14,.008),.012),10);
 //@tete
 float te=ell(p-vec3(0,1.36,0),vec3(.48,.45,.44));te=smin(te,ell(p-vec3(0,1.18,.1),vec3(.32,.16,.27)),.12);U(h,te,1);U(h,ell(q-vec3(.485,1.32,-.01),vec3(.065,.1,.07)),1);
 yeux(h,p,.175,1.36,.405,.9,11,12);U(h,rc(q,vec3(.06,1.48,.42),vec3(.27,1.47,.35),.032,.02),2);U(h,ell(p-vec3(0,1.28,.46),vec3(.065,.055,.06)),1);
 // moustache sévère, bouche droite
 vec3 s=q-vec3(0,1.215,.445);U(h,smin(ell(s-vec3(.08,0,0),vec3(.1,.035,.05)),rc(s,vec3(.12,-.005,-.02),vec3(.17,-.05,-.06),.028,.012),.04)*.85,2);U(h,box(p-vec3(0,1.16,.43),vec3(.06,.008,.02),.006),13);
 // cheveux courts, bien coiffés
 float ch=ell(p-vec3(0,1.4,-.03),vec3(.505,.47,.475));ch=smax(ch,1.58-.34*smoothstep(.15,-.3,p.z)-p.y,.04);U(h,(ch+.006*sin(atan(p.x,p.z)*34.+p.y*8.))*.8,2);
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.45;
 if(m==1)return vec3(.74,.5,.36);if(m==2){g=.35;return vec3(.03,.02,.015);}
 if(m==3){g=.25;return fract(atan(p.x,p.z)*2.55)<.5?vec3(.03,.03,.035):vec3(.9,.9,.88);}if(m==4){g=.2;return vec3(.03,.03,.035);}
 if(m==5){g=.6;return vec3(.03,.03,.035);}if(m==6)return vec3(.86,.85,.82);if(m==7){g=.25;return vec3(.03,.03,.035);}if(m==9){g=.25;return vec3(.9,.9,.88);}
 if(m==8){g=1.2;return vec3(.75,.76,.78);}if(m==10){g=.5;return vec3(.85,.04,.04);}
 if(m==13)return vec3(.2,.06,.05);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
