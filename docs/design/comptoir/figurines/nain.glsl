// le PO, le nain : petit, mince, cheveux bouclés. Il porte le mégaphone et garde son casque sous le bras.
H map(vec3 p){const float E=.75;p/=E;H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 // bottes et jambes fines
 float bo=smin(ell(q-vec3(.17,.13,.08),vec3(.155,.135,.25)),cap(q,vec3(.16,.16,0),vec3(.15,.32,0),.11),.07);bo=smax(bo,-p.y+.004,.03);U(h,bo,5);U(h,tor(q-vec3(.15,.34,0),.1,.042),6);U(h,cap(q,vec3(.145,.34,0),vec3(.12,.52,0),.1),9);
 // tunique et ceinture
 float tu=rc(p,vec3(0,.56,0),vec3(0,.86,0),.265,.215);tu=smax(tu,.41-p.y+.012*sin(atan(p.x,p.z)*10.),.04);U(h,tu,4);U(h,length(vec2(length(p.xz)-.262,(p.y-.57)*.55))-.026,5);U(h,box(p-vec3(0,.57,.28),vec3(.075,.065,.028),.022),7);U(h,length(vec2(length(p.xz)-.2,(p.y-.96)*.8))-.05,10);
 // bras au mégaphone
 U(h,os(p,vec3(.22,.86,.02),vec3(.46,.74,.14),vec3(.5,.92,.32),.09,.08,.07),4);U(h,length(p-vec3(.52,.99,.37))-.1,1);
 vec3 m=(p-vec3(.52,1.09,.43))/.72;m.xz=rot(-.35)*m.xz;m.yz=rot(.32)*m.yz;
 float co=length(m.xy)-mix(.055,.21,smoothstep(-.12,.34,m.z));co=max(abs(co)-.016,abs(m.z-.11)-.23)*.8;U(h,(co-.008)*.72,8);U(h,(length(vec2(length(m.xy)-.215,m.z-.34))-.024)*.72,10);U(h,cap(m,vec3(0,0,-.14),vec3(0,0,-.1),.065)*.72,10);
 // casque de nain sous l'autre bras
 U(h,os(p,vec3(-.22,.86,.0),vec3(-.5,.74,-.02),vec3(-.56,.52,.24),.09,.08,.07),4);U(h,ell(p-vec3(-.55,.5,.3),vec3(.085,.09,.09)),1);
 vec3 c=p-vec3(-.43,.5,.22);c.xy=rot(-.5)*c.xy;c.yz=rot(.35)*c.yz;float ca=smax(ell(c,vec3(.235,.25,.235)),-c.y-.06,.02);U(h,ca,6);U(h,length(vec2(length(c.xz)-.232,(c.y+.05)*.8))-.028,7);U(h,smax(max(abs(c.x)-.03,ell(c,vec3(.25,.268,.25))),-c.y-.05,.01),7);
 //@tete
 // tête, barbe de trois jours dans la couleur
 float te=ell(p-vec3(0,1.36,0),vec3(.46,.43,.43));te=smin(te,ell(p-vec3(0,1.17,.12),vec3(.28,.14,.25)),.12);U(h,te,2);U(h,ell(q-vec3(.465,1.32,-.01),vec3(.065,.1,.07)),1);
 yeux(h,p,.17,1.36,.395,1.,11,12);U(h,rc(q,vec3(.1,1.475,.405),vec3(.25,1.482,.35),.027,.018),3);U(h,ell(p-vec3(0,1.28,.45),vec3(.065,.055,.06)),1);U(h,sourire(p,te,vec2(.02,1.23),.105,.014,.05),13);
 U(h,boucles(p)*.8,3);h.d*=E;return h;}
vec3 mat(int m,vec3 p,out float g){g=.55;p/=.75;vec3 pe=vec3(.7,.4,.25);
 if(m==1)return pe;if(m==2){float b=smoothstep(1.27,1.14,p.y+.05*smoothstep(.2,.4,abs(p.x))*-1.)*smoothstep(-.05,.15,p.z);return mix(pe,vec3(.36,.19,.12),b*.62);}
 if(m==3){g=.5;return vec3(.045,.02,.011);}if(m==4){g=.25;return vec3(.028,.12,.29);}if(m==5){g=.5;return vec3(.13,.05,.025);}
 if(m==6){g=.85;return vec3(.36,.41,.46);}if(m==7){g=.9;return vec3(.72,.36,.045);}if(m==8){g=.75;return vec3(.75,.06,.045);}if(m==9){g=.2;return vec3(.1,.06,.04);}if(m==10)return vec3(.86,.83,.76);
 if(m==13)return vec3(.16,.04,.025);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
