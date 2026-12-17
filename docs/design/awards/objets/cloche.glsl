// La cloche de service, qui cache le gagnant
H map(vec3 p){H h=H(1e3,0);vec3 c=p-vec3(0,.16,0);
 float d=ell(c,vec3(1.02,1.08,1.02));d=abs(d+.02)-.018;d=smax(d,-c.y,.015);U(h,d*.8,1);
 U(h,tor(c-vec3(0,.02,0),1.03,.045),1);U(h,max(abs(ell(c,vec3(1.03,1.09,1.03)))-.012,abs(c.y-.2)-.018)*.8,3);
 U(h,max(length(c.xz)-.07,abs(c.y-1.12)-.08),1);U(h,min((length((c-vec3(0,1.28,0))*vec3(1.,1.15,1.))-.14)*.85,tor(c-vec3(0,1.165,0),.07,.025)),2);
 return h;}
vec3 mat(int m,vec3 p,out float g){if(m==2){g=1.;return vec3(.74,.055,.03);}g=1.93;return m==3?vec3(.62,.6,.58):vec3(.9,.89,.87);}
