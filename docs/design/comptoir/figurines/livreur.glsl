// Livreuse, elle apporte la commande du Minax (La lucarne). Pas un membre : un personnage du jeu.
H map(vec3 p){H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 // baskets, pantalon
 vec3 f=vec3(.18,.13,.08);U(h,basket(q,f),5);U(h,semelle(q,f),6);U(h,smin(cap(q,vec3(.16,.22,0),vec3(.14,.5,0),.12),ell(p-vec3(0,.52,0),vec3(.28,.14,.23)),.07),4);
 // veste rouge à bande claire
 U(h,smax(rc(p,vec3(0,.62,0),vec3(0,.88,0),.3,.25),.47-p.y,.04),3);U(h,length(vec2(length(p.xz)-.2,p.y-1.03))-.05,3);
 // grand sac isotherme dans le dos
 U(h,box(p-vec3(0,.82,-.42),vec3(.3,.3,.18),.04),7);U(h,box(p-vec3(0,1.13,-.42),vec3(.31,.02,.19),.02),8);
 U(h,cap(q,vec3(.22,1.0,-.06),vec3(.22,.62,.12),.03),8);
 // bras tendus qui portent un colis
 U(h,os(q,vec3(.27,.9,0),vec3(.42,.74,.14),vec3(.33,.72,.38),.1,.09,.075),3);U(h,ell(q-vec3(.3,.73,.43),vec3(.08,.08,.08)),1);
 vec3 b=p-vec3(0,.8,.5);U(h,box(b,vec3(.26,.17,.17),.012),9);U(h,box(b,vec3(.265,.175,.035),.005),10);U(h,box(b,vec3(.035,.175,.175),.005),10);
 //@tete
 float te=ell(p-vec3(0,1.36,0),vec3(.48,.45,.44));te=smin(te,ell(p-vec3(0,1.18,.1),vec3(.32,.16,.27)),.12);U(h,te,1);U(h,ell(q-vec3(.485,1.32,-.01),vec3(.065,.1,.07)),1);
 yeux(h,p,.175,1.36,.405,1.,11,12);U(h,cap(q,vec3(.215,1.415,.43),vec3(.275,1.45,.395),.012),11);U(h,cap(q,vec3(.195,1.425,.435),vec3(.235,1.47,.41),.011),11);
 U(h,rc(q,vec3(.1,1.49,.415),vec3(.26,1.485,.355),.022,.012),2);U(h,ell(p-vec3(0,1.28,.46),vec3(.06,.05,.055)),1);U(h,sourire(p,te,vec2(0,1.23),.12,.019,.04),16);
 // cheveux longs attachés : mèches devant les oreilles, queue de cheval qui sort de la casquette
 float ch=ell(p-vec3(0,1.4,-.03),vec3(.505,.47,.475));ch=smax(ch,1.5-.3*smoothstep(.15,-.3,p.z)-p.y,.04);
 ch=smin(ch,smax(ell(q-vec3(.4,1.33,.12),vec3(.1,.22,.1)),-te+.012,.02),.05);
 ch=smin(ch,rc(p,vec3(0,1.5,-.47),vec3(0,1.2,-.66),.13,.07),.06);ch=smin(ch,length(p-vec3(0,1.12,-.66))-.075,.07);U(h,(ch+.007*sin(atan(p.x,p.z)*30.+p.y*12.))*.8,2);
 U(h,tor((p-vec3(0,1.46,-.5)).xzy*vec3(1,1,1),.1,.025),8);
 // casquette à visière
 vec3 c=p-vec3(0,1.56,-.02);c.yz=rot(.12)*c.yz;U(h,smax(ell(c,vec3(.5,.34,.49)),-c.y,.03),3);U(h,smax(ell(c-vec3(0,0,.42),vec3(.34,.03,.3)),.24-c.z,.02),8);U(h,length(c-vec3(0,.335,0))-.04,8);
 U(h,ell(c-vec3(0,.22,.38),vec3(.1,.07,.02)),8);
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.45;
 if(m==1)return vec3(.58,.36,.24);if(m==2){g=.35;return vec3(.04,.025,.015);}
 if(m==3){g=.25;vec3 a=vec3(.72,.06,.05);if(abs(p.y-.72)<.03&&p.y<1.)return vec3(.92,.88,.76);return a;}if(m==4){g=.2;return vec3(.08,.09,.12);}
 if(m==5)return vec3(.18,.18,.2);if(m==6)return vec3(.9,.88,.84);if(m==7){g=.3;vec3 a=vec3(.72,.06,.05);if(abs(p.y-.82)<.05&&p.z<-.55)return vec3(.92,.88,.76);return a;}if(m==8){g=.3;return vec3(.92,.88,.76);}
 if(m==9){g=.15;return vec3(.62,.44,.25);}if(m==10){g=.4;return vec3(.82,.74,.5);}
 if(m==13)return vec3(.2,.06,.05);if(m==16)return vec3(.55,.16,.18);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
