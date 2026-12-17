// Grande feuille du rideau
//FEUILLAGE
H map(vec3 p){H h=H(1e3,0);U(h,feuille(p,vec3(0,.02,-.1),0.,3.2,2.25,.72,.35,0),1);return h;}
vec3 mat(int m,vec3 p,out float g){g=.6;return vec3(.014,.105,.05);}
