// Parrain, le parrain
H map(vec3 p){p.y-=0.;H h=H(1e3,0);vec3 q=vec3(abs(p.x),p.yz);
 float ch=smax(ell(q-vec3(.22,.1,.1),vec3(.16,.11,.26)),-p.y+.004,.03);U(h,ch,9);U(h,cap(q,vec3(.22,.14,0),vec3(.2,.34,0),.15),4);
 // gros costume
 float co=ell(p-vec3(0,.66,.02),vec3(.6,.47,.5));co=smin(co,ell(p-vec3(0,.93,-.02),vec3(.42,.2,.32)),.15);co=smax(co,.22-p.y,.06);U(h,co,4);
 // cravate en relief, boutons
 vec3 t=p-vec3(0,.78,.0);float cr=max(abs(t.x)-.035-.05*smoothstep(.2,-.2,t.y),abs(t.y+.02)-.22);cr=smax(cr,abs(co)-.022,.015);cr=max(cr,-p.z);U(h,cr*.7,8);U(h,ell(p-vec3(0,.98,.36),vec3(.052,.04,.035)),8);
 U(h,ell(p-vec3(0,.44,.49),vec3(.027,.027,.015)),7);
 vec3 fl=p-vec3(.27,.86,.385);for(int i=0;i<5;i++){float a=float(i)*1.2566;U(h,length(fl-vec3(.03*cos(a),.03*sin(a),0))-.026,8);}U(h,length(fl-vec3(0,0,.015))-.022,8);
 // bras posés sur le ventre
 U(h,os(p,vec3(.45,.92,-.02),vec3(.68,.62,.16),vec3(.3,.6,.5),.16,.15,.115),5);U(h,length(vec2(length((p-vec3(.235,.597,.535)).yz)-.085,(p.x-.235)*.8))-.03,6);U(h,ell(p-vec3(.13,.6,.57),vec3(.12,.09,.085)),1);
 U(h,os(p,vec3(-.45,.92,-.02),vec3(-.72,.68,.06),vec3(-.7,.45,.26),.16,.14,.105),5);U(h,tor(p-vec3(-.695,.4,.29),.06,.04),6);U(h,ell(p-vec3(-.69,.35,.35),vec3(.09,.1,.09)),1);
 U(h,length(vec2(length((p-vec3(.1,.6,.59)).yz)-.083,p.x-.1))-.017,7);
 //@tete
 // tête
 float te=ell(p-vec3(0,1.39,0),vec3(.5,.43,.45));te=smin(te,ell(p-vec3(0,1.18,.08),vec3(.42,.19,.36)),.14);U(h,te,1);U(h,ell(q-vec3(.5,1.36,-.02),vec3(.07,.105,.075)),1);
 yeux(h,p,.18,1.385,.415,1.,11,12);U(h,max(ell(q-vec3(.18,1.395,.405),vec3(.082,.088,.056)),1.405-p.y+.12*(q.x-.18)),1);
 U(h,rc(q,vec3(.09,1.49,.43),vec3(.28,1.51,.35),.032,.022),9);U(h,ell(p-vec3(0,1.31,.475),vec3(.08,.07,.07)),1);
 // barbe pleine et moustache
 float ba=te-.04;ba=smin(ba,ell(p-vec3(0,1.06,.2),vec3(.3,.17,.27)),.1);ba=smax(ba,-ell(p-vec3(0,1.45,.4),vec3(.36,.24,.42)),.04);ba=smax(ba,max(p.y-1.42,-.02-p.z),.04);ba+=.007*sin(atan(p.x,p.z)*42.+4.*sin(p.y*14.));U(h,ba*.75,9);
 vec3 s=q-vec3(0,1.222,.485);float mo=smin(ell(s-vec3(.08,0,0),vec3(.11,.045,.055)),rc(s,vec3(.14,-.005,-.02),vec3(.25,-.03,-.08),.036,.014),.04);U(h,mo*.85,9);U(h,ell(p-vec3(0,1.165,.5),vec3(.07,.022,.035)),10);
 U(h,cap(p,vec3(.05,1.165,.5),vec3(.28,1.13,.66),.012),7);
 //@corps
 // chapeau tenu à la main
 vec3 c=(p-vec3(-.52,.37,.47))/.46;c.yz=rot(1.3)*c.yz;c.xy=rot(.12)*c.xy;float r=length(c.xz*vec2(.95,1.));float by=c.y-.09*smoothstep(.35,.62,abs(c.x));float br=smax(r-.58,abs(by)-.024,.025);U(h,br*.38,14);
 float to=smax(length(c.xz*vec2(1.,1.08))-.37+.09*c.y,abs(c.y-.17)-.18,.08);to=smax(to,-ell(c-vec3(0,.4,0),vec3(.08,.12,.36)),.06);U(h,to*.44,14);U(h,smax(length(c.xz*vec2(1.,1.08))-.385+.09*c.y,abs(c.y-.075)-.05,.01)*.44,8);
 return h;}
vec3 mat(int m,vec3 p,out float g){g=.5;
 if(m==1){g=p.y>1.55?.95:.5;return vec3(.66,.36,.21);}if(m==10)return vec3(.45,.15,.11);if(m==14){g=.2;return vec3(.022,.032,.085);}
 if(m==4||m==5){g=.2;vec3 a=vec3(.022,.032,.085);if(p.y>1.4)return a;float s=smoothstep(.93,.97,abs(sin(p.x*26.)));a=mix(a,vec3(.2,.24,.38),s*.6);if(m==4&&p.z>.12){float v=abs(p.x)-(p.y-.5)*.42;if(v<0.&&p.y<1.06)return vec3(.84,.83,.8);if(v<.085&&p.y>.5&&p.y<1.06)return vec3(.012,.018,.05);}return a;}
 if(m==6)return vec3(.85,.83,.8);if(m==7){g=1.;return vec3(.75,.38,.045);}if(m==8){g=.5;return vec3(.62,.025,.03);}if(m==9){g=.5;return vec3(.016,.012,.011);}g=1.;if(m==12)return vec3(.95);return vec3(.008);}
