uniform vec2 iResolution;
uniform float iTime;

float sdBox(in vec2 p,in vec2 b){
  vec2 d=abs(p)-b;
  return length(max(d,0.))+min(max(d.x,d.y),0.);
}

vec3 palette(float t){
  vec3 a=vec3(.5,.5,.5);
  vec3 b=vec3(.5,.5,.5);
  vec3 c=vec3(1.,1.,1.);
  vec3 d=vec3(.263,.416,.557);
  
  return a+b*cos(6.28318*(c*t+d));
}

void main(){
  vec2 uv=(gl_FragCoord.xy*2.-iResolution.xy)/iResolution.y;
  vec2 uv0=uv;
  vec3 finalColor=vec3(0.);
  
  for(float i=0.;i<4.;i++){
    
    uv=fract(uv*1.5)-.5;
    
    float d=length(uv)*exp(-length(uv0));
    vec3 col=palette(length(uv0)+iTime*.4+i*.4);
    
    d=sin(d*8.+iTime)/8.;
    d=abs(d);
    d=pow(.01/d,1.2);
    
    finalColor+=col*d;
  }
  
  gl_FragColor=vec4(finalColor,1.);
}