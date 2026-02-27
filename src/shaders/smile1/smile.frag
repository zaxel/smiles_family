uniform vec2 iResolution;
uniform float iTime;

float circle(vec2 uv,vec2 p,float r,float blur){
  float d=length(uv-p);
  float c=smoothstep(r,r-blur,d);
  return c;
}

float smiley(vec2 uv,vec2 p, float size){
  uv -= p; //translating coordinates system
  uv /= size; //scaling coordinates system
  float faceMask=0.;
  
  float face=circle(uv, vec2(0.0), 0.4, 0.02);
  float leftEye=circle(uv, vec2(-.1,.11),.07,.01);
  float rightEye=circle(uv, vec2(.1,.11),.07,.01);
  
  float mouth=circle(uv,vec2(0.,-.03),.25,.01);
  mouth-=circle(uv,vec2(0.,.1),.25,.01);
  faceMask-=mouth;
  
  faceMask+=face;
  faceMask-=leftEye;
  faceMask-=rightEye;
  return faceMask;
}

float band(float u, float start, float end, float blur){
  float step1 = smoothstep(start-blur, start+blur, u);
  float step2 = smoothstep(end+blur, end-blur, u);
  return step1 * step2;
}
float rectangle(vec2 uv, float left, float top, float right, float bottom, float blur){
  float step1 = band(uv.x, left, right, blur);
  float step2 = band(uv.y, bottom, top, blur);
  return step1 * step2;
  return step2;
}

float remap01(float a, float b, float n){
  return (n-a) / (b-a);
}

float remap(float a, float b, float c, float d, float n){
  return remap01(a, b, n) * (d-c) + c;
}

float blur = 0.1;

void main(){
  vec2 uv=gl_FragCoord.xy/iResolution.xy;
  uv-=vec2(.5);
  uv.x*=iResolution.x/iResolution.y;
  
  vec3 col=vec3(0.);
  
  // float smile1 = smiley(uv,vec2(0.0, 0.1), 0.1);

  float mask = smoothstep(-0.4, 0.4, uv.x);
  float mask2 = band(uv.x, -0.3, 0.3, 0.1);



  float x = uv.x;
  float y = uv.y;

  // x -= y *0.3;
  // y += x*x-0.25; 
  // float m = -(x-0.5)*(x+0.5); 
  // y -= .4*m*m; 
  // y -= m; 
  // -(x-0.5)(x+0.5);

  float m = sin(x*8.0+iTime*2.0) * 0.2;
  y -= m;
  // y *= iTime;
  float blur = remap(-0.6, 0.6, 0.01, 0.2,  x);
  blur = pow(blur*8.0, 3.0);
  // float mask3 = rectangle(vec2(x, y), -0.6, 0.1, 0.6, -0.1, blur); //smoke
  // float mask3 = rectangle(vec2(x, y), -0.6, 0.2, 0.6, 0.1, blur); //smoke
  float mask3 = rectangle(vec2(x, y), -0.6, 0.1, 0.6, -0.1, blur);
  col+=vec3(1.,1.,1.)*vec3(mask3);

  gl_FragColor=vec4(col,1.);
}