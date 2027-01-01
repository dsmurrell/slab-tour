// GLSL for the PEEL water / sky renderer, ported from PEEL (CC0), build "12.10-start-map".
// Source line references are to peel.js.
//
// Differences from PEEL, all deliberate:
//  - Baked path only. The wave surface is read from the control-polygon texture
//    written by bake.ts; there is no second implementation of the wave maths here.
//    The terminal fade, for which PEEL's `bakedSurface` fell back to analytic GLSL,
//    is already inside the baked controls (bake.ts applies `end`).
//  - `setCrest(x)` is a lookup in a small baked texture (uCrestTex).
//  - One shader bank for every Froude scale L (uL, uClock = sqrt(L)), following
//    PEEL's enlarged bank (lines 5533-6341): wave lengths * L, wave times * sqrt(L).
//    Additionally the spray and the foam bands that are sized relative to the wave
//    are scaled, so L < 1 looks right. At L = 1 every expression equals PEEL's.
//  - Procedural sky only (no HDR panorama), no shark, no practice mode.
//  - Camera near / far are uniforms (PEEL: constants .045 / 3800).
//
// The back-light lobe in waterFS is adapted from three.js SubsurfaceScatteringShader
// (MIT, three.js authors), as credited in PEEL.

/** Shared by vertex and fragment stages (lines 1930-1942, 2110-2123, 2130-2165). */
export const COMMON = /* glsl */`
precision highp float;
precision highp int;
uniform float uTime,uTimeN,uL,uClock,uHeight,uWind;
uniform float uBreakShift,uChop,uWaterTexture,uFoam,uSpray,uHaze,uBoardLength,uBoardWidth;
uniform mat4 uVP;
uniform vec3 uEye,uBoard,uBoardF,uBoardR;
uniform highp sampler2D uNoise;
const float PI=3.14159265359;
float sat(float x){return clamp(x,0.,1.);}
float smoother(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
// uSetSpeed, uSetSpan, uWaveArrival, uSetPeel are NATIVE (L = 1) values.
uniform float uSetSpeed,uSetSpan,uWaveArrival,uSetPeel,uTide,uReefSlope;
uniform int uWaveCount;
uniform vec2 uWaveCenters[16]; // world z of each strip centre relative to setCrest
uniform highp sampler2D uCurveTex,uCrestTex;
uniform vec3 uCrestRange; // native x of texel 0, texels per native metre, texel count
uniform float uSprayX,uMirror; // uMirror: 1, or -1 for a wave reflected in x
uniform vec2 uSprayRange;
// World x -> world (z of the crest reference line, seabed line relative to it). Baked WaveField.setCrest / seabedLine.
vec2 crestRow(float x){
 float r=clamp((x/uL-uCrestRange.x)*uCrestRange.y,0.,uCrestRange.z-1.0001);int i=int(floor(r));
 return mix(texelFetch(uCrestTex,ivec2(i,0),0).rg,texelFetch(uCrestTex,ivec2(i+1,0),0).rg,fract(r))*uL;
}
float setCrest(float x){return crestRow(x).r;}
// Native x -> one column of the control-polygon texture, linear between 1.25 m rows.
vec4 curveRow(float x,int j){float row=clamp((x+250.)*.8,0.,399.9999);int i=int(floor(row));return mix(texelFetch(uCurveTex,ivec2(j,i),0),texelFetch(uCurveTex,ivec2(j,i+1),0),fract(row));}
// Sheet point in NATIVE units at native x, native time t.
vec3 surfaceN(float x,float q,float t){
 q=clamp(q,0.,22.);int i=min(21,int(floor(q)));float a=q-float(i),b=1.-a;
 vec4 w=vec4(b*b*b,3.*a*a*a-6.*a*a+4.,-3.*a*a*a+3.*a*a+3.*a+1.,a*a*a)/6.;
 vec2 p=vec2(0.);for(int k=0;k<4;k++)p+=w[k]*curveRow(x,i+k).xy;
 vec4 d=curveRow(x,25),aux=curveRow(x,26);
 float support=smoother(.5,3.5,q)*(1.-smoother(18.5,21.5,q));
 p.x=p.x*mix(1.,aux.x,support)+aux.y+uSetSpeed*(t-uWaveArrival);
 float xm=x*uMirror;
 float rough=uChop*(.015*sin(xm*1.11-t*1.81)+.008*sin(xm*2.64+q*.81-t*2.4))*support*d.w;
 float turb=d.y*support*smoother(-.1,1.,p.y)*(.105*sin(xm*1.24+q*.35-t*3.8)+.045*sin(xm*2.54-q*.54+t*4.2));
 p.y=(p.y+rough+turb)*uHeight/5.61*d.z;return vec3(x,p.y,p.x);
}
uniform vec3 uSun,uSunColor,uHorizon,uZenith,uWaterHue;
uniform float uCloudCover;
float fieldNoise(vec2 p){return texture(uNoise,p).r;}
float cloudField(vec2 p){
 vec2 warp=vec2(fieldNoise(p*.37+vec2(.12,.73)),fieldNoise(p*.43+vec2(.61,.17)))-.48;
 p+=warp*.21;
 return .57*fieldNoise(p)+.27*fieldNoise(p*2.03+.18)+.11*fieldNoise(p*4.13+.47)+.05*fieldNoise(p*8.17+.13);
}
vec3 proceduralSky(vec3 d){
 float h=max(d.y,0.),mu=max(dot(d,uSun),0.);
 vec3 col=mix(uHorizon,uZenith,pow(h,.34));
 col+=uSunColor*(.055*pow(mu,8.)+.09*pow(mu,64.));
 if(d.y>.006){
  vec2 p=d.xz/(.17+d.y)*.092+vec2(.49,.23);
  float f=cloudField(p);
  float cover=smoothstep(.55-uCloudCover*.16,.64-uCloudCover*.14,f)*smoothstep(.008,.09,d.y);
  float lit=cloudField(p+uSun.xz*.013)-f;
  vec3 cloud=mix(vec3(.24,.30,.37),vec3(1.05,1.06,1.04),sat(.60+lit*9.));
  cloud*=mix(vec3(1.),uSunColor,.35);
  cloud+=uSunColor*.26*pow(mu,12.)*pow(1.-cover,2.);
  col=mix(col,cloud,cover*.97);
 }
 float sunDisk=smoothstep(.999965,.999989,mu);
 col+=uSunColor*22.*sunDisk;
 return col;
}
vec3 skyColor(vec3 direction){return max(vec3(0.),proceduralSky(normalize(direction)));}
`;

/** Fragment-only optics (lines 2133-2141, 2203-2244). */
export const OPTICS = /* glsl */`
uniform highp sampler2D uOpaqueColor,uOpaqueDepth,uReflectColor,uReflectDepth,uShadowMap,uWakeMap;
uniform float uOpticsPass,uSSR,uSurfaceDetail,uClarity,uSSSStrength,uShadowReady,uWakeCount,uUnderEye;
uniform vec2 uResolution,uShadowTexel,uNearFar;
uniform mat4 uShadowVP,uInverseVP;
uniform vec3 uViewForward,uViewRight,uViewUp,uWakeCentre;
float eyeDepth(float d){return (2.*uNearFar.x*uNearFar.y)/(uNearFar.y+uNearFar.x-(d*2.-1.)*(uNearFar.y-uNearFar.x));}
vec3 unprojectPoint(vec2 uv,float depth){vec4 p=uInverseVP*vec4(uv*2.-1.,depth*2.-1.,1.);return p.xyz/p.w;}
vec2 projectPoint(vec3 p){vec4 c=uVP*vec4(p,1.);return c.xy/c.w*.5+.5;}
vec3 fogColor(vec3 col,vec3 p){
 float dist=length(p-uEye);vec3 d=normalize(p-uEye);
 float fog=1.-exp(-dist*.00065*uHaze);
 vec3 horizon=min(skyColor(vec3(d.x,.015,d.z)),vec3(1.5));
 if(uUnderEye>.5){vec3 T=exp(-vec3(.24,.085,.048)*dist);return col*T+vec3(.004,.062,.087)*(1.-T);}
 return mix(col,horizon,fog);
}
// Actual light-space depth of the rendered folded sheet; not a q-based dark stripe.
vec2 waterShadow(vec3 p,vec3 normal){
 if(uShadowReady<.5)return vec2(1.,0.);
 vec4 sh=uShadowVP*vec4(p+normal*.09,1.);vec3 t=sh.xyz/sh.w*.5+.5;
 if(any(lessThan(t,vec3(.003)))||any(greaterThan(t,vec3(.997))))return vec2(1.,0.);
 vec3 dx=dFdx(t),dy=dFdy(t);
 float determinant=dx.x*dy.y-dx.y*dy.x;
 vec2 gradient=abs(determinant)>1e-10?vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/determinant:vec2(0.);
 gradient=clamp(gradient,vec2(-5.),vec2(5.));
 float bias=.00035+.0008*(1.-abs(dot(normal,uSun))),vis=0.;
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
  vec2 offset=vec2(x,y)*uShadowTexel;
  float z=texture(uShadowMap,t.xy+offset).r;
  float receiver=t.z+dot(gradient,offset);
  vis+=smoothstep(receiver-bias-.00018,receiver-bias+.00018,z);
 }
 float z=texture(uShadowMap,t.xy).r;
 return vec2(vis/25.,max(0.,(t.z-z)*320.*uClock-.35));
}
// Same seabed radiance inside and outside the screen-space refraction buffer.
vec3 seabedRadiance(vec3 p){
 vec2 uv=p.xz*.014;float sand=fieldNoise(uv);
 float reef=smoothstep(.40,.70,fieldNoise(uv*.53+.36));
 vec3 albedo=mix(vec3(.29,.28,.21),vec3(.075,.105,.087),reef);
 albedo*=.82+.35*sand;
 vec2 cUV=p.xz*.070+vec2(uTime*.022,-uTime*.017);
 vec4 a=texture(uNoise,cUV),b=texture(uNoise,cUV*1.23+vec2(.32,-uTime*.025));
 float caustic=pow(1.-smoothstep(.0,.12,min(a.b,b.b)),2.);
 return albedo*(.38+.68*max(uSun.y,.25))+vec3(.30,.42,.38)*caustic*.20;
}
// Still-water depth under world point (x, z): PEEL's reef plane.
float seabedDepth(float x,float z){
 vec2 cr=crestRow(x);float localZ=z-cr.r-cr.g;
 return clamp((uHeight/.8+uTide)*uL-uReefSlope*localZ,2.*uL,35.*uL);
}
// The flat ocean is not drawn under a wave strip.
void oceanClip(vec3 p){
 if(abs(p.x)<249.999*uL){float z=p.z-setCrest(p.x);for(int i=0;i<16;i++){if(i>=uWaveCount)break;if(abs(z-uWaveCenters[i].x)<(uSetSpan-.08)*uL)discard;}}
}
`;

export const quadVS = /* glsl */`
precision highp float;in vec2 aPosition;out vec2 vUv;void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}`;

/** Line 2249. */
export const skyFS = COMMON + /* glsl */`
in vec2 vUv;out vec4 frag;uniform vec3 uForward,uRight,uUp;uniform float uAspect,uTanFov;
void main(){vec2 nd=vUv*2.-1.;vec3 d=normalize(uForward+uRight*nd.x*uAspect*uTanFov+uUp*nd.y*uTanFov);vec3 c=skyColor(d);if(d.y<0.)c=mix(c,vec3(.08,.23,.28),sat(-d.y*3.));frag=vec4(c,1.);}`;

/** Line 2253. aParam = (native x, q). */
export const waveVS = COMMON + /* glsl */`
in vec2 aParam;out vec3 vPos,vNormal,vTangent,vBinormal;out vec2 vParam;out vec3 vInfo;out vec3 vImpact;out float vThickness;out vec2 vSpill;
void main(){float x=aParam.x,q=aParam.y,t=uTimeN;vSpill=vec2(curveRow(x,26).w,curveRow(x,27).w);vec3 p=surfaceN(x,q,t);vec3 tx=surfaceN(x+.05,q,t)-surfaceN(x-.05,q,t);vec3 tq=surfaceN(x,min(22.,q+.002),t)-surfaceN(x,max(0.,q-.002),t);
 if(dot(tq,tq)<1e-12)tq=vec3(0.,0.,-1.);vec3 n=normalize(cross(tx,tq)+vec3(0.,1e-13,0.));vNormal=n;p*=uL;vPos=p;
 float ed=1.-smoother(.1,2.,q)*(1.-smoother(20.,21.9,q));if(ed>.0001){float sx=uChop*(.026*.23*cos(p.x*.23+p.z*.34-uTime*1.05)-.012*.43*cos(p.z*.89-p.x*.43-uTime*1.7));float sz=uChop*(.026*.34*cos(p.x*.23+p.z*.34-uTime*1.05)+.012*.89*cos(p.z*.89-p.x*.43-uTime*1.7));vNormal=normalize(mix(vNormal,normalize(vec3(-sx,1.,-sz)),ed));}
 vTangent=normalize(tx);vBinormal=normalize(tq);vParam=vec2(p.x,q);vInfo=curveRow(x,25).xyz;
 vImpact=curveRow(x,27).xyz;vImpact.x+=uSetSpeed*(t-uWaveArrival);vImpact*=uL;
 // A cross-sheet chord from the SAME folded spline, projected on its normal.
 // In the curled lip, inner q and outer 25-q are paired. Optics only.
 vThickness=max(.05,uHeight*uL*1.4);
 if(q>5.5&&q<19.5&&vInfo.x>.08){vec3 other=surfaceN(x,clamp(25.-q,5.5,19.5),t)*uL;vThickness=clamp(abs(dot(other-p,n)),.045,18.*uL);}
 gl_Position=uVP*vec4(p,1.);}`;

/** Line 2265, sets mode: flat, chop only in the shading normal. aParam = world (x, z). */
export const oceanVS = COMMON + /* glsl */`
in vec2 aParam;out vec3 vPos,vNormal,vTangent,vBinormal;out vec2 vParam;out vec3 vInfo;out vec3 vImpact;out float vThickness;out vec2 vSpill;
void main(){vec2 p=aParam;vSpill=vec2(22.,0.);float dx=.026*.23*cos(p.x*.23+p.y*.34-uTime*1.05)-.012*.43*cos(p.y*.89-p.x*.43-uTime*1.7),dz=.026*.34*cos(p.x*.23+p.y*.34-uTime*1.05)+.012*.89*cos(p.y*.89-p.x*.43-uTime*1.7);vPos=vec3(aParam.x,0.,aParam.y);vNormal=normalize(vec3(-dx*uChop,1.,-dz*uChop));vTangent=normalize(vec3(1.,dx*uChop,0.));vBinormal=normalize(vec3(0.,-dz*uChop,-1.));vParam=vec2(aParam.x,-2.);vInfo=vec3(0.);vImpact=vec3(0.);vThickness=35.;gl_Position=uVP*vec4(vPos,1.);}`;

/** Depth-only fragment for the water pre-pass and the shadow pass (line 3866). */
export const depthFS = COMMON + OPTICS + /* glsl */`
in vec3 vPos;in vec2 vParam;out vec4 frag;void main(){if(vParam.y<0.)oceanClip(vPos);frag=vec4(0.);}`;

/** Line 2269. */
export const waterFS = COMMON + OPTICS + /* glsl */`
in vec3 vPos,vNormal,vTangent,vBinormal;in vec2 vParam;in vec3 vInfo;in vec3 vImpact;in float vThickness;in vec2 vSpill;out vec4 frag;
// A band-limited directional spectrum perturbs the optical normal ONLY.
// No FFT/Gerstner displacement is applied to the physical spline.
float waterHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 noiseGradient(vec3 p){
 vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
 float a=waterHash(i),b=waterHash(i+vec3(1,0,0)),c=waterHash(i+vec3(0,1,0)),d=waterHash(i+vec3(1,1,0));
 float e=waterHash(i+vec3(0,0,1)),g=waterHash(i+vec3(1,0,1)),h=waterHash(i+vec3(0,1,1)),j=waterHash(i+vec3(1));
 float dx=mix(mix(b-a,d-c,u.y),mix(g-e,j-h,u.y),u.z);
 float dy=mix(mix(c-a,d-b,u.x),mix(h-e,j-g,u.x),u.z);
 float dz=mix(mix(e-a,g-b,u.x),mix(h-c,j-d,u.x),u.y);
 return vec3(dx,dy,dz)*du;
}
vec3 rippleGradient(vec3 p,float time,float face){
 vec3 sum=vec3(0.);float frequency=.72,amplitude=.036;
 float warp=fieldNoise(p.xz*.018+vec2(.23,.57));
 for(int i=0;i<11;i++){
  float fi=float(i),a=fi*2.39996323+.35*sin(fi*1.73);
  vec3 d=normalize(vec3(cos(a),(.25+face*.35)*sin(a+.4),sin(a)));
  float phase=dot(p,d)*frequency-time*sqrt(9.81*frequency)*(.62+.035*fi)+warp*(1.+.21*fi)+fi*3.173;
  float bandWeight=1.-smoothstep(.8,3.0,fwidth(phase));
  // Two waves per band avoid a repetitive uniform sine pattern.
  float wave=(cos(phase)+.37*cos(phase*1.37+fi*4.7))*.73;
  sum+=d*wave*amplitude*bandWeight*(i>4?1.6:1.);
  frequency*=1.91;amplitude*=.84;
 }
 float scale=.70,amp=.085; // (PEEL: .25. The broad octaves read as marbling, not water.)
 const mat3 rot=mat3(.80,0.,-.60,0.,1.,0.,.60,0.,.80);
 vec3 np=rot*p;
 for(int j=0;j<6;j++){
  vec3 pt=np*scale+vec3(time*.087,0.,-time*.062)*(1.+float(j)*.23)+float(j)*17.13;
  float filtered=1.-smoothstep(.35,1.2,max(length(dFdx(pt)),length(dFdy(pt))));
  sum+=transpose(rot)*noiseGradient(pt)*amp*filtered;
  scale*=2.12;amp*=.57;
 }
 return sum;
}
vec3 reflectedScene(vec3 N,vec3 V,vec3 environment,float rough){
 if(uOpticsPass<.5||uSSR<.5)return environment;
 vec3 base=normalize(vNormal);if(dot(base,V)<0.)base=-base;
 vec3 ray=reflect(-V,N),origin=vPos+base*.10;
 float outward=smoothstep(.025,.20,dot(ray,base));if(outward<.001)return environment;
 float previous=0.;
 // Opaque-object screen-space reflection. Never recursively reflect the water seed.
 for(int i=0;i<26;i++){
  float fi=float(i),travel=.15+fi*.17+fi*fi*.027;
  vec3 sampleP=origin+ray*travel;vec4 cp=uVP*vec4(sampleP,1.);
  if(cp.w<=uNearFar.x)break;vec2 uv=cp.xy/cp.w*.5+.5;
  if(any(lessThan(uv,vec2(.002)))||any(greaterThan(uv,vec2(.998))))break;
  float depth=texture(uReflectDepth,uv).r;
  if(depth<.999995){
   float delta=cp.w-eyeDepth(depth);
   if(travel>.75&&delta>0.&&previous<0.&&delta<.32+travel*.009){
    float lo=max(.04,travel-(.17+(2.*fi-1.)*.027)),hi=travel;
    for(int j=0;j<4;j++){
     float mid=(lo+hi)*.5;vec3 pt=origin+ray*mid;vec4 c=uVP*vec4(pt,1.);vec2 tuv=c.xy/c.w*.5+.5;
     if(c.w>eyeDepth(texture(uReflectDepth,tuv).r))hi=mid;else lo=mid;
    }
    vec3 hitWorld=origin+ray*((hi+lo)*.5);
    if(hitWorld.y < -1.5)return environment;
    vec2 hit=projectPoint(hitWorld);
    float edge=smoothstep(0.,.10,min(min(hit.x,hit.y),min(1.-hit.x,1.-hit.y)));
    float weight=edge*(1.-smoothstep(15.,24.,travel))*smoothstep(.75,2.6,travel)*outward;
    vec2 px=vec2(1.25)/uResolution;
    vec3 color=texture(uReflectColor,hit).rgb*.4;
    color+=(texture(uReflectColor,hit+vec2(px.x,0.)).rgb+texture(uReflectColor,hit-vec2(px.x,0.)).rgb+texture(uReflectColor,hit+vec2(0.,px.y)).rgb+texture(uReflectColor,hit-vec2(0.,px.y)).rgb)*.15;
    return mix(environment,color,weight*.75);
   }
   previous=delta;
  }else previous=-1.;
 }
 return environment;
}
void main(){
 float x=vParam.x,q=vParam.y,c=vInfo.x,co=vInfo.y;
 if(q<0.)oceanClip(vPos);
 vec3 B=normalize(vNormal),V=normalize(uEye-vPos);if(dot(B,V)<0.)B=-B;
 float face=1.-abs(B.y),dist=length(uEye-vPos);
 vec3 flowPos=vPos;
 // Surface-carried variations, in metres; continuous across strip boundaries.
 vec3 grad=rippleGradient(flowPos,uTime,face)*uWaterTexture*uSurfaceDetail*1.15;
 float detailFade=1.-smoothstep(140.,1000.,dist);
 grad*=mix(.23,1.,detailFade);
 // Clean, glassy face: the standing wave stretches the chop out of itself.
 grad*=1.-.45*smoothstep(.10,.55,face)*(1.-co);
 vec3 N=normalize(B-(grad-B*dot(B,grad)));
 float nv=max(.015,dot(N,V));
 float hy=sat(vPos.y/max(.1,uHeight*uL));
 float qFace=smoothstep(5.8,8.2,q)*(1.-smoothstep(12.4,14.,q));
 float roof=smoothstep(8.,10.5,q)*(1.-smoothstep(16.5,18.3,q));
 float curling=smoothstep(.25,.96,c)*(1.-co);
 float cavity=qFace*curling;
 vec2 shadow=waterShadow(vPos,normalize(vNormal));
 float visibility=shadow.x;
 // Refraction is a separate opaque-scene render, never alpha blending sorted waves.
 float planeDepth=seabedDepth(x,vPos.z);
 vec3 absorption=vec3(.52,.18,.09)/max(.3,uClarity);
 float mu=dot(-uSun,V),phaseDenom=max(.10,1.+.45*.45-2.*.45*mu);
 float phase=(1.-.45*.45)/(phaseDenom*sqrt(phaseDenom)); // 4pi * Henyey-Greenstein
 // Blue-green volume scattering, not a height-based painted face colour.
 vec3 scatter=uWaterHue*(.48+.52*max(B.y,0.));
 scatter*=.48+.52*visibility;
 scatter+=uWaterHue*.085*phase;
 vec3 T=refract(-V,N,uUnderEye>.5?1.333:1./1.333);
 float bedTravel=clamp((planeDepth+vPos.y)/max(.10,-T.y),.05,65.);
 vec3 bedPoint=vPos+T*bedTravel;
 vec3 transmitted=seabedRadiance(bedPoint);
 float realPath=bedTravel;
 if(uOpticsPass>.5){
  vec4 cp=uVP*vec4(bedPoint,1.);
  vec2 uv=cp.xy/max(uNearFar.x,cp.w)*.5+.5;
  vec2 clamped=clamp(uv,vec2(.001),vec2(.999));
  float rd=texture(uOpaqueDepth,clamped).r;
  vec3 hitP=unprojectPoint(clamped,rd);
  float edge=smoothstep(.0,.07,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  float valid=edge*step(.05,cp.w)*(1.-smoothstep(180.,300.,eyeDepth(rd)));
  valid*=smoothstep(-.02,.08,eyeDepth(rd)-dot(vPos-uEye,uViewForward));
  transmitted=mix(transmitted,texture(uOpaqueColor,clamped).rgb,valid);
  realPath=mix(realPath,clamp(length(hitP-vPos),.05,65.),valid);
 }
 // Finite optical thickness is geometry-derived, not a fixed turquoise rim.
 float opticalSheet=smoothstep(.12,.72,c)*(1.-co)*smoothstep(5.5,7.4,q)*(1.-smoothstep(17.4,19.5,q));
 float viewCos=max(.25,abs(dot(B,V))),lightCos=max(.25,abs(dot(B,uSun)));
 float chord=max(.045,vThickness),sheetPath=chord/viewCos;
 float thickness=mix(realPath,sheetPath,opticalSheet);
 vec3 trans=exp(-absorption*thickness);
 // Thin backlit opticalSheet can transmit sky at the far interface rather than always
 // pretending the refracted ray hits the seabed. Reflection remains Fresnel.
 vec3 farRadiance=mix(uWaterHue*.8,uHorizon*.72,smoothstep(-.18,.30,T.y));
 transmitted=mix(transmitted,farRadiance,opticalSheet*.22);
 vec3 water=transmitted*trans+scatter*(1.-trans);
 float lightPath=chord/lightCos;
 vec3 slabTrans=exp(-absorption*sheetPath);
 vec3 through=exp(-absorption*lightPath);
 float back=1.-smoothstep(-.20,.12,dot(B,uSun));
 // Fast back-light lobe adapted from Three.js SubsurfaceScatteringShader
 // (MIT, three.js authors), itself Barre-Brisebois / Bouchard, GDC 2011.
 vec3 scatteringHalf=normalize(uSun+B*.32);
 float scatteringDot=pow(max(0.,dot(V,-scatteringHalf)),2.)*2.65;
 // Analytic homogeneous-slab single-scattering integral (Beer-Lambert).
 float k=viewCos/lightCos;
 vec3 frontIntegral=(1.-slabTrans*through)/(absorption*(1.+k));
 vec3 backIntegral=abs(1.-k)<.035?sheetPath*.5*(slabTrans+through):(through-slabTrans)/(absorption*(1.-k));
 vec3 integral=max(vec3(0.),mix(frontIntegral,backIntegral,back));
 integral=min(integral,vec3(4.));
 vec3 sigmaS=vec3(.026,.090,.052);
 // Surface shadow maps treat the wave as opaque. Opposite-side transmission
 // must use chromatic extinction, not multiply by the self-shadow's black mask.
 float lightVisibility=mix(visibility,1.,back*opticalSheet);
 vec3 inscatter=uSSSStrength*sigmaS*integral*uSunColor*(.24+.30*phase+scatteringDot)*opticalSheet*lightVisibility;
 // Weak broad in-water ambient scattering; thick water stays dark.
 inscatter+=uSSSStrength*vec3(.004,.019,.016)*(1.-trans)*(.25+.75*opticalSheet);
 // Not in PEEL: daylight glowing through the upper, thinner part of the standing wave, strongest with the sun behind it, over a darker base.
 float stand=smoothstep(.06,.42,face)*(1.-.85*co)*smoothstep(4.5,7.,q)*(1.-smoothstep(16.5,18.5,q));
 float thin=smoothstep(.30,1.05,hy)*stand,behind=smoothstep(-.25,.75,dot(-uSun,V)*.6+.4*back);
 vec3 glowHue=uWaterHue/max(.02,max(uWaterHue.g,uWaterHue.b));glowHue=mix(glowHue,vec3(.05,1.,.80),.45);
 water*=1.-.30*stand*(1.-smoothstep(.05,.55,hy));
 inscatter+=uSSSStrength*glowHue*uSunColor*thin*thin*(.05+.26*behind)*(.45+.55*lightVisibility);
 water+=inscatter;
 vec3 R=reflect(-V,N);
 vec3 env=min(skyColor(vec3(R.x,max(R.y,.008),R.z)),vec3(4.));
 // Below-horizon reflection falls back to the ocean rather than duplicating the sky.
 vec3 below=mix(scatter*.36,min(skyColor(vec3(R.x,.015,R.z)),vec3(1.5))*.42,exp(-abs(R.y)*9.));
 env=mix(below,env,smoothstep(-.05,.055,R.y));
 env*=1.-.72*cavity*(1.-visibility);
 float rough=.070+.022*(1.-face);
 env=reflectedScene(N,V,env,rough);
 float fres=.02037+.97963*pow(1.-nv,5.);
 if(uUnderEye>.5&&length(refract(-V,N,1.333))<.01)fres=1.;
 vec3 color=mix(water,env,fres);
 // Finite-area sun + derivative-broadened GGX suppresses specular pixel sparkle.
 vec3 H=normalize(V+uSun);float nh=max(dot(N,H),0.),nl=max(dot(N,uSun),0.),vh=max(dot(V,H),0.);
 float variance=max(dot(dFdx(N),dFdx(N)),dot(dFdy(N),dFdy(N)));
 float alpha2=clamp(rough*rough*rough*rough+variance*.24+.000018,.000018,.08);
 float denom=nh*nh*(alpha2-1.)+1.;float D=alpha2/(PI*denom*denom);
 float ggxV=nl*sqrt(nv*nv*(1.-alpha2)+alpha2),ggxL=nv*sqrt(nl*nl*(1.-alpha2)+alpha2);
 float F=.02037+.97963*pow(1.-vh,5.);
 float spec=D*F*.5/max(.001,ggxV+ggxL)*nl;
 color+=uSunColor*min(spec*.20,14.)*visibility;
 // Whitewater: advected broken patches, cellular rims, and small bubbles.
 float crestZ=setCrest(x);
 vec2 fuv=vec2(x*.078,(vPos.z-crestZ)*.092-uTime*.041);
 vec2 drift=vec2(fieldNoise(fuv*.7),fieldNoise(fuv*.7+.5))-.48;
 fuv+=drift*.09;
 vec4 fn=texture(uNoise,fuv),ff=texture(uNoise,fuv*3.13+vec2(uTime*.008,.3));
 float lace=1.-smoothstep(.035,.19,ff.b);
 float lip=exp(-pow((q-12.65)*1.7,2.))*smoothstep(.67,.98,c)*(1.-co);
 float crown=smoothstep(15.9,16.8,q)*(1.-smoothstep(17.0,18.1,q))*curling;
 float central=smoothstep(3.3,5.8,q)*(1.-smoothstep(17.,19.9,q));
 float coverage=co*central;
 // A rolling bore is aerated across its raised front and shoulder, not only
 // painted onto the old low foam sheet. Exactly zero on the preserved barrel.
 float roller=smoother(.025,.70,co)*smoothstep(2.8,4.8,q)*(1.-smoothstep(19.,21.1,q));
 coverage=max(coverage,roller*.98);
 // Not in PEEL: a spilling column (vSpill.y > 0) is white from its foam line vSpill.x up to
 // the crest; the foam starts on the crest and runs down the face. Zero on PEEL's wave.
 if(vSpill.y>.001){float band=smoothstep(vSpill.x-1.2,vSpill.x+.4,q)*(1.-smoothstep(17.6,19.9,q));coverage=mix(coverage,max(coverage,.94)*band,vSpill.y);}
 float front=co*exp(-pow((vPos.z-crestZ-uSetSpeed*(uTimeN-uWaveArrival)*uL-10.*uL)/(17.*uL),2.))*(1.-smoothstep(.1*uL,.65*uL,vPos.y));
 float contact=(1.-smoothstep(-.02*uL,.12*uL,vImpact.y))*smoothstep(.9,.99,c);
 float impact=contact*exp(-pow((vPos.z-vImpact.x)/((1.1+3.*co)*uL),2.))*(1.-smoothstep(.6*uL,1.5*uL,vPos.y-vImpact.z));
 float sheet=max(coverage,front*.80);
 float threshold=mix(.67,.23,sat(sheet));
 float patches=smoothstep(threshold-.06,threshold+.04,fn.r+.16*ff.r);
 float foam=max(patches*sheet,impact*(.68+.32*lace));
 foam=max(foam,lip*(.18+.62*lace)*smoothstep(.30,.49,fn.r));
 foam=max(foam,crown*.13*lace);
 foam*=smoothstep(.012,.25,vInfo.z);
 // Read-only wake history. No force, collision, RNG or integrator access.
 float wake=0.;
 if(uWakeCount>.5&&length(vPos.xz-uWakeCentre.xz)<25.)for(int i=0;i<40;i++){
  if(float(i)>=uWakeCount)break;vec4 w=texelFetch(uWakeMap,ivec2(i,0),0);
  float age=uTime-w.w;if(age<0.||age>6.)continue;
  vec3 delta=vPos-w.xyz;
  float r=.15+age*.18;
  float spot=exp(-dot(delta,delta)/(r*r))*exp(-age*.60);
  wake=max(wake,spot);
 }
 foam=max(foam,wake*(.24+.62*lace));foam=sat(foam*uFoam);
 vec4 bubbles=texture(uNoise,fuv*11.7+vec2(.13,uTime*.005));
 float rim=1.-smoothstep(.018,.13,bubbles.b);
 vec3 foamN=normalize(B+grad*.32);
 vec3 foamColor=mix(vec3(.34,.43,.49),vec3(.92,.98,1.02),.42+.58*max(dot(foamN,uSun),0.));
 foamColor*=.80+.14*ff.a+.14*rim;
 // Not in PEEL: tumbling lumps in the white water, lit from above, so that it is not one smooth sheet.
 {vec2 lu=vec2(x*.21,vPos.z*.17-uTime*.30+vPos.y*.33);float l0=texture(uNoise,lu*.45).r,l1=texture(uNoise,lu*.45+vec2(.012,.030)).r,l2=texture(uNoise,lu*1.7+.31).r;foamColor*=clamp(1.16+(l0-l1)*2.6+(l2-.5)*.42,.74,1.42);}foamColor*=mix(vec3(1.),uSunColor,.18);
 foamColor*=.51+.49*visibility;
 color=mix(color,foamColor,foam);
 vec3 bp=vPos-uBoard;float bx=dot(bp,uBoardF),bz=dot(bp,uBoardR);
 float shade=exp(-pow(bx/(uBoardLength*.46),4.)-pow(bz/(uBoardWidth*.64),4.))*exp(-max(0.,uBoard.y-vPos.y)*3.8);
 color*=1.-.30*shade;
 frag=vec4(max(vec3(0.),fogColor(color,vPos)),1.);
}`;

/** Line 2521. aSeed = (a, b, c, kind). Lengths * L, times and speeds * sqrt(L). */
export const sprayVS = COMMON + /* glsl */`
in vec4 aSeed;uniform float uPixelScale;out float vAlpha,vKind,vSeed;out vec3 vPos;
void main(){
 float a=aSeed.x,b=aSeed.y,c=aSeed.z,kind=aSeed.w;
 bool mist=kind>2.5;
 float life=(mist?mix(1.3,2.8,c):kind>1.5?mix(.65,1.45,c):mix(.40,1.1,c))*uClock,age=mod(uTime+b*life,life),born=(uTime-age)/uClock;
 float x=uSprayX/uL+mix(uSprayRange.x,uSprayRange.y,b);
 if(mist)x=uSprayX/uL+uMirror*(a<.4?mix(-26.,10.,b):mix(-72.,6.,b));
 vec3 wi=curveRow(x,25).xyz;vec3 p,vel;float radius,valid;
 if(kind<.5){
  p=surfaceN(x,16.65+a*.85,born)*uL;vel=vec3(-.5+a,1.0+c*1.5,uSetSpeed*.65-uWind*(1.5+a*2.))*uClock;
  radius=mix(.012,.045,a);valid=smoothstep(.14,.75,wi.x)*(1.-wi.y)*wi.z;
 }else if(kind<1.5){
  p=surfaceN(x,11.75+a*.9,born)*uL;vel=vec3(-.7+a*1.4,-1.8-c*2.3,uSetSpeed+1.4)*uClock;
  radius=mix(.014,.043,c);valid=smoothstep(.64,.96,wi.x)*(1.-wi.y)*wi.z;
 }else if(mist&&a<.4){
  // ...thrown up in a wall where the lip lands,
  vec4 hit=curveRow(x,28);age=uTime-(hit.x+c*.25)*uClock;
  p=vec3(x,hit.z+.1,hit.y+(fract(a*9.7)-.5)*1.4)*uL;vel=vec3((fract(a*5.3)-.5)*1.6,1.6+c*3.6,uSetSpeed*.75+fract(a*3.7)*1.2)*uClock;
  radius=mix(.35,1.05,fract(a*7.31+c));valid=1.5*(1.-smoothstep(-.015,.025,hit.w))*step(0.,age)*(1.-step(life,age))*wi.z;
 }else if(mist){
  // ...and hanging over the broken water behind. (Not in PEEL.)
  p=surfaceN(x,mix(7.5,17.,a),born)*uL;vel=vec3((a-.5)*.8,.7+c*1.9,uSetSpeed*(.80+.2*a)-uWind*.5)*uClock;
  radius=mix(.45,1.35,fract(a*7.31+c));valid=smoothstep(.10,.75,wi.y)*smoothstep(.05,.5,wi.z);
 }else{
  vec4 hit=curveRow(x,28);age=uTime-(hit.x+a*.12)*uClock;
  p=vec3(x,hit.z+.04,hit.y+(a-.5)*.65)*uL;
  vel=vec3((a-.5)*4.,3.0+c*4.8,uSetSpeed*.4+1.5+a*2.4)*uClock;
  radius=mix(.05,.23,a);valid=(1.-smoothstep(-.015,.025,hit.w))*step(0.,age)*(1.-step(life,age))*wi.z;
 }
 age=max(0.,age);p+=vel*age+vec3(0.,(mist?-.8:-4.9)*age*age,0.);
 vAlpha=max(0.,sin(PI*age/life))*valid*(mist?.62:kind>1.5?.80:.42)*uSpray*smoothstep(-.3*uL,.13*uL,p.y);
 vKind=kind;vSeed=a;vPos=p;vec4 clip=uVP*vec4(p,1.);gl_Position=clip;
 gl_PointSize=clamp(radius*uClock*(1.+age/uClock*.5)*uPixelScale/max(.1,clip.w),1.,mist?300.:95.);
 if(mist)vAlpha*=smoothstep(1.2,3.5,clip.w);
}`;

/** Line 2551. */
export const sprayFS = COMMON + OPTICS + /* glsl */`
in float vAlpha,vKind,vSeed;in vec3 vPos;out vec4 frag;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r2=dot(p,p);if(r2>1.)discard;
 float grain=texture(uNoise,gl_PointCoord*.25+vec2(vSeed*.63,vSeed*.37)).a;
 float puff=vKind>2.5?texture(uNoise,gl_PointCoord*.11+vec2(vSeed*3.1,vSeed*5.7)).r:0.;
 float alpha=pow(1.-r2,vKind>2.5?1.6:vKind>1.5?1.2:1.7)*vAlpha*(vKind>2.5?smoothstep(.18,.70,puff+.25*(1.-r2)):.55+.60*grain);
 float sceneDepth=texture(uReflectDepth,gl_FragCoord.xy/uResolution).r;
 float gap=eyeDepth(sceneDepth)-dot(vPos-uEye,uViewForward);
 alpha*=smoothstep(0.,vKind>2.5?1.3:vKind>1.5?.40:.10,gap);
 if(alpha<.003)discard;
 vec3 sn=normalize(vec3(p.x,p.y,sqrt(max(.001,1.-r2))));
 float forward=pow(max(dot(normalize(vPos-uEye),uSun),0.),7.);
 vec3 c=mix(vec3(.31,.44,.54),vec3(1.10,1.17,1.21),.60+.22*sn.y);
 c+=uSunColor*(.65*forward+.10*pow(sn.z,16.));
 frag=vec4(fogColor(c,vPos),alpha);
}`;

/** Line 2595: CPU particles supplied by the game. aData = (alpha, radius). */
export const dropletVS = /* glsl */`
precision highp float;in vec3 aPosition;in vec2 aData;uniform mat4 uVP;uniform float uPixelScale;out float vAlpha,vKind,vSeed;out vec3 vPos;
void main(){vPos=aPosition;vAlpha=aData.x;vKind=aData.y>.09?3.:0.;vSeed=fract(aPosition.x*.17);vec4 clip=uVP*vec4(aPosition,1.);gl_Position=clip;gl_PointSize=clamp(aData.y*uPixelScale/max(.1,clip.w),1.,150.);}`;

/** Line 2633: refracted seabed, drawn into the opaque buffer with its real depth. */
export const floorFS = COMMON + OPTICS + /* glsl */`
in vec2 vUv;out vec4 frag;uniform float uAspect,uTanFov;
void main(){
 vec2 nd=vUv*2.-1.;vec3 ray=normalize(uViewForward+uViewRight*nd.x*uAspect*uTanFov+uViewUp*nd.y*uTanFov);
 if(ray.y>=-.005)discard;
 float depth=max(2.,uHeight/.8+uTide)*uL,travel=(-depth-uEye.y)/ray.y;vec3 p;
 for(int i=0;i<3;i++){
  p=uEye+ray*travel;
  depth=seabedDepth(p.x,p.z);
  travel=(-depth-uEye.y)/ray.y;
 }
 if(travel<0.||travel>3600.)discard;
 p=uEye+ray*travel;vec4 cp=uVP*vec4(p,1.);gl_FragDepth=cp.z/cp.w*.5+.5;
 frag=vec4(seabedRadiance(p),1.);
}`;

/** Line 3821: separable 5-tap blur with an optional soft threshold. */
export const bloomFS = /* glsl */`
precision highp float;in vec2 vUv;out vec4 frag;uniform highp sampler2D uImage;uniform vec2 uDirection;uniform float uThreshold;
vec3 sampleBloom(vec2 uv){vec3 c=texture(uImage,uv).rgb;if(uThreshold>.5){float l=max(max(c.r,c.g),c.b);float soft=clamp(l-.75,0.,1.5);soft=soft*soft/6.;c*=max(l-1.5,soft)/max(l,.001);}return c;}
void main(){vec3 c=sampleBloom(vUv)*.2270270270;c+=sampleBloom(vUv+uDirection*1.3846153846)*.3162162162;c+=sampleBloom(vUv-uDirection*1.3846153846)*.3162162162;c+=sampleBloom(vUv+uDirection*3.2307692308)*.0702702703;c+=sampleBloom(vUv-uDirection*3.2307692308)*.0702702703;frag=vec4(c,1.);}`;

/** Line 2598: exposure, ACES, vignette, sRGB, dither; FXAA when there is no MSAA. */
export const postFS = /* glsl */`
precision highp float;
in vec2 vUv;out vec4 frag;
uniform highp sampler2D uScene,uBloom,uBloomWide;
uniform vec2 uResolution;
uniform float uExposure,uBloomStrength,uFXAA;
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 aces(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 linearToSRGB(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
void main(){
 vec2 px=1./uResolution;
 // Directional FXAA in HDR; preserve high-contrast crest and silhouette detail.
 vec3 C=texture(uScene,vUv).rgb;
 float nw=luma(texture(uScene,vUv+px*vec2(-1,1)).rgb),ne=luma(texture(uScene,vUv+px).rgb);
 float sw=luma(texture(uScene,vUv-px).rgb),se=luma(texture(uScene,vUv+px*vec2(1,-1)).rgb),m=luma(C);
 float lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));
 if(uFXAA>.5&&hi-lo>max(.045,hi*.115)){
  vec2 dir=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));
  float reduce=max((nw+ne+sw+se)*.03125,.0078125);
  dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduce),vec2(-6.),vec2(6.))*px;
  vec3 a=.5*(texture(uScene,vUv+dir*(-1./6.)).rgb+texture(uScene,vUv+dir*(1./6.)).rgb);
  vec3 b=a*.5+.25*(texture(uScene,vUv-dir*.5).rgb+texture(uScene,vUv+dir*.5).rgb);
  float lb=luma(b);C=lb<lo||lb>hi?a:b;
 }
 if(uBloomStrength>0.)C+=(texture(uBloom,vUv).rgb*.65+texture(uBloomWide,vUv).rgb*.35)*uBloomStrength;
 C=aces(C*uExposure);
 // Subtle optical falloff; no blur, fake motion, or chromatic aberration.
 vec2 lens=(vUv-.5)*vec2(1.,.78);C*=1.-.13*dot(lens,lens);
 C=linearToSRGB(C);
 // Static dither avoids visible temporal shimmer while paused.
 float grain=fract(sin(dot(vUv*uResolution,vec2(12.9898,78.233)))*43758.5453);
 C+=(grain-.5)/510.;frag=vec4(C,1.);
}`;
