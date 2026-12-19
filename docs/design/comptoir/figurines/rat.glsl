// Rat, le rat des rues en sweat à capuche (La lucarne). Pas un membre : un personnage du jeu.
H map(vec3 p){H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 // baskets et jambes en short
 vec3 f=vec3(.18,.13,.1);U(h,basket(q,f),5);U(h,semelle(q,f),6);U(h,cap(q,vec3(.16,.22,0),vec3(.15,.4,0),.1),1);U(h,smin(cap(q,vec3(.15,.36,0),vec3(.14,.5,0),.13),ell(p-vec3(0,.52,0),vec3(.29,.14,.24)),.07),4);
 // sweat à capuche, poche, cordons
 float sw=smax(rc(p,vec3(0,.6,0),vec3(0,.88,0),.31,.25),.47-p.y,.04);U(h,sw,3);U(h,length(vec2(length(p.xz)-.3,(p.y-.5)*.7))-.035,3);
 U(h,box(p-vec3(0,.6,.28),vec3(.17,.07,.03),.03),3);
 U(h,ell(p-vec3(0,1.02,-.17),vec3(.3,.15,.2)),3);U(h,length(vec2(length(p.xz)-.22,p.y-1.0))-.06,3);
 U(h,cap(q,vec3(.07,.98,.24),vec3(.08,.78,.3),.014),9);U(h,length(q-vec3(.08,.77,.3))-.024,9);
 // bras et mains roses
 U(h,os(q,vec3(.27,.9,0),vec3(.47,.7,.05),vec3(.43,.53,.2),.1,.09,.075),3);U(h,ell(q-vec3(.42,.47,.25),vec3(.08,.08,.08)),6);
 // longue queue
 float qu=1e3;vec3 a0=vec3(0,.55,-.24);for(int i=1;i<17;i++){float t=float(i)/16.;vec3 a1=vec3(.45*sin(t*2.8),.55-.4*sin(t*2.)+.75*t*t,-.24-.42*sin(t*1.9));qu=min(qu,cap(p,a0,a1,.04-.022*t));a0=a1;}U(h,qu,6);
 //@tete
 // tête de rat : museau pointu, nez rose, dents, moustaches
 float te=ell(p-vec3(0,1.36,-.02),vec3(.45,.42,.42));te=smin(te,rc(p,vec3(0,1.3,.18),vec3(0,1.22,.58),.24,.075),.1);te+=.0025*sin(p.x*60.)*sin(p.y*50.)*smoothstep(.3,-.1,p.z);U(h,te,1);
 U(h,ell(q-vec3(0,1.17,.3),vec3(.17,.08,.18)),14);
 U(h,ell(p-vec3(0,1.24,.64),vec3(.07,.06,.06)),6);
 yeux(h,p,.165,1.44,.37,.9,11,12);U(h,rc(q,vec3(.08,1.56,.38),vec3(.25,1.58,.31),.024,.016),2);
 U(h,box(q-vec3(.026,1.1,.5),vec3(.024,.05,.016),.01),9);
 for(int i=0;i<3;i++){float k=float(i);U(h,cap(q,vec3(.07,1.25-.025*k,.58),vec3(.4,1.29-.06*k,.48),.006),2);}
 // grandes oreilles rondes
 vec3 o=q-vec3(.34,1.73,-.06);o.xy=rot(-.35)*o.xy;U(h,smax(length(o)-.22,abs(o.z)-.05,.04),1);U(h,ell(o-vec3(0,0,.04),vec3(.15,.15,.03)),6);
 // casquette à l'envers
 vec3 c=p-vec3(0,1.62,-.02);c.yz=rot(-.25)*c.yz;float ca=smax(ell(c,vec3(.4,.24,.4)),-c.y,.03);U(h,ca,8);U(h,smax(ell(c-vec3(0,0,-.38),vec3(.26,.025,.24)),c.z+.3,.02),8);U(h,length(c-vec3(0,.235,0))-.035,8);
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.45;
 if(m==1){g=.3;return vec3(.42,.4,.42);}if(m==2){g=.4;return vec3(.05,.045,.05);}if(m==3){g=.22;return vec3(.85,.42,.06);}if(m==4){g=.2;return vec3(.06,.07,.1);}
 if(m==5){g=.4;return vec3(.86,.85,.82);}if(m==6){g=.45;return vec3(.85,.42,.46);}if(m==8){g=.3;return vec3(.08,.22,.42);}if(m==9){g=.6;return vec3(.92,.9,.84);}
 if(m==14){g=.3;return vec3(.72,.7,.7);}
 if(m==13)return vec3(.2,.05,.05);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
