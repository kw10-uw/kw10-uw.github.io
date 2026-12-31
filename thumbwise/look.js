/* Why games look real: one small 3D scene (thumb, crate, metal ball, puddle, wall with a window) drawn by a single shader, and every effect is a number in it.
   Loaded by loadGames() with games.js, whose slide kit it uses. One hidden WebGL canvas draws for all slides and the picture is copied into the slide's own canvas,
   so a lesson never holds more than one WebGL context. It draws only when something changes. */
const LOOK=(()=>{
const FRAG=`precision highp float;uniform vec2 R;uniform vec3 uSun,uCam;uniform vec4 uA,uB,uC,uD,uE,uF;uniform vec3 uHero;
#define LIGHT uA.x
#define NMAP uA.y
#define ROUGH uA.z
#define METAL uA.w
#define SHAD uB.x
#define SIZE uB.y
#define AO uB.z
#define REFL uB.w
#define SKY uC.x
#define SSS uC.y
#define FOG uC.z
#define WALL uC.w
#define TEMP uD.x
#define CONT uD.y
#define SAT uD.z
#define EXPO uD.w
#define MODE uE.x
#define NOISE uE.y
#define SKYL uE.z
#define WAVE uE.w
#define LIFT uF.x
#define SEED uF.y
#define TINT uF.z
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.25+ns(p*4.1+3.)*.125+ns(p*8.3+1.)*.0625;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cp(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float body(vec3 p){p-=uHero;p.z/=.8;float d=cp(p,vec3(0,.62,0),vec3(0,.98,0),.44);return max(d,.2-p.y+.02)*.8;}
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){vec2 r=vec2(p.y,1.);vec3 q=p-uHero;float o=length(q-vec3(0,.7,0));
 if(o<1.4){r=mn(r,vec2(body(p),2.));vec3 e=vec3(abs(q.x)-.15,q.y-.96,q.z-.335);r=mn(r,vec2((length(e/vec3(.05,.066,.04))-1.)*.04,3.));
  r=mn(r,vec2(cp(vec3(abs(q.x)-.17,q.y,q.z),vec3(0,.05,0),vec3(0,.3,0),.055),3.));vec3 m=q-vec3(0,.84,.345);float t=length(vec2(length(m.xy)-.11,m.z));if(m.y<-.03)r=mn(r,vec2(t-.018,3.));}
 else r=mn(r,vec2(o-.85,2.));
 r=mn(r,vec2(length(p-vec3(1.2,.42+LIFT,.05))-.42,4.));
 vec3 c=p-vec3(-1.25,.4,-.15);c.xz=ro(.5)*c.xz;r=mn(r,vec2(bx(c,vec3(.4),.03),5.));
 if(WALL>.5){vec3 w=p-vec3(0,6.,-1.75);float d=bx(w,vec3(16.,6.,.12),.02);vec3 k=w-vec3(.0,-4.1,0);k.x=abs(abs(k.x)-.95)-.32;d=max(d,-bx(k,vec3(.2,.75,.5),.02));r=mn(r,vec2(d,6.));}
 return r;}
vec3 nrm(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 sunc(){return SKY<.5?vec3(1.25,1.18,1.05):SKY<1.5?vec3(1.5,.78,.38):SKY<2.5?vec3(.32,.42,.72):vec3(1.05);}
vec3 env(vec3 d,float r){float y=d.y;vec3 c;float s=max(dot(d,uSun),0.);
 if(SKY<.5){c=mix(vec3(.5,.74,1.),vec3(.12,.34,.82),smoothstep(-.05,.7,y));float k=smoothstep(.36,.62,fb(d.xz/(max(y,.0)+.25)*1.3+3.));c=mix(c,vec3(1.),k*.8*smoothstep(0.,.2,y)*(1.-r));}
 else if(SKY<1.5){c=mix(vec3(1.,.55,.25),vec3(.3,.25,.55),smoothstep(-.02,.65,y));float k=smoothstep(.36,.62,fb(d.xz/(max(y,.0)+.25)*1.3+3.));c=mix(c,vec3(1.,.6,.5),k*.6*smoothstep(0.,.2,y)*(1.-r));}
 else if(SKY<2.5){c=mix(vec3(.12,.17,.32),vec3(.02,.03,.1),smoothstep(-.05,.6,y));if(r<.3&&y>.05){vec2 g=d.xz/(y+.3)*26.;float k=h1(floor(g));c+=step(.965,k)*smoothstep(.35,.0,length(fract(g)-.5))*vec3(.9);}}
 else{c=vec3(.2)+vec3(.05)*y;float a=step(.35,y)*step(y,.8)*step(abs(d.x+.5),.32);float b=step(.1,y)*step(y,.75)*step(abs(d.x-.75),.16);c+=mix(vec3(1.9)*a+vec3(1.1,1.2,1.4)*b,vec3(.35),r);}
 if(y<0.)c=mix(c,vec3(.34,.3,.24)*(SKY>1.5&&SKY<2.5?.25:.9),smoothstep(0.,-.12,y));
 c+=sunc()*(pow(s,mix(900.,12.,r))*mix(5.,.35,r)+pow(s,8.)*.12);return c;}
float win(vec3 p,vec3 l){if(WALL<.5||l.z>-.01||p.z<-1.6)return 1.;vec3 h=p+l*((-1.75-p.z)/l.z);vec2 k=vec2(abs(abs(abs(h.x)-.95)-.32)-.2,abs(h.y-1.9)-.75);float w=.015+SIZE*.25;return smoothstep(w,-w,max(k.x,k.y));}
float shad(vec3 p,vec3 l,int n){float v=win(p,l);if(v<.01)return 0.;float k=140.*exp(-4.*sqrt(clamp(SIZE,0.,1.))),r=1.,t=.02;for(int i=0;i<44;i++){if(i>=n)break;float h=map(p+l*t).x;if(h<.0008)return 0.;r=min(r,k*h/t);t+=clamp(h*.8,.012,.16+t*.05);if(t>6.)break;}r=clamp(r,0.,1.);return v*r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<6;i++){float h=.075*float(i);a+=(h-map(p+n*h).x)*w;w*=.78;}return clamp(1.-2.1*a,0.,1.);}
float march(vec3 o,vec3 d,float m,out float id){float t=.01;id=0.;for(int i=0;i<90;i++){vec2 h=map(o+d*t);if(h.x<.0012*max(t,.6)){id=h.y;return t;}t+=h.x*.93;if(t>m)break;}return m;}
float pud(vec2 p){return smoothstep(.02,-.02,length((p-vec2(.25,1.3))*vec2(.5,1.05))-.66+(fb(p*2.2)-.45)*.4);}
/* surface: colour, bumps, roughness, metal */
void mat(vec3 p,inout vec3 n,float id,out vec3 c,out float r,out float m){r=.85;m=0.;c=vec3(.5);float N=NOISE;
 if(id<1.5){float f=mix(.5,fb(p.xz*3.+SEED),N),g=mix(.5,fb(p.xz*15.),N);c=mix(vec3(.42,.36,.28),vec3(.35,.5,.22),smoothstep(.34,.6,f))*(.65+.7*g);if(NMAP>0.){vec2 e=vec2(.02,0);float a=fb(p.xz*9.);n=normalize(n+vec3(a-fb((p.xz+e.xy)*9.),0.,a-fb((p.xz+e.yx)*9.))*1.1*NMAP);}}
 else if(id<2.5){vec3 q=p-uHero;c=vec3(1.,.27,.035);r=.5;if(NMAP>0.&&q.y>.55){vec2 u=vec2(q.x,q.y-.72);float a=length(u*vec2(1.,.85))*62.,s=smoothstep(.16,.24,length(u))*smoothstep(.48,.4,abs(q.x));vec2 g=normalize(u+1e-4);n=normalize(n+vec3(g*cos(a)*.55*NMAP*s*(q.z>0.?1.:.6),0.));c*=mix(1.,.86+.14*sin(a+1.57),s*min(1.,NMAP));}}
 else if(id<3.5){c=vec3(.06,.05,.12);r=.35;}
 else if(id<4.5){r=ROUGH;m=METAL;c=mix(vec3(.85,.2,.3),vec3(.93,.9,.86),METAL);float f=fb(p.xy*4.+p.z*3.+9.);float k=smoothstep(.45,.62,f)*max(0.,N-1.);c=mix(c,vec3(.42,.18,.07)*(.6+f),k);r=mix(r,.95,k);m*=1.-k;}
 else if(id<5.5){vec3 q=p-vec3(-1.25,.4,-.15);q.xz=ro(.5)*q.xz;vec3 a=abs(q);vec2 u=a.x>a.y&&a.x>a.z?q.zy:a.y>a.z?q.xz:q.xy;float w=mix(.5,fb(vec2(u.x*3.,u.y*28.)),min(N,1.));c=vec3(.62,.4,.2)*(.65+.7*w);
  float s=fract((u.y+.4)/.2),g=smoothstep(.0,.07,s)*smoothstep(1.,.93,s);if(NMAP>0.){c*=mix(1.,.55+.45*g,min(1.,NMAP));float t=(s<.12?-1.:s>.88?1.:0.)*.7*NMAP;n=normalize(n+vec3(0.,a.y>a.z&&a.y>a.x?0.:t,0.));}r=.8;}
 else{vec2 u=p.xy*vec2(2.6,5.);u.x+=.5*mod(floor(u.y),2.);vec2 f=fract(u);float g=smoothstep(0.,.06,f.x)*smoothstep(1.,.94,f.x)*smoothstep(0.,.1,f.y)*smoothstep(1.,.9,f.y),v=h1(floor(u));c=mix(vec3(.55,.36,.32),vec3(.72,.5,.42),v)*mix(1.,.75+.5*fb(p.xy*9.),N);
  if(NMAP>0.){c=mix(c,vec3(.45,.42,.4),(1.-g)*min(1.,NMAP));vec2 b=vec2(f.x<.08?-1.:f.x>.92?1.:0.,f.y<.13?-1.:f.y>.87?1.:0.);n=normalize(n+vec3(b*.6+(fb(p.xy*14.)-.45),0.)*NMAP);}}
}
vec3 shade(vec3 p,vec3 d,vec3 n,float id,float full){vec3 g=n,c;float r,m;mat(p,n,id,c,r,m);vec3 s=sunc();
 if(LIGHT<.5)return c*1.05;
 float nl=dot(n,uSun),sh=full>.5?(SHAD>0.&&dot(g,uSun)>0.?mix(1.,shad(p+g*.012,uSun,44),SHAD):1.):1.,ao=full>.5&&AO>0.?mix(1.,occ(p,g),AO):1.;
 float df=max(nl,0.)*sh;vec3 am=SKYL>.5?mix(env(vec3(0,-.5,0),1.),env(normalize(n+vec3(0,.35,0)),1.),.5+.5*n.y)*.62:vec3(SKY>1.5&&SKY<2.5?.16:.34);
 vec3 o=c*(1.-m)*(s*df*1.05+am*ao);
 if(SSS>0.&&id>1.5&&id<2.5){float t=0.;for(int i=1;i<7;i++)t+=smoothstep(.03,-.05,body(p+uSun*.11*float(i)));t/=6.;float bk=exp(-t*3.2);float w=max((nl+.55)/1.55,0.);o+=SSS*(vec3(1.,.2,.05)*s*bk*1.15*pow(max(dot(d,uSun)*.5+.5,0.),1.5)+c*vec3(1.,.35,.22)*s*(w-max(nl,0.))*.55*mix(1.,sh,.5));}
 float a=max(r*r,.004);vec3 h=normalize(uSun-d);float nh=max(dot(n,h),0.),de=nh*nh*(a*a-1.)+1.,D=a*a/(3.14*de*de);vec3 f0=mix(vec3(.04),c,m),F=f0+(1.-f0)*pow(1.-max(dot(n,-d),0.),5.)*(1.-r*.8);
 o+=F*min(D,60.)*.25*max(nl,0.)*sh*s*(SKYL>.5||m<.5||r>.05?1.:1.);
 vec3 rd=reflect(d,n);vec3 e=SKYL>.5?env(rd,sqrt(r)):vec3(.3);if(full>.5&&id>3.5&&id<4.5&&REFL>.0&&SKYL>.5)e=mix(e,vec3(.3,.33,.2)*(s*.6*max(uSun.y,0.)+.2),.9*smoothstep(.02+r*.7,-.02-r*.7,rd.y));if(id>3.5&&id<4.5&&SKYL>.5)e=mix(e,(env(vec3(0,1,0),1.)+vec3(.3,.33,.2)*(s*.6*max(uSun.y,0.)+.2))*.42,r*r*.85);
 o+=F*e*mix(ao,1.,.3)*(m>.5?1.:.8);return o;}
vec3 sc(vec3 o,vec3 d,out float t,out float id){t=march(o,d,15.,id);if(id<.5)return SKYL>.5||LIGHT<.5?env(normalize(vec3(d.x,max(d.y,.012),d.z)),0.):mix(vec3(.62,.7,.78),vec3(.4,.5,.62),max(d.y,0.))*(SKY>1.5&&SKY<2.5?.25:1.);vec3 p=o+d*t,n=nrm(p);
 if(MODE>.5&&MODE<1.5){vec3 c;float r,m;mat(p,n,id,c,r,m);return n*.5+.5;}
 if(MODE>1.5&&MODE<2.5)return vec3(mix(1.,occ(p,n),AO));
 vec3 c=shade(p,d,n,id,1.);
 if(id<1.5&&LIGHT>.5)c=mix(c,SKYL>.5?env(normalize(vec3(d.x,.03,d.z)),.6):vec3(.62,.7,.78)*(SKY>1.5&&SKY<2.5?.25:1.),smoothstep(6.,15.,t));
 if(id<1.5&&REFL>0.&&LIGHT>.5){float w=pud(p.xz);if(w>0.){vec3 wn=normalize(vec3((ns(p.xz*vec2(9.,22.)+uF.w)-.5)*WAVE*.35,1.,(ns(p.xz*vec2(7.,26.)+4.+uF.w)-.5)*WAVE*.35));vec3 rd=reflect(d,wn);rd.y=abs(rd.y);float i2;float t2=march(p+wn*.01,rd,9.,i2);vec3 q=p+rd*t2;vec3 e=i2<.5?(SKYL>.5?env(rd,0.):vec3(.55,.62,.7)):shade(q,rd,nrm(q),i2,0.);float f=.06+.94*pow(1.-max(dot(wn,-d),0.),4.);float sh=SHAD>0.?mix(1.,shad(p+vec3(0,.01,0),uSun,24),.6):1.;c=mix(c,mix(c*.38,e,clamp(f*1.25+.12,0.,1.)),w*REFL)+w*REFL*sunc()*pow(max(dot(rd,uSun),0.),400.)*2.*sh;}}
 return c;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;vec3 ta=vec3(0.,.62,0.),f=normalize(ta-uCam),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);vec3 d=normalize(f*2.35+r*u.x+up*u.y);float t,id;vec3 c=sc(uCam,d,t,id);
 if(MODE<.5||MODE>2.5){if(FOG>0.){float j=h1(gl_FragCoord.xy+.5),e=min(t,8.),a=0.;for(int i=0;i<26;i++){vec3 p=uCam+d*e*(float(i)+j)/26.;a+=shad(p,uSun,16);}a/=26.;float g=pow(max(dot(d,uSun),0.),4.);c=mix(c,vec3(.1,.11,.16),FOG*.35*min(1.,e*.2));c+=sunc()*a*FOG*e*.36*(.5+.8*g);}
  c*=EXPO;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./1.35));
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,SAT);c=(c-.5)*CONT+.5;c*=vec3(1.+TEMP*.16,1.+TEMP*.02,1.-TEMP*.17);c=mix(c,mix(vec3(.02,.2,.26),vec3(1.,.82,.58),smoothstep(0.,1.,l))*(.55+.75*l)+(c-l)*.7,TINT);}
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
const BASE={light:1,nmap:1,rough:.12,metal:1,shad:1,size:.12,ao:1,refl:1,sky:0,sss:1,fog:0,wall:0,temp:0,cont:1.06,sat:1.08,expo:.86,mode:0,noise:1,skyl:1,wave:.25,lift:0,seed:0,tint:0,sun:[78,34],cam:[0,12,4.9],hero:[0,0,0],t:0};
const PLAIN={nmap:0,shad:0,ao:0,refl:0,sss:0,noise:0,skyl:0,rough:.5,metal:0,cont:1,sat:1};
let gl=null,cv=null,U=null,dead=false;
function boot(){if(gl&&!gl.isContextLost())return true;if(dead)return false;cv=document.createElement("canvas");gl=cv.getContext("webgl",{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:"low-power"});if(!gl){dead=true;return false;}
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;},p=gl.createProgram(),v=sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"),f=sh(gl.FRAGMENT_SHADER,FRAG);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){if(!gl.isContextLost()){dead=true;LOOK_ERR=gl.getShaderInfoLog(f)+gl.getProgramInfoLog(p);}gl=null;return false;}
  gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,"a");gl.vertexAttribPointer(gl.getAttribLocation(p,"a"),2,gl.FLOAT,false,0,0);U={};for(const n of ["R","uSun","uCam","uHero","uA","uB","uC","uD","uE","uF"])U[n]=gl.getUniformLocation(p,n);return true;}
let LOOK_ERR="";
function render(s,w,h){if(!boot())return null;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}gl.viewport(0,0,w,h);const D=Math.PI/180,sun=(a,e)=>[Math.sin(a*D)*Math.cos(e*D),Math.sin(e*D),Math.cos(a*D)*Math.cos(e*D)],c=sun(s.cam[0],s.cam[1]).map(x=>x*s.cam[2]);
  gl.uniform2f(U.R,w,h);gl.uniform3fv(U.uSun,sun(...s.sun));gl.uniform3f(U.uCam,c[0],c[1]+.62,c[2]);gl.uniform3fv(U.uHero,s.hero);
  gl.uniform4f(U.uA,s.light,s.nmap,s.rough,s.metal);gl.uniform4f(U.uB,s.shad,s.size,s.ao,s.refl);gl.uniform4f(U.uC,s.sky,s.sss,s.fog,s.wall);gl.uniform4f(U.uD,s.temp,s.cont,s.sat,s.expo);gl.uniform4f(U.uE,s.mode,s.noise,s.skyl,s.wave);gl.uniform4f(U.uF,s.lift,s.seed,s.tint,s.t);
  gl.drawArrays(gl.TRIANGLES,0,3);return cv;}

/* ---------- a picture on a slide ---------- */
const K=GAMES.kit,{say,toggles,choices,d1,frame,beep}=GAMES,pct=x=>Math.round(x*100)+"%";
class View{
  constructor(c,set){this.cv=c;c.look=this;c.classList.add("lk");this.x=c.getContext("2d");this.s={...BASE,...set};this.k=1;this.over=null;this.ro=new ResizeObserver(()=>{if(!c.isConnected)return this.stop();this.go();});this.ro.observe(c);
    this.io=new IntersectionObserver(l=>{this.seen=l[l.length-1].isIntersecting;if(this.seen){this.go();if(this.anim)this.run();}});this.io.observe(c);}
  stop(){this.anim=null;this.ro.disconnect();this.io.disconnect();}
  set(o){Object.assign(this.s,o);this.go();}
  go(){if(this.raf||!this.seen)return;this.raf=requestAnimationFrame(n=>{this.raf=0;this.pace(n);this.draw();});}
  /* a phone that can't keep up while you drag or slide gets a coarser picture instead of a slow one */
  pace(n){const d=n-(this.at||0);this.at=n;if(d>250)return;this.slow=d>42?(this.slow||0)+1:0;if(this.slow>4&&this.k>.5){this.k=Math.max(.5,this.k*.75);this.slow=0;}}
  size(){const w=this.cv.clientWidth,h=this.cv.clientHeight,d=Math.min(1.5,devicePixelRatio||1)*this.k;return [Math.max(2,Math.round(w*d)),Math.max(2,Math.round(h*d))];}
  draw(){const c=this.cv;if(!c.isConnected)return this.stop();if(!c.clientWidth)return;const [w,h]=this.size();if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
    if(this.paint)this.paint(this.x,w,h);else if(this.many)this.many(this.x,w,h);else{const g=render(this.s,w,h);if(g)this.x.drawImage(g,0,0);else this.none(w,h);}
    if(this.over)this.over(this.x,w,h);this.drawn=(this.drawn||0)+1;}
  none(w,h){const x=this.x;x.fillStyle="#1B1440";x.fillRect(0,0,w,h);x.fillStyle="#FFF7DC";x.font=`700 ${Math.round(h/13)}px Fraunces,Georgia,serif`;x.textAlign="center";x.fillText(tr("This phone can't draw the 3D picture."),w/2,h/2);}
  /* moving pictures: only on screen, and never when the phone asks for less motion */
  run(){let last=0;const f=n=>{if(!this.anim)return;if(!this.cv.isConnected)return this.stop();if(!this.seen)return;const d=Math.min(.05,last?(n-last)/1000:0);last=n;this.anim(d);this.draw();requestAnimationFrame(f);};requestAnimationFrame(f);}
  /* drag sideways to move the sun; up and down still scrolls the lesson */
  drag(on){const c=this.cv;let at=null;c.classList.add("lk-d");const mv=d=>{this.s.sun=[((this.s.sun[0]+d)%360+360)%360,this.s.sun[1]];this.go();on&&on();};c.addEventListener("pointerdown",e=>{at=e.clientX;try{c.setPointerCapture(e.pointerId);}catch(x){}});c.addEventListener("pointermove",e=>{if(at===null)return;mv((e.clientX-at)*.7);at=e.clientX;});for(const n of ["pointerup","pointercancel"])c.addEventListener(n,()=>{at=null;});
    c.tabIndex=0;c.addEventListener("keydown",e=>{const d={ArrowLeft:-12,ArrowRight:12}[e.key];if(d){e.preventDefault();e.stopPropagation();mv(d);}});}
}
Object.assign(PL,{"Change it":"Zmień i zobacz","This phone can't draw the 3D picture.":"Ten telefon nie pokaże obrazu 3D.","A 3D picture of our thumb, a crate, a ball and a puddle":"Obraz 3D: nasz kciuk, skrzynia, kula i kałuża","{0} triangles":"liczba trójkątów: {0}","Roughness":"Szorstkość","Metal":"Metal","Not metal":"Inny materiał","Compare":"Porównaj","Next one":"Następny materiał","Your turn: {0}":"Twoje zadanie: {0}","That is it.":"Zgadza się.","Not yet. Look at the highlight.":"Jeszcze nie. Przyjrzyj się odblaskowi.","New seed":"Nowe ziarno","Touches the ground":"Leży na ziemi","Hangs in the air":"Wisi w powietrzu","Right!":"Dobrze!","Not this time.":"Tym razem nie.","Next ball":"Następna kula","What is missing?":"Czego brakuje?","Picture {0} of {1}":"Obraz {0} z {1}","{0} of {1} right":"Dobre odpowiedzi: {0} z {1}","It was: {0}":"Brakowało: {0}","Next picture":"Następny obraz","{0} ms of 16.7":"{0} ms z 16,7","Too slow: the game would stutter.":"Za wolno, gra zaczęłaby się zacinać.","It fits.":"Mieści się.","This is my look":"To jest mój styl","Life of a particle":"Życie cząstki","How many":"Ile cząstek","with":"z efektem","without":"bez efektu"});
const st=document.createElement("style");st.textContent=`.gm-scr .lk{touch-action:pan-y;cursor:default}.gm-scr .lk-d{cursor:ew-resize}.lk-m{display:flex;justify-content:space-between;font-weight:800;font-size:15px}.lk-bar{height:14px;border:3px solid #1B1440;border-radius:9px;background:#fff;overflow:hidden}.lk-bar i{display:block;height:100%;background:#46C46B;transition:width .25s}.lk-bar i.no{background:#C2361F}.lk-f{display:grid;grid-template-columns:1fr 1fr;gap:6px}.lk-f button{border:2.5px solid #1B1440;border-radius:12px;background:#fff;color:#1B1440;font-weight:700;font-size:calc(13.5px*min(1,var(--k,1)));min-height:36px;padding:2px 8px;display:flex;justify-content:space-between;align-items:center;gap:6px;text-align:left;line-height:1.1}.lk-f [aria-pressed=true]{background:#FFE066}.lk-f small{font-weight:800;opacity:.75}@media(max-height:700px){.lk-f button{min-height:31px;font-size:12.5px}}`;document.head.appendChild(st);
const view=(k,set)=>{const c=k.q("canvas");c.setAttribute("aria-label",tr("A 3D picture of our thumb, a crate, a ball and a puddle"));c.setAttribute("role","img");k.q(".gm-ov").hidden=true;return k.v=new View(c,set);};
const NEAR=[14,12,3.7],ROOM={wall:1,sky:1,sun:[195,30],cam:[-30,9,5.2],size:0};
/* Simple ones: a list of states to tap (picks) or one slider. at: the note for a slider value. */
const SIMPLE={
  flat:{base:{...PLAIN,light:0},picks:[{light:0},{light:1}],drag:1},
  bumps:{base:{...PLAIN,nmap:0,noise:1,cam:[0,8,3.6],sun:[60,30]},key:"nmap",r:[0,1.6,.05],at:v=>v<.1?0:v<=1.1?1:2,drag:1},
  bluemap:{base:{cam:[0,10,4.3]},picks:[{mode:0},{mode:1}]},
  shine:{base:{cam:NEAR,rough:.02},key:"rough",r:[0,1,.02],at:v=>v<.15?0:v<=.85?1:2},
  rust:{base:{cam:NEAR,rough:.12},key:"noise",r:[1,2,.05],from:1,at:v=>v<1.1?0:v<=1.65?1:2},
  sunsize:{base:{sun:[118,34],size:0},key:"size",r:[0,1,.02],at:v=>v<.06?0:v<=.45?1:2},
  corners:{base:{sun:[118,34],shad:0},picks:[{ao:0,mode:0},{ao:1,mode:0},{ao:1,mode:2}]},
  skies:{base:{cam:[10,10,4.4]},picks:[{sky:0,sun:[78,34],expo:.86},{sky:1,sun:[78,14],expo:.95},{sky:2,sun:[78,34],expo:1.25},{sky:3,sun:[78,34],expo:.86}]},
  skylight:{base:{sky:1,sun:[78,14]},picks:[{skyl:0},{skyl:1}]},
  puddle:{base:{wave:0,cam:[10,5,4.4]},key:"cam",r:[4,60,1],get:s=>s.cam[1],put:v=>({cam:[10,v,4.4]}),fmt:v=>Math.round(v)+"°",at:v=>v<18?0:v<=38?1:2},
  glow:{base:{sun:[172,24],cam:[8,8,3.3],sss:0},key:"sss",r:[0,1.6,.05],at:v=>v<.15?0:v<=1.1?1:2,drag:1},
  dust:{base:{...ROOM,fog:0},key:"fog",r:[0,2,.05],at:v=>v<.15?0:v<=1.2?1:2},
};
function simple(k,o){const f=k.f,v=view(k,o.base),seen=new Set();let c=0;if(o.drag)v.drag();
  if(o.picks){const ui=()=>{seen.add(c);const all=seen.size===o.picks.length;if(all)k.seen();k.ui(toggles(f.options,i=>i===c)+(f.notes?`<p class="gm-n" role="status">${esc(f.notes[c])}</p>`:"")+(all&&f.why?say("right",f.end,f.why):""));k.click("[data-k]",i=>{c=i;v.set(o.picks[i]);ui();});};v.set(o.picks[0]);ui();return;}
  const get=o.get||(s=>s[o.key]),put=o.put||(x=>({[o.key]:x})),fmt=o.fmt||(x=>pct((x-o.r[0])/(o.r[1]-o.r[0])));let said=false;
  k.ui(k.slider("a",f.options[0],get(v.s),...o.r,fmt)+`<p class="gm-n" role="status">${esc(f.notes[o.at(get(v.s))])}</p><div data-e></div>`);seen.add(o.at(get(v.s)));
  k.slide("a",fmt,x=>{v.set(put(x));const n=o.at(x);seen.add(n);k.note(".gm-n",f.notes[n]);if(seen.size===3&&!said){said=true;k.seen();if(f.why){k.q("[data-e]").innerHTML=say("right",f.end,f.why);k.fit();}}});}

const INKL="#1B1440",noise1=(x,s)=>{const h=i=>Math.abs(Math.sin(i*127.1+s*311.7)*43758.5453)%1,i=Math.floor(x),t=x-i,u=t*t*(3-2*t);return h(i)*(1-u)+h(i+1)*u;},noise2=(x,y,s)=>{const h=(a,b)=>Math.abs(Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453)%1,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-w)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*w;};
const FX=["noise","nmap","rough","ao","skyl","shad","refl","sss","parts","fog","blur","grade"];
/* what the scene looks like without one effect; the last ones are drawn on top or by adding pictures */
const OFF={noise:{noise:0},nmap:{nmap:0},rough:{rough:.55},ao:{ao:0},skyl:{skyl:0},shad:{shad:0},refl:{refl:0},sss:{sss:0}};
const motes=(x,w,h,t,n=46,col="255,236,190")=>{for(let i=0;i<n;i++){const a=noise1(i*3.1,1)*w,b=(noise1(i*5.7,2)*h*1.2-t*h*(.02+.05*noise1(i*2.3,5)))%(h*1.1),y=b<0?b+h*1.1:b,r=(1+2.4*noise1(i*7.3,3))*h/330;x.fillStyle=`rgba(${col},${.35+.6*Math.abs(Math.sin(t*1.3+i))})`;x.beginPath();x.arc(a+Math.sin(t*.7+i)*h*.03,y,r*1.5,0,7);x.fill();}};
const blurred=(s,poses)=>(x,w,h)=>{poses(s).forEach((p,i)=>{const g=render({...s,...p},w,h);if(!g)return;x.globalAlpha=1/(i+1);x.drawImage(g,0,0);});x.globalAlpha=1;};
/* the thumb in the middle of a jump: where it is during the time the picture is taken */
const hop=(s,e,n=14)=>Array.from({length:e<.02?1:n},(_,i,)=>{const t=.32+(e<.02?0:e*(i/(n-1)-.5)*.62);return {hero:[-1.6+t*3.6,Math.max(0,1.15-Math.pow((t-.42)*3.4,2)),.35]};});

const sims={
tris(k){const f=k.f,v=view(k,{}),N=[8,16,32,72,162,512,2048,8192];let a=0;const at=i=>i<3?0:i<6?1:2,seen=new Set([0]);v.paint=(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#8ED8FF");g.addColorStop(1,"#DDF3FF");x.fillStyle=g;x.fillRect(0,0,w,h);const m=Math.max(2,Math.round(Math.sqrt(N[a]/2)/1)),r=m,c=Math.max(3,m),R=h*.4,P=(i,j)=>{const t=Math.PI*i/r,p=2*Math.PI*j/c+.5,y=Math.cos(t),q=Math.sin(t),X=q*Math.cos(p),Z=q*Math.sin(p);return [X,y*.95+Z*.25,Z*.95-y*.25];};
    for(let i=0;i<r;i++)for(let j=0;j<c;j++)for(const t of [[P(i,j),P(i+1,j),P(i+1,j+1)],[P(i,j),P(i+1,j+1),P(i,j+1)]]){const [A,B,C]=t,U=B.map((q,z)=>q-A[z]),V=C.map((q,z)=>q-A[z]),n=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],l=Math.hypot(...n);if(l<1e-6)continue;let s=-1;const M=[0,1,2].map(z=>(A[z]+B[z]+C[z])/3);if(n[0]*M[0]+n[1]*M[1]+n[2]*M[2]>0)s=1;const e=n.map(q=>q*s/l);if(e[2]<0)continue;const b=Math.max(0,e[0]*-.5+e[1]*.62+e[2]*.6);x.fillStyle=`rgb(${60+195*b},${18+118*b},${20+30*b})`;x.strokeStyle=N[a]<600?INKL:x.fillStyle;x.lineWidth=N[a]<600?Math.max(.6,h/260*(N[a]<100?2:1)):1;x.beginPath();t.forEach(q=>x.lineTo(w/2+q[0]*R,h/2-q[1]*R));x.closePath();x.fill();x.stroke();}};
  const count=i=>{const m=Math.max(2,Math.round(Math.sqrt(N[i]/2)));return num((2*Math.max(3,m)*(m-1)).toLocaleString("en-US"));};k.ui(k.slider("a",f.options[0],0,0,N.length-1,1,i=>count(i))+`<p class="gm-n" role="status">${esc(f.notes[0])}</p>`);k.slide("a",i=>count(i),i=>{a=i;seen.add(at(i));if(seen.size===3)k.seen();k.note(".gm-n",f.notes[at(i)]);v.go();});},
fps(k){const f=k.f,v=view(k,{}),F=[12,30,60];let c=0,t=0,shown=0;const seen=new Set([0]);v.paint=(x,w,h)=>{x.fillStyle="#8ED8FF";x.fillRect(0,0,w,h);x.fillStyle="#46C46B";x.fillRect(0,h*.8,w,h*.2);x.fillStyle=INKL;x.fillRect(0,h*.8,w,Math.max(2,h*.012));const R=h*.13,u=(shown*.42)%1,X=-R+u*(w+2*R),Y=h*.8-R-Math.abs(Math.sin(shown*4.4))*h*.42;x.save();x.translate(X,Y);x.rotate(shown*5);x.fillStyle="#FF5FA8";x.strokeStyle=INKL;x.lineWidth=h*.018;x.beginPath();x.arc(0,0,R,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(-R,0);x.lineTo(R,0);x.stroke();x.restore();x.fillStyle=INKL;x.font=`800 ${Math.round(h*.075)}px Fraunces,Georgia,serif`;x.fillText(num(String(F[c]))+" / s",h*.05,h*.11);};
  v.anim=d=>{t+=d;const s=1/F[c];if(t-shown>=s-.004)shown=F[c]===60?t:Math.floor(t/s)*s;};const ui=()=>{k.ui(toggles(f.options,i=>i===c)+(seen.size===3?say("right",f.end,f.why):`<p class="gm-n">${esc(f.ask)}</p>`));k.click("[data-k]",i=>{c=i;seen.add(i);if(seen.size===3)k.seen();ui();});};ui();},
match(k){const f=k.f,v=view(k,{cam:NEAR,rough:.5,metal:0,noise:1}),T=[{m:1,r:[0,.2]},{m:0,r:[.75,1]},{m:0,r:[0,.3]}];let i=0,m=0,r=.5,ok=null;const ui=()=>{if(i>=T.length){k.seen();k.text("");k.ui(say("party",f.end,f.why));return;}k.ui(`<p class="gm-n" style="min-height:0"><b>${tr("Your turn: {0}",esc(f.options[i]))}</b></p>`+toggles([tr("Not metal"),tr("Metal")],x=>x===m)+k.slider("r",tr("Roughness"),r,0,1,.02,pct)+(ok===null?`<button class="gm-b" type="button">${tr("Compare")}</button>`:say(ok?"right":"think",tr(ok?"That is it.":"Not yet. Look at the highlight."),ok?f.notes[i]:"")+(ok?`<button class="gm-b" type="button">${tr("Next one")}</button>`:"")));
    k.click("[data-k]",x=>{m=x;v.set({metal:m});ok=null;ui();});k.slide("r",pct,x=>{r=x;v.set({rough:r});},()=>{if(ok!==null){ok=null;ui();}});k.click(".gm-b",()=>{if(ok){i++;ok=null;}else ok=m===T[i].m&&r>=T[i].r[0]&&r<=T[i].r[1];ui();});};ui();},
hills(k){const f=k.f,v=view(k,{});let c=0;const seen=new Set([0]),H=[x=>noise1(Math.floor(x*60)*7.7,3),x=>noise1(x*5,3),x=>noise1(x*5,3)*.62+noise1(x*13,4)*.22+noise1(x*34,5)*.1+noise1(x*80,6)*.06];v.paint=(x,w,h)=>{x.fillStyle="#8ED8FF";x.fillRect(0,0,w,h);x.fillStyle="#FFE066";x.beginPath();x.arc(w*.84,h*.2,h*.09,0,7);x.fill();const y=i=>h*.92-H[c](i/w)*h*.62;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=2)x.lineTo(i,y(i));x.lineTo(w,h);x.closePath();x.fillStyle="#7A3E8E";x.fill();x.beginPath();for(let i=0;i<=w;i+=2)x.lineTo(i,y(i));x.strokeStyle="#46C46B";x.lineWidth=h*.035;x.lineJoin="round";x.stroke();};
  const ui=()=>{k.ui(toggles(f.options,i=>i===c)+`<p class="gm-n" role="status">${esc(f.notes[c])}</p>`+(seen.size===3?say("right",f.end,f.why):""));k.click("[data-k]",i=>{c=i;seen.add(i);if(seen.size===3)k.seen();v.go();ui();});};ui();},
island(k){const f=k.f,v=view(k,{});let z=3,dt=.5,seed=4,n=0;v.paint=(x,w,h)=>{const W=Math.min(200,w),HH=Math.round(W*h/w),o=v.o||(v.o=document.createElement("canvas"));o.width=W;o.height=HH;const g=o.getContext("2d"),d=g.createImageData(W,HH),C=[[52,120,200],[92,170,230],[240,218,150],[110,185,85],[60,130,70],[140,130,125],[250,250,252]],L=[.36,.44,.49,.62,.74,.84,2];
    for(let j=0;j<HH;j++)for(let i=0;i<W;i++){const a=i/HH*z,b=j/HH*z;let e=noise2(a,b,seed),s=1,m=1,q=1;for(let y=0;y<4;y++){s*=2.1;m*=dt;e+=noise2(a*s+y*9,b*s,seed)*m;q+=m;}e/=q;const r=Math.hypot(i/W-.5,(j/HH-.5)*.9);e=e*1.25-r*r*1.5+.05;const c=C[L.findIndex(u=>e<u)],p=(j*W+i)*4;d.data[p]=c[0];d.data[p+1]=c[1];d.data[p+2]=c[2];d.data[p+3]=255;}g.putImageData(d,0,0);x.imageSmoothingEnabled=false;x.drawImage(o,0,0,w,h);};
  k.ui(k.slider("z",f.options[0],z,1.5,9,.25,x=>d1(x))+k.slider("d",f.options[1],dt,0,.8,.05,pct)+`<button class="gm-b" type="button">${tr("New seed")}</button><div data-e></div>`);k.slide("z",x=>d1(x),x=>{z=x;v.go();});k.slide("d",pct,x=>{dt=x;v.go();});k.click(".gm-b",()=>{seed=1+Math.floor(Math.random()*9999);v.seed=seed;v.go();if(++n===3){k.seen();k.text("");k.q("[data-e]").innerHTML=say("right",f.end,f.why);k.fit();}});},
float(k){const f=k.f,v=view(k,{shad:0,ao:0,refl:0,sun:[60,62],cam:[6,16,4.7]}),L=[.5,0,.36,0];let i=0,g=-1,ok=0;const ui=()=>{if(i>=L.length){k.seen();k.text("");k.ui(say("wink",tr("{0} of {1} right",ok,L.length),f.why));return;}const up=L[i]>0,hit=g===+up;k.ui(g<0?`<p class="gm-n" style="min-height:0"><b>${esc(f.ask)}</b> ${i+1} / ${L.length}</p><div class="gm-2">${["Touches the ground","Hangs in the air"].map(x=>`<button class="gm-b alt" type="button">${tr(x)}</button>`).join("")}</div>`:say(hit?"right":"think",tr(hit?"Right!":"Not this time."),f.notes[+up])+`<button class="gm-b" type="button">${tr("Next ball")}</button>`);
    k.click(".gm-b",j=>{if(g<0){g=j;ok+=g===+up;v.set({shad:1,ao:1});}else{i++;g=-1;if(i<L.length)v.set({lift:L[i],shad:0,ao:0});}ui();});};v.s.lift=L[0];ui();},
sparks(k){const f=k.f,v=view(k,{sky:2,expo:1.15,cam:[0,9,5.4],sun:[78,34]});let c=0,n=60,life=1.2,P=[],bg=null,acc=0;const M=[{v:[0,-.55,.14],g:-.12,col:t=>`hsla(${50-42*t},100%,${68-26*t}%,${1-t})`,r:t=>.034*(1-t*.6),at:()=>[.8+(Math.random()-.5)*.1,.95]},{v:[.03,.16,.03],g:0,col:t=>`rgba(255,255,255,${Math.min(1,4*(1-t))})`,r:()=>.0085,at:()=>[Math.random()*1.1-.05,-.03]},{v:[0,-.62,.62],g:1.5,col:t=>`rgba(255,${230-120*t},120,${1-t*t})`,r:()=>.0075,at:()=>[.72,.6]}];const seen=new Set([0]);
  const add=()=>{const m=M[c],[a,b]=m.at();P.push({x:a,y:b,vx:m.v[0]+(Math.random()-.5)*m.v[2],vy:m.v[1]*(.7+Math.random()*.6),t:0});};
  v.paint=(x,w,h)=>{if(!bg||bg.width!==w||bg.height!==h){const g=render(v.s,w,h);bg=document.createElement("canvas");bg.width=w;bg.height=h;if(g)bg.getContext("2d").drawImage(g,0,0);}x.drawImage(bg,0,0);x.globalCompositeOperation=c===1?"source-over":"lighter";for(const p of P){const t=p.t/p.l;x.fillStyle=M[c].col(t);x.beginPath();x.arc(p.x*w,p.y*h,Math.max(1,M[c].r(t)*h*1.4),0,7);x.fill();}x.globalCompositeOperation="source-over";};
  const step=d=>{const L=life*(c===1?4:1);acc+=n*d/L;while(acc>1){acc--;add();P[P.length-1].l=L*(.7+Math.random()*.6);}for(const p of P){p.t+=d;p.x+=p.vx*d*(c===2?.6:1);p.y+=p.vy*d;p.vy+=M[c].g*d;}P=P.filter(p=>p.t<p.l&&p.y<1.05).slice(-500);};const settle=()=>{P=[];acc=0;for(let i=0;i<90;i++)step(.05);};v.step=step;v.count=()=>P.length;settle();if(!still())v.anim=step;
  const ui=()=>{k.ui(toggles(f.options,i=>i===c)+k.slider("n",tr("How many"),n,1,200,1,x=>Math.round(x))+k.slider("l",tr("Life of a particle"),life,.2,2.5,.1,x=>tr("{0} s",d1(x*(c===1?4:1))))+(seen.size===3?say("right",f.end,f.why):""));k.click("[data-k]",i=>{c=i;seen.add(i);if(seen.size===3){k.seen();k.text("");}settle();v.go();ui();});k.slide("n",x=>Math.round(x),x=>{n=x;if(still()){settle();v.go();}});k.slide("l",x=>tr("{0} s",d1(x*(c===1?4:1))),x=>{life=x;if(still()){settle();v.go();}});};ui();},
shutter(k){const f=k.f,v=view(k,{cam:[0,10,5.6],sun:[60,48]});let e=0;const at=x=>x<.06?0:x<=.45?1:2,seen=new Set([0]);v.many=(x,w,h)=>blurred(v.s,s=>hop(s,e))(x,w,h);const fmt=x=>pct(x);k.ui(k.slider("a",f.options[0],0,0,1,.02,fmt)+`<p class="gm-n" role="status">${esc(f.notes[0])}</p>`);k.slide("a",fmt,x=>{e=x;v.e=x;seen.add(at(x));if(seen.size===3)k.seen();k.note(".gm-n",f.notes[at(x)]);v.go();});},
mood(k){const f=k.f,v=view(k,{sky:0,sun:[78,30]}),M=[{temp:0,cont:1.06,sat:1.08,tint:0,expo:.86},{temp:1,cont:1.05,sat:1.25,tint:0,expo:.95},{temp:-1.1,cont:1.2,sat:.45,tint:0,expo:.6},{temp:0,cont:1.12,sat:1.1,tint:.75,expo:.8}];let c=0;const seen=new Set([0]),fm=x=>(x>0?"+":x<0?"−":"")+Math.round(Math.abs(x)*100);const ui=()=>{const s=v.s;k.ui(toggles(f.options,i=>i===c)+`<p class="gm-n" role="status" style="min-height:1.35em">${esc(f.notes[c])}</p>`+k.slider("t",f.labels[0],s.temp,-1.5,1.5,.05,fm)+k.slider("c",f.labels[1],s.cont,.6,1.6,.02,x=>pct(x))+k.slider("s",f.labels[2],s.sat,0,1.8,.02,x=>pct(x)));k.click("[data-k]",i=>{c=i;seen.add(i);if(seen.size===4)k.seen();v.set(M[i]);ui();});k.slide("t",fm,x=>v.set({temp:x}));k.slide("c",x=>pct(x),x=>v.set({cont:x}));k.slide("s",x=>pct(x),x=>v.set({sat:x}));};v.s={...v.s,...M[0]};ui();},
/* final */
missing(k){const f=k.f,v=view(k,{}),R=[{off:"shad",b:{sun:[118,34],size:.15},o:[2,0,1],n:0},{off:"refl",b:{cam:[8,8,4.6],wave:.15},o:[3,1,0],n:1},{off:"nmap",b:{cam:[0,9,3.7],sun:[62,30]},o:[1,2,0],n:2},{off:"sss",b:{sun:[172,24],cam:[8,8,3.4]},o:[0,3,1],n:3},{off:"fog",b:{...ROOM,fog:1},o:[1,4,3],n:4}];let i=0,g=-1,ok=0;const put=full=>{const r=R[i];v.s={...BASE,...r.b,...(full?{}:r.off==="fog"?{fog:0}:OFF[r.off])};v.go();};
  const ui=()=>{if(i>=R.length){k.seen();k.text("");k.ui(say("party",tr("{0} of {1} right",ok,R.length),f.why));return;}const r=R[i];k.text(tr("Picture {0} of {1}",i+1,R.length)+". "+tr("What is missing?"));k.ui(g<0?`<div class="gm-o">${r.o.map(x=>`<button type="button">${esc(f.options[x])}</button>`).join("")}</div>`:say(r.o[g]===r.n?"right":"think",r.o[g]===r.n?tr("Right!"):tr("It was: {0}",f.options[r.n]),f.notes[i])+`<div class="gm-2"><button class="gm-b alt" type="button" data-w>${tr(v.full?"without":"with")}</button><button class="gm-b" type="button" data-n>${tr("Next picture")}</button></div>`);
    k.click(".gm-o button",x=>{g=x;ok+=r.o[x]===r.n;play(r.o[x]===r.n?"right":"wrong",1,.05);v.full=true;put(true);ui();});k.click("[data-w]",()=>{v.full=!v.full;put(v.full);ui();});k.click("[data-n]",()=>{i++;g=-1;v.full=false;if(i<R.length)put(false);ui();});};put(false);ui();},
budget(k){const f=k.f,C=[.8,.6,.2,2.2,1.2,3.4,2.8,1.6,1.8,3.6,1.4,.4],v=view(k,{cam:[4,10,4.8]});let on=new Set((S.look&&S.look.fx||[]).filter(x=>FX.includes(x))),t=0,done=false;const base=4;
  const put=()=>{let s={...BASE,cam:[4,10,4.8],sky:1,sun:[112,20],size:.15,expo:.95,cont:1,sat:1};for(const x in OFF)if(!on.has(x))s={...s,...OFF[x]};if(on.has("fog"))s={...s,fog:.35};if(on.has("grade"))s={...s,tint:.45,cont:1.12,sat:1.15};v.s=s;v.many=on.has("blur")?(x,w,h)=>blurred(s,q=>hop(q,.35,8).map(p=>({hero:[p.hero[0]*.5,p.hero[1]*.5,0]})))(x,w,h):null;v.over=on.has("parts")?(x,w,h)=>motes(x,w,h,2):null;v.go();},sum=()=>base+[...on].reduce((a,x)=>a+C[FX.indexOf(x)],0);
  const ui=()=>{const m=sum(),bad=m>16.7;if(done){k.text("");k.ui(say("party",f.end,f.why)+`<button class="gm-b alt" type="button">${tr("Keep tuning")}</button>`);k.click(".gm-b",()=>{done=false;k.text(k.s.body);ui();});return;}
    k.ui(`<div class="lk-m"><span>${tr("{0} ms of 16.7",d1(m))}</span><span>${tr(bad?"Too slow: the game would stutter.":"It fits.")}</span></div><div class="lk-bar"><i class="${bad?"no":""}" style="width:${Math.min(100,m/16.7*100)}%"></i></div><div class="lk-f">${f.options.map((o,i)=>`<button type="button" data-k="${i}" aria-pressed="${on.has(FX[i])}">${esc(o)}<small>${d1(C[i])}</small></button>`).join("")}</div><button class="gm-b" type="button" ${bad||on.size<3?"disabled":""}>${tr("This is my look")}</button>`);
    k.click("[data-k]",i=>{on.has(FX[i])?on.delete(FX[i]):on.add(FX[i]);put();ui();});k.click(".gm-b",()=>{done=true;S.look={...(S.look||{}),fx:FX.filter(x=>on.has(x))};k.seen();ui();});};put();ui();}
};
const DEMO={
  flat:[{...PLAIN,light:0},{...PLAIN,shad:1,sun:[118,34],size:.1}],surface:[{cam:NEAR,rough:.02,metal:1,nmap:0,sat:1.5},{cam:NEAR,rough:.45,metal:1,nmap:1,noise:1.7}],ground:[{shad:0,ao:0,expo:.6,sun:[118,34]},{size:.35,sun:[118,34]}],
  sky:[{refl:1,rough:0,wave:0,sky:3,cam:[8,8,4.4],nmap:0},{sky:1,sun:[78,14],expo:.95,cam:[8,6,4.4],wave:.2}],glow:[{expo:1.35,sat:1.6,sss:0,sun:[172,24],cam:[8,8,3.6]},{...ROOM,fog:1,sss:1.2}],mood:[{sat:1.8,cont:1.5,temp:.6},{sky:1,sun:[112,14],tint:.6,cont:1.1,expo:.85}]};
function lookAi(sec,s){const k=K(sec,s),f=k.f,v=f.demo?view(k,{...DEMO[f.demo][0]}):null,o=x=>esc(LANG==="pl"?"„"+x+"”":"“"+x+"”"),q=(x,i,c)=>`<button class="gm-q" type="button" data-k="${i}" aria-pressed="${c===i}"><small>${tr(i?"Clear":"Vague")}</small>${o(x)}</button>`;let c=-1;if(v)v.s={...BASE,...PLAIN};
  const ui=()=>{k.ui(q(f.vague,0,c)+q(f.clear,1,c)+(c<0?"":say(c?"right":"think",tr("You get"),c?f.why:f.got))+(v&&c>=0?`<p class="gm-x">${tr("An example made for this slide, not a live AI.")}</p>`:""));k.click("[data-k]",i=>{c=i;k.text("");if(v){v.s={...BASE,...DEMO[f.demo][i]};v.over=f.demo==="mood"&&i?(x,w,h)=>motes(x,w,h,2,34):null;v.go();}if(i)k.seen();ui();});};ui();}
function lookBrief(sec,s){const k=K(sec,s),f=s.fields,fx=S.look&&S.look.fx&&S.look.fx.length?S.look.fx:f.usual,t=[...f.lines,...FX.map((x,i)=>fx.includes(x)?f.parts[i]:null).filter(Boolean),...f.last].join("\n");GAMES.copyBox(k,t);}
const screen=`<div class="gm-scr"><canvas></canvas><div class="gm-ov" hidden><span></span></div></div>`;
const tpl={look(s){return frame(s,"Change it",screen);},look_ai(s){return frame(s,"Say it to the AI",s.fields.demo?screen:"");},look_brief(s){return frame(s,"Take it with you","");}};
const wire={look:(sec,s)=>{const k=K(sec,s),n=s.fields.sim;SIMPLE[n]?simple(k,SIMPLE[n]):sims[n](k);},look_ai:lookAi,look_brief:lookBrief};
return {render,BASE,PLAIN,View,tpl,wire:(sec,s)=>{if(wire[s.template])wire[s.template](sec,s);},err:()=>LOOK_ERR,SIMPLE,FX};
})();
