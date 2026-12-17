// Durag, le dealer d'albums
H map(vec3 p){H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 vec3 f=vec3(.18,.13,.09);U(h,basket(q,f),8);U(h,semelle(q,f),9);U(h,smin(cap(q,vec3(.17,.23,0),vec3(.15,.48,0),.13),ell(p-vec3(0,.5,0),vec3(.29,.14,.23)),.07),9);
 float te0=rc(p,vec3(0,.62,0),vec3(0,.88,0),.28,.23);U(h,smax(te0,.46-p.y,.04),7);
 // chaîne
 vec3 c=p-vec3(0,.96,.06);c.yz=rot(-.75)*c.yz;float a=atan(c.x,c.z);U(h,(length(vec2(length(c.xz)-.235,c.y))-.017-.006*sin(a*34.))*.8,6);U(h,ell(p-vec3(0,.77,.3),vec3(.05,.055,.022)),6);
 // manteau : dos, puis deux pans grands ouverts
 float an=atan(p.x,p.z);float do_=abs(length(p.xz*vec2(1.,1.05))-mix(.46,.31,smoothstep(.15,.95,p.y)))-.026;do_=max(do_,max(p.y-1.02,.17-p.y));do_=smax(do_,p.z-.02,.02);U(h,do_*.8,4);
 vec3 v=q-vec3(.3,.62,.1);v.xz=rot(.38)*v.xz;v.z-=.035*sin(v.x*9.-.6)+.05*smoothstep(0.,-.45,v.y);float bas=-.4+.04*sin(v.x*11.),la=.4+.1*smoothstep(.3,-.4,v.y);float pa=smax(smax(abs(v.z)-.022,max(v.x-la,-v.x-.04),.03),max(v.y-.36+.25*smoothstep(.2,.0,v.x)*.2,bas-v.y),.05);U(h,pa*.75,5);U(h,smax(pa-.012,-smax(max(v.x-la+.035,-v.x-.0),max(v.y-.33,bas+.035-v.y),.03),.01)*.75,4);
 U(h,length(vec2(length(p.xz)-.26,(p.y-1.02)*.8))-.055,4);
 // les albums cousus dans la doublure
 for(int i=0;i<4;i++){vec3 w=v-vec3(.11+.2*float(i%2),.15-.235*float(i/2),.03);w.xy=rot(.06*(float(i%2)*2.-1.))*w.xy;U(h,box(w,vec3(.08,.08,.016),.008),20+i);}
 // bras : il tient les deux pans
 U(h,os(q,vec3(.28,.93,-.02),vec3(.52,.82,-.12),vec3(.67,.95,-.06),.11,.1,.085),4);U(h,ell(q-vec3(.7,.99,-.02),vec3(.1,.09,.1)),1);
 //@tete
 // tête
 float te=ell(p-vec3(0,1.42,0),vec3(.48,.45,.45));te=smin(te,ell(q-vec3(.2,1.26,.18),vec3(.2,.16,.2)),.12);U(h,te,1);U(h,ell(q-vec3(.485,1.38,0),vec3(.065,.1,.07)),1);
 // barbe courte
 float ba=te-.022;ba=smax(ba,-ell(p-vec3(0,1.41,.36),vec3(.33,.235,.4)),.03);ba=smax(ba,max(p.y-1.34,.02-p.z),.03);U(h,ba*.8,2);U(h,rc(q,vec3(.02,1.262,.455),vec3(.12,1.235,.43),.02,.012),2);
 // durag : tissu tendu, bandeau, pans noués
 float du=ell(p-vec3(0,1.435,-.015),vec3(.5,.472,.475));float lg=1.6+.02*cos(p.x*6.)-.36*smoothstep(.2,-.4,p.z);du=smax(du,lg-p.y,.015);du-=.012*smoothstep(.028,.0,abs(p.x));du+=.0045*sin(p.x*36.+p.y*9.)*smoothstep(.12,-.15,p.z);U(h,du*.8,3);
 float bd=abs(ell(p-vec3(0,1.435,-.015),vec3(.508,.48,.483)))-.011;bd=smax(bd,abs(p.y-lg-.035)-.042,.012);U(h,bd*.8,10);
 U(h,ell(p-vec3(.02,1.3,-.5),vec3(.1,.075,.07)),10);vec3 w=p;w.z+=.035*sin(p.y*9.);float pn=min(box(w-vec3(.17,1.02,-.6),vec3(.07,.27,.012),.03),box(vec3(w.x*.95+.3*(w.y-1.3),w.yz)-vec3(.1,1.1,-.58),vec3(.07,.2,.012),.03));pn=min(pn,cap(p,vec3(.46,1.5,-.12),vec3(.5,1.1,-.28),.045));U(h,pn*.7,3);
 // visage et lunettes
 yeux(h,p,.18,1.415,.41,.95,11,12);U(h,anneau(q-vec3(.18,1.415,.475),.122,.0155),6);U(h,cap(q,vec3(0,1.43,.5),vec3(.06,1.425,.49),.013),6);U(h,cap(q,vec3(.3,1.42,.46),vec3(.48,1.43,.06),.012),6);
 U(h,ell(p-vec3(0,1.32,.46),vec3(.06,.05,.055)),1);U(h,sourire(p-vec3(.03,0,0),te,vec2(0,1.285),.095,.014,.05),13);
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.5;
 if(m==1)return vec3(.64,.36,.21);if(m==2){g=.3;return vec3(.026,.014,.01);}if(m==3){g=.65;return vec3(.025,.11,.34);}if(m==4){g=.2;return vec3(.028,.035,.06);}if(m==5){g=.5;return vec3(.2,.018,.04);}
 if(m==6){g=1.;return vec3(.75,.38,.045);}if(m==7){g=.2;return vec3(.8,.78,.74);}if(m==8){g=.4;return vec3(.68,.05,.035);}if(m==9){g=.3;return vec3(.02,.022,.03);}if(m==10){g=.65;return vec3(.06,.2,.5);}if(m==13)return vec3(.12,.03,.02);
 if(m>=20){g=.8;bool d=p.x>0.;vec3 a=m==20?vec3(.75,.42,.04):m==21?vec3(.2,.5,.62):m==22?vec3(.82,.8,.75):vec3(.12,.36,.16);return d?a.bgr*vec3(1.1,.9,1.):a;}
 g=1.;if(m==12)return vec3(.95);return vec3(.008);}
