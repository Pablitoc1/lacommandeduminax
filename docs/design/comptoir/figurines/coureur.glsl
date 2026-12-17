// Coureur, le coureur qui analyse tout, roi du mercato
H map(vec3 p){H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 // il court : une jambe posée, l'autre derrière
 vec3 f=vec3(.17,.13,.2);U(h,smax(ell(p-f,vec3(.15,.125,.26)),-p.y+.004,.03),8);U(h,max(ell(p-f,vec3(.16,.135,.27)),abs(p.y-.035)-.032),9);
 U(h,os(p,vec3(.14,.58,0),vec3(.19,.4,.17),vec3(.17,.2,.14),.12,.095,.08),1);U(h,length(vec2(length((p-vec3(.17,.25,.14)).xz)-.07,p.y-.25))-.032,9);
 U(h,os(p,vec3(-.14,.58,0),vec3(-.2,.36,.02),vec3(-.2,.36,-.3),.12,.095,.075),1);vec3 g=p-vec3(-.2,.36,-.42);g.yz=rot(-1.45)*g.yz;U(h,ell(g-vec3(0,-.02,.07),vec3(.125,.11,.23)),8);U(h,max(ell(g-vec3(0,-.02,.07),vec3(.135,.12,.24)),abs(g.y+.09)-.028),9);U(h,length(vec2(length((p-vec3(-.2,.36,-.28)).xy)-.065,p.z+.27))-.032,9);
 U(h,smin(cap(p,vec3(.14,.56,0),vec3(.17,.47,.09),.15),cap(p,vec3(-.14,.56,0),vec3(-.18,.46,.01),.15),.06),4);
 // maillot
 float ma=rc(p,vec3(0,.68,0),vec3(0,.9,0),.29,.245);ma=smax(ma,.54-p.y,.04);U(h,ma,7);U(h,length(vec2(length(p.xz)-.2,(p.y-1.04)))-.035,4);
 U(h,cap(q,vec3(.26,.93,0),vec3(.35,.83,.03),.105),7);
 U(h,os(p,vec3(-.34,.84,.03),vec3(-.5,.68,-.08),vec3(-.5,.82,-.3),.075,.07,.065),1);U(h,length(p-vec3(-.5,.87,-.36))-.095,1);
 U(h,os(p,vec3(.34,.84,.03),vec3(.5,.7,.16),vec3(.5,.84,.38),.075,.07,.065),1);U(h,ell(p-vec3(.49,.88,.43),vec3(.09,.09,.085)),1);
 // le graphique
 vec3 b=p-vec3(.46,1.02,.5);b.xz=rot(.25)*b.xz;b.yz=rot(.22)*b.yz;U(h,box(b,vec3(.2,.16,.014),.012),10);float gr=min(min(cap(b,vec3(-.13,-.08,.018),vec3(-.05,0,.018),.012),cap(b,vec3(-.05,0,.018),vec3(.02,-.035,.018),.012)),cap(b,vec3(.02,-.035,.018),vec3(.12,.085,.018),.012));gr=min(gr,min(cap(b,vec3(.12,.085,.018),vec3(.06,.085,.018),.012),cap(b,vec3(.12,.085,.018),vec3(.12,.025,.018),.012)));U(h,gr,8);
 // queue
 float qu=1e3;vec3 a0=vec3(0,.6,-.26);for(int i=1;i<17;i++){float t=float(i)/16.;vec3 a1=vec3(-.5*sin(t*2.6),.6-.28*sin(t*3.1)+.5*t*t,-.26-.36*sin(t*2.2));qu=min(qu,cap(p,a0,a1,.034-.016*t));a0=a1;}U(h,qu,6);
 //@tete
 // tête
 float te=ell(p-vec3(0,1.46,0),vec3(.49,.45,.45));te=smin(te,ell(p-vec3(0,1.3,.2),vec3(.25,.16,.22)),.14);U(h,te,1);U(h,ell(q-vec3(.49,1.42,-.02),vec3(.065,.1,.07)),1);
 float ch=ell(p-vec3(0,1.49,-.03),vec3(.515,.475,.48));ch=smax(ch,1.6-.3*smoothstep(.1,-.3,p.z)-p.y,.03);ch+=.012*sin(p.x*34.+sin(p.z*20.))*smoothstep(1.6,1.8,p.y);U(h,ch*.7,2);
 float ba=abs(p.y-1.63-.09*p.z)-.06;U(h,smax(ell(p-vec3(0,1.49,-.02),vec3(.535,.49,.5)),ba,.025),8);
 // oreilles de souris sur le bandeau
 vec3 o=q-vec3(.36,1.93,-.04);U(h,smax(length(o)-.19,abs(o.z)-.05,.04),5);U(h,ell(o-vec3(0,0,.045),vec3(.12,.12,.03)),6);
 // visage
 yeux(h,p,.175,1.47,.41,1.,11,12);U(h,rc(q,vec3(.1,1.565,.42),vec3(.25,1.6,.36),.024,.016),2);U(h,ell(p-vec3(0,1.385,.455),vec3(.06,.045,.05)),6);
 U(h,sourire(p,te,vec2(0,1.35),.11,.014,.045),13);U(h,box(q-vec3(.03,1.215,.415),vec3(.028,.045,.016),.012),9);
 for(int i=0;i<2;i++){float k=float(i);U(h,cap(q,vec3(.2,1.33-.05*k,.37),vec3(.42,1.35-.1*k,.35),.0065),2);}
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.55;
 if(m==1)return vec3(.62,.32,.17);if(m==2){g=.4;return vec3(.022,.012,.008);}if(m==4){g=.2;return vec3(.02,.035,.085);}if(m==5){g=.25;return vec3(.3,.3,.34);}if(m==6)return vec3(.72,.33,.31);
 if(m==7){g=.25;vec3 a=vec3(.74,.4,.04);if(abs(p.z)>.12){vec2 c=vec2(p.x*sign(p.z),p.y)-vec2(0,.78);float un=max(abs(c.x+.075)-.019,abs(c.y)-.085),z=abs(length((c-vec2(.05,0))*vec2(1.35,1.))-.067)-.019;if(min(un,z)<0.)return vec3(.02,.035,.085);}return a;}
 if(m==8){g=.5;return vec3(.68,.05,.035);}if(m==9){g=.4;return vec3(.85,.83,.8);}if(m==10){g=.4;return vec3(.85,.85,.83);}if(m==13)return vec3(.1,.02,.015);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
