// Figurine d'or, le trophée des Jungles qui descend de son socle (La lucarne). Personnage secret, pas un membre.
// 1. Les réglages simples : souvent, ils suffisent pour une première version.
const float TAILLE=1.;        // .75 très petit, 1. normal, 1.1 grand
const float CARRURE=1.;       // .85 mince, 1. normal, 1.35 costaud
const int CHEVEUX=3;          // 0 aucun, 1 courts, 2 bouclés, 3 longs (ici au carré)
const int BARBE=0;            // 0 aucune, 1 courte, 2 longue
const int LUNETTES=0;         // 0 non, 1 oui
const vec3 PEAU=vec3(.9,.66,.22),POILS=vec3(.72,.46,.1),HAUT=vec3(.85,.6,.17),BAS=vec3(.7,.47,.12),CHAUSSURES=vec3(.95,.74,.3);
H map(vec3 p){p/=TAILLE;H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);float c=CARRURE;
 // jambes et chaussures
 vec3 f=vec3(.16*c+.02,.13,.08);U(h,basket(q,f),5);U(h,semelle(q,f),6);U(h,smin(cap(q,vec3(.16*c,.22,0),vec3(.14*c,.5,0),.12),ell(p-vec3(0,.52,0),vec3(.28*c,.14,.23*c)),.07),4);
 // corps, bras et mains
 U(h,smax(rc(p,vec3(0,.62,0),vec3(0,.88,0),.29*c,.24*c),.48-p.y,.04),3);U(h,length(vec2(length(p.xz)-.2*c,p.y-1.03))-.045,3);
 U(h,os(q,vec3(.26*c,.9,0),vec3(.3*c+.17,.7,.05),vec3(.3*c+.13,.52,.2),.1*c,.09*c,.075*c),3);U(h,ell(q-vec3(.3*c+.12,.47,.25),vec3(.09,.09,.09)),1);
 //@tete
 // tête
 float te=ell(p-vec3(0,1.36,0),vec3(.48,.45,.44));te=smin(te,ell(p-vec3(0,1.18,.1),vec3(.32,.16,.27)),.12);U(h,te,1);U(h,ell(q-vec3(.485,1.32,-.01),vec3(.065,.1,.07)),1);
 yeux(h,p,.175,1.36,.405,1.,11,12);U(h,cap(q,vec3(.215,1.415,.43),vec3(.275,1.45,.395),.012),11);U(h,cap(q,vec3(.195,1.425,.435),vec3(.235,1.47,.41),.011),11);U(h,rc(q,vec3(.1,1.475,.415),vec3(.26,1.485,.355),.028,.018),2);U(h,ell(p-vec3(0,1.28,.46),vec3(.065,.055,.06)),1);U(h,sourire(p,te,vec2(0,1.23),.11,.014,.05),13);
 // options
 if(CHEVEUX==1||CHEVEUX==3){float ch=ell(p-vec3(0,1.4,-.03),vec3(.505,.47,.475));ch=smax(ch,1.6-.36*smoothstep(.15,-.3,p.z)-p.y,.04);if(CHEVEUX==3)ch=smin(ch,smax(smax(ell(p-vec3(0,1.24,-.12),vec3(.53,.42,.4)),p.z-.08,.05),.92-p.y,.03),.08);U(h,(ch+.007*sin(atan(p.x,p.z)*30.))*.8,2);}
 if(CHEVEUX==2)U(h,boucles(p)*.8,2);
 if(BARBE>0){float ba=te-.025;if(BARBE==2)ba=smin(ba,rc(p,vec3(0,1.06,.22),vec3(0,.8,.34),.22,.09),.12);ba=smax(ba,-ell(p-vec3(0,1.4,.4),vec3(.34,.24,.4)),.04);ba=smax(ba,max(p.y-1.36,-p.z),.04);ba+=.006*sin(atan(p.x,p.z)*40.);U(h,ba*.75,2);U(h,rc(q,vec3(.02,1.215,.47),vec3(.15,1.185,.42),.03,.015),2);}
 if(LUNETTES==1){U(h,anneau(q-vec3(.175,1.36,.475),.122,.016),11);U(h,cap(q,vec3(0,1.375,.5),vec3(.06,1.37,.49),.013),11);U(h,cap(q,vec3(.295,1.37,.46),vec3(.48,1.38,.04),.012),11);}
 // couronne de laurier
 for(int i=0;i<9;i++){float a=-1.35+float(i)*.3;vec3 c=vec3(sin(a)*.5,1.6+.05*cos(a*2.),cos(a)*.47-.06);vec3 l=p-c;l.xz=rot(-a)*l.xz;l.xy=rot(.6*sign(-a))*l.xy;U(h,ell(l,vec3(.05,.09,.025)),7);vec3 l2=p-c*vec3(-1,1,1);l2.xz=rot(a)*l2.xz;l2.xy=rot(.6*sign(a))*l2.xy;U(h,ell(l2,vec3(.05,.09,.025)),7);}
 //@corps
 // 2. Ce qui le rend unique : ajouter ici son objet, sa coiffe ou son costume.
 //    Formes : ell (boule), cap (bâton), rc (bâton qui s'affine), box (boîte), tor (anneau), os (bras plié), poil (fourrure).
 //    U(h, forme, numéro de couleur) ajoute une pièce ; smin soude deux formes ; smax(a,-b,k) creuse b dans a.
 h.d*=TAILLE;return h;}
// 3. Les couleurs : g va de .2 (mat) à 1. (brillant).
vec3 mat(int m,vec3 p,out float g){g=1.3;p/=TAILLE;
 if(m==1)return PEAU;if(m==2)return POILS;if(m==3)return HAUT;if(m==4)return BAS;if(m==5)return CHAUSSURES;if(m==6)return vec3(.6,.38,.08);if(m==7)return vec3(.95,.8,.4);
 if(m==13)return PEAU*vec3(.2,.1,.1);g=1.;if(m==12)return vec3(.95);return vec3(.008);}
