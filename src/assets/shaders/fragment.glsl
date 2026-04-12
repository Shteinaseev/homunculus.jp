uniform float time;
uniform vec4 resolution;
uniform sampler2D uTexture;
varying vec2 vUv;
varying vec3 vPosition;
float PI=3.1415926535;

void main(){
    vec4 color=texture2D(uTexture,vUv);
    // gl_FragColor=vec4(vUv,0.0,1.0);
    gl_FragColor=color;
}