uniform vec2 iResolution;
uniform float iTime;
uniform vec2 iMouse;
uniform sampler2D iTexture;
uniform vec2 iImageRes;
uniform float iWidth;
uniform float iSmile;
uniform float iLoaded;

#define sat(x)clamp(x,0.,1.)
#define S(a,b,n)smoothstep(a,b,n)

float Circle(vec2 uv,vec2 p,float r,float blur){
  float d=length(uv-p);
  float c=smoothstep(r,r-blur,d);
  return c;
}
float remap01(float a,float b,float n){
  return sat((n-a)/(b-a));
}

vec2 within(vec2 uv,vec4 rect){
  return(uv-rect.xy)/(rect.zw-rect.xy);
}

float remap(float a,float b,float c,float d,float n){
  return remap01(a,b,n)*(d-c)+c;
}

vec4 Head(vec2 uv){
  vec2 local=uv;
  vec2 mirrored=local;
  mirrored.x=abs(mirrored.x);
  vec4 col=vec4(0.94, 0.8, 0.29, 1.0);
  float d=length(local);
  col.a=1.-smoothstep(.48,.5,d);
  
  float faceShade=remap01(.35,.5,d);
  faceShade*=faceShade;
  col.rgb*=1.-faceShade*.3;
  
  col.rgb=mix(col.rgb,vec3(.7,.33,.08),smoothstep(.47,.48,d));
  
  // float highlightMask = S(0.41, 0.41, d);
  float highlightMask=S(.41,.405,d);
  highlightMask*=remap(.41,0.,.7,0.,local.y);
  highlightMask*=S(.18,.19,length(uv-vec2(.21,.08)));
  highlightMask*=S(.18,.19,length(uv-vec2(-.21,.08)));
  col.rgb=mix(col.rgb,vec3(1.),highlightMask);
  
  float cheekD=length(mirrored-vec2(.22,-.20));
  float cheek=S(.2,.01,cheekD)*.4;
  cheek*=S(.17,.16,cheekD);
  col.rgb=mix(col.rgb,vec3(1.,.2,.1),cheek);
  
  return col;
}

vec4 Eye(vec2 uv,float side,vec2 mouse,float smile){
  uv-=.5;
  uv.x*=side;
  float d=length(uv);
  
  vec4 irisColor=vec4(.3,.5,1.,1.);
  irisColor.rgb*=1.+S(.3,.03,d);
  
  vec4 col=mix(vec4(1.),irisColor,S(.1,.7,d)*.4);
  col.rgb*=1.-S(.45,.5,d)*.6*sat(-uv.y-uv.x*side);
  
  float moveD=length(uv-mouse*.5);
  col.rgb=mix(col.rgb,vec3(0.),S(.31,.29,moveD));
  float irisMask=S(.28,.25,moveD);
  col.rgb=mix(col.rgb,irisColor.rgb,irisMask);
  
  float pupilSize=mix(.45,.17,smile);
  float pupilMask=S(pupilSize,pupilSize*.85,moveD);
  pupilMask*=irisMask*1.1;
  
  moveD=length(uv-mouse*.7);
  col.rgb=mix(col.rgb,vec3(0.),pupilMask);
  
  vec2 offs=vec2(sin(iTime*3.+uv.y*15.),sin(iTime*3.+uv.x*15.));
  // offs *= 0.1; //wet eye
  offs*=.01*(1.-smile);
  uv+=offs;
  
  float highlight=S(.1,.09,length(uv-vec2(-.15,.15)));
  highlight+=S(.07,.05,length(uv+vec2(-.08,.08)));
  col.rgb=mix(col.rgb,vec3(1.),highlight);
  
  col.a=S(.5,.48,d);
  
  return col;
}

vec4 Mouth(vec2 uv,float smile){
  uv-=.5;
  
  uv.x*=mix(2.5,1.,smile);
  
  uv.y*=1.5;
  uv.y-=uv.x*uv.x*2.*smile;
  float d=length(uv);
  
  vec4 col=vec4(.6,.2,.05,1.);
  col.a=S(.50,.48,d);
  
  vec2 tuv=uv;
  tuv.y+=(abs(tuv.x)*.5+.1)*(1.-smile);
  
  float td=length(tuv-vec2(0.,.6));
  vec3 toothCol=vec3(1.)*S(.6,.4,d);
  col.rgb=mix(col.rgb,toothCol,S(.4,.37,td));
  
  td=length(uv+vec2(0.,.5));
  col.rgb=mix(col.rgb,vec3(1.,.6,.6),S(.5,.25,td));
  return col;
}

vec4 Brow(vec2 uv,float smile){
  smile=1.-smile;
  float offs=mix(.2,0.,smile);
  uv.y+=offs;
  
  float y=uv.y;
  uv-=.5;
  
  uv.y+=uv.x*mix(.5,.8,smile)-mix(.1,.2,smile);
  uv.y+=.3;
  uv.x-=mix(0.,.1,smile);
  vec4 col=vec4(0.);
  
  float blur=.1;
  
  float d1=length(uv);
  float s1=S(.47,.45-blur,d1);
  float d2=length(uv-vec2(.1,-.2)*.7);
  float s2=S(.5,.5-blur,d2);
  
  float browMask=sat(s1-s2);
  
  float colMask=remap01(.6,.7,y)*.75;
  colMask*=S(.6,.9,browMask);
  colMask*=smile;
  vec4 browCol=mix(vec4(.4,.3,.2,1.),vec4(1.,.75,.5,1.),colMask);
  
  uv.y+=.15-offs+.01;
  // blur+=.1;
  blur+=mix(0.,.1,smile);
  d1=length(uv);
  s1=S(.45,.45-blur,d1);
  d2=length(uv-vec2(.1,-.2)*.7);
  s2=S(.5,.5-blur,d2);
  float shadowMask=sat(s1-s2);
  
  col=mix(col,vec4(0.,0.,0.,1.),S(.0,1.,shadowMask)*.7);
  
  col=mix(col,browCol,S(.2,.4,browMask));
  
  return col;
}

vec4 Smiley(vec2 uv,vec2 p,float size,vec2 mouse,float smile){
  uv-=p;//translating coordinates system
  uv/=size;//scaling coordinates system
  
  // uv-=mouse*(.5-length(uv))*.3;
  uv -= mouse *(0.25 - dot(uv, uv))*.5; //face skew
  
  vec2 local=uv;
  float side=sign(uv.x);
  local.x=abs(local.x);
  
  vec4 col=vec4(0.);
  
  vec4 head=Head(uv);
  vec4 eye=Eye(within(local,vec4(.03,-.1,.37,.25)),side,mouse,smile);
  vec4 mouth=Mouth(within(local,vec4(-.3,-.45,.3,-.15)),smile);
  vec4 brow=Brow(within(local,vec4(.03,.2,.4,.45)),smile);
  
  col=mix(col,head,head.a);
  col=mix(col,eye,eye.a);
  col=mix(col,mouth,mouth.a);
  col=mix(col,brow,brow.a);
  
  return col;
}

vec2 coverUV(vec2 uv,vec2 screenRes,vec2 imageRes)
{
  float screenAspect=screenRes.x/screenRes.y;
  float imageAspect=imageRes.x/imageRes.y;
  vec2 newUV=uv;
  if(screenAspect<imageAspect){
    newUV.x*=(screenAspect/imageAspect);
  }else{
    float scaleY=imageAspect/screenAspect;
    newUV.y=(newUV.y-.5)*scaleY+.5;
  }
  return newUV;
}

void main(){
  vec2 uv=gl_FragCoord.xy/iResolution.xy;
  vec2 uvFit=coverUV(uv,iResolution,iImageRes);
  vec4 bg=texture2D(iTexture,uvFit);
  
  uvFit-=vec2(.5);
  uvFit.x*=1.8;
  
  vec2 mouse=iMouse.xy/iResolution.xy;
  mouse-=.5;
  
  float smile = iSmile;
  
  vec4 smiley1=Smiley(uvFit,vec2(-.51,-.07),.51,mouse,smile);
  smiley1.a *= iLoaded;
  // smiley1.a = 0.5;

  float hole1=Circle(uvFit,vec2(-.26,-.162),.026,.003);
  float hole2=Circle(uvFit,vec2(-.309,-.185),.026,.003);
  float hole3=Circle(uvFit,vec2(-.365,-.213),.03,.003);
  float hole4=Circle(uvFit,vec2(-.34,-.234),.03,.003);
  float hole5=Circle(uvFit,vec2(-.3,-.234),.03,.003);
  float hole6=Circle(uvFit,vec2(-.28,-.22),.03,.003);
  float hole7=Circle(uvFit,vec2(-.378,-.26),.03,.003);
  float hole8=Circle(uvFit,vec2(-.444,-.245),.03,.003);
  float hole9=Circle(uvFit,vec2(-.487,-.273),.03,.003);
  float hole10=Circle(uvFit,vec2(-.42,-.278),.03,.003);
  float hole11=Circle(uvFit,vec2(-.55,-.293),.03,.003);
  float hole12=Circle(uvFit,vec2(-.53,-.294),.03,.003);
  float hole13=Circle(uvFit,vec2(-.605,-.295),.03,.003);
  float hole14=Circle(uvFit,vec2(-.5,-.47),.2,.003);
  float hole15=Circle(uvFit,vec2(-.444,-.249),.03,.003);
  
  smiley1.a*=(1.-hole1);
  smiley1.a*=(1.-hole2);
  smiley1.a*=(1.-hole3);
  smiley1.a*=(1.-hole4);
  smiley1.a*=(1.-hole5);
  smiley1.a*=(1.-hole6);
  smiley1.a*=(1.-hole7);
  smiley1.a*=(1.-hole8);
  smiley1.a*=(1.-hole9);
  smiley1.a*=(1.-hole10);
  smiley1.a*=(1.-hole11);
  smiley1.a*=(1.-hole12);
  smiley1.a*=(1.-hole13);
  smiley1.a*=(1.-hole14);
  smiley1.a*=(1.-hole15);

  vec4 finalColor=mix(bg,smiley1,smiley1.a);
  gl_FragColor=finalColor;
}