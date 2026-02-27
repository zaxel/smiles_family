uniform vec2 iResolution;
uniform float iTime;
uniform vec2 iMouse;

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
  // vec4 col = vec4(0.9, 0.65, 0.1, 1.0);
  vec2 local=uv;
  vec2 mirrored=local;
  mirrored.x=abs(mirrored.x);
  
  vec4 col=vec4(.98,.7,.05,1.);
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
  float cheek=S(.2,.01,cheekD)*.8;
  cheek*=S(.17,.16,cheekD);
  col.rgb=mix(col.rgb,vec3(1.,.2,.1),cheek);
  
  return col;
}
vec4 Eye(vec2 uv, float side, vec2 mouse, float smile){
  uv-=.5;
  uv.x *= side;
  float d=length(uv);
  
  vec4 irisColor=vec4(.3,.5,1.,1.);
  irisColor.rgb*=1.+S(.3,.03,d);
  
  vec4 col=mix(vec4(1.),irisColor,S(.1,.7,d)*.4);
  col.rgb*=1.-S(.45,.5,d)*.6*sat(-uv.y-uv.x*side);

  float moveD = length(uv - mouse*.5);
  col.rgb=mix(col.rgb,vec3(0.),S(.31,.29,moveD));
  float irisMask = S(.28,.25,moveD); 
  col.rgb=mix(col.rgb,irisColor.rgb, irisMask);
  
  float pupilSize = mix(0.45, 0.17, smile);
  float pupilMask = S(pupilSize, pupilSize *0.85, moveD);
  pupilMask *= irisMask*1.1;

  moveD = length(uv - mouse*.7);
  col.rgb=mix(col.rgb,vec3(0.),pupilMask);

  vec2 offs = vec2(sin(iTime*3.0 + uv.y*15.0), sin(iTime*3.0 + uv.x*15.0));
  // offs *= 0.1; //wet eye
  offs *= 0.01 * (1.0 - smile); 
  uv += offs;

  float highlight=S(.1,.09,length(uv-vec2(-.15,.15)));
  highlight+=S(.07,.05,length(uv+vec2(-.08,.08)));
  col.rgb=mix(col.rgb,vec3(1.),highlight);
  
  col.a=S(.5,.48,d);
  
  return col;
}
vec4 Mouth(vec2 uv, float smile){
  uv-=.5;

  uv.x *= mix(2.5, 1.0, smile);

  uv.y*=1.5;
  uv.y-=uv.x*uv.x*2. * smile;
  float d=length(uv);
  
  vec4 col=vec4(.6,.2,.05,1.);
  col.a=S(.50,.48,d);

  vec2 tuv = uv; 
  tuv.y += (abs(tuv.x) *.5 +0.1) * (1.0 - smile);
  
  float td=length(tuv-vec2(0.,.6));
  vec3 toothCol=vec3(1.)*S(.6,.4,d);
  col.rgb=mix(col.rgb,toothCol,S(.4,.37,td));
  
  td=length(uv+vec2(0.,.5));
  col.rgb=mix(col.rgb,vec3(1.,.6,.6),S(.5,.25,td));
  return col;
}

vec4 Brow(vec2 uv, float smile){
  smile = 1.0 - smile;
  float offs = mix(0.2, 0.0, smile);
  uv.y += offs;

  float y=uv.y;
  uv-=.5;

  uv.y += uv.x * mix(0.5, 0.8, smile) -mix(0.1, 0.2, smile);
  uv.y +=0.3;
  uv.x -= mix(0.0, 0.1, smile);
  vec4 col=vec4(0.);
  
  float blur=.1;
  
  float d1=length(uv);
  float s1=S(.47,.45-blur,d1);
  float d2=length(uv-vec2(.1,-.2)*.7);
  float s2=S(.5,.5-blur,d2);
  
  float browMask=sat(s1-s2);
  
  float colMask=remap01(.6, 0.7, y)*.75;
  colMask*=S(.6,.9,browMask);
  colMask*=smile;
  vec4 browCol=mix(vec4(.4,.3,.2,1.),vec4(1.,.75,.5,1.),colMask);
  
  uv.y+=.15 - offs+0.01;
  // blur+=.1;
  blur+= mix(0.0, 0.1, smile);
  d1=length(uv);
  s1=S(.45,.45-blur,d1);
  d2=length(uv-vec2(.1,-.2)*.7);
  s2=S(.5,.5-blur,d2);
  float shadowMask=sat(s1-s2);
  
  col=mix(col,vec4(0.,0.,0.,1.),S(.0,1.,shadowMask)*.5);
  
  col=mix(col,browCol,S(.2,.4,browMask));
  
  return col;
}

vec4 Smiley(vec2 uv,vec2 p,float size, vec2 mouse, float smile){
  uv-=p;//translating coordinates system
  uv/=size;//scaling coordinates system

  // uv -= mouse *(0.5 - length(uv))*0.3;
  uv -= mouse *(0.25 - dot(uv, uv));
  
  vec2 local=uv;
  float side = sign(uv.x);
  local.x=abs(local.x);
  
  vec4 col=vec4(0.);
  
  vec4 head=Head(uv);
  vec4 eye=Eye(within(local,vec4(.03,-.1,.37,.25)), side, mouse, smile);
  vec4 mouth=Mouth(within(local,vec4(-.3,-.45,.3,-.15)), smile);
  vec4 brow=Brow(within(local,vec4(.03,.2,.4,.45)), smile);
  
  col=mix(col,head,head.a);
  col=mix(col,eye,eye.a);
  col=mix(col,mouth,mouth.a);
  col=mix(col,brow,brow.a);
  
  return col;
}

void main(){
  vec2 uv=gl_FragCoord.xy/iResolution.xy;
  uv-=vec2(.5);
  uv.x*=iResolution.x/iResolution.y;

  vec2 mouse = iMouse.xy /iResolution.xy;
  mouse -= .5;
  
  float smile = cos(iTime) * 0.5 + 0.5;

  vec4 smiley1=Smiley(uv,vec2(0.,0.),1.0, mouse, smile);

  // vec4 smiley2=Smiley(uv,vec2(0.2,0.3),0.1, mouse);
  // vec4 smiley3=Smiley(uv,vec2(0.2,-0.4),0.1, mouse);
  // vec4 smiley4=Smiley(uv,vec2(-0.4,-0.3),0.1, mouse);
  
    
  gl_FragColor=smiley1;
  // gl_FragColor+=smiley2;
  // gl_FragColor+=smiley3;
  // gl_FragColor+=smiley4;
 


  gl_FragColor.a=1.;
}