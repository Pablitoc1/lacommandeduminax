// L'assiette du gagnant
H map(vec3 p){H h=H(1e3,0);float r=length(p.xz);
 float y=.05+.09*smoothstep(.78,1.2,r);float d=smax(abs(p.y-y)-.03,r-1.22,.03);U(h,d*.8,1);U(h,max(r-.7,abs(p.y-.03)-.03),1);U(h,max(abs(r-1.1)-.02,abs(p.y-y)-.0325)*.8,2);return h;}
vec3 mat(int m,vec3 p,out float g){g=.9;return m==2?vec3(.74,.055,.03):vec3(.86,.85,.82);}
