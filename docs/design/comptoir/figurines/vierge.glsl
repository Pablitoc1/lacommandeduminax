// Figurine pas encore peinte : un membre dont le personnage reste à faire
H map(vec3 p){H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 float b=smin(ell(q-vec3(.19,.12,.07),vec3(.17,.13,.24)),cap(q,vec3(.18,.2,0),vec3(.15,.46,0),.13),.08);b=smax(b,-p.y+.004,.03);
 b=smin(b,rc(p,vec3(0,.56,0),vec3(0,.86,0),.32,.25),.08);
 b=smin(b,cap(q,vec3(.27,.86,0),vec3(.43,.5,.07),.1),.05);U(h,b,1);
 float t=ell(p-vec3(0,1.38,0),vec3(.5,.46,.45));t=smin(t,ell(q-vec3(.5,1.35,-.02),vec3(.07,.1,.075)),.03);U(h,t,1);
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.35;return vec3(.72,.73,.74);}
