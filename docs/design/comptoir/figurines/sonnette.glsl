// La sonnette du comptoir
H map(vec3 p){H h=H(1e3,0);p/=1.5;
 float d=ell(p-vec3(0,.2,0),vec3(.62,.5,.62));d=smax(d,.2-p.y,.02);d=smax(d,-ell(p-vec3(0,.17,0),vec3(.58,.46,.58)),.01);U(h,d,1);
 U(h,tor(p-vec3(0,.205,0),.612,.022),1);
 float s=smax(length(p.xz)-.6,abs(p.y-.06)-.055,.05);U(h,s,2);
 U(h,max(length(p.xz)-.4,abs(p.y-.14)-.07),3);
 U(h,max(length(p.xz)-.045,abs(p.y-.73)-.07),3);
 float b=ell(p-vec3(0,.82,0),vec3(.135,.06,.135));U(h,b,2);
 h.d*=1.5;return h;}
vec3 mat(int m,vec3 p,out float g){g=1.;if(m==1)return vec3(.74,.055,.03);if(m==2){g=.5;return vec3(.82,.8,.76);}g=.9;return vec3(.05);}
