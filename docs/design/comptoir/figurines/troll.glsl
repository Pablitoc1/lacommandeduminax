// Troll, le troll du monte-charge de la tour du Roi gobelin (La lucarne). Pas un membre : un personnage du jeu.
H map(vec3 p){H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 // gros pieds nus et jambes courtes
 float ja=cap(q,vec3(.2,.14,0),vec3(.19,.42,0),.12);ja=smin(ja,ell(q-vec3(.22,.08,.08),vec3(.16,.09,.23)),.06);for(int i=0;i<3;i++)ja=smin(ja,length(q-vec3(.14+.075*float(i),.07,.3-.025*float(i)))-.055,.03);U(h,smax(ja,-p.y+.004,.02),1);
 for(int i=0;i<3;i++)U(h,ell(q-vec3(.14+.075*float(i),.085,.345-.025*float(i)),vec3(.03,.02,.018)),9);
 // pagne en toile, corde, gros ventre
 float pa=rc(p,vec3(0,.38,0),vec3(0,.6,0),.36,.36);pa=smax(pa,.3-p.y+.03*sin(atan(p.x,p.z)*7.),.03);pa=smax(pa,p.y-.62,.02);U(h,pa,4);U(h,length(vec2(length(p.xz)-.37,(p.y-.58)*.7))-.03,7);
 float ve=smin(rc(p,vec3(0,.62,0),vec3(0,.95,0),.37,.33),ell(p-vec3(0,.68,.1),vec3(.36,.3,.32)),.1);ve=smax(ve,.55-p.y,.03);U(h,ve,1);
 U(h,ell(p-vec3(0,.7,.41),vec3(.03,.035,.012)),9);
 // bandoulière
 U(h,smax(abs(dot(p.xy-vec2(0,.78),normalize(vec2(1,-1.1))))-.05,abs(length(p.xz*vec2(1.,1.05))-.37)-.03,.01),4);
 // épaules et longs bras épais, gros poings
 U(h,ell(q-vec3(.36,.95,0),vec3(.2,.17,.2)),1);
 U(h,os(q,vec3(.4,.93,0),vec3(.58,.66,.04),vec3(.56,.42,.15),.14,.13,.12),1);U(h,ell(q-vec3(.56,.34,.18),vec3(.14,.13,.14)),1);
 U(h,length(vec2(length((q-vec3(.57,.52,.1)).xz)-.13,q.y-.52))-.03,10);
 //@tete
 // grosse tête, mâchoire avancée, crocs, gros nez
 float te=ell(p-vec3(0,1.32,0),vec3(.48,.43,.43));te=smin(te,ell(p-vec3(0,1.12,.12),vec3(.4,.2,.32)),.12);U(h,te,1);
 vec3 o=q-vec3(.47,1.36,-.03);o.xy=rot(.25)*o.xy;U(h,ell(o,vec3(.07,.13,.09)),1);
 U(h,rc(p,vec3(0,1.42,.4),vec3(0,1.28,.55),.07,.1),1);U(h,ell(q-vec3(.06,1.26,.56),vec3(.05,.045,.045)),1);
 yeux(h,p,.15,1.42,.39,.75,11,12);U(h,rc(q,vec3(.04,1.53,.43),vec3(.27,1.5,.37),.05,.03),2);
 U(h,sourire(p,te,vec2(0,1.13),.19,.016,.06),13);
 U(h,rc(q,vec3(.15,1.08,.43),vec3(.17,1.2,.43),.032,.01),9);
 // touffe sur le crâne et anneau à l'oreille
 float tf=1e3;for(int i=0;i<5;i++){float a=float(i-2)*.22;tf=min(tf,rc(p,vec3(0,1.72,-.02),vec3(sin(a)*.18,1.92+.03*cos(a*3.),-.05),.05,.012));}U(h,tf,2);
 U(h,tor((q-vec3(.52,1.24,0)).yxz,.04,.011),10);
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.4;
 if(m==1){g=.3;return vec3(.34,.43,.26);}if(m==2){g=.3;return vec3(.12,.08,.06);}if(m==4){g=.15;return vec3(.36,.24,.12);}if(m==7){g=.2;return vec3(.55,.45,.25);}
 if(m==9){g=.5;return vec3(.85,.82,.7);}if(m==10){g=1.;return vec3(.7,.5,.12);}
 if(m==13)return vec3(.12,.05,.04);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
