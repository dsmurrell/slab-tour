var e=1e3,t=1001,n=1002,r=1003,i=1006,a=1008,o=1009,s=1012,c=1014,l=1015,u=1016,d=1017,f=1018,p=1020,m=1023,h=1026,g=1027,_=1028,v=1029,y=1030,b=1031,x=1033,S=2300,C=2301,w=2302,T=2303,E=2400,D=2401,O=2402,k=`srgb`,A=`srgb-linear`,ee=`linear`,j=`srgb`,M=7680,N=35048,te=2e3;function ne(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function re(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function P(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function ie(){let e=P(`canvas`);return e.style.display=`block`,e}var ae={};function oe(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function se(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function F(...e){e=se(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function I(...e){e=se(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function ce(...e){let t=e.join(` `);t in ae||(ae[t]=!0,F(...e))}function le(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ue={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},de=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},fe=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),pe=Math.PI/180,me=180/Math.PI;function he(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(fe[e&255]+fe[e>>8&255]+fe[e>>16&255]+fe[e>>24&255]+`-`+fe[t&255]+fe[t>>8&255]+`-`+fe[t>>16&15|64]+fe[t>>24&255]+`-`+fe[n&63|128]+fe[n>>8&255]+`-`+fe[n>>16&255]+fe[n>>24&255]+fe[r&255]+fe[r>>8&255]+fe[r>>16&255]+fe[r>>24&255]).toLowerCase()}function L(e,t,n){return Math.max(t,Math.min(n,e))}function ge(e,t){return(e%t+t)%t}function _e(e,t,n){return(1-n)*e+n*t}function ve(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function ye(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function be(e,t){if(t.constructor===Float32Array)return e;let n=ye(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function xe(e,t){if(t.constructor===Float32Array)return e;let n=ye(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var R=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=L(this.x,e.x,t.x),this.y=L(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=L(this.x,e,t),this.y=L(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(L(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(L(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},z=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:F(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(L(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ce.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ce.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=L(this.x,e.x,t.x),this.y=L(this.y,e.y,t.y),this.z=L(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=L(this.x,e,t),this.y=L(this.y,e,t),this.z=L(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(L(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Se.copy(this).projectOnVector(e),this.sub(Se)}reflect(e){return this.sub(Se.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(L(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Se=new B,Ce=new z,V=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return ce(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(we.makeScale(e,t)),this}rotate(e){return ce(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(we.makeRotation(-e)),this}translate(e,t){return ce(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(we.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},we=new V,Te=new V().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ee=new V().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function De(){let e={enabled:!0,workingColorSpace:A,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=ke(e.r),e.g=ke(e.g),e.b=ke(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Ae(e.r),e.g=Ae(e.g),e.b=Ae(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?ee:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[A]:{primaries:t,whitePoint:r,transfer:ee,toXYZ:Te,fromXYZ:Ee,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:k},outputColorSpaceConfig:{drawingBufferColorSpace:k}},[k]:{primaries:t,whitePoint:r,transfer:j,toXYZ:Te,fromXYZ:Ee,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:k}}}),e}var Oe=De();function ke(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Ae(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var je,Me=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{je===void 0&&(je=P(`canvas`)),je.width=e.width,je.height=e.height;let t=je.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=je}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=P(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=ke(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(ke(t[e]/255)*255):t[e]=ke(t[e]);return{data:t,width:e.width,height:e.height}}return F(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Ne=0,Pe=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ne++}),this.uuid=he(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Fe(r[t].image)):e.push(Fe(r[t]))}else e=Fe(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Fe(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Me.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(F(`Texture: Unable to serialize Texture.`),{})}var Ie=0,H=new B,Le=class r extends de{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,s=t,c=t,l=i,u=a,d=m,f=o,p=r.DEFAULT_ANISOTROPY,h=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ie++}),this.uuid=he(),this.name=``,this.source=new Pe(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=s,this.wrapT=c,this.magFilter=l,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new R(0,0),this.repeat=new R(1,1),this.center=new R(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new V,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(H).x}get height(){return this.source.getSize(H).y}get depth(){return this.source.getSize(H).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){F(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?F(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Le.DEFAULT_IMAGE=null,Le.DEFAULT_MAPPING=300,Le.DEFAULT_ANISOTROPY=1;var Re=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=L(this.x,e.x,t.x),this.y=L(this.y,e.y,t.y),this.z=L(this.z,e.z,t.z),this.w=L(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=L(this.x,e,t),this.y=L(this.y,e,t),this.z=L(this.z,e,t),this.w=L(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(L(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ze=class extends de{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:i,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Re(0,0,e,t),this.scissorTest=!1,this.viewport=new Re(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Le({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:i,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Pe(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Be=class extends ze{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ve=class extends Le{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},U=class extends Le{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},W=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/He.setFromMatrixColumn(e,0).length(),i=1/He.setFromMatrixColumn(e,1).length(),a=1/He.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ue,e,We)}lookAt(e,t,n){let r=this.elements;return qe.subVectors(e,t),qe.lengthSq()===0&&(qe.z=1),qe.normalize(),Ge.crossVectors(n,qe),Ge.lengthSq()===0&&(Math.abs(n.z)===1?qe.x+=1e-4:qe.z+=1e-4,qe.normalize(),Ge.crossVectors(n,qe)),Ge.normalize(),Ke.crossVectors(qe,Ge),r[0]=Ge.x,r[4]=Ke.x,r[8]=qe.x,r[1]=Ge.y,r[5]=Ke.y,r[9]=qe.y,r[2]=Ge.z,r[6]=Ke.z,r[10]=qe.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],ee=r[10],j=r[14],M=r[3],N=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*ee+c*te,i[12]=a*w+o*O+s*j+c*ne,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*ee+f*te,i[13]=l*w+u*O+d*j+f*ne,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*ee+g*te,i[14]=p*w+m*O+h*j+g*ne,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*ee+b*te,i[15]=_*w+v*O+y*j+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=He.set(r[0],r[1],r[2]).length(),o=He.set(r[4],r[5],r[6]).length(),s=He.set(r[8],r[9],r[10]).length();i<0&&(a=-a),G.copy(this);let c=1/a,l=1/o,u=1/s;return G.elements[0]*=c,G.elements[1]*=c,G.elements[2]*=c,G.elements[4]*=l,G.elements[5]*=l,G.elements[6]*=l,G.elements[8]*=u,G.elements[9]*=u,G.elements[10]*=u,t.setFromRotationMatrix(G),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=te,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=te,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},He=new B,G=new W,Ue=new B(0,0,0),We=new B(1,1,1),Ge=new B,Ke=new B,qe=new B,Je=new W,Ye=new z,Xe=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(L(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-L(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(L(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-L(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(L(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-L(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:F(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Je.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Je,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ye.setFromEuler(this),this.setFromQuaternion(Ye,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Xe.DEFAULT_ORDER=`XYZ`;var Ze=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Qe=0,$e=new B,et=new z,tt=new W,nt=new B,rt=new B,it=new B,at=new z,ot=new B(1,0,0),st=new B(0,1,0),ct=new B(0,0,1),lt={type:`added`},ut={type:`removed`},dt={type:`childadded`,child:null},ft={type:`childremoved`,child:null},pt=class e extends de{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Qe++}),this.uuid=he(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new B,n=new Xe,r=new z,i=new B(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new W},normalMatrix:{value:new V}}),this.matrix=new W,this.matrixWorld=new W,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ze,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return et.setFromAxisAngle(e,t),this.quaternion.multiply(et),this}rotateOnWorldAxis(e,t){return et.setFromAxisAngle(e,t),this.quaternion.premultiply(et),this}rotateX(e){return this.rotateOnAxis(ot,e)}rotateY(e){return this.rotateOnAxis(st,e)}rotateZ(e){return this.rotateOnAxis(ct,e)}translateOnAxis(e,t){return $e.copy(e).applyQuaternion(this.quaternion),this.position.add($e.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ot,e)}translateY(e){return this.translateOnAxis(st,e)}translateZ(e){return this.translateOnAxis(ct,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(tt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?nt.copy(e):nt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),rt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?tt.lookAt(rt,nt,this.up):tt.lookAt(nt,rt,this.up),this.quaternion.setFromRotationMatrix(tt),r&&(tt.extractRotation(r.matrixWorld),et.setFromRotationMatrix(tt),this.quaternion.premultiply(et.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(I(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(lt),dt.child=e,this.dispatchEvent(dt),dt.child=null):I(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ut),ft.child=e,this.dispatchEvent(ft),ft.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),tt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),tt.multiply(e.parent.matrixWorld)),e.applyMatrix4(tt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(lt),dt.child=e,this.dispatchEvent(dt),dt.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rt,e,it),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rt,at,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};pt.DEFAULT_UP=new B(0,1,0),pt.DEFAULT_MATRIX_AUTO_UPDATE=!0,pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var mt=class extends pt{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ht={type:`move`},gt=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new mt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new mt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new mt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ht)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new mt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},_t={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},vt={h:0,s:0,l:0},yt={h:0,s:0,l:0};function bt(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=k){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Oe.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Oe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Oe.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Oe.workingColorSpace){if(e=ge(e,1),t=L(t,0,1),n=L(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=bt(i,r,e+1/3),this.g=bt(i,r,e),this.b=bt(i,r,e-1/3)}return Oe.colorSpaceToWorking(this,r),this}setStyle(e,t=k){function n(t){t!==void 0&&parseFloat(t)<1&&F(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:F(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);F(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=k){let n=_t[e.toLowerCase()];return n===void 0?F(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ke(e.r),this.g=ke(e.g),this.b=ke(e.b),this}copyLinearToSRGB(e){return this.r=Ae(e.r),this.g=Ae(e.g),this.b=Ae(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=k){return Oe.workingToColorSpace(xt.copy(this),e),Math.round(L(xt.r*255,0,255))*65536+Math.round(L(xt.g*255,0,255))*256+Math.round(L(xt.b*255,0,255))}getHexString(e=k){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Oe.workingColorSpace){Oe.workingToColorSpace(xt.copy(this),t);let n=xt.r,r=xt.g,i=xt.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Oe.workingColorSpace){return Oe.workingToColorSpace(xt.copy(this),t),e.r=xt.r,e.g=xt.g,e.b=xt.b,e}getStyle(e=k){Oe.workingToColorSpace(xt.copy(this),e);let t=xt.r,n=xt.g,r=xt.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(vt),this.setHSL(vt.h+e,vt.s+t,vt.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(vt),e.getHSL(yt);let n=_e(vt.h,yt.h,t),r=_e(vt.s,yt.s,t),i=_e(vt.l,yt.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},xt=new K;K.NAMES=_t;var St=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new K(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Ct=class extends pt{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Xe,this.environmentIntensity=1,this.environmentRotation=new Xe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},wt=new B,Tt=new B,Et=new B,Dt=new B,Ot=new B,kt=new B,At=new B,jt=new B,Mt=new B,Nt=new B,Pt=new Re,Ft=new Re,It=new Re,Lt=class e{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),wt.subVectors(e,t),r.cross(wt);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){wt.subVectors(r,t),Tt.subVectors(n,t),Et.subVectors(e,t);let a=wt.dot(wt),o=wt.dot(Tt),s=wt.dot(Et),c=Tt.dot(Tt),l=Tt.dot(Et),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Dt)!==null&&Dt.x>=0&&Dt.y>=0&&Dt.x+Dt.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Dt)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Dt.x),s.addScaledVector(a,Dt.y),s.addScaledVector(o,Dt.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Pt.setScalar(0),Ft.setScalar(0),It.setScalar(0),Pt.fromBufferAttribute(e,t),Ft.fromBufferAttribute(e,n),It.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Pt,i.x),a.addScaledVector(Ft,i.y),a.addScaledVector(It,i.z),a}static isFrontFacing(e,t,n,r){return wt.subVectors(n,t),Tt.subVectors(e,t),wt.cross(Tt).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return wt.subVectors(this.c,this.b),Tt.subVectors(this.a,this.b),wt.cross(Tt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Ot.subVectors(r,n),kt.subVectors(i,n),jt.subVectors(e,n);let s=Ot.dot(jt),c=kt.dot(jt);if(s<=0&&c<=0)return t.copy(n);Mt.subVectors(e,r);let l=Ot.dot(Mt),u=kt.dot(Mt);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Ot,a);Nt.subVectors(e,i);let f=Ot.dot(Nt),p=kt.dot(Nt);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(kt,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return At.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(At,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Ot,a).addScaledVector(kt,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Rt=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Bt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Bt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Bt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Bt):Bt.fromBufferAttribute(r,t),Bt.applyMatrix4(e.matrixWorld),this.expandByPoint(Bt);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Vt.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Vt.copy(e.boundingBox)),Vt.applyMatrix4(e.matrixWorld),this.union(Vt)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Bt),Bt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Jt),Yt.subVectors(this.max,Jt),Ht.subVectors(e.a,Jt),Ut.subVectors(e.b,Jt),Wt.subVectors(e.c,Jt),Gt.subVectors(Ut,Ht),Kt.subVectors(Wt,Ut),qt.subVectors(Ht,Wt);let t=[0,-Gt.z,Gt.y,0,-Kt.z,Kt.y,0,-qt.z,qt.y,Gt.z,0,-Gt.x,Kt.z,0,-Kt.x,qt.z,0,-qt.x,-Gt.y,Gt.x,0,-Kt.y,Kt.x,0,-qt.y,qt.x,0];return!Qt(t,Ht,Ut,Wt,Yt)||(t=[1,0,0,0,1,0,0,0,1],!Qt(t,Ht,Ut,Wt,Yt))?!1:(Xt.crossVectors(Gt,Kt),t=[Xt.x,Xt.y,Xt.z],Qt(t,Ht,Ut,Wt,Yt))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(zt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zt)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},zt=[new B,new B,new B,new B,new B,new B,new B,new B],Bt=new B,Vt=new Rt,Ht=new B,Ut=new B,Wt=new B,Gt=new B,Kt=new B,qt=new B,Jt=new B,Yt=new B,Xt=new B,Zt=new B;function Qt(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Zt.fromArray(e,a);let o=i.x*Math.abs(Zt.x)+i.y*Math.abs(Zt.y)+i.z*Math.abs(Zt.z),s=t.dot(Zt),c=n.dot(Zt),l=r.dot(Zt);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var $t=new B,en=new R,tn=0,nn=class extends de{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:tn++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=l,this.version=0,this._normalizationScale=e===void 0?void 0:ye(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)en.fromBufferAttribute(this,t),en.applyMatrix3(e),this.setXY(t,en.x,en.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix3(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix4(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyNormalMatrix(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.transformDirection(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?be(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?xe(e,this.array):Math.round(e*t)}},rn=class extends nn{constructor(e,t,n){super(new Uint16Array(e),t,n)}},an=class extends nn{constructor(e,t,n){super(new Uint32Array(e),t,n)}},q=class extends nn{constructor(e,t,n){super(new Float32Array(e),t,n)}},on=new Rt,sn=new B,cn=new B,ln=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?on.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;sn.subVectors(e,this.center);let t=sn.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(sn,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(cn.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(sn.copy(e.center).add(cn)),this.expandByPoint(sn.copy(e.center).sub(cn))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},un=0,dn=new W,fn=new pt,pn=new B,mn=new Rt,hn=new Rt,gn=new B,_n=class e extends de{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:un++}),this.uuid=he(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(ne(e)?an:rn)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new V().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return dn.makeRotationFromQuaternion(e),this.applyMatrix4(dn),this}rotateX(e){return dn.makeRotationX(e),this.applyMatrix4(dn),this}rotateY(e){return dn.makeRotationY(e),this.applyMatrix4(dn),this}rotateZ(e){return dn.makeRotationZ(e),this.applyMatrix4(dn),this}translate(e,t,n){return dn.makeTranslation(e,t,n),this.applyMatrix4(dn),this}scale(e,t,n){return dn.makeScale(e,t,n),this.applyMatrix4(dn),this}lookAt(e){return fn.lookAt(e),fn.updateMatrix(),this.applyMatrix4(fn.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(pn).negate(),this.translate(pn.x,pn.y,pn.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new q(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&F(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Rt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)I(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];mn.setFromBufferAttribute(n),this.morphTargetsRelative?(gn.addVectors(this.boundingBox.min,mn.min),this.boundingBox.expandByPoint(gn),gn.addVectors(this.boundingBox.max,mn.max),this.boundingBox.expandByPoint(gn)):(this.boundingBox.expandByPoint(mn.min),this.boundingBox.expandByPoint(mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&I(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)I(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new B,1/0);else if(e){let n=this.boundingSphere.center;if(mn.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];hn.setFromBufferAttribute(n),this.morphTargetsRelative?(gn.addVectors(mn.min,hn.min),mn.expandByPoint(gn),gn.addVectors(mn.max,hn.max),mn.expandByPoint(gn)):(mn.expandByPoint(hn.min),mn.expandByPoint(hn.max))}mn.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)gn.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(gn));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)gn.fromBufferAttribute(a,t),o&&(pn.fromBufferAttribute(e,t),gn.add(pn)),r=Math.max(r,n.distanceToSquared(gn))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&I(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){I(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new nn(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new B,s[e]=new B;let l=new B,u=new B,d=new B,f=new R,p=new R,m=new R,h=new B,g=new B;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new B,b=new B,x=new B,S=new B;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new nn(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new B,i=new B,a=new B,o=new B,s=new B,c=new B,l=new B,u=new B;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)gn.fromBufferAttribute(e,t),gn.normalize(),e.setXYZ(t,gn.x,gn.y,gn.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new nn(a,r,i)}if(this.index===null)return F(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},vn=new B,yn=new B,bn=new V,xn=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=vn.subVectors(n,t).cross(yn.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(vn),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||bn.getNormalMatrix(e),r=this.coplanarPoint(vn).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Sn=0,Cn=class extends de{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Sn++}),this.uuid=he(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=M,this.stencilZFail=M,this.stencilZPass=M,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){F(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?F(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new xn().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new R().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new R().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},wn=new B,Tn=new B,En=new B,Dn=new B,On=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,wn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=wn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(wn.copy(this.origin).addScaledVector(this.direction,t),wn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Tn.copy(e).add(t).multiplyScalar(.5),En.copy(t).sub(e).normalize(),Dn.copy(this.origin).sub(Tn);let i=e.distanceTo(t)*.5,a=-this.direction.dot(En),o=Dn.dot(this.direction),s=-Dn.dot(En),c=Dn.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Tn).addScaledVector(En,d),f}intersectSphere(e,t){if(e.radius<0)return null;wn.subVectors(e.center,this.origin);let n=wn.dot(this.direction),r=wn.dot(wn)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,wn)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,ee,j,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,ee=_,j=v):(S=l,C=c,T=f,E=d,O=h,k=m,ee=v,j=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,ee=v,j=g):(S=s,C=l,T=u,E=f,O=p,k=h,ee=g,j=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,ee=g,j=_):(S=c,C=s,T=d,E=u,O=m,k=p,ee=_,j=g)),w===0)return null;let N=S/w,te=C/w,ne=1/w,re=T-N*D,P=E-te*D,ie=O-N*A,ae=k-te*A,oe=ee-N*M,se=j-te*M,F=oe*ae-se*ie,I=re*se-P*oe,ce=ie*P-ae*re;if(r){if(F<0||I<0||ce<0)return null}else if((F<0||I<0||ce<0)&&(F>0||I>0||ce>0))return null;let le=F+I+ce;if(le===0)return null;let ue=ne*(F*D+I*A+ce*M);return(le>0?ue<0:ue>0)?null:this.at(ue/le,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},kn=class extends Cn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xe,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},An=new W,jn=new On,Mn=new ln,Nn=new B,Pn=new B,Fn=new B,In=new B,Ln=new B,Rn=new B,zn=new B,Bn=new B,J=class extends pt{constructor(e=new _n,t=new kn){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Rn.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ln.fromBufferAttribute(s,e),a?Rn.addScaledVector(Ln,r):Rn.addScaledVector(Ln.sub(t),r))}t.add(Rn)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Mn.copy(n.boundingSphere),Mn.applyMatrix4(i),jn.copy(e.ray).recast(e.near),Mn.containsPoint(jn.origin)===!1&&(jn.intersectSphere(Mn,Nn)===null||jn.origin.distanceToSquared(Nn)>(e.far-e.near)**2)||(An.copy(i).invert(),jn.copy(e.ray).applyMatrix4(An),(n.boundingBox===null||jn.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,jn)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Hn(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Hn(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Hn(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Hn(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Vn(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Bn.copy(s),Bn.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Bn);return l<n.near||l>n.far?null:{distance:l,point:Bn.clone(),object:e}}function Hn(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Pn),e.getVertexPosition(c,Fn),e.getVertexPosition(l,In);let u=Vn(e,t,n,r,Pn,Fn,In,zn);if(u){let e=new B;Lt.getBarycoord(zn,Pn,Fn,In,e),i&&(u.uv=Lt.getInterpolatedAttribute(i,s,c,l,e,new R)),a&&(u.uv1=Lt.getInterpolatedAttribute(a,s,c,l,e,new R)),o&&(u.normal=Lt.getInterpolatedAttribute(o,s,c,l,e,new B),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new B,materialIndex:0};Lt.getNormal(Pn,Fn,In,t.normal),u.face=t,u.barycoord=e}return u}var Un=new Re,Wn=new Re,Gn=new Re,Kn=new Re,qn=new W,Jn=new B,Yn=new ln,Xn=new W,Zn=new On,Qn=class extends J{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=`attached`,this.bindMatrix=new W,this.bindMatrixInverse=new W,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Rt),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Jn),this.boundingBox.expandByPoint(Jn)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ln),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,Jn),this.boundingSphere.expandByPoint(Jn)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Yn.copy(this.boundingSphere),Yn.applyMatrix4(r),e.ray.intersectsSphere(Yn)!==!1&&(Xn.copy(r).invert(),Zn.copy(e.ray).applyMatrix4(Xn),(this.boundingBox===null||Zn.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,Zn)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Re,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():F(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;Wn.fromBufferAttribute(r.attributes.skinIndex,e),Gn.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(Un.copy(t),t.set(0,0,0,0)):(Un.set(t.x,t.y,t.z,1),t.set(0,0,0)),Un.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=Gn.getComponent(e);if(r!==0){let i=Wn.getComponent(e);qn.multiplyMatrices(n.bones[i].matrixWorld,n.boneInverses[i]),t.addScaledVector(Kn.copy(Un).applyMatrix4(qn),r)}}return t.isVector4&&(t.w=Un.w),t.applyMatrix4(this.bindMatrixInverse)}},$n=class extends pt{constructor(){super(),this.isBone=!0,this.type=`Bone`}},er=class extends Le{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},tr=new W,nr=new W,rr=class e{constructor(e=[],t=[]){this.uuid=he(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){F(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new W)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new W;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:nr;tr.multiplyMatrices(i,t[r]),tr.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new er(t,e,e,m,l);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(F(`Skeleton: No bone found with UUID:`,r),i=new $n),this.bones.push(i),this.boneInverses.push(new W().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},ir=class extends nn{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ar=new W,or=new W,sr=[],cr=new Rt,lr=new W,ur=new J,dr=new ln,fr=class extends J{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ir(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,lr)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Rt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ar),cr.copy(e.boundingBox).applyMatrix4(ar),this.boundingBox.union(cr)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ln),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ar),dr.copy(e.boundingSphere).applyMatrix4(ar),this.boundingSphere.union(dr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ur.geometry=this.geometry,ur.material=this.material,ur.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),dr.copy(this.boundingSphere),dr.applyMatrix4(n),e.ray.intersectsSphere(dr)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ar),or.multiplyMatrices(n,ar),ur.matrixWorld=or,ur.raycast(e,sr);for(let e=0,n=sr.length;e<n;e++){let n=sr[e];n.instanceId=i,n.object=this,t.push(n)}sr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ir(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new er(new Float32Array(r*this.count),r,this.count,_,l));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},pr=new ln,mr=new R(.5,.5),hr=new B,gr=class{constructor(e=new xn,t=new xn,n=new xn,r=new xn,i=new xn,a=new xn){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=te,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),pr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),pr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(pr)}intersectsSprite(e){return pr.center.set(0,0,0),pr.radius=.7071067811865476+mr.distanceTo(e.center),pr.applyMatrix4(e.matrixWorld),this.intersectsSphere(pr)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(hr.x=r.normal.x>0?e.max.x:e.min.x,hr.y=r.normal.y>0?e.max.y:e.min.y,hr.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(hr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},_r=new W,vr=class e{constructor(){this.coordinateSystem=te,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];_r.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new gr),n[e].setFromProjectionMatrix(_r,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new gr),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},yr=class extends Cn{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},br=new W,xr=new On,Sr=new ln,Cr=new B,wr=class extends pt{constructor(e=new _n,t=new yr){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Sr.copy(n.boundingSphere),Sr.applyMatrix4(r),Sr.radius+=i,e.ray.intersectsSphere(Sr)===!1)return;br.copy(r).invert(),xr.copy(e.ray).applyMatrix4(br);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Cr.fromBufferAttribute(l,n),Tr(Cr,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Cr.fromBufferAttribute(l,a),Tr(Cr,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Tr(e,t,n,r,i,a,o){let s=xr.distanceSqToPoint(e);if(s<n){let n=new B;xr.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Er=class extends Le{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Dr=class extends Le{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Or=class extends Le{constructor(e,t,n=c,i,a,o,s=r,l=r,u,d=h,f=1){if(d!==1026&&d!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:f},i,a,o,s,l,d,n,u),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Pe(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},kr=class extends Or{constructor(e,t=c,n=301,i,a,o=r,s=r,l,u=h){let d={width:e,height:e,depth:1},f=[d,d,d,d,d,d];super(e,e,t,n,i,a,o,s,l,u),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ar=class extends Le{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},jr=class e extends _n{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new q(c,3)),this.setAttribute(`normal`,new q(l,3)),this.setAttribute(`uv`,new q(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new B;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Mr=class e extends _n{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new B,g=new B;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=.5/r:_===p&&(C=-.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new q(o,3)),this.setAttribute(`normal`,new q(s,3)),this.setAttribute(`uv`,new q(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Nr=class e extends _n{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new B,l=new R;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new q(a,3)),this.setAttribute(`normal`,new q(o,3)),this.setAttribute(`uv`,new q(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Pr=class e extends _n{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new q(u,3)),this.setAttribute(`normal`,new q(d,3)),this.setAttribute(`uv`,new q(f,2));function _(){let a=new B,_=new B,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new R,m=new B,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Fr=class e extends Pr{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ir=class e extends _n{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new q(i,3)),this.setAttribute(`normal`,new q(i.slice(),3)),this.setAttribute(`uv`,new q(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new B,r=new B,i=new B;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new B;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new B;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new B,t=new B,n=new B,r=new B,o=new R,s=new R,c=new R;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Lr=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){F(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new R:new B);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new B,r=[],i=[],a=[],o=new B,s=new W;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new B)}i[0]=new B,a[0]=new B;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(L(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(L(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Rr=class extends Lr{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new R){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},zr=class extends Rr{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Br(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Vr=new B,Hr=new B,Ur=new Br,Wr=new Br,Gr=new Br,Kr=class extends Lr{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new B){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Hr.subVectors(r[0],r[1]).add(r[0]),c=Hr);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Vr.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Vr),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Ur.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Wr.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Gr.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Ur.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Wr.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Gr.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Ur.calc(s),Wr.calc(s),Gr.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function qr(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Jr(e,t){let n=1-e;return n*n*t}function Yr(e,t){return 2*(1-e)*e*t}function Xr(e,t){return e*e*t}function Zr(e,t,n,r){return Jr(e,t)+Yr(e,n)+Xr(e,r)}function Qr(e,t){let n=1-e;return n*n*n*t}function $r(e,t){let n=1-e;return 3*n*n*e*t}function ei(e,t){return 3*(1-e)*e*e*t}function ti(e,t){return e*e*e*t}function ni(e,t,n,r,i){return Qr(e,t)+$r(e,n)+ei(e,r)+ti(e,i)}var ri=class extends Lr{constructor(e=new R,t=new R,n=new R,r=new R){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new R){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ni(e,r.x,i.x,a.x,o.x),ni(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ii=class extends Lr{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ni(e,r.x,i.x,a.x,o.x),ni(e,r.y,i.y,a.y,o.y),ni(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ai=class extends Lr{constructor(e=new R,t=new R){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new R){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new R){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},oi=class extends Lr{constructor(e=new B,t=new B){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},si=class extends Lr{constructor(e=new R,t=new R,n=new R){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new R){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Zr(e,r.x,i.x,a.x),Zr(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ci=class extends Lr{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Zr(e,r.x,i.x,a.x),Zr(e,r.y,i.y,a.y),Zr(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},li=class extends Lr{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new R){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(qr(o,s.x,c.x,l.x,u.x),qr(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new R().fromArray(n))}return this}},ui=Object.freeze({__proto__:null,ArcCurve:zr,CatmullRomCurve3:Kr,CubicBezierCurve:ri,CubicBezierCurve3:ii,EllipseCurve:Rr,LineCurve:ai,LineCurve3:oi,QuadraticBezierCurve:si,QuadraticBezierCurve3:ci,SplineCurve:li}),di=class extends Lr{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new ui[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new ui[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},fi=class extends di{constructor(e){super(),this.type=`Path`,this.currentPoint=new R,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ai(this.currentPoint.clone(),new R(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new si(this.currentPoint.clone(),new R(e,t),new R(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new ri(this.currentPoint.clone(),new R(e,t),new R(n,r),new R(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new li([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Rr(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},pi=class extends fi{constructor(e){super(e),this.uuid=he(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new fi().fromJSON(n))}return this}};function mi(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=hi(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=Si(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return _i(a,o,n,s,c,l,0),o}function hi(e,t,n,r,i){let a;if(i===Ki(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Ui(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Ui(i/r|0,e[i],e[i+1],a);return a&&Fi(a,a.next)&&(Wi(a),a=a.next),a}function gi(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Fi(n,n.next)||Pi(n.prev,n,n.next)===0)){if(Wi(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function _i(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Di(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?yi(e,r,i,a):vi(e))t.push(c.i,e.i,l.i),Wi(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=bi(gi(e),t),_i(e,t,n,r,i,a,2)):o===2&&xi(e,t,n,r,i,a):_i(gi(e),t,n,r,i,a,1);break}}}function vi(e){let t=e.prev,n=e,r=e.next;if(Pi(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Mi(i,s,a,c,o,l,m.x,m.y)&&Pi(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function yi(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Pi(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=ki(p,m,t,n,r),v=ki(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Mi(s,u,c,d,l,f,y.x,y.y)&&Pi(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Mi(s,u,c,d,l,f,b.x,b.y)&&Pi(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Mi(s,u,c,d,l,f,y.x,y.y)&&Pi(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Mi(s,u,c,d,l,f,b.x,b.y)&&Pi(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function bi(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Fi(r,i)&&Ii(r,n,n.next,i)&&Bi(r,i)&&Bi(i,r)&&(t.push(r.i,n.i,i.i),Wi(n),Wi(n.next),n=e=i),n=n.next}while(n!==e);return gi(n)}function xi(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Ni(o,e)){let s=Hi(o,e);o=gi(o,o.next),s=gi(s,s.next),_i(o,t,n,r,i,a,0),_i(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Si(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=hi(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(Ai(o))}i.sort(Ci);for(let e=0;e<i.length;e++)n=wi(i[e],n);return n}function Ci(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function wi(e,t){let n=Ti(e,t);if(!n)return t;let r=Hi(n,e);return gi(r,r.next),gi(n,n.next)}function Ti(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Fi(e,n))return n;do{if(Fi(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&ji(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Bi(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Ei(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function Ei(e,t){return Pi(e.prev,e,t.prev)<0&&Pi(t.next,e,e.next)<0}function Di(e,t,n,r){let i=e;do i.z===0&&(i.z=ki(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Oi(i)}function Oi(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function ki(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function Ai(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function ji(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Mi(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&ji(e,t,n,r,i,a,o,s)}function Ni(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!zi(e,t)&&(Bi(e,t)&&Bi(t,e)&&Vi(e,t)&&(Pi(e.prev,e,t.prev)||Pi(e,t.prev,t))||Fi(e,t)&&Pi(e.prev,e,e.next)>0&&Pi(t.prev,t,t.next)>0)}function Pi(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Fi(e,t){return e.x===t.x&&e.y===t.y}function Ii(e,t,n,r){let i=Ri(Pi(e,t,n)),a=Ri(Pi(e,t,r)),o=Ri(Pi(n,r,e)),s=Ri(Pi(n,r,t));return!!(i!==a&&o!==s||i===0&&Li(e,n,t)||a===0&&Li(e,r,t)||o===0&&Li(n,e,r)||s===0&&Li(n,t,r))}function Li(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Ri(e){return e>0?1:e<0?-1:0}function zi(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Ii(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Bi(e,t){return Pi(e.prev,e,e.next)<0?Pi(e,t,e.next)>=0&&Pi(e,e.prev,t)>=0:Pi(e,t,e.prev)<0||Pi(e,e.next,t)<0}function Vi(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function Hi(e,t){let n=Gi(e.i,e.x,e.y),r=Gi(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Ui(e,t,n,r){let i=Gi(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Wi(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Gi(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ki(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var qi=class{static triangulate(e,t,n=2){return mi(e,t,n)}},Ji=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Yi(e),Xi(n,e);let a=e.length;t.forEach(Yi);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Xi(n,t[e]);let o=qi.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Yi(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Xi(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Zi=class e extends _n{constructor(e=new pi([new R(.5,.5),new R(-.5,.5),new R(-.5,-.5),new R(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new q(r,3)),this.setAttribute(`uv`,new q(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?Qi:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new B,b=new B,x=new B}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!Ji.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];Ji.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||I(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new R(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new R(r/a,i/a)}let ee=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),ee[e]=A(D[e],D[n],D[r]);let j=[],M,N=ee.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);j.push(M),N=N.concat(M)}let te;if(p===0)te=Ji.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],ee[t],a);oe(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=j[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);oe(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}te=Ji.triangulateShape(e,t)}let ne=te.length,re=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],N[e],re):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),oe(x.x,x.y,x.z)):oe(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],N[t],re):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),oe(x.x,x.y,x.z)):oe(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],ee[e],r);oe(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=j[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?oe(i.x,i.y+g[s-1].y,g[s-1].x+n):oe(i.x,i.y,c+n)}}}P(),ie();function P(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<ne;e++){let n=te[e];se(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<ne;e++){let n=te[e];se(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<ne;e++){let t=te[e];se(t[2],t[1],t[0])}for(let e=0;e<ne;e++){let t=te[e];se(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ie(){let e=r.length/3,t=0;ae(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ae(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function ae(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);F(t+r+n,t+i+n,t+i+a,t+r+a)}}}function oe(e,t,n){a.push(e),a.push(t),a.push(n)}function se(e,t,i){ce(e),ce(t),ce(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);le(o[0]),le(o[1]),le(o[2])}function F(e,t,i,a){ce(e),ce(t),ce(a),ce(t),ce(i),ce(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);le(s[0]),le(s[1]),le(s[3]),le(s[1]),le(s[2]),le(s[3])}function ce(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function le(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return $i(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new ui[i.type]().fromJSON(i)),new e(r,t.options)}},Qi={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new R(a,o),new R(s,c),new R(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new R(o,1-c),new R(l,1-d),new R(f,1-m),new R(h,1-_)]:[new R(s,1-c),new R(u,1-d),new R(p,1-m),new R(g,1-_)]}};function $i(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var ea=class e extends Ir{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},ta=class e extends _n{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},na=class e extends _n{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new B,d=new B,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ra=class e extends _n{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new B,f=new B,p=new B;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new q(c,3)),this.setAttribute(`normal`,new q(l,3)),this.setAttribute(`uv`,new q(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function ia(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(oa(i))i.isRenderTargetTexture?(F(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(oa(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function aa(e){let t={};for(let n=0;n<e.length;n++){let r=ia(e[n]);for(let e in r)t[e]=r[e]}return t}function oa(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function sa(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ca(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Oe.workingColorSpace}var la={clone:ia,merge:aa},ua=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,da=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,fa=class extends Cn{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ua,this.fragmentShader=da,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ia(e.uniforms),this.uniformsGroups=sa(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new R().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Re().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new W().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},pa=class extends fa{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ma=class extends Cn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new K(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new R(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ha=class extends Cn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new R(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xe,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ga=class extends Cn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},_a=class extends Cn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function va(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ya(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ba=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},xa=class extends ba{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:E,endingEnd:E}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case D:i=e,o=2*t-n;break;case O:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case D:a=e,s=2*n-t;break;case O:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Sa=class extends ba{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Ca=class extends ba{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},wa=class extends ba{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Da(n,t,g,y,r);i[p]=Ta(x,o,_,b,m)}return i}};function Ta(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Ea(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Da(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Ta(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Ea(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Oa=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=va(t,this.TimeBufferType),this.values=va(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:va(e.times,Array),values:va(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ya(e.settings)&&(n.settings={inTangents:va(e.settings.inTangents,Array),outTangents:va(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ca(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Sa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new wa(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case S:t=this.InterpolantFactoryMethodDiscrete;break;case C:t=this.InterpolantFactoryMethodLinear;break;case w:t=this.InterpolantFactoryMethodSmooth;break;case T:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return F(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return S;case this.InterpolantFactoryMethodLinear:return C;case this.InterpolantFactoryMethodSmooth:return w;case this.InterpolantFactoryMethodBezier:return T}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ya(this.settings)&&(ka(this.settings.inTangents,e),ka(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ya(this.settings)&&(Aa(this.settings.inTangents,e),Aa(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(I(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(I(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){I(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){I(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&re(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){I(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===w,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,ya(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ka(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Aa(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Oa.prototype.ValueTypeName=``,Oa.prototype.TimeBufferType=Float32Array,Oa.prototype.ValueBufferType=Float32Array,Oa.prototype.DefaultInterpolation=C;var ja=class extends Oa{constructor(e,t,n){super(e,t,n)}};ja.prototype.ValueTypeName=`bool`,ja.prototype.ValueBufferType=Array,ja.prototype.DefaultInterpolation=S,ja.prototype.InterpolantFactoryMethodLinear=void 0,ja.prototype.InterpolantFactoryMethodSmooth=void 0;var Ma=class extends Oa{constructor(e,t,n,r){super(e,t,n,r)}};Ma.prototype.ValueTypeName=`color`;var Na=class extends Oa{constructor(e,t,n,r){super(e,t,n,r)}};Na.prototype.ValueTypeName=`number`;var Pa=class extends ba{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)z.slerpFlat(i,0,a,c-o,a,c,s);return i}},Fa=class extends Oa{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Pa(this.times,this.values,this.getValueSize(),e)}};Fa.prototype.ValueTypeName=`quaternion`,Fa.prototype.InterpolantFactoryMethodSmooth=void 0;var Ia=class extends Oa{constructor(e,t,n){super(e,t,n)}};Ia.prototype.ValueTypeName=`string`,Ia.prototype.ValueBufferType=Array,Ia.prototype.DefaultInterpolation=S,Ia.prototype.InterpolantFactoryMethodLinear=void 0,Ia.prototype.InterpolantFactoryMethodSmooth=void 0;var La=class extends Oa{constructor(e,t,n,r){super(e,t,n,r)}};La.prototype.ValueTypeName=`vector`;var Ra=class extends pt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},za=class extends Ra{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(pt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new K(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ba=new W,Va=new B,Ha=new B,Ua=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new R(512,512),this.mapType=o,this.map=null,this.mapPass=null,this.matrix=new W,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new gr,this._frameExtents=new R(1,1),this._viewportCount=1,this._viewports=[new Re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Va.setFromMatrixPosition(e.matrixWorld),t.position.copy(Va),Ha.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ha),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Ba.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ba,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ba)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Wa=new B,Ga=new z,Ka=new B,qa=class extends pt{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new W,this.projectionMatrix=new W,this.projectionMatrixInverse=new W,this.coordinateSystem=te,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Wa,Ga,Ka),Ka.x===1&&Ka.y===1&&Ka.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Wa,Ga,Ka.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Wa,Ga,Ka),Ka.x===1&&Ka.y===1&&Ka.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Wa,Ga,Ka.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ja=new B,Ya=new R,Xa=new R,Za=class extends qa{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=me*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(pe*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return me*2*Math.atan(Math.tan(pe*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ja.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ja.x,Ja.y).multiplyScalar(-e/Ja.z),Ja.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ja.x,Ja.y).multiplyScalar(-e/Ja.z)}getViewSize(e,t){return this.getViewBounds(e,Ya,Xa),t.subVectors(Xa,Ya)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(pe*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Qa=class extends qa{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},$a=class extends Ua{constructor(){super(new Qa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},eo=class extends Ra{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(pt.DEFAULT_UP),this.updateMatrix(),this.target=new pt,this.shadow=new $a}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},to=-90,no=1,ro=class extends pt{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Za(to,no,e,t);r.layers=this.layers,this.add(r);let i=new Za(to,no,e,t);i.layers=this.layers,this.add(i);let a=new Za(to,no,e,t);a.layers=this.layers,this.add(a);let o=new Za(to,no,e,t);o.layers=this.layers,this.add(o);let s=new Za(to,no,e,t);s.layers=this.layers,this.add(s);let c=new Za(to,no,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},io=class extends Za{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},ao=`\\[\\]\\.:\\/`,oo=RegExp(`[\\[\\]\\.:\\/]`,`g`),so=`[^\\[\\]\\.:\\/]`,co=`[^`+ao.replace(`\\.`,``)+`]`,lo=`((?:WC+[\\/:])*)`.replace(`WC`,so),uo=`(WCOD+)?`.replace(`WCOD`,co),fo=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,so),po=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,so),mo=RegExp(`^`+lo+uo+fo+po+`$`),ho=[`material`,`materials`,`bones`,`map`],go=class{constructor(e,t,n){let r=n||_o.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},_o=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(oo,``)}static parseTrackName(e){let t=mo.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);ho.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){F(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){I(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){I(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){I(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){I(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){I(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){I(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){I(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){I(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){I(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){I(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_o.Composite=go,_o.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},_o.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},_o.prototype.GetterByBindingType=[_o.prototype._getValue_direct,_o.prototype._getValue_array,_o.prototype._getValue_arrayElement,_o.prototype._getValue_toArray],_o.prototype.SetterByBindingTypeAndVersioning=[[_o.prototype._setValue_direct,_o.prototype._setValue_direct_setNeedsUpdate,_o.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_o.prototype._setValue_array,_o.prototype._setValue_array_setNeedsUpdate,_o.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_o.prototype._setValue_arrayElement,_o.prototype._setValue_arrayElement_setNeedsUpdate,_o.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_o.prototype._setValue_fromArray,_o.prototype._setValue_fromArray_setNeedsUpdate,_o.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function vo(e,t,n,r){let i=yo(r);switch(n){case 1021:return e*t;case _:case v:return e*t/i.components*i.byteLength;case y:case b:return e*t*2/i.components*i.byteLength;case 1022:return e*t*3/i.components*i.byteLength;case m:case x:return e*t*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(e,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(e,8)*Math.max(t,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37490:case 37491:case 37808:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(e/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(e/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function yo(e){switch(e){case o:case 1010:return{byteLength:1,components:1};case s:case 1011:case u:return{byteLength:2,components:1};case d:case f:return{byteLength:2,components:4};case c:case 1013:case l:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?F(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function bo(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function xo(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var So={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Y={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new V}},envmap:{envMap:{value:null},envMapRotation:{value:new V},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new V}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new V}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new V},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new V},normalScale:{value:new R(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new V},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new V}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new V}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new V}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0},uvTransform:{value:new V}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new R(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new V},alphaMap:{value:null},alphaMapTransform:{value:new V},alphaTest:{value:0}}},Co={basic:{uniforms:aa([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:So.meshbasic_vert,fragmentShader:So.meshbasic_frag},lambert:{uniforms:aa([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:So.meshlambert_vert,fragmentShader:So.meshlambert_frag},phong:{uniforms:aa([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:So.meshphong_vert,fragmentShader:So.meshphong_frag},standard:{uniforms:aa([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:So.meshphysical_vert,fragmentShader:So.meshphysical_frag},toon:{uniforms:aa([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new K(0)}}]),vertexShader:So.meshtoon_vert,fragmentShader:So.meshtoon_frag},matcap:{uniforms:aa([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:So.meshmatcap_vert,fragmentShader:So.meshmatcap_frag},points:{uniforms:aa([Y.points,Y.fog]),vertexShader:So.points_vert,fragmentShader:So.points_frag},dashed:{uniforms:aa([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:So.linedashed_vert,fragmentShader:So.linedashed_frag},depth:{uniforms:aa([Y.common,Y.displacementmap]),vertexShader:So.depth_vert,fragmentShader:So.depth_frag},normal:{uniforms:aa([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:So.meshnormal_vert,fragmentShader:So.meshnormal_frag},sprite:{uniforms:aa([Y.sprite,Y.fog]),vertexShader:So.sprite_vert,fragmentShader:So.sprite_frag},background:{uniforms:{uvTransform:{value:new V},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:So.background_vert,fragmentShader:So.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new V}},vertexShader:So.backgroundCube_vert,fragmentShader:So.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:So.cube_vert,fragmentShader:So.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:So.equirect_vert,fragmentShader:So.equirect_frag},distance:{uniforms:aa([Y.common,Y.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:So.distance_vert,fragmentShader:So.distance_frag},shadow:{uniforms:aa([Y.lights,Y.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:So.shadow_vert,fragmentShader:So.shadow_frag}};Co.physical={uniforms:aa([Co.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new V},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new V},clearcoatNormalScale:{value:new R(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new V},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new V},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new V},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new V},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new V},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new V},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new V},transmissionSamplerSize:{value:new R},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new V},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new V},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new V},anisotropyVector:{value:new R},anisotropyMap:{value:null},anisotropyMapTransform:{value:new V}}]),vertexShader:So.meshphysical_vert,fragmentShader:So.meshphysical_frag};var wo={r:0,b:0,g:0},To=new W,Eo=new V;Eo.set(-1,0,0,0,1,0,0,0,1);function Do(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new J(new jr(1,1,1),new fa({name:`BackgroundCubeMaterial`,uniforms:ia(Co.backgroundCube.uniforms),vertexShader:Co.backgroundCube.vertexShader,fragmentShader:Co.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(To.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Eo),l.material.toneMapped=Oe.getTransfer(i.colorSpace)!==j,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new J(new ta(2,2),new fa({name:`BackgroundMaterial`,uniforms:ia(Co.background.uniforms),vertexShader:Co.background.vertexShader,fragmentShader:Co.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Oe.getTransfer(i.colorSpace)!==j,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(wo,ca(e)),n.buffers.color.setClear(wo.r,wo.g,wo.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Oo(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function ko(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Ao(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(F(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&F(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&F(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function jo(e){let t=this,n=null,r=0,i=!1,a=!1,o=new xn,s=new V,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Mo=class extends Be{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Er(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new jr(5,5,5),a=new fa({name:`CubemapFromEquirect`,uniforms:ia(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});a.uniforms.tEquirect.value=t;let o=new J(r,a),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=i),new ro(1,10,this).update(e,o),t.minFilter=s,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},No=256,Po=3,Fo=20,Io=256,Lo=16,Ro=3,zo=new B,Bo=new K,Vo=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ro(1,10,null),this._boxMesh=new J(new jr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=zo}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Bo));let h=new ro(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Jo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=qo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(No,ve(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?No:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Ho(e,!1,!1),n=Math.log2(e)-Po;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ho(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Jo()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=qo()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Wo(),this._integrationMaterial=Go());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Lo);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Ro)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Io*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Ko());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Ho(e,t,n){return new Mo(e,{minFilter:a,generateMipmaps:t,type:u,colorSpace:A,depthBuffer:n})}function Uo(e,t,n){return new fa({name:e,uniforms:t,vertexShader:So.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Wo(){return Uo(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Io}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Go(){return Uo(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Lo}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ko(){return Uo(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Fo}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function qo(){return Uo(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Jo(){return Uo(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Yo(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Mo(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Vo(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Vo(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Xo(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ce(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Zo(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?an:rn)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Qo(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function $o(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:I(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function es(e,t,n){let r=new WeakMap,i=new Re;function a(a,o,s){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u===void 0?0:u.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],u=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new Ve(g,m,h,d);_.type=l,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],l=u[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(l,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=l.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new R(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}return{update:a}}function ts(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var ns={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function rs(e,t,n,r,i,a){let o=new Be(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,d=new _n;d.setAttribute(`position`,new q([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute(`uv`,new q([0,2,0,0,2,0],2));let f=new pa({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),m=new J(d,f),h=new Qa(-1,1,1,-1,0,1),_=null,v=null,y=!1,b,x=null,S=[],C=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<S.length;n++){let r=S[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){S=e,C=S.length>0&&S[0].isRenderPass===!0;let t=o.width,n=o.height;S.length>0&&s===null&&(s=new Be(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}),c=new Be(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&S.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Or(t,n),a===!0&&(l.format=g,l.type=p)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<S.length;e++){let i=S[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(y||e.toneMapping===0&&S.length===0)return!1;if(x=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(o),b=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e,t){e.toneMapping=b,y=!0;let n=o,r=s;for(let i=0;i<S.length;i++){let a=S[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(_!==e.outputColorSpace||v!==e.toneMapping){_=e.outputColorSpace,v=e.toneMapping,f.defines={},Oe.getTransfer(_)===`srgb`&&(f.defines.SRGB_TRANSFER=``);let t=ns[v];t&&(f.defines[t]=``),f.needsUpdate=!0}f.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(x),e.render(m,h),x=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),d.dispose(),f.dispose()}}var is=new Le,as=new Or(1,1),os=new kr(1),ss=new Ve,cs=new U,ls=new Er,us=[],ds=[],fs=new Float32Array(16),ps=new Float32Array(9),ms=new Float32Array(4);function hs(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=us[i];if(a===void 0&&(a=new Float32Array(i),us[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function gs(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function _s(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function vs(e,t){let n=ds[t];n===void 0&&(n=new Int32Array(t),ds[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ys(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function bs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(gs(n,t))return;e.uniform2fv(this.addr,t),_s(n,t)}}function xs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(gs(n,t))return;e.uniform3fv(this.addr,t),_s(n,t)}}function Ss(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(gs(n,t))return;e.uniform4fv(this.addr,t),_s(n,t)}}function Cs(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(gs(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),_s(n,t)}else{if(gs(n,r))return;ms.set(r),e.uniformMatrix2fv(this.addr,!1,ms),_s(n,r)}}function ws(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(gs(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),_s(n,t)}else{if(gs(n,r))return;ps.set(r),e.uniformMatrix3fv(this.addr,!1,ps),_s(n,r)}}function Ts(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(gs(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),_s(n,t)}else{if(gs(n,r))return;fs.set(r),e.uniformMatrix4fv(this.addr,!1,fs),_s(n,r)}}function Es(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Ds(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(gs(n,t))return;e.uniform2iv(this.addr,t),_s(n,t)}}function Os(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(gs(n,t))return;e.uniform3iv(this.addr,t),_s(n,t)}}function ks(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(gs(n,t))return;e.uniform4iv(this.addr,t),_s(n,t)}}function As(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function js(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(gs(n,t))return;e.uniform2uiv(this.addr,t),_s(n,t)}}function Ms(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(gs(n,t))return;e.uniform3uiv(this.addr,t),_s(n,t)}}function Ns(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(gs(n,t))return;e.uniform4uiv(this.addr,t),_s(n,t)}}function Ps(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Fs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Ps(as):is,n.setTexture2D(t||a,i)}function Is(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||cs,i)}function Ls(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Ps(os):ls,n.setTextureCube(t||a,i)}function Rs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ss,i)}function zs(e){switch(e){case 5126:return ys;case 35664:return bs;case 35665:return xs;case 35666:return Ss;case 35674:return Cs;case 35675:return ws;case 35676:return Ts;case 5124:case 35670:return Es;case 35667:case 35671:return Ds;case 35668:case 35672:return Os;case 35669:case 35673:return ks;case 5125:return As;case 36294:return js;case 36295:return Ms;case 36296:return Ns;case 35678:case 36198:case 36298:case 36306:case 35682:return Fs;case 35679:case 36299:case 36307:return Is;case 35680:case 36300:case 36308:case 36293:return Ls;case 36289:case 36303:case 36311:case 36292:return Rs}}function Bs(e,t){e.uniform1fv(this.addr,t)}function Vs(e,t){let n=hs(t,this.size,2);e.uniform2fv(this.addr,n)}function Hs(e,t){let n=hs(t,this.size,3);e.uniform3fv(this.addr,n)}function Us(e,t){let n=hs(t,this.size,4);e.uniform4fv(this.addr,n)}function Ws(e,t){let n=hs(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Gs(e,t){let n=hs(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ks(e,t){let n=hs(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function qs(e,t){e.uniform1iv(this.addr,t)}function Js(e,t){e.uniform2iv(this.addr,t)}function Ys(e,t){e.uniform3iv(this.addr,t)}function Xs(e,t){e.uniform4iv(this.addr,t)}function Zs(e,t){e.uniform1uiv(this.addr,t)}function Qs(e,t){e.uniform2uiv(this.addr,t)}function $s(e,t){e.uniform3uiv(this.addr,t)}function ec(e,t){e.uniform4uiv(this.addr,t)}function tc(e,t,n){let r=this.cache,i=t.length,a=vs(n,i);gs(r,a)||(e.uniform1iv(this.addr,a),_s(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Ps(as):is;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function nc(e,t,n){let r=this.cache,i=t.length,a=vs(n,i);gs(r,a)||(e.uniform1iv(this.addr,a),_s(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||cs,a[e])}function rc(e,t,n){let r=this.cache,i=t.length,a=vs(n,i);gs(r,a)||(e.uniform1iv(this.addr,a),_s(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Ps(os):ls;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function ic(e,t,n){let r=this.cache,i=t.length,a=vs(n,i);gs(r,a)||(e.uniform1iv(this.addr,a),_s(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ss,a[e])}function ac(e){switch(e){case 5126:return Bs;case 35664:return Vs;case 35665:return Hs;case 35666:return Us;case 35674:return Ws;case 35675:return Gs;case 35676:return Ks;case 5124:case 35670:return qs;case 35667:case 35671:return Js;case 35668:case 35672:return Ys;case 35669:case 35673:return Xs;case 5125:return Zs;case 36294:return Qs;case 36295:return $s;case 36296:return ec;case 35678:case 36198:case 36298:case 36306:case 35682:return tc;case 35679:case 36299:case 36307:return nc;case 35680:case 36300:case 36308:case 36293:return rc;case 36289:case 36303:case 36311:case 36292:return ic}}var oc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=zs(t.type)}},sc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ac(t.type)}},cc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},lc=/(\w+)(\])?(\[|\.)?/g;function uc(e,t){e.seq.push(t),e.map[t.id]=t}function dc(e,t,n){let r=e.name,i=r.length;for(lc.lastIndex=0;;){let a=lc.exec(r),o=lc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){uc(n,l===void 0?new oc(s,e,t):new sc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new cc(s),uc(n,e)),n=e}}}var fc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);dc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function pc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var mc=37297,hc=0;function gc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var _c=new V;function vc(e){Oe._getMatrix(_c,Oe.workingColorSpace,e);let t=`mat3( ${_c.elements.map(e=>e.toFixed(4))} )`;switch(Oe.getTransfer(e)){case ee:return[t,`LinearTransferOETF`];case j:return[t,`sRGBTransferOETF`];default:return F(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function yc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+gc(e.getShaderSource(t),r)}return i}function bc(e,t){let n=vc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var xc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Sc(e,t){let n=xc[t];return n===void 0?(F(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Cc=new B;function wc(){return Oe.getLuminanceCoefficients(Cc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Cc.x.toFixed(4)}, ${Cc.y.toFixed(4)}, ${Cc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Tc(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Oc).join(`
`)}function Ec(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Dc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Oc(e){return e!==``}function kc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Ac(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var jc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Mc(e){return e.replace(jc,Nc)}function Nc(e,t){let n=So[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Mc(n)}var Pc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Fc(e){return e.replace(Pc,Ic)}function Ic(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Lc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Rc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function zc(e){return Rc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Bc={302:`ENVMAP_MODE_REFRACTION`};function Vc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Bc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Hc={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Uc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Hc[e.combine]||`ENVMAP_BLENDING_NONE`}function Wc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=zc(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Vc(n),d=Uc(n),f=Tc(n),p=Ec(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Oc).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Oc).join(`
`),g.length>0&&(g+=`
`)):(h=[Lc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Oc).join(`
`),g=[Lc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:So.tonemapping_pars_fragment,n.toneMapping===0?``:Sc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,So.colorspace_pars_fragment,bc(`linearToOutputTexel`,n.outputColorSpace),wc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Oc).join(`
`)),o=Mc(o),o=kc(o,n),o=Ac(o,n),s=Mc(s),s=kc(s,n),s=Ac(s,n),o=Fc(o),s=Fc(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=pc(i,i.VERTEX_SHADER,v),x=pc(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=yc(i,b,`vertex`),n=yc(i,x,`fragment`);I(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):F(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new fc(i,m),w=Dc(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,mc)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=hc++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Gc=0,Kc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new qc(e),t.set(e,n)),n}},qc=class{constructor(e){this.id=Gc++,this.code=e,this.usedTimes=0}};function Jc(e){return e===1030||e===37490||e===36285}function Yc(e,t,n,r,i,a){let o=new Ze,s=new Kc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&F(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Co[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),j=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,N=!!i.map,te=!!i.matcap,ne=!!b,re=ne&&b.isPMREMTexture===!0,P=!!i.aoMap,ie=!!i.lightMap,ae=!!i.bumpMap&&i.wireframe===!1,oe=!!i.normalMap,se=!!i.displacementMap,I=!!i.emissiveMap,ce=!!i.metalnessMap,le=!!i.roughnessMap,ue=i.anisotropy>0,de=i.clearcoat>0,fe=i.diffuseRoughness>0,pe=i.dispersion>0,me=i.retroreflectivity>0,he=i.iridescence>0,L=i.sheen>0,ge=i.transmission>0,_e=ue&&!!i.anisotropyMap,ve=de&&!!i.clearcoatMap,ye=de&&!!i.clearcoatNormalMap,be=de&&!!i.clearcoatRoughnessMap,xe=fe&&!!i.diffuseRoughnessMap,R=he&&!!i.iridescenceMap,z=he&&!!i.iridescenceThicknessMap,B=L&&!!i.sheenColorMap,Se=L&&!!i.sheenRoughnessMap,Ce=!!i.specularMap,V=!!i.specularColorMap,we=!!i.specularIntensityMap,Te=ge&&!!i.transmissionMap,Ee=ge&&!!i.thicknessMap,De=!!i.gradientMap,ke=!!i.alphaMap,Ae=i.alphaTest>0,je=!!i.alphaHash,Me=!!i.extensions,Ne=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ne=e.toneMapping);let Pe=re?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Fe={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:j,instancingColor:j&&m.instanceColor!==null,instancingMorph:j&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Oe.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:N,matcap:te,envMap:ne,envMapMode:ne&&b.mapping,envMapPMREM:re,envMapMaxLod:re?Pe.length-1:null,envMapSize:re?Pe[0].width:null,aoMap:P,lightMap:ie,bumpMap:ae,normalMap:oe,displacementMap:se,emissiveMap:I,normalMapObjectSpace:oe&&i.normalMapType===1,normalMapTangentSpace:oe&&i.normalMapType===0,packedNormalMap:oe&&i.normalMapType===0&&Jc(i.normalMap.format),metalnessMap:ce,roughnessMap:le,anisotropy:ue,anisotropyMap:_e,clearcoat:de,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,diffuseRoughness:fe,diffuseRoughnessMap:xe,dispersion:pe,retroreflection:me,iridescence:he,iridescenceMap:R,iridescenceThicknessMap:z,sheen:L,sheenColorMap:B,sheenRoughnessMap:Se,specularMap:Ce,specularColorMap:V,specularIntensityMap:we,transmission:ge,transmissionMap:Te,thicknessMap:Ee,gradientMap:De,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:ke,alphaTest:Ae,alphaHash:je,combine:i.combine,mapUv:N&&p(i.map.channel),aoMapUv:P&&p(i.aoMap.channel),lightMapUv:ie&&p(i.lightMap.channel),bumpMapUv:ae&&p(i.bumpMap.channel),normalMapUv:oe&&p(i.normalMap.channel),displacementMapUv:se&&p(i.displacementMap.channel),emissiveMapUv:I&&p(i.emissiveMap.channel),metalnessMapUv:ce&&p(i.metalnessMap.channel),roughnessMapUv:le&&p(i.roughnessMap.channel),anisotropyMapUv:_e&&p(i.anisotropyMap.channel),clearcoatMapUv:ve&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xe&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:R&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:z&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:B&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Se&&p(i.sheenRoughnessMap.channel),specularMapUv:Ce&&p(i.specularMap.channel),specularColorMapUv:V&&p(i.specularColorMap.channel),specularIntensityMapUv:we&&p(i.specularIntensityMap.channel),transmissionMapUv:Te&&p(i.transmissionMap.channel),thicknessMapUv:Ee&&p(i.thicknessMap.channel),alphaMapUv:ke&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(oe||ue),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(N||ke),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&oe===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ne,decodeVideoTexture:N&&i.map.isVideoTexture===!0&&Oe.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:I&&i.emissiveMap.isVideoTexture===!0&&Oe.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Me&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Me&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Fe.vertexUv1s=c.has(1),Fe.vertexUv2s=c.has(2),Fe.vertexUv3s=c.has(3),c.clear(),Fe}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Co[t];n=la.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Wc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Xc(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Zc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Qc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function $c(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Zc),r.length>1&&r.sort(t||Qc),i.length>1&&i.sort(t||Qc)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function el(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new $c,e.set(t,[i])):n>=r.length?(i=new $c,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function tl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new B,color:new K};break;case`SpotLight`:n={position:new B,direction:new B,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new B,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new B,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new B,halfWidth:new B,halfHeight:new B}}return e[t.id]=n,n}}}function nl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var rl=0;function il(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function al(e){let t=new tl,n=nl(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new B);let i=new B,a=new W,o=new W;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(il);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=rl++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function ol(e){let t=new al(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function sl(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new ol(e),t.set(n,[a])):r>=i.length?(a=new ol(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var cl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ll=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ul=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],dl=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],fl=new W,pl=new B,ml=new B;function hl(e,t,n){let a=new gr,o=new R,s=new R,d=new Re,f=new ga,p=new _a,m={},g=n.maxTextureSize,_={0:1,1:0,2:2},v=new fa({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new R},radius:{value:4}},vertexShader:cl,fragmentShader:ll}),b=v.clone();b.defines.HORIZONTAL_PASS=1;let x=new _n;x.setAttribute(`position`,new nn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new J(x,v),C=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let w=this.type;this.render=function(t,n,f){if(C.enabled===!1||C.autoUpdate===!1&&C.needsUpdate===!1||t.length===0)return;this.type===2&&(F(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let p=e.getRenderTarget(),m=e.getActiveCubeFace(),_=e.getActiveMipmapLevel(),v=e.state;v.setBlending(0),v.buffers.depth.getReversed()===!0?v.buffers.color.setClear(0,0,0,0):v.buffers.color.setClear(1,1,1,1),v.buffers.depth.setTest(!0),v.setScissorTest(!1);let b=w!==this.type;b&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let p=0,m=t.length;p<m;p++){let m=t[p],_=m.shadow;if(_===void 0){F(`WebGLShadowMap:`,m,`has no shadow.`);continue}if(_.autoUpdate===!1&&_.needsUpdate===!1)continue;o.copy(_.mapSize);let x=_.getFrameExtents();o.multiply(x),s.copy(_.mapSize),(o.x>g||o.y>g)&&(o.x>g&&(s.x=Math.floor(g/x.x),o.x=s.x*x.x,_.mapSize.x=s.x),o.y>g&&(s.y=Math.floor(g/x.y),o.y=s.y*x.y,_.mapSize.y=s.y));let S=e.state.buffers.depth.getReversed();if(_.camera._reversedDepth=S,_.map===null||b===!0){if(_.map!==null&&(_.map.depthTexture!==null&&(_.map.depthTexture.dispose(),_.map.depthTexture=null),_.map.dispose()),this.type===3){if(m.isPointLight){F(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}_.map=new Be(o.x,o.y,{format:y,type:u,minFilter:i,magFilter:i,generateMipmaps:!1}),_.map.texture.name=m.name+`.shadowMap`,_.map.depthTexture=new Or(o.x,o.y,l),_.map.depthTexture.name=m.name+`.shadowMapDepth`,_.map.depthTexture.format=h,_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r}else m.isPointLight?(_.map=new Mo(o.x),_.map.depthTexture=new kr(o.x,c)):(_.map=new Be(o.x,o.y),_.map.depthTexture=new Or(o.x,o.y,c)),_.map.depthTexture.name=m.name+`.shadowMap`,_.map.depthTexture.format=h,this.type===1?(_.map.depthTexture.compareFunction=S?518:515,_.map.depthTexture.minFilter=i,_.map.depthTexture.magFilter=i):(_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r);_.camera.updateProjectionMatrix()}_.map.isWebGLCubeRenderTarget!==!0&&(_.map.width!==o.x||_.map.height!==o.y)&&_.map.setSize(o.x,o.y);let C=_.map.isWebGLCubeRenderTarget?6:_.getViewportCount();m.isPointLight!==!0&&_.updateMatrices(m,f);let w=_.camera.layers.mask&0xfffffffe?_.camera.layers:f.layers;for(let t=0;t<C;t++){let r=_.getCamera(t);if(m.isPointLight){let e=_.camera,n=_.matrix,r=m.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),pl.setFromMatrixPosition(m.matrixWorld),e.position.copy(pl),ml.copy(e.position),ml.add(ul[t]),e.up.copy(dl[t]),e.lookAt(ml),e.updateMatrixWorld(),n.makeTranslation(-pl.x,-pl.y,-pl.z),fl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),_._frustum.setFromProjectionMatrix(fl,e.coordinateSystem,e.reversedDepth)}if(_.map.isWebGLCubeRenderTarget)e.setRenderTarget(_.map,t),e.clear();else{t===0&&(e.setRenderTarget(_.map),e.clear());let n=_.getViewport(t);d.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),v.viewport(d)}a=_.getFrustum(t),D(n,f,r,m,w,this.type)}_.isPointLightShadow!==!0&&this.type===3&&T(_,f),_.needsUpdate=!1}w=this.type,C.needsUpdate=!1,e.setRenderTarget(p,m,_)};function T(n,r){let i=t.update(S);v.defines.VSM_SAMPLES!==n.blurSamples&&(v.defines.VSM_SAMPLES=n.blurSamples,b.defines.VSM_SAMPLES=n.blurSamples,v.needsUpdate=!0,b.needsUpdate=!0),n.mapPass===null?n.mapPass=new Be(o.x,o.y,{format:y,type:u}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),v.uniforms.shadow_pass.value=n.map.depthTexture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,v,S,null),b.uniforms.shadow_pass.value=n.mapPass.texture,b.uniforms.resolution.value.set(n.map.width,n.map.height),b.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,b,S,null)}function E(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?p:f,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=m[e];r===void 0&&(r={},m[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,O)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?_[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function D(n,r,i,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(a))){n.modelViewMatrix.multiplyMatrices(i.matrixWorldInverse,n.matrixWorld);let a=t.update(n),s=n.material;if(Array.isArray(s)){let t=a.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=E(n,d,o,c);n.onBeforeShadow(e,n,r,i,a,t,u),e.renderBufferDirect(i,null,a,t,n,u),n.onAfterShadow(e,n,r,i,a,t,u)}}}else if(s.visible){let t=E(n,s,o,c);n.onBeforeShadow(e,n,r,i,a,t,null),e.renderBufferDirect(i,null,a,t,n,null),n.onAfterShadow(e,n,r,i,a,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)D(l[e],r,i,o,s,c)}function O(e){e.target.removeEventListener(`dispose`,O);for(let t in m){let n=m[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function gl(e,t){function n(){let t=!1,n=new Re,r=null,i=new Re(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ue[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new K(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,j=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),M=!1,N=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),M=N>=2):(N=parseFloat(/^WebGL (\d)/.exec(te)[1]),M=N>=1);let ne=null,re={},P=e.getParameter(e.SCISSOR_BOX),ie=e.getParameter(e.VIEWPORT),ae=new Re().fromArray(P),oe=new Re().fromArray(ie);function se(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let F={};F[e.TEXTURE_2D]=se(e.TEXTURE_2D,e.TEXTURE_2D,1),F[e.TEXTURE_CUBE_MAP]=se(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),F[e.TEXTURE_2D_ARRAY]=se(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),F[e.TEXTURE_3D]=se(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),ce(e.DEPTH_TEST),o.setFunc(3),_e(!1),ve(1),ce(e.CULL_FACE),L(0);function ce(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function le(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function de(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function fe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function pe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let me={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};me[103]=e.MIN,me[104]=e.MAX;let he={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function L(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(le(e.BLEND),g=!1);else if(g===!1&&(ce(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:I(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:I(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:I(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:I(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(me[n],me[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(he[r],he[i],he[o],he[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ge(t,n){t.side===2?le(e.CULL_FACE):ce(e.CULL_FACE);let r=t.side===1;n&&(r=!r),_e(r),t.blending===1&&t.transparent===!1?L(0):L(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),be(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)}function _e(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ve(t){t===0?le(e.CULL_FACE):(ce(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function ye(t){t!==k&&(M&&e.lineWidth(t),k=t)}function be(t,n,r){t?(ce(e.POLYGON_OFFSET_FILL),(A!==n||ee!==r)&&(A=n,ee=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):le(e.POLYGON_OFFSET_FILL)}function xe(t){t?ce(e.SCISSOR_TEST):le(e.SCISSOR_TEST)}function R(t){t===void 0&&(t=e.TEXTURE0+j-1),ne!==t&&(e.activeTexture(t),ne=t)}function z(t,n,r){r===void 0&&(r=ne===null?e.TEXTURE0+j-1:ne);let i=re[r];i===void 0&&(i={type:void 0,texture:void 0},re[r]=i),(i.type!==t||i.texture!==n)&&(ne!==r&&(e.activeTexture(r),ne=r),e.bindTexture(t,n||F[t]),i.type=t,i.texture=n)}function B(){let t=re[ne];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Se(){try{e.compressedTexImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}}function Ce(){try{e.compressedTexImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}}function V(){try{e.texSubImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}}function we(){try{e.texSubImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}}function Te(){try{e.compressedTexSubImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}}function Ee(){try{e.compressedTexSubImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}}function De(){try{e.texStorage2D(...arguments)}catch(e){I(`WebGLState:`,e)}}function Oe(){try{e.texStorage3D(...arguments)}catch(e){I(`WebGLState:`,e)}}function ke(){try{e.texImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}}function Ae(){try{e.texImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}}function je(t){return d[t]===void 0?e.getParameter(t):d[t]}function Me(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ne(t){ae.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ae.copy(t))}function Pe(t){oe.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),oe.copy(t))}function Fe(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Ie(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function H(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ne=null,re={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new K(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,ae.set(0,0,e.canvas.width,e.canvas.height),oe.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:ce,disable:le,bindFramebuffer:de,drawBuffers:fe,useProgram:pe,setBlending:L,setMaterial:ge,setFlipSided:_e,setCullFace:ve,setLineWidth:ye,setPolygonOffset:be,setScissorTest:xe,activeTexture:R,bindTexture:z,unbindTexture:B,compressedTexImage2D:Se,compressedTexImage3D:Ce,texImage2D:ke,texImage3D:Ae,pixelStorei:Me,getParameter:je,updateUBOMapping:Fe,uniformBlockBinding:Ie,texStorage2D:De,texStorage3D:Oe,texSubImage2D:V,texSubImage3D:we,compressedTexSubImage2D:Te,compressedTexSubImage3D:Ee,scissor:Ne,viewport:Pe,reset:H}}function _l(o,s,c,l,u,d,f){let p=s.has(`WEBGL_multisampled_render_to_texture`)?s.get(`WEBGL_multisampled_render_to_texture`):null,m=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),h=new R,_=new WeakMap,v=new Set,y,b=new WeakMap,x=new Set,S=new FinalizationRegistry(e=>x.delete(e)),C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):P(`canvas`)}function T(e,t,n){let r=1,i=Ee(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);y===void 0&&(y=w(n,a));let o=t?w(n,a):y;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),F(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&F(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(e){o.generateMipmap(e)}function O(e){return e.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?o.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function k(e,t,n,r,i,a=!1){if(e!==null){if(o[e]!==void 0)return o[e];F(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let c;r&&(c=s.get(`EXT_texture_norm16`),c||F(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=t;if(t===o.RED&&(n===o.FLOAT&&(l=o.R32F),n===o.HALF_FLOAT&&(l=o.R16F),n===o.UNSIGNED_BYTE&&(l=o.R8),n===o.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),n===o.SHORT&&c&&(l=c.R16_SNORM_EXT)),t===o.RED_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.R8UI),n===o.UNSIGNED_SHORT&&(l=o.R16UI),n===o.UNSIGNED_INT&&(l=o.R32UI),n===o.BYTE&&(l=o.R8I),n===o.SHORT&&(l=o.R16I),n===o.INT&&(l=o.R32I)),t===o.RG&&(n===o.FLOAT&&(l=o.RG32F),n===o.HALF_FLOAT&&(l=o.RG16F),n===o.UNSIGNED_BYTE&&(l=o.RG8),n===o.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),n===o.SHORT&&c&&(l=c.RG16_SNORM_EXT)),t===o.RG_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RG8UI),n===o.UNSIGNED_SHORT&&(l=o.RG16UI),n===o.UNSIGNED_INT&&(l=o.RG32UI),n===o.BYTE&&(l=o.RG8I),n===o.SHORT&&(l=o.RG16I),n===o.INT&&(l=o.RG32I)),t===o.RGB_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGB8UI),n===o.UNSIGNED_SHORT&&(l=o.RGB16UI),n===o.UNSIGNED_INT&&(l=o.RGB32UI),n===o.BYTE&&(l=o.RGB8I),n===o.SHORT&&(l=o.RGB16I),n===o.INT&&(l=o.RGB32I)),t===o.RGBA_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGBA8UI),n===o.UNSIGNED_SHORT&&(l=o.RGBA16UI),n===o.UNSIGNED_INT&&(l=o.RGBA32UI),n===o.BYTE&&(l=o.RGBA8I),n===o.SHORT&&(l=o.RGBA16I),n===o.INT&&(l=o.RGBA32I)),t===o.RGB&&(n===o.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),n===o.SHORT&&c&&(l=c.RGB16_SNORM_EXT),n===o.UNSIGNED_INT_5_9_9_9_REV&&(l=o.RGB9_E5),n===o.UNSIGNED_INT_10F_11F_11F_REV&&(l=o.R11F_G11F_B10F)),t===o.RGBA){let e=a?ee:Oe.getTransfer(i);n===o.FLOAT&&(l=o.RGBA32F),n===o.HALF_FLOAT&&(l=o.RGBA16F),n===o.UNSIGNED_BYTE&&(l=e===`srgb`?o.SRGB8_ALPHA8:o.RGBA8),n===o.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),n===o.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),n===o.UNSIGNED_SHORT_4_4_4_4&&(l=o.RGBA4),n===o.UNSIGNED_SHORT_5_5_5_1&&(l=o.RGB5_A1)}return(l===o.R16F||l===o.R32F||l===o.RG16F||l===o.RG32F||l===o.RGBA16F||l===o.RGBA32F)&&s.get(`EXT_color_buffer_float`),l}function A(e,t){let n;return e?t===null||t===1014||t===1020?n=o.DEPTH24_STENCIL8:t===1015?n=o.DEPTH32F_STENCIL8:t===1012&&(n=o.DEPTH24_STENCIL8,F(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=o.DEPTH_COMPONENT24:t===1015?n=o.DEPTH_COMPONENT32F:t===1012&&(n=o.DEPTH_COMPONENT16),n}function j(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function M(e){let t=new WeakRef(e);l.get(e).__ref=t,x.add(t),S.register(e,t,t)}function N(e){let t=l.get(e).__ref;t!==void 0&&(x.delete(t),S.unregister(t))}function te(e){re(e.target)}function ne(e){ie(e.target)}function re(e){e.removeEventListener(`dispose`,te),N(e),ae(e),e.isVideoTexture&&_.delete(e),e.isHTMLTexture&&v.delete(e)}function ie(e){e.removeEventListener(`dispose`,ne),N(e),se(e)}function ae(e){let t=l.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=b.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&oe(e),Object.keys(r).length===0&&b.delete(n)}l.remove(e)}function oe(e){let t=l.get(e);o.deleteTexture(t.__webglTexture);let n=e.source,r=b.get(n);delete r[t.__cacheKey],f.memory.textures--}function se(e){let t=l.get(e);t.__depthDisposeCallback&&t.__depthDisposeCallback();let n=e.depthTexture;if(n&&n.renderTarget===e&&re(n),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)o.deleteFramebuffer(t.__webglFramebuffer[e][n]);else o.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)o.deleteFramebuffer(t.__webglFramebuffer[e]);else o.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&o.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&o.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&o.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,t=r.length;e<t;e++){let t=l.get(r[e]);t.__webglTexture&&(o.deleteTexture(t.__webglTexture),f.memory.textures--),l.remove(r[e])}l.remove(e)}let ce=0;function le(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ue(e,t){let n=l.get(e);if(e.isVideoTexture&&we(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)F(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)F(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ve(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);c.bindTexture(o.TEXTURE_2D,n.__webglTexture,o.TEXTURE0+t)}function de(e,t){let n=l.get(e);e.version>0&&n.__version!==e.version?ye(n,e,t):c.bindTexture(o.TEXTURE_CUBE_MAP,n.__webglTexture,o.TEXTURE0+t)}let fe={[e]:o.REPEAT,[t]:o.CLAMP_TO_EDGE,[n]:o.MIRRORED_REPEAT},pe={[r]:o.NEAREST,1004:o.NEAREST_MIPMAP_NEAREST,1005:o.NEAREST_MIPMAP_LINEAR,[i]:o.LINEAR,1007:o.LINEAR_MIPMAP_NEAREST,[a]:o.LINEAR_MIPMAP_LINEAR},me={512:o.NEVER,519:o.ALWAYS,513:o.LESS,515:o.LEQUAL,514:o.EQUAL,518:o.GEQUAL,516:o.GREATER,517:o.NOTEQUAL};function he(e,t){if(t.type===1015&&s.has(`OES_texture_float_linear`)===!1&&(t.magFilter===1006||t.magFilter===1007||t.magFilter===1005||t.magFilter===1008||t.minFilter===1006||t.minFilter===1007||t.minFilter===1005||t.minFilter===1008)&&F(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),o.texParameteri(e,o.TEXTURE_WRAP_S,fe[t.wrapS]),o.texParameteri(e,o.TEXTURE_WRAP_T,fe[t.wrapT]),(e===o.TEXTURE_3D||e===o.TEXTURE_2D_ARRAY)&&o.texParameteri(e,o.TEXTURE_WRAP_R,fe[t.wrapR]),o.texParameteri(e,o.TEXTURE_MAG_FILTER,pe[t.magFilter]),o.texParameteri(e,o.TEXTURE_MIN_FILTER,pe[t.minFilter]),t.compareFunction&&(o.texParameteri(e,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(e,o.TEXTURE_COMPARE_FUNC,me[t.compareFunction])),s.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&s.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||l.get(t).__currentAnisotropy){let n=s.get(`EXT_texture_filter_anisotropic`);o.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,u.getMaxAnisotropy())),l.get(t).__currentAnisotropy=t.anisotropy}}}function L(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,te),M(t));let r=t.source,i=b.get(r);i===void 0&&(i={},b.set(r,i));let a=le(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:o.createTexture(),usedTimes:0},f.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&oe(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function ge(e,t,n){return Math.floor(Math.floor(e/n)/t)}function _e(e,t,n,r){let i=e.updateRanges;if(i.length===0)c.texSubImage2D(o.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=ge(r.start,t.width,4),c=ge(n.start,t.width,4);r.start<=o+1&&s===c&&ge(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let s=c.getParameter(o.UNPACK_ROW_LENGTH),l=c.getParameter(o.UNPACK_SKIP_PIXELS),u=c.getParameter(o.UNPACK_SKIP_ROWS);c.pixelStorei(o.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],s=Math.floor(a.start/4),l=Math.ceil(a.count/4),u=s%t.width,d=Math.floor(s/t.width),f=l;c.pixelStorei(o.UNPACK_SKIP_PIXELS,u),c.pixelStorei(o.UNPACK_SKIP_ROWS,d),c.texSubImage2D(o.TEXTURE_2D,0,u,d,f,1,n,r,t.data)}e.clearUpdateRanges(),c.pixelStorei(o.UNPACK_ROW_LENGTH,s),c.pixelStorei(o.UNPACK_SKIP_PIXELS,l),c.pixelStorei(o.UNPACK_SKIP_ROWS,u)}}function ve(e,t,n){let r=o.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=o.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=o.TEXTURE_3D);let i=L(e,t),a=t.source;c.bindTexture(r,e.__webglTexture,o.TEXTURE0+n);let s=l.get(a);if(a.version!==s.__version||i===!0){if(c.activeTexture(o.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=Oe.getPrimaries(Oe.workingColorSpace),n=t.colorSpace===``?null:Oe.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment);let e=T(t.image,!1,u.maxTextureSize);e=Te(t,e);let l=d.convert(t.format,t.colorSpace),f=d.convert(t.type),p=k(t.internalFormat,l,f,t.normalized,t.colorSpace,t.isVideoTexture);he(r,t);let m,h=t.mipmaps,_=t.isVideoTexture!==!0,y=s.__version===void 0||i===!0,b=a.dataReady,x=j(t,e);if(t.isDepthTexture)p=A(t.format===g,t.type),y&&(_?c.texStorage2D(o.TEXTURE_2D,1,p,e.width,e.height):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,null));else if(t.isDataTexture){if(h.length>0){_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data);t.generateMipmaps=!1}else _?(y&&c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height),b&&_e(t,e,l,f)):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,e.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){_&&y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,h[0].width,h[0].height,e.depth);for(let n=0,r=h.length;n<r;n++)if(m=h[n],t.format!==1023){if(l!==null){if(_){if(b){if(t.layerUpdates.size>0){let e=vo(m.width,m.height,t.format,t.type);for(let r of t.layerUpdates){let t=m.data.subarray(r*e/m.data.BYTES_PER_ELEMENT,(r+1)*e/m.data.BYTES_PER_ELEMENT);c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,r,m.width,m.height,1,l,t)}}else c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,m.data)}}else c.compressedTexImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,m.data,0,0)}else F(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?b&&c.texSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,f,m.data):c.texImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,l,f,m.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,n=h.length;e<n;e++)m=h[e],t.format===1023?_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data):l===null?F(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?b&&c.compressedTexSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,m.data):c.compressedTexImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,m.data)}}else if(t.isDataArrayTexture){if(_){if(y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,e.width,e.height,e.depth),b){if(t.layerUpdates.size>0){let n=vo(e.width,e.height,t.format,t.type);for(let r of t.layerUpdates){let t=e.data.subarray(r*n/e.data.BYTES_PER_ELEMENT,(r+1)*n/e.data.BYTES_PER_ELEMENT);c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,r,e.width,e.height,1,l,f,t)}t.clearLayerUpdates()}else c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)}}else c.texImage3D(o.TEXTURE_2D_ARRAY,0,p,e.width,e.height,e.depth,0,l,f,e.data)}else if(t.isData3DTexture)_?(y&&c.texStorage3D(o.TEXTURE_3D,x,p,e.width,e.height,e.depth),b&&c.texSubImage3D(o.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)):c.texImage3D(o.TEXTURE_3D,0,p,e.width,e.height,e.depth,0,l,f,e.data);else if(t.isFramebufferTexture){if(y){if(_)c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height);else{let t=e.width,n=e.height;for(let e=0;e<x;e++)c.texImage2D(o.TEXTURE_2D,e,p,t,n,0,l,f,null),t>>=1,n>>=1}}}else if(t.isHTMLTexture){if(`texElementImage2D`in o){let n=o.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),v.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of v)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(o.texElementImage2D.length===3)o.texElementImage2D(o.TEXTURE_2D,o.RGBA8,e);else{let t=o.RGBA,n=o.RGBA,r=o.UNSIGNED_BYTE;o.texElementImage2D(o.TEXTURE_2D,0,t,n,r,e)}o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE)}}else if(h.length>0){if(_&&y){let e=Ee(h[0]);c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height)}for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,l,f,m):c.texImage2D(o.TEXTURE_2D,e,p,l,f,m);t.generateMipmaps=!1}else if(_){if(y){let t=Ee(e);c.texStorage2D(o.TEXTURE_2D,x,p,t.width,t.height)}b&&c.texSubImage2D(o.TEXTURE_2D,0,0,0,l,f,e)}else c.texImage2D(o.TEXTURE_2D,0,p,l,f,e);E(t)&&t.mipmapsAutoUpdate===!0&&D(r),s.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function ye(e,t,n){if(t.image.length!==6)return;let r=L(e,t),i=t.source;c.bindTexture(o.TEXTURE_CUBE_MAP,e.__webglTexture,o.TEXTURE0+n);let a=l.get(i);if(i.version!==a.__version||r===!0){c.activeTexture(o.TEXTURE0+n);let e=Oe.getPrimaries(Oe.workingColorSpace),s=t.colorSpace===``?null:Oe.getPrimaries(t.colorSpace),l=t.colorSpace===``||e===s?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let f=t.isCompressedTexture||t.image[0].isCompressedTexture,p=t.image[0]&&t.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=T(t.image[e],!0,u.maxCubemapSize):m[e]=p?t.image[e].image:t.image[e],m[e]=Te(t,m[e]);let h=m[0],_=d.convert(t.format,t.colorSpace),v=d.convert(t.type),y=k(t.internalFormat,_,v,t.normalized,t.colorSpace),b=t.isVideoTexture!==!0,x=a.__version===void 0||r===!0,S=i.dataReady,C=j(t,h);he(o.TEXTURE_CUBE_MAP,t);let w;if(t.isDepthTexture){if(y=A(t.format===g,t.type),x){if(b)c.texStorage2D(o.TEXTURE_CUBE_MAP,1,y,h.width,h.height);else for(let e=0;e<6;e++)c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,h.width,h.height,0,_,v,null)}}else if(f){b&&x&&c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,h.width,h.height);for(let e=0;e<6;e++){w=m[e].mipmaps;for(let n=0;n<w.length;n++){let r=w[n];t.format===1023?b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,v,r.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,_,v,r.data):_===null?F(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):b?S&&c.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,r.data):c.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,r.data)}}}else{if(w=t.mipmaps,b&&x){w.length>0&&C++;let e=Ee(m[0]);c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,e.width,e.height)}for(let e=0;e<6;e++)if(p){b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,m[e].width,m[e].height,_,v,m[e].data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,m[e].width,m[e].height,0,_,v,m[e].data);for(let t=0;t<w.length;t++){let n=w[t].image[e].image;b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,_,v,n.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,n.width,n.height,0,_,v,n.data)}}else{b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,_,v,m[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,_,v,m[e]);for(let t=0;t<w.length;t++){let n=w[t];b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,_,v,n.image[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,_,v,n.image[e])}}}E(t)&&t.mipmapsAutoUpdate===!0&&D(o.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function be(e,t,n,r,i,a){let s=d.convert(n.format,n.colorSpace),u=d.convert(n.type),f=k(n.internalFormat,s,u,n.normalized,n.colorSpace),m=l.get(t),h=l.get(n);if(h.__renderTarget=t,!m.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===o.TEXTURE_3D||i===o.TEXTURE_2D_ARRAY?c.texImage3D(i,a,f,e,n,t.depth,0,s,u,null):c.texImage2D(i,a,f,e,n,0,s,u,null)}c.bindFramebuffer(o.FRAMEBUFFER,e),V(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,r,i,h.__webglTexture,0,Ce(t)):(i===o.TEXTURE_2D||i>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,r,i,h.__webglTexture,a),c.bindFramebuffer(o.FRAMEBUFFER,null)}function xe(e,t,n){if(o.bindRenderbuffer(o.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=A(t.stencilBuffer,i),s=t.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;V(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Ce(t),a,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,Ce(t),a,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,a,t.width,t.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,s,o.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=d.convert(i.format,i.colorSpace),s=d.convert(i.type),c=k(i.internalFormat,a,s,i.normalized,i.colorSpace);V(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Ce(t),c,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,Ce(t),c,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,c,t.width,t.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function z(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(c.bindFramebuffer(o.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=l.get(t.depthTexture);i.__renderTarget=t;let a=r?t.depthTexture.image[0]:t.depthTexture.image;i.__webglTexture&&a.width===t.width&&a.height===t.height||(a.width=t.width,a.height=t.height,t.depthTexture.needsUpdate=!0),r?de(t.depthTexture,0):ue(t.depthTexture,0);let s=i.__webglTexture,u=Ce(t),d=r?o.TEXTURE_CUBE_MAP_POSITIVE_X+n:o.TEXTURE_2D,f=t.depthTexture.format===1027?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)V(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else if(t.depthTexture.format===1027)V(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function B(e){let t=l.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)z(t.__webglFramebuffer[n],e,n);else e.texture.mipmaps.length>0?z(t.__webglFramebuffer[0],e,0):z(t.__webglFramebuffer,e,0)}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=o.createRenderbuffer(),xe(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];o.bindRenderbuffer(o.RENDERBUFFER,i),o.framebufferRenderbuffer(o.FRAMEBUFFER,r,o.RENDERBUFFER,i)}}else if(e.texture.mipmaps.length>0?c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[0]):c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=o.createRenderbuffer(),xe(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,r),o.framebufferRenderbuffer(o.FRAMEBUFFER,n,o.RENDERBUFFER,r)}c.bindFramebuffer(o.FRAMEBUFFER,null)}let Se=[];function Ce(e){return Math.min(u.maxSamples,e.samples)}function V(e){let t=l.get(e);return e.samples>0&&s.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function we(e){let t=f.render.frame;_.get(e)!==t&&(_.set(e,t),e.update())}function Te(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Oe.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&F(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):I(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ee(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(h.width=e.naturalWidth||e.width,h.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(h.width=e.displayWidth,h.height=e.displayHeight):(h.width=e.width,h.height=e.height),h}this.allocateTextureUnit=function(){let e=ce;return e>=u.maxTextures&&F(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+u.maxTextures),ce+=1,e},this.resetTextureUnits=function(){ce=0},this.getTextureUnits=function(){return ce},this.setTextureUnits=function(e){ce=e},this.setTexture2D=ue,this.setTexture2DArray=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?ve(n,e,t):(e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),c.bindTexture(o.TEXTURE_2D_ARRAY,n.__webglTexture,o.TEXTURE0+t))},this.setTexture3D=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?ve(n,e,t):c.bindTexture(o.TEXTURE_3D,n.__webglTexture,o.TEXTURE0+t)},this.setTextureCube=de,this.rebindTextures=function(e,t,n){let r=l.get(e);t!==void 0&&be(r.__webglFramebuffer,e,e.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),n!==void 0&&B(e)},this.setupRenderTarget=function(e){let t=e.texture,n=l.get(e),r=l.get(t);e.addEventListener(`dispose`,ne),M(e);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,s=i.length>1;if(s||(r.__webglTexture===void 0&&(r.__webglTexture=o.createTexture()),r.__version=t.version,f.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=o.createFramebuffer()}else n.__webglFramebuffer[e]=o.createFramebuffer()}else{if(t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=o.createFramebuffer()}else n.__webglFramebuffer=o.createFramebuffer();if(s)for(let e=0,t=i.length;e<t;e++){let t=l.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=o.createTexture(),f.memory.textures++)}if(e.samples>0&&V(e)===!1){n.__webglMultisampledFramebuffer=o.createFramebuffer(),n.__webglColorRenderbuffer=[],c.bindFramebuffer(o.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=d.convert(r.format,r.colorSpace),s=d.convert(r.type),c=k(r.internalFormat,a,s,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),l=Ce(e);o.renderbufferStorageMultisample(o.RENDERBUFFER,l,c,e.width,e.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+t,o.RENDERBUFFER,n.__webglColorRenderbuffer[t])}o.bindRenderbuffer(o.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=o.createRenderbuffer(),xe(n.__webglDepthRenderbuffer,e,!0)),c.bindFramebuffer(o.FRAMEBUFFER,null)}}if(a){c.bindTexture(o.TEXTURE_CUBE_MAP,r.__webglTexture),he(o.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)be(n.__webglFramebuffer[r][i],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else be(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);E(t)?D(o.TEXTURE_CUBE_MAP):t.mipmaps.length>0&&o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}else if(s){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=l.get(r),s=o.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(s=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(s,a.__webglTexture),he(s,r),be(n.__webglFramebuffer,e,r,o.COLOR_ATTACHMENT0+t,s,0),E(r)&&D(s)}c.unbindTexture()}else{let i=o.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(i,r.__webglTexture),he(i,t),t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)be(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,i,r);else be(n.__webglFramebuffer,e,t,o.COLOR_ATTACHMENT0,i,0);E(t)?D(i):t.mipmaps.length>0&&o.texParameteri(i,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}e.depthBuffer&&B(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(E(r)&&r.mipmapsAutoUpdate===!0){let t=O(e),n=l.get(r).__webglTexture;c.bindTexture(t,n),D(t),c.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(V(e)===!1){let t=e.textures,n=e.width,r=e.height,i=o.COLOR_BUFFER_BIT,a=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,s=l.get(e),u=t.length>1;if(u)for(let e=0;e<t.length;e++)c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,null),c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,null,0);c.bindFramebuffer(o.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=o.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=o.STENCIL_BUFFER_BIT)),u){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,s.__webglColorRenderbuffer[c]);let e=l.get(t[c]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,e,0)}o.blitFramebuffer(0,0,n,r,0,0,n,r,i,o.NEAREST),m===!0&&(Se.length=0,Se.push(o.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&Se.push(a),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,Se))}if(c.bindFramebuffer(o.READ_FRAMEBUFFER,null),c.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),u)for(let e=0;e<t.length;e++){c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,s.__webglColorRenderbuffer[e]);let n=l.get(t[e]).__webglTexture;c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,n,0)}c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&m){let t=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[t])}}},this.setupDepthRenderbuffer=B,this.setupFrameBufferTexture=be,this.useMultisampledRTT=V,this.dispose=function(){for(let e of x){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ie(t):re(t))}x.clear(),v.clear()}}function vl(e,t){function n(n,r=``){let i,a=Oe.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var yl=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,bl=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,xl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ar(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new fa({vertexShader:yl,fragmentShader:bl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new J(new ta(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Sl=class extends de{constructor(e,t){super();let n=this,r=null,i=1,a=null,s=`local-floor`,l=1,u=null,d=null,f=null,_=null,v=null,y=null,b=typeof XRWebGLBinding<`u`,x=new xl,S={},C=t.getContextAttributes(),w=null,T=null,E=[],D=[],O=new R,k=null,A=null,ee=new Za;ee.viewport=new Re;let j=new Za;j.viewport=new Re;let M=[ee,j],N=new io,te=null,ne=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=E[e];return t===void 0&&(t=new gt,E[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=E[e];return t===void 0&&(t=new gt,E[e]=t),t.getGripSpace()},this.getHand=function(e){let t=E[e];return t===void 0&&(t=new gt,E[e]=t),t.getHandSpace()};function re(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=E[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function P(){r.removeEventListener(`select`,re),r.removeEventListener(`selectstart`,re),r.removeEventListener(`selectend`,re),r.removeEventListener(`squeeze`,re),r.removeEventListener(`squeezestart`,re),r.removeEventListener(`squeezeend`,re),r.removeEventListener(`end`,P),r.removeEventListener(`inputsourceschange`,ie);for(let e=0;e<E.length;e++){let t=D[e];t!==null&&(D[e]=null,E[e].disconnect(t))}te=null,ne=null,x.reset();for(let e in S)delete S[e];if(e.setRenderTarget(w),v=null,_=null,f=null,r=null,T=null,ce.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&F(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&F(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return _===null?v:_},this.getBinding=function(){return f===null&&b&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return y},this.getSession=function(){return r},this.setSession=async function(d){if(r=d,r!==null){if(w=e.getRenderTarget(),r.addEventListener(`select`,re),r.addEventListener(`selectstart`,re),r.addEventListener(`selectend`,re),r.addEventListener(`squeeze`,re),r.addEventListener(`squeezestart`,re),r.addEventListener(`squeezeend`,re),r.addEventListener(`end`,P),r.addEventListener(`inputsourceschange`,ie),C.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),b&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,s=null;C.depth&&(s=C.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=C.stencil?g:h,a=C.stencil?p:c);let l={colorFormat:t.RGBA8,depthFormat:s,scaleFactor:i};f=this.getBinding(),_=f.createProjectionLayer(l),r.updateRenderState({layers:[_]}),e.setPixelRatio(1),e.setSize(_.textureWidth,_.textureHeight,!1),T=new Be(_.textureWidth,_.textureHeight,{format:m,type:o,depthTexture:new Or(_.textureWidth,_.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:C.stencil,colorSpace:e.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:_.ignoreDepthValues===!1,resolveStencilBuffer:_.ignoreDepthValues===!1,storeMultisampledDepthBuffer:_.ignoreDepthValues===!1,storeMultisampledStencilBuffer:_.ignoreDepthValues===!1})}else{let n={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:i};v=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),T=new Be(v.framebufferWidth,v.framebufferHeight,{format:m,type:o,colorSpace:e.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),u=null,a=await r.requestReferenceSpace(s),ce.setContext(r),ce.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ie(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,E[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<E.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=E[r];i&&i.connect(n)}}function ae(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;x.texture!==null&&(x.depthNear>0&&(t=x.depthNear),x.depthFar>0&&(n=x.depthFar)),N.near=j.near=ee.near=t,N.far=j.far=ee.far=n,(te!==N.near||ne!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),te=N.near,ne=N.far),N.layers.mask=e.layers.mask|6,ee.layers.mask=N.layers.mask&-5,j.layers.mask=N.layers.mask&-3;let i=e.parent,a=N.cameras;ae(N,i);for(let e=0;e<a.length;e++)ae(a[e],i);N.projectionMatrix.copy(ee.projectionMatrix),N.projectionMatrixInverse.copy(ee.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),oe(e,N,i)};function oe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=me*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(_!==null||v!==null)return l},this.setFoveation=function(e){l=e,_!==null&&(_.fixedFoveation=e),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=e)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(N)},this.getCameraTexture=function(e){return S[e]};let se=null;function I(t,i){if(d=i.getViewerPose(u||a),y=i,d!==null){let t=d.views;v!==null&&(e.setRenderTargetFramebuffer(T,v.framebuffer),e.setRenderTarget(T));let i=!1;t.length!==N.cameras.length&&(N.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(v!==null)a=v.getViewport(r);else{let t=f.getViewSubImage(_,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(T,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(T))}let o=M[n];o===void 0&&(o=new Za,o.layers.enable(n),o.viewport=new Re,M[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(N.matrix.copy(o.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),i===!0&&N.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&b){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&x.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&b){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=S[n];e||(e=new Ar,S[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<E.length;e++){let t=D[e],n=E[e];t!==null&&n!==void 0&&n.update(t,i,u||a)}se&&se(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),y=null}let ce=new bo;ce.setAnimationLoop(I),this.setAnimationLoop=function(e){se=e},this.dispose=function(){}}},Cl=new W,wl=new V;wl.set(-1,0,0,0,1,0,0,0,1);function Tl(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ca(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Cl.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(wl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function El(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?F(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):F(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Dl=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ol=null;function kl(){return Ol===null&&(Ol=new er(Dl,16,16,y,u),Ol.name=`DFG_LUT`,Ol.minFilter=i,Ol.magFilter=i,Ol.wrapS=t,Ol.wrapT=t,Ol.generateMipmaps=!1,Ol.needsUpdate=!0),Ol}var Al=class{constructor(e={}){let{canvas:t=ie(),context:n=null,depth:r=!0,stencil:i=!1,alpha:l=!1,antialias:m=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:g=!1,powerPreference:_=`default`,failIfMajorPerformanceCaveat:y=!1,reversedDepthBuffer:S=!1,outputBufferType:C=o}=e;this.isWebGLRenderer=!0;let w;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);w=n.getContextAttributes().alpha}else w=l;let T=C,E=new Set([x,b,v]),D=new Set([o,c,s,p,d,f]),O=new Uint32Array(4),A=new Int32Array(4),ee={textures:[],min:[],max:[],resolution:[]},j=null,M=null,N=[],ne=[],re=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,ae=!1,se=null,ce=null,ue=null,de=null;this._outputColorSpace=k;let fe=0,pe=0,me=null,he=-1,L=null,ge=new Re,_e=new Re,ve=null,ye=new K(0),be=0,xe=t.width,R=t.height,z=1,Se=null,Ce=null,V=new Re(0,0,xe,R),we=new Re(0,0,xe,R),Te=!1,Ee=new gr,De=new vr,ke=!1,Ae=!1,je=new W,Me=new B,Ne=new Re,Pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Fe=!1;function Ie(){return me===null?z:1}let H=n;function Le(e,n){return t.getContext(e,n)}let ze,Ve,U,He,G,Ue,We,Ge,Ke,qe,Je,Ye,Xe,Ze,Qe,$e,et,tt,nt,rt,it,at,ot;try{let e={alpha:!0,depth:r,stencil:i,antialias:m,premultipliedAlpha:h,preserveDrawingBuffer:g,powerPreference:_,failIfMajorPerformanceCaveat:y};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,lt,!1),t.addEventListener(`webglcontextrestored`,ut,!1),t.addEventListener(`webglcontextcreationerror`,dt,!1),H===null){let t=`webgl2`;if(H=Le(t,e),H===null)throw Le(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}st()}catch(e){throw t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,ut,!1),t.removeEventListener(`webglcontextcreationerror`,dt,!1),I(`WebGLRenderer: `+e.message),e}function st(){ze=new Xo(H),ze.init(),it=new vl(H,ze),Ve=new Ao(H,ze,e,it),U=new gl(H,ze),Ve.reversedDepthBuffer&&S&&U.buffers.depth.setReversed(!0),ce=H.createFramebuffer(),ue=H.createFramebuffer(),de=H.createFramebuffer(),He=new $o(H),G=new Xc,Ue=new _l(H,ze,U,G,Ve,it,He),We=new Yo(P),Ge=new xo(H),at=new Oo(H,Ge),Ke=new Zo(H,Ge,He,at),qe=new ts(H,Ke,Ge,at,He),tt=new es(H,Ve,Ue),Qe=new jo(G),Je=new Yc(P,We,ze,Ve,at,Qe),Ye=new Tl(P,G),Xe=new el,Ze=new sl(ze),et=new Do(P,We,U,qe,w,h),$e=new hl(P,qe,Ve),ot=new El(H,He,Ve,U),nt=new ko(H,ze,He),rt=new Qo(H,ze,He),He.programs=Je.programs,P.capabilities=Ve,P.extensions=ze,P.properties=G,P.renderLists=Xe,P.shadowMap=$e,P.state=U,P.info=He}T!==1009&&(re=new rs(T,t.width,t.height,m,r,i));let ct=new Sl(P,H);this.xr=ct,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let e=ze.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ze.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(e){e!==void 0&&(z=e,this.setSize(xe,R,!1))},this.getSize=function(e){return e.set(xe,R)},this.setSize=function(e,n,r=!0){ct.isPresenting?F(`WebGLRenderer: Can't change size while VR device is presenting.`):(xe=e,R=n,t.width=Math.floor(e*z),t.height=Math.floor(n*z),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),re!==null&&re.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(xe*z,R*z).floor()},this.setDrawingBufferSize=function(e,n,r){xe=e,R=n,z=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(T===1009)I(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){F(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}re.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ge)},this.getViewport=function(e){return e.copy(V)},this.setViewport=function(e,t,n,r){e.isVector4?V.set(e.x,e.y,e.z,e.w):V.set(e,t,n,r),U.viewport(ge.copy(V).multiplyScalar(Ie()).round())},this.getScissor=function(e){return e.copy(we)},this.setScissor=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),U.scissor(_e.copy(we).multiplyScalar(Ie()).round())},this.getScissorTest=function(){return Te},this.setScissorTest=function(e){U.setScissorTest(Te=e)},this.setOpaqueSort=function(e){Se=e},this.setTransparentSort=function(e){Ce=e},this.getClearColor=function(e){return e.copy(et.getClearColor())},this.setClearColor=function(){et.setClearColor(...arguments)},this.getClearAlpha=function(){return et.getClearAlpha()},this.setClearAlpha=function(){et.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(me!==null){let t=me.texture.format;e=E.has(t)}if(e){let e=me.texture.type,t=D.has(e),n=et.getClearColor(),r=et.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(O[0]=i,O[1]=a,O[2]=o,O[3]=r,H.clearBufferuiv(H.COLOR,0,O)):(A[0]=i,A[1]=a,A[2]=o,A[3]=r,H.clearBufferiv(H.COLOR,0,A))}else r|=H.COLOR_BUFFER_BIT}t&&(r|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&H.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),se=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,ut,!1),t.removeEventListener(`webglcontextcreationerror`,dt,!1),et.dispose(),Xe.dispose(),Ze.dispose(),Ue.dispose(),G.dispose(),We.dispose(),qe.dispose(),Ke.dispose(),at.dispose(),ot.dispose(),Je.dispose(),ct.dispose(),ct.removeEventListener(`sessionstart`,vt),ct.removeEventListener(`sessionend`,yt),bt.stop()};function lt(e){e.preventDefault(),oe(`WebGLRenderer: Context Lost.`),ae=!0}function ut(){oe(`WebGLRenderer: Context Restored.`),ae=!1;let e=He.autoReset,t=$e.enabled,n=$e.autoUpdate,r=$e.needsUpdate,i=$e.type;st(),He.autoReset=e,$e.enabled=t,$e.autoUpdate=n,$e.needsUpdate=r,$e.type=i}function dt(e){I(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ft(e){let t=e.target;t.removeEventListener(`dispose`,ft),pt(t)}function pt(e){mt(e),G.remove(e)}function mt(e){let t=G.get(e).programs;t!==void 0&&(t.forEach(function(e){Je.releaseProgram(e)}),e.isShaderMaterial&&Je.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Pe);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=jt(e,t,n,r,i);U.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ke.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;at.setup(i,r,s,n,c);let h,g=nt;if(c!==null&&(h=Ge.get(c),g=rt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(U.setLineWidth(r.wireframeLinewidth*Ie()),g.setMode(H.LINES)):g.setMode(H.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),U.setLineWidth(e*Ie()),i.isLineSegments?g.setMode(H.LINES):i.isLineLoop?g.setMode(H.LINE_LOOP):g.setMode(H.LINE_STRIP)}else i.isPoints?g.setMode(H.POINTS):i.isSprite&&g.setMode(H.TRIANGLES);if(i.isBatchedMesh){if(ze.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ge.get(c).bytesPerElement:1,o=G.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(H,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ht(e,t,n,r){se!==null&&e.isNodeMaterial&&se.setObject(r,e),ke===!0&&Qe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Dt(e,t,r),e.side=0,e.needsUpdate=!0,Dt(e,t,r),e.side=2):Dt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),se!==null&&se.renderStart(e,t,n),M=Ze.get(n),M.init(t),ne.push(M),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(M.pushLight(e),e.castShadow&&M.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(M.pushLight(e),e.castShadow&&M.pushShadow(e))}),M.setupLights(),se!==null&&se.updateLights(M.state.lightsArray),Ae=this.localClippingEnabled,ke=Qe.init(this.clippingPlanes,Ae),ke===!0&&Qe.setGlobalState(this.clippingPlanes,t),se!==null&&$e.render(M.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ht(o,n,t,e),r.add(o)}else ht(i,n,t,e),r.add(i)}}),M=ne.pop(),se!==null&&se.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=G.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ze.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let gt=null;function _t(e){gt&&gt(e)}function vt(){bt.stop()}function yt(){bt.start()}let bt=new bo;bt.setAnimationLoop(_t),typeof self<`u`&&bt.setContext(self),this.setAnimationLoop=function(e){gt=e,ct.setAnimationLoop(e),e===null?bt.stop():bt.start()},ct.addEventListener(`sessionstart`,vt),ct.addEventListener(`sessionend`,yt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){I(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ae===!0)return;se!==null&&se.renderStart(e,t);let n=ct.enabled===!0&&ct.isPresenting===!0,r=re!==null&&(me===null||n)&&re.begin(P,me);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(re===null||re.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(t),t=ct.getCamera()),e.isScene===!0&&e.onBeforeRender(P,e,t,me),M=Ze.get(e,ne.length),M.init(t),M.state.textureUnits=Ue.getTextureUnits(),ne.push(M),je.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?De.setFromArrayCamera(t):Ee.setFromProjectionMatrix(je,te,t.reversedDepth),Ae=this.localClippingEnabled,ke=Qe.init(this.clippingPlanes,Ae),j=Xe.get(e,N.length),j.init(),N.push(j),this.info.render.frame++,ct.enabled===!0&&ct.isPresenting===!0){let e=P.xr.getDepthSensingMesh();e!==null&&xt(e,t,-1/0,P.sortObjects)}xt(e,t,0,P.sortObjects),j.finish(),se!==null&&se.updateLights(M.state.lightsArray),P.sortObjects===!0&&j.sort(Se,Ce),Fe=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,Fe&&et.addToRenderList(j,e),this.info.autoReset===!0&&this.info.reset(),ke===!0&&Qe.beginShadows();let i=M.state.shadowsArray;if($e.render(i,e,t),ke===!0&&Qe.endShadows(),(r&&re.hasRenderPass())===!1){let n=j.opaque,r=j.transmissive;if(M.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Ct(n,r,e,i[t]);Fe&&et.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];St(j,e,n,n.viewport)}}else r.length>0&&Ct(n,r,e,t),Fe&&et.render(e),St(j,e,t)}me!==null&&pe===0&&(Ue.updateMultisampleRenderTarget(me),Ue.updateRenderTargetMipmap(me)),r&&re.end(P),e.isScene===!0&&e.onAfterRender(P,e,t),at.resetDefaultState(),he=-1,L=null,ne.pop(),ne.length>0?(M=ne[ne.length-1],Ue.setTextureUnits(M.state.textureUnits),ke===!0&&Qe.setGlobalState(P.clippingPlanes,M.state.camera)):M=null,N.pop(),j=N.length>0?N[N.length-1]:null,se!==null&&se.renderEnd()};function xt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)M.pushLight(e),e.castShadow&&M.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?De:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Ne.setFromMatrixPosition(e.matrixWorld).applyMatrix4(je);let i=qe.update(e),a=e.material;a.visible&&j.push(e,i,a,n,Ne.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?De:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=qe.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ne.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ne.copy(e.boundingSphere.center)),Ne.applyMatrix4(e.matrixWorld).applyMatrix4(je)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&j.push(e,i,c,n,Ne.z,s,t)}}else a.visible&&j.push(e,i,a,n,Ne.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)xt(i[e],t,n,r)}function St(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;M.setupLightsView(n),ke===!0&&Qe.setGlobalState(P.clippingPlanes,n),r&&U.viewport(ge.copy(r)),i.length>0&&wt(i,t,n),a.length>0&&wt(a,t,n),o.length>0&&wt(o,t,n),U.buffers.depth.setTest(!0),U.buffers.depth.setMask(!0),U.buffers.color.setMask(!0),U.setPolygonOffset(!1)}function Ct(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[r.id]===void 0){let e=ze.has(`EXT_color_buffer_half_float`)||ze.has(`EXT_color_buffer_float`);M.state.transmissionRenderTarget[r.id]=new Be(1,1,{generateMipmaps:!0,type:e?u:o,minFilter:a,samples:Math.max(4,Ve.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Oe.workingColorSpace})}let s=M.state.transmissionRenderTarget[r.id],c=r.viewport||ge;s.setSize(c.z*P.transmissionResolutionScale,c.w*P.transmissionResolutionScale);let l=P.getRenderTarget(),d=P.getActiveCubeFace(),f=P.getActiveMipmapLevel();P.setRenderTarget(s),P.getClearColor(ye),be=P.getClearAlpha(),be<1&&P.setClearColor(0xffffff,.5),P.clear(),Fe&&et.render(n);let p=P.toneMapping;P.toneMapping=0;let m=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),M.setupLightsView(r),ke===!0&&Qe.setGlobalState(P.clippingPlanes,r),wt(e,n,r),Ue.updateMultisampleRenderTarget(s),Ue.updateRenderTargetMipmap(s),ze.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Tt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Ue.updateMultisampleRenderTarget(s),Ue.updateRenderTargetMipmap(s))}P.setRenderTarget(l,d,f),P.setClearColor(ye,be),m!==void 0&&(r.viewport=m),P.toneMapping=p}function wt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Tt(o,t,n,s,l,c)}}function Tt(e,t,n,r,i,a){se!==null&&i.isNodeMaterial&&se.setObject(e,i),e.onBeforeRender(P,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(P,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=2):P.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(P,t,n,r,i,a)}function Et(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Dt(e,t,n){t.isScene!==!0&&(t=Pe);let r=G.get(e),i=M.state.lights,a=M.state.shadowsArray,o=i.state.version,s=Je.getParameters(e,i.state,a,t,n,M.state.lightProbeGridArray),c=Je.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=We.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ft),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return At(e,s),d}else s.uniforms=Je.getUniforms(e),se!==null&&e.isNodeMaterial&&se.build(e,n,s),e.onBeforeCompile(s,P),d=Je.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Qe.uniform),At(e,s),r.needsLights=Nt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Et(M.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Ot(e,t,n,r,i){let a=G.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Dt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function kt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=fc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function At(e,t){let n=G.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function jt(e,t,n,r,i){t.isScene!==!0&&(t=Pe),Ue.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=me===null?P.outputColorSpace:me.isXRRenderTarget===!0?me.texture.colorSpace:Oe.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=We.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(me===null||me.isXRRenderTarget===!0)&&(h=P.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=G.get(r),y=M.state.lights;if(ke===!0&&(Ae===!0||e!==L)){let t=e===L&&r.id===he;Qe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Qe.numPlanes||v.numIntersection!==Qe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Et(M.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Ot(r,t,i,s,h):Dt(r,t,i),se&&r.isNodeMaterial&&se.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),D=v.uniforms;if(U.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==he&&(he=r.id,w=!0),C||L!==e){U.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(H,`projectionMatrix`,e.projectionMatrix),E.setValue(H,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(H,Me.setFromMatrixPosition(e.matrixWorld)),Ve.logarithmicDepthBuffer&&E.setValue(H,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(H,`isOrthographic`,e.isOrthographicCamera===!0),L!==e&&(L=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(H,`sunShadowMap`,y.state.sunShadowMap,Ue),y.state.directionalShadowMap.length>0&&E.setValue(H,`directionalShadowMap`,y.state.directionalShadowMap,Ue),y.state.spotShadowMap.length>0&&E.setValue(H,`spotShadowMap`,y.state.spotShadowMap,Ue),y.state.pointShadowMap.length>0&&E.setValue(H,`pointShadowMap`,y.state.pointShadowMap,Ue)),i.isSkinnedMesh){E.setOptional(H,i,`bindMatrix`),E.setOptional(H,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(H,`boneTexture`,e.boneTexture,Ue))}i.isBatchedMesh&&(E.setOptional(H,i,`batchingTexture`),E.setValue(H,`batchingTexture`,i._matricesTexture,Ue),E.setOptional(H,i,`batchingIdTexture`),E.setValue(H,`batchingIdTexture`,i._indirectTexture,Ue),E.setOptional(H,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(H,`batchingColorTexture`,i._colorsTexture,Ue));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&tt.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(H,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=kl()),w){if(E.setValue(H,`toneMappingExposure`,P.toneMappingExposure),v.needsLights&&Mt(D,T),a&&r.fog===!0&&Ye.refreshFogUniforms(D,a),Ye.refreshMaterialUniforms(D,r,z,R,M.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=ee,t=0;for(let n of M.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;D.probesSH.value=e.textures,D.probesMin.value=e.min,D.probesMax.value=e.max,D.probesResolution.value=e.resolution}fc.upload(H,kt(v),D,Ue)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(fc.upload(H,kt(v),D,Ue),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(H,`center`,i.center),E.setValue(H,`modelViewMatrix`,i.modelViewMatrix),E.setValue(H,`normalMatrix`,i.normalMatrix),E.setValue(H,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ot.update(n,S),ot.bind(n,S)}}return S}function Mt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Nt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return fe},this.getActiveMipmapLevel=function(){return pe},this.getRenderTarget=function(){return me},this.setRenderTargetTextures=function(e,t,n){let r=G.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),G.get(e.texture).__webglTexture=t,G.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=G.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){me=e,fe=t,pe=n;let r=null,i=!1,a=!1;if(e){let o=G.get(e);if(o.__useDefaultFramebuffer!==void 0){U.bindFramebuffer(H.FRAMEBUFFER,o.__webglFramebuffer),ge.copy(e.viewport),_e.copy(e.scissor),ve=e.scissorTest,U.viewport(ge),U.scissor(_e),U.setScissorTest(ve),he=-1;return}if(o.__webglFramebuffer===void 0)Ue.setupRenderTarget(e);else if(o.__hasExternalTextures)Ue.rebindTextures(e,G.get(e.texture).__webglTexture,G.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&G.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Ue.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=G.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Ue.useMultisampledRTT(e)===!1?G.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ge.copy(e.viewport),_e.copy(e.scissor),ve=e.scissorTest}else ge.copy(V).multiplyScalar(z).floor(),_e.copy(we).multiplyScalar(z).floor(),ve=Te;if(n!==0&&(r=ce),U.bindFramebuffer(H.FRAMEBUFFER,r)&&U.drawBuffers(e,r),U.viewport(ge),U.scissor(_e),U.setScissorTest(ve),i){let r=G.get(e.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=G.get(e.textures[t]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=G.get(e.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,t.__webglTexture,n)}he=-1};function Pt(e){let t=G.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ve.textureFormatReadable(e.format),t.__typeReadable=Ve.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){I(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){U.bindFramebuffer(H.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+s);let u=Pt(o);if(u.__formatReadable===!1){I(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){I(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&H.readPixels(t,n,r,i,it.convert(c),it.convert(l),a)}finally{let e=me===null?null:G.get(me).__webglFramebuffer;U.bindFramebuffer(H.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){U.bindFramebuffer(H.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+s);let d=Pt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,f),H.bufferData(H.PIXEL_PACK_BUFFER,a.byteLength,H.STREAM_READ),H.readPixels(t,n,r,i,it.convert(l),it.convert(u),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let p=me===null?null:G.get(me).__webglFramebuffer;U.bindFramebuffer(H.FRAMEBUFFER,p);let m=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await le(H,m,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,f),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,a),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(f),H.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Ue.setTexture2D(e,0),H.copyTexSubImage2D(H.TEXTURE_2D,n,0,0,o,s,i,a),U.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=it.convert(t.format),_=it.convert(t.type),v;t.isData3DTexture?(Ue.setTexture3D(t,0),v=H.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Ue.setTexture2DArray(t,0),v=H.TEXTURE_2D_ARRAY):(Ue.setTexture2D(t,0),v=H.TEXTURE_2D),U.activeTexture(H.TEXTURE0),U.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,t.flipY),U.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),U.pixelStorei(H.UNPACK_ALIGNMENT,t.unpackAlignment);let y=U.getParameter(H.UNPACK_ROW_LENGTH),b=U.getParameter(H.UNPACK_IMAGE_HEIGHT),x=U.getParameter(H.UNPACK_SKIP_PIXELS),S=U.getParameter(H.UNPACK_SKIP_ROWS),C=U.getParameter(H.UNPACK_SKIP_IMAGES);U.pixelStorei(H.UNPACK_ROW_LENGTH,h.width),U.pixelStorei(H.UNPACK_IMAGE_HEIGHT,h.height),U.pixelStorei(H.UNPACK_SKIP_PIXELS,l),U.pixelStorei(H.UNPACK_SKIP_ROWS,u),U.pixelStorei(H.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=G.get(e),r=G.get(t),h=G.get(n.__renderTarget),g=G.get(r.__renderTarget);U.bindFramebuffer(H.READ_FRAMEBUFFER,h.__webglFramebuffer),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,G.get(e).__webglTexture,i,d+n),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,G.get(t).__webglTexture,a,m+n)),H.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,H.DEPTH_BUFFER_BIT,H.NEAREST);U.bindFramebuffer(H.READ_FRAMEBUFFER,null),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||G.has(e)){let n=G.get(e),r=G.get(t);U.bindFramebuffer(H.READ_FRAMEBUFFER,ue),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,de);for(let e=0;e<c;e++)w?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,n.__webglTexture,i),T?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,r.__webglTexture,a),i===0?T?H.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):H.copyTexSubImage2D(v,a,f,p,l,u,o,s):H.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,H.COLOR_BUFFER_BIT,H.NEAREST);U.bindFramebuffer(H.READ_FRAMEBUFFER,null),U.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?H.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?H.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):H.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):H.texSubImage2D(H.TEXTURE_2D,a,f,p,o,s,g,_,h);U.pixelStorei(H.UNPACK_ROW_LENGTH,y),U.pixelStorei(H.UNPACK_IMAGE_HEIGHT,b),U.pixelStorei(H.UNPACK_SKIP_PIXELS,x),U.pixelStorei(H.UNPACK_SKIP_ROWS,S),U.pixelStorei(H.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&H.generateMipmap(v),U.unbindTexture()},this.initRenderTarget=function(e){G.get(e).__webglFramebuffer===void 0&&Ue.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Ue.setTextureCube(e,0):e.isData3DTexture?Ue.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Ue.setTexture2DArray(e,0):Ue.setTexture2D(e,0),U.unbindTexture()},this.resetState=function(){fe=0,pe=0,me=null,U.reset(),at.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return te}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Oe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Oe._getUnpackColorSpace()}},jl=class{canvas;r;w=1;h=1;quality=2;constructor(e){this.canvas=e,this.r=new Al({canvas:e,antialias:!0,powerPreference:`high-performance`,alpha:!1}),this.r.outputColorSpace=k,this.r.setClearColor(731706),this.resize()}setQuality(e){this.quality=e,this.resize()}resize(){let e=this.canvas.clientWidth||window.innerWidth,t=this.canvas.clientHeight||window.innerHeight,n=Math.min(window.devicePixelRatio||1,this.quality>=2?2:this.quality===1?1.5:1);this.w=e,this.h=t,this.r.setPixelRatio(n),this.r.setSize(e,t,!1)}},X=(e,t=0,n=1)=>e<t?t:e>n?n:e,Ml=(e,t,n)=>e+(t-e)*n,Nl=e=>(e=X(e),e*e*(3-2*e)),Pl=(e,t,n)=>Nl((n-e)/(t-e)),Fl=Math.PI*2,Il=(e,t)=>{let n=(e-t)%Fl;return n>Math.PI&&(n-=Fl),n<=-Math.PI&&(n+=Fl),n},Ll=e=>Il(e,0),Rl=class{s;constructor(e){this.s=e>>>0||1}next(){let e=this.s+=0x6d2b79f5;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}range(e,t){return e+(t-e)*this.next()}int(e,t){return Math.floor(this.range(e,t+1))}pick(e){return e[Math.floor(this.next()*e.length)]}chance(e){return this.next()<e}norm(){return(this.next()+this.next()+this.next()+this.next()-2)*1.73}},zl=e=>{let t=0x811c9dc5;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0},Bl=()=>({H:1,phiTop:1,b:0,until:9,p:0,tau:1,peel:7,S:2,tube:!1,hol:0,bump:0}),Vl=1.3;function Hl(e){let t=0;for(let n=0;n<12;n++)t+=Math.sin(e*((n+.5)/12)**Vl);return t/12}var Ul=class{spec;seed;n;H;peel;hol;T;peaks=[];sections=[];len;pad=40;quality=.5;constructor(e,t){this.spec=e,this.seed=t;let n=new Rl(t*7919+13);this.len=e.len;let r=this.n=Math.ceil(e.len+this.pad+60),i=this.H=new Float32Array(r),a=this.peel=new Float32Array(r),o=this.hol=new Float32Array(r);this.T=new Float32Array(r);let s=0,c=n.range(26,40);this.sections.push({x:0,len:c,kind:`wall`}),s=c;let l=`wall`;for(;s<e.len;){let t=n.next(),r=`wall`,i=e.racy*.2,a=e.racy*.38,o=.2+e.hollow*.3;t<i&&l!==`close`&&s>50?r=`close`:t<i+a&&l!==`racy`?r=`racy`:t<i+a+o&&l!==`bowl`&&(r=`bowl`);let c=r===`close`?n.range(9,15):r===`racy`?n.range(16,28):r===`bowl`?n.range(16,26):n.range(18,38);this.sections.push({x:s,len:c,kind:r}),s+=c,l=r}for(let t of this.sections)for(let n=Math.floor(t.x);n<Math.min(r,t.x+t.len);n++){let r=t.kind;a[n]=e.peel*(r===`close`?3.2:r===`racy`?1.45:r===`bowl`?.74:1),i[n]=e.H*(r===`bowl`?1.14:r===`racy`?.94:1),o[n]=X(e.hollow+(r===`bowl`?.2:r===`close`?.1:r===`racy`?-.1:-.25))}let u=n.range(0,6),d=n.range(0,6);for(let t=0;t<r;t++){a[t]||(a[t]=e.peel*2.6,i[t]=e.H,o[t]=e.hollow),i[t]*=1+.07*Math.sin(t*.05+u)+.04*Math.sin(t*.13+d);let n=(t-e.len)/26;n>0&&(i[t]*=Ml(1,.45,Nl(n)),a[t]=Ml(a[t],e.peel*2.6,Nl(n*2)))}Wl(a,3),Wl(i,4),Wl(o,3);let f=0;for(let e=0;e<r;e++)this.T[e]=f,f+=1/a[e];if(e.wedge>0){let t=n.range(45,70);for(;t<e.len+60;)this.peaks.push({x0:t,v:n.range(2.5,4.5),amp:e.wedge*n.range(.35,.6),w:n.range(6,9)}),t+=n.range(48,85)/(.5+e.wedge)}let p=this.sections.filter(e=>e.kind===`bowl`).length,m=this.sections.filter(e=>e.kind===`close`).length;this.quality=X(.35+p*.07-m*.06+(n.next()-.5)*.2+e.hollow*.15)}breakTime(e){let t=this.n;if(e<=0)return e/this.peel[0];if(e>=t-1)return this.T[t-1]+(e-(t-1))/this.peel[t-1];let n=Math.floor(e),r=e-n;return this.T[n]+(this.T[n+1]-this.T[n])*r}curl(e){let t=this.T,n=this.n;if(e<=0)return e*this.peel[0];if(e>=t[n-1])return n-1+(e-t[n-1])*this.peel[n-1];let r=0,i=n-1;for(;i-r>1;){let n=r+i>>1;t[n]<=e?r=n:i=n}return r+(e-t[r])/(t[i]-t[r])}at(e,t){let n=this.n;if(t<=0)return e[0];if(t>=n-1)return e[n-1];let r=Math.floor(t),i=t-r;return e[r]+(e[r+1]-e[r])*i}bumpAt(e,t){let n=0;for(let r of this.peaks){let i=(e-(r.x0-r.v*t))/r.w;i>-3&&i<3&&(n+=r.amp*Math.exp(-i*i))}return n}sectionAt(e){for(let t of this.sections)if(e>=t.x&&e<t.x+t.len)return t.kind;return`close`}sample(e,t,n){let r=this.spec,i=this.breakTime(e)-t,a=this.at(this.peel,e),o=this.bumpAt(e,t),s=X(this.at(this.hol,e)+o*.5),c=.35+1.15*s,l=i>0?X(1-i/2.6):1,u=i>0?Nl(1-i/9):1,d=Nl(X((t+2.5)/2.5));return n.H=this.at(this.H,e)*(.5+.5*u)*(1+o)*(.6+.4*d),n.phiTop=Ml(.62+.2*s+.25*Math.min(1,o*2),1.6,l*Math.sqrt(l)),n.until=i,n.p=l,n.tau=c,n.peel=a,n.b=i<0?-i/c:0,n.hol=s,n.bump=o,n.S=n.H/Hl(n.phiTop),n.tube=s>.5&&c*a>2.4&&r.H*s>.9,n}static slope(e,t){return t<=0?0:e.phiTop*Math.min(t,1)**+Vl}static roof(e){return e.b<=0?1:Math.max(.2,.93-.62*Math.min(1,e.b))}};function Wl(e,t){let n=e.length,r=new Float32Array(n);for(let i=0;i<n;i++){let a=0,o=0;for(let r=-t;r<=t;r++){let t=i+r;t>=0&&t<n&&(a+=e[t],o++)}r[i]=a/o}e.set(r)}function Gl(e,t,n,r=0){let i=e.H,a=e.S,o=0,s=0,c=Array(27),l=Array(27);c[0]=0,l[0]=0;for(let t=0;t<26;t++){let n=e.phiTop*((t+.5)/26)**Vl,r=a/26;o-=Math.cos(n)*r,s+=Math.sin(n)*r,c[t+1]=o,l[t+1]=s}let u=-o,d=e.b,f=d>1?Nl((d-1)/.45):0,p=i*(.78-.34*X((d-1.2)/3))*(1+r*.12),m=f*i*.62;for(let e=0;e<5;e++){let r=(5-e)/5;t[e]=u+m+r*r*46+r*4,n[e]=0}for(let e=0;e<=26;e++){let a=c[e]+u,o=l[e];if(f>0){let t=e/26,n=a+Math.sin(t*Math.PI)*i*.3*(1+r*.3)+i*.25,s=p*t**.7;a=Ml(a,n,f),o=Ml(o,s,f)}t[5+e]=a,n[5+e]=o}let h=d>0?Nl(Math.min(1,d/.8)):0,g=(.2+.26*e.hol)*i,_=(Math.PI*g+.95*i)*X(e.hol*1.6,.1,1)*h,v=1.5*Math.PI+.22,y=c[26]+u,b=l[26];for(let r=1;r<=20;r++){let a=_/20,o=Math.min(v,e.phiTop+(r-.5)*a/g);y-=Math.cos(o)*a,b+=Math.sin(o)*a;let s=y,c=b;if(f>0){let e=r/20;s=Ml(s,t[31]-e*i*.55,f),c=Ml(c,p*(1-.35*e),f)}let l=.16+.04*(20-r);c<l&&(c=l),t[31+r]=s,n[31+r]=c}}function Kl(e,t,n){let r=e.S,i=0,a=0,o=0,s=0,c=X(t,0,1);for(let t=0;t<16;t++){let n=e.phiTop*((t+.5)/16)**Vl,l=r/16,u=Math.cos(n)*l,d=Math.sin(n)*l,f=X(c*16-t);i-=u*f,a+=d*f,o-=u,s+=d}return n[0]=i-o+(t<0?-t*r:0),n[1]=a,n[2]=Ul.slope(e,t),n}var ql=`
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
`,Jl=210,Yl=.7,Xl=9,Zl=52+Xl,Ql=`
attribute float aFoam; attribute float aThin; attribute vec2 aUv;
varying vec3 vW; varying vec3 vN; varying float vFoam; varying float vThin; varying vec2 vUv;
void main(){ vW = position; vN = normal; vFoam = aFoam; vThin = aThin; vUv = aUv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,$l=`
precision highp float;
uniform vec3 uDeep, uMid, uLit, uSky, uHorizon, uSun, uSunDir, uFoam, uFoamShade; uniform float uTime, uHaze, uFlow, uReef; uniform vec3 uReefCol;
varying vec3 vW; varying vec3 vN; varying float vFoam; varying float vThin; varying vec2 vUv;
${ql}
void main(){
  vec2 uv = vec2(vUv.x, vUv.y - uTime * uFlow);
  float e = 0.35;
  float n0 = fbm(uv * 0.55 + vec2(0., uTime * 0.15));
  float nx = fbm((uv + vec2(e, 0.)) * 0.55 + vec2(0., uTime * 0.15)) - n0, ny = fbm((uv + vec2(0., e)) * 0.55 + vec2(0., uTime * 0.15)) - n0;
  float fine = vnoise(uv * 3.1 + uTime * vec2(0.3, -0.6));
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  N = normalize(N + vec3(nx, 0.25 * (fine - 0.5) * 0.4, ny) * 1.6);
  vec3 V = normalize(cameraPosition - vW);
  float ndv = max(dot(N, V), 0.);
  float fres = 0.03 + 0.85 * pow(1. - ndv, 4.);
  vec3 Rf = reflect(-V, N); Rf.y = abs(Rf.y);
  vec3 sky = mix(uHorizon, uSky, pow(clamp(Rf.y, 0., 1.), 0.55));
  float thin = clamp(vThin, 0., 1.);
  float back = 0.55 + 0.45 * clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0., 1.);
  vec3 body = mix(uDeep, uMid, smoothstep(0., 0.7, thin + (n0 - 0.5) * 0.25));
  body = mix(body, uLit, smoothstep(0.55, 1.05, thin) * back);
  // shallow reef showing through, sliding under the wave as it moves in
  if (uReef > 0.) { vec2 rp = vec2(vW.x, vW.z + uTime * 5.5) * 0.11; float rk = fbm(rp) * 0.7 + fbm(rp * 3.3 + 7.) * 0.3; float m = smoothstep(0.42, 0.62, rk) * uReef * (1. - smoothstep(0.05, 0.5, thin)) * smoothstep(60., 8., length(cameraPosition.xz - vW.xz)); body = mix(body, uReefCol * (0.7 + 0.6 * fbm(rp * 9.)), m * 0.78); }
  float diff = clamp(dot(N, uSunDir), 0., 1.);
  body *= 0.72 + 0.4 * diff;
  vec3 col = mix(body, mix(sky, body, 0.22), fres * (1. - 0.6 * thin));
  vec3 Hh = normalize(uSunDir + V);
  float spec = pow(max(dot(N, Hh), 0.), 180.) * 2.2 + pow(max(dot(N, Hh), 0.), 24.) * 0.12;
  col += uSun * spec;
  // foam: streaky on the face, solid in the whitewater
  float fa = clamp(vFoam, 0., 1.4);
  float streak = fbm(vec2(vUv.x * 1.3, vUv.y * 0.55 - uTime * uFlow * 0.6) + n0 * 1.5);
  float cell = fbm(vUv * 1.7 + vec2(uTime * 0.35, -uTime * 0.5));
  float fmask = smoothstep(0.52, 0.78, fa * 1.25 + (mix(streak, cell, clamp(fa, 0., 1.)) - 0.5) * (1.25 - 0.55 * clamp(fa, 0., 1.)));
  vec3 fcol = mix(uFoamShade, uFoam, clamp(0.35 + 0.5 * diff + 0.55 * (cell - 0.35) + 0.25 * N.y, 0., 1.));
  col = mix(col, fcol, fmask);
  float d = length(cameraPosition - vW);
  float fog = 1. - exp(-pow(d * uHaze, 1.6));
  col = mix(col, uHorizon, clamp(fog, 0., 1.));
  gl_FragColor = vec4(col, 1.);
}`,eu=class{dir;mesh;mat;far;pos;nor;foam;thin;uv;s=Bl();zs=new Float32Array(52);ys=new Float32Array(52);tips=new Float32Array(840);cols=Jl;x0=0;constructor(e,t,n=0){this.dir=t;let r=new _n,i=Jl*Zl;this.pos=new Float32Array(i*3),this.nor=new Float32Array(i*3),this.foam=new Float32Array(i),this.thin=new Float32Array(i),this.uv=new Float32Array(i*2);let a=(e,t)=>{let n=new nn(e,t);return n.setUsage(N),n};r.setAttribute(`position`,a(this.pos,3)),r.setAttribute(`normal`,a(this.nor,3)),r.setAttribute(`aFoam`,a(this.foam,1)),r.setAttribute(`aThin`,a(this.thin,1)),r.setAttribute(`aUv`,a(this.uv,2));let o=[];for(let e=0;e<209;e++){for(let t=0;t<51;t++){let n=e*Zl+t,r=n+Zl;o.push(n,r,n+1,r,r+1,n+1)}for(let t=0;t<Xl;t++){let n=e*Zl+(t===0?31:52+t-1),r=e*Zl+52+t,i=n+Zl,a=r+Zl;o.push(n,i,r,i,a,r)}}r.setIndex(o);let s=e=>{let t=new K;return t.setHex(e,A),t};this.mat=new fa({vertexShader:Ql,fragmentShader:$l,side:2,uniforms:{uDeep:{value:s(e.deep)},uMid:{value:s(e.mid)},uLit:{value:s(e.lit)},uSky:{value:s(e.skyTop)},uHorizon:{value:s(e.horizon)},uSun:{value:s(e.sun)},uSunDir:{value:new B(...e.sunDir).normalize()},uFoam:{value:s(e.foam)},uFoamShade:{value:s(e.foamShade)},uTime:{value:0},uHaze:{value:e.haze},uFlow:{value:2.2},uReef:{value:0},uReefCol:{value:s(3820084)}}}),this.mat.uniforms.uReef.value=n,this.mesh=new J(r,this.mat),this.mesh.frustumCulled=!1;let c=new ta(6e3,4e3,60,40);c.rotateX(-Math.PI/2);let l=c.attributes.position.count;c.setAttribute(`aFoam`,new nn(new Float32Array(l),1)),c.setAttribute(`aThin`,new nn(new Float32Array(l),1));let u=new Float32Array(l*2);for(let e=0;e<l;e++)u[e*2]=c.attributes.position.getX(e)*t,u[e*2+1]=60-c.attributes.position.getZ(e);c.setAttribute(`aUv`,new nn(u,2)),c.translate(0,-.22,0),this.far=new J(c,this.mat),this.far.frustumCulled=!1,this.far.renderOrder=-1}update(e,t,n,r){let i=this.dir,a=this.pos,o=this.foam,s=this.thin,c=this.uv,l=this.zs,u=this.ys,d=this.s,f=this.x0=(Math.floor(n/Yl)-Math.floor(Jl*.4))*Yl;this.mat.uniforms.uTime.value=r;for(let n=0;n<Jl;n++){let p=f+n*Yl;e.sample(p,t,d);let m=Nl(Math.min(n,209-n)/14);d.H*=.25+.75*m,d.S*=.25+.75*m;let h=Math.sin(p*1.7+r*2.1)*.5+Math.sin(p*.63-r*1.3)*.5;d.b>0&&(d.b=Math.max(.001,d.b+h*.05)),Gl(d,l,u,h);let g=d.b,_=p*i,v=n*Zl,y=g>1?(g-1)*d.tau:0,b=Math.exp(-y/5),x=0,S=0;for(let e=0;e<52;e++){let t=v+e,n=t*3;a[n]=_,a[n+1]=u[e],a[n+2]=l[e],e>0&&(x+=Math.hypot(l[e]-l[e-1],u[e]-u[e-1])),c[t*2]=p,c[t*2+1]=e<=5?60-l[e]:60-l[5]+(x-S),e===5&&(S=x);let r=0,i=0;if(e<5){let t=(5-e)/5;r=g>1?(1-t)*.95*(.35+.65*b)+.3*b*(1-t*t):0,i=0,g>1&&e===4&&(r=1)}else if(e<=31){let t=(e-5)/26;i=.12*Nl(t*4)+t*t*.85,r=g<=0?.3*d.p*d.p*t*t*t:g<1?.22*t+(t>.9?g*.5:0)+Nl((g-.75)/.25)*(1-t)*.8:1.05,g>1&&(r=.75+.45*b)}else{let t=(e-31)/20;i=.9+.3*t,r=g>=1?1.2:.16+t*t*t*(.5+.5*g)+(t>.9?.55:0)+Nl((g-.8)/.2)*.7}o[t]=r,s[t]=i}let C=l[31],w=u[31];for(let e=0;e<Xl;e++){let t=(e+1)/Xl,n=t*t*60+t*2.4*d.H,r=v+52+e,i=r*3;a[i]=_,a[i+1]=w*(1-Nl(Math.min(1,n/(3.2*d.H+2)))),a[i+2]=C-n,c[r*2]=p,c[r*2+1]=-n,o[r]=g>1?.5*(1-t)*b:g>0?.25*(1-t*3):0,s[r]=.25*(1-t)}let T=n*4;this.tips[T]=_,this.tips[T+1]=u[51],this.tips[T+2]=l[51],this.tips[T+3]=g}this.normals();let p=this.mesh.geometry;p.attributes.position.needsUpdate=!0,p.attributes.normal.needsUpdate=!0,p.attributes.aFoam.needsUpdate=!0,p.attributes.aThin.needsUpdate=!0,p.attributes.aUv.needsUpdate=!0,this.far.position.x=0}normals(){let e=this.pos,t=this.nor,n=this.dir;for(let r=0;r<Jl;r++){let i=Math.max(0,r-1),a=Math.min(209,r+1);for(let o=0;o<Zl;o++){let s,c;if(o<52)s=Math.min(51,o+1),c=Math.max(0,o-1);else{let e=o-52;c=e===0?31:o-1,s=e===8?o:o+1}let l=(r*Zl+o)*3,u=(i*Zl+o)*3,d=(a*Zl+o)*3,f=(r*Zl+s)*3,p=(r*Zl+c)*3,m=e[d]-e[u],h=e[d+1]-e[u+1],g=e[d+2]-e[u+2],_=e[f]-e[p],v=e[f+1]-e[p+1],y=e[f+2]-e[p+2],b=h*y-g*v,x=g*_-m*y,S=m*v-h*_,C=n;b*=C,x*=C,S*=C;let w=Math.hypot(b,x,S)||1;t[l]=b/w,t[l+1]=x/w,t[l+2]=S/w}}}dispose(){this.mesh.geometry.dispose(),this.far.geometry.dispose(),this.mat.dispose()}},tu=e=>{let t=new K;return t.setHex(e,A),t},nu=class{group=new mt;mat;land;constructor(e,t){this.mat=new fa({side:1,depthWrite:!1,depthTest:!1,uniforms:{uTop:{value:tu(e.skyTop)},uMid:{value:tu(e.skyMid)},uHor:{value:tu(e.horizon)},uSun:{value:tu(e.sun)},uSunDir:{value:new B(...e.sunDir).normalize()},uSunSize:{value:e.sunSize},uCloud:{value:tu(e.cloud)},uCloudShade:{value:tu(e.cloudShade)},uClouds:{value:e.clouds},uTime:{value:0},uSeed:{value:t%97}},vertexShader:`varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,fragmentShader:`precision highp float; varying vec3 vD; uniform vec3 uTop,uMid,uHor,uSun,uSunDir,uCloud,uCloudShade; uniform float uSunSize,uClouds,uTime,uSeed; ${ql}
      void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.);
        vec3 col = mix(uHor, uMid, smoothstep(0., 0.22, h)); col = mix(col, uTop, smoothstep(0.12, 0.75, h));
        float sd = max(dot(d, uSunDir), 0.);
        col += uSun * (pow(sd, 900. / uSunSize) * 3. + pow(sd, 40.) * 0.28 * uSunSize + pow(sd, 6.) * 0.12);
        vec2 cp = d.xz / (d.y + 0.18) * 1.4 + vec2(uTime * 0.006 + uSeed, uSeed * 0.37);
        float c = fbm(cp * 1.1) * 0.65 + fbm(cp * 3.2 + 4.) * 0.35; float cov = smoothstep(1. - uClouds * 0.72, 1.05 - uClouds * 0.35, c + 0.22) * smoothstep(0.0, 0.12, d.y);
        float lit = clamp(0.5 + 0.9 * (fbm(cp * 1.1 + uSunDir.xz * 0.25) - c) * 3. + 0.4 * sd, 0., 1.);
        col = mix(col, mix(uCloudShade, uCloud, lit) + uSun * pow(sd, 12.) * 0.25, cov * 0.92);
        if (d.y < 0.) col = uHor;
        gl_FragColor = vec4(col, 1.); }`});let n=new J(new na(900,32,16),this.mat);n.frustumCulled=!1,n.renderOrder=-10,this.group.add(n);let r=new _n,i=[],a=[],o=[],s=tu(e.land),c=tu(e.landLit),l=tu(e.horizon),u=t*9301+49297,d=()=>(u=(u*9301+49297)%233280,u/233280),f=[],p=0,m=e.landKind,h=m===`peaks`?70:m===`cliff`?34:m===`desert`?26:m===`palms`?22:12;for(let e=0;e<=160;e++){p+=(d()-.5)*h*.35,p*=.93;let n=e/160,r=Math.sin(n*Math.PI);f.push(Math.max(1,(Math.abs(p)+h*.35+(m===`peaks`?Math.abs(Math.sin(n*9+t))**3*h:0))*(.25+.75*r)))}for(let e=0;e<=160;e++){let t=-2.2+e/160*1.5,n=Math.sin(t)*760,r=-Math.cos(t)*760;i.push(n,-2,r,n,f[e],r);let u=.45+.25*d(),p=s.clone().lerp(l,.55),m=s.clone().lerp(c,u).lerp(l,.42);if(a.push(p.r,p.g,p.b,m.r,m.g,m.b),e<160){let t=e*2;o.push(t,t+2,t+1,t+2,t+3,t+1)}}r.setAttribute(`position`,new q(i,3)),r.setAttribute(`color`,new q(a,3)),r.setIndex(o),this.land=new J(r,new kn({vertexColors:!0,side:2,fog:!1,toneMapped:!1})),this.land.frustumCulled=!1,this.land.renderOrder=-9,this.group.add(this.land)}update(e,t,n){this.mat.uniforms.uTime.value=t,this.land.position.set(e.position.x,0,e.position.z),this.land.scale.x=n}dispose(){this.group.traverse(e=>{let t=e;t.geometry?.dispose(),t.material?.dispose?.()})}},ru=5e3,iu=class{points;p=new Float32Array(ru*3);vel=new Float32Array(ru*3);life=new Float32Array(ru);max=new Float32Array(ru);size=new Float32Array(ru);a=new Float32Array(ru);grav=new Float32Array(ru);next=0;mat;constructor(e,t){let n=new _n;n.setAttribute(`position`,new nn(this.p,3).setUsage(N)),n.setAttribute(`aSize`,new nn(this.size,1).setUsage(N)),n.setAttribute(`aAlpha`,new nn(this.a,1).setUsage(N));let r=e=>{let t=new K;return t.setHex(e,A),t};this.mat=new fa({transparent:!0,depthWrite:!1,uniforms:{uCol:{value:r(e)},uShade:{value:r(t)},uScale:{value:600}},vertexShader:`attribute float aSize; attribute float aAlpha; varying float vA; uniform float uScale; void main(){ vA = aAlpha; vec4 mv = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = aAlpha <= 0. ? 0. : aSize * uScale / max(0.1, -mv.z); }`,fragmentShader:`precision mediump float; varying float vA; uniform vec3 uCol, uShade; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.; if (r > 1.) discard; float a = (1. - r); a *= a; gl_FragColor = vec4(mix(uShade, uCol, 0.55 + 0.45 * (0.5 - d.y)), a * vA); }`}),this.points=new wr(n,this.mat),this.points.frustumCulled=!1,this.points.renderOrder=5}setScale(e,t){this.mat.uniforms.uScale.value=e/(2*Math.tan(t*Math.PI/360))}emit(e,t,n,r,i,a,o,s,c=.8,l=9){let u=this.next;this.next=(u+1)%ru;let d=u*3;this.p[d]=e,this.p[d+1]=t,this.p[d+2]=n,this.vel[d]=r,this.vel[d+1]=i,this.vel[d+2]=a,this.life[u]=o,this.max[u]=o,this.size[u]=s,this.a[u]=c,this.base[u]=c,this.grav[u]=l}burst(e,t,n,r,i,a,o,s=.9,c=0,l=0){for(let u=0;u<r;u++){let r=Math.random()*6.283,u=i*(.3+Math.random()*.9);this.emit(e+(Math.random()-.5)*.5,t+Math.random()*.3,n+(Math.random()-.5)*.5,Math.cos(r)*u+c,a*(.4+Math.random()),Math.sin(r)*u+l,s*(.5+Math.random()*.8),o*(.5+Math.random()),.5+Math.random()*.4)}}base=new Float32Array(ru);update(e){let t=this.p,n=this.vel;for(let r=0;r<ru;r++){if(this.life[r]<=0)continue;let i=r*3;if(this.life[r]-=e,this.life[r]<=0){this.a[r]=0;continue}n[i+1]-=this.grav[r]*e;let a=1-.9*e;n[i]*=a,n[i+2]*=a,t[i]+=n[i]*e,t[i+1]+=n[i+1]*e,t[i+2]+=n[i+2]*e,t[i+1]<0&&n[i+1]<0&&(this.life[r]=Math.min(this.life[r],.12),n[i+1]=0);let o=this.life[r]/this.max[r];this.a[r]=this.base[r]*Math.min(1,o*2.2),this.size[r]*=1+.9*e}let r=this.points.geometry;r.attributes.position.needsUpdate=!0,r.attributes.aSize.needsUpdate=!0,r.attributes.aAlpha.needsUpdate=!0}clear(){this.life.fill(0),this.a.fill(0)}dispose(){this.points.geometry.dispose(),this.mat.dispose()}},au=90,ou=class{mesh;lx=new Float32Array(au);lv=new Float32Array(au);rx=new Float32Array(au);rv=new Float32Array(au);age=new Float32Array(au).fill(99);str=new Float32Array(au);head=0;count=0;acc=0;pos=new Float32Array(540);al=new Float32Array(180);s=Bl();fp=[0,0,0];constructor(e){let t=new _n;t.setAttribute(`position`,new nn(this.pos,3).setUsage(N)),t.setAttribute(`aA`,new nn(this.al,1).setUsage(N));let n=[];for(let e=0;e<89;e++){let t=e*2;n.push(t,t+1,t+2,t+1,t+3,t+2)}t.setIndex(n);let r=new K;r.setHex(e,A),this.mesh=new J(t,new fa({transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{uCol:{value:r}},vertexShader:`attribute float aA; varying float vA; varying float vE; void main(){ vA = aA; vE = mod(float(gl_VertexID), 2.) * 2. - 1.; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,fragmentShader:`precision mediump float; varying float vA; varying float vE; uniform vec3 uCol; void main(){ float e = 1. - abs(vE); gl_FragColor = vec4(uCol, vA * smoothstep(0., 0.7, e) * (0.55 + 0.45 * e)); }`})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=2}clear(){this.age.fill(99),this.count=0}add(e,t,n,r,i,a,o){if(this.acc+=e,this.acc<.028)return;this.acc=0;let s=this.head;this.head=(s+1)%au,this.count=Math.min(au,this.count+1);let c=-Math.sin(r)*a*.5,l=Math.cos(r)*a*.5/i;this.lx[s]=t+c,this.lv[s]=n+l,this.rx[s]=t-c,this.rv[s]=n-l,this.age[s]=0,this.str[s]=o}cut(){let e=this.head;this.head=(e+1)%au,this.age[e]=99,this.str[e]=0}update(e,t,n,r){let i=this.s,a=this.fp,o=this.pos,s=this.al;for(let c=0;c<au;c++){let l=(this.head+c)%au,u=c*2;this.age[l]+=e;let d=this.age[l];if(d>1.8||this.str[l]<=0){s[u]=s[u+1]=0,c>0&&o.copyWithin(u*3,(u-2)*3,u*3);continue}let f=.5*e;this.lv[l]+=f/3,this.rv[l]+=f/3;let p=1+d*.5,m=(this.lx[l]+this.rx[l])/2,h=(this.lv[l]+this.rv[l])/2;for(let e=0;e<2;e++){let c=m+((e?this.rx[l]:this.lx[l])-m)*p,f=Math.min(.98,h+((e?this.rv[l]:this.lv[l])-h)*p);t.sample(c,n,i),Kl(i,f,a);let g=(u+e)*3,_=.035;o[g]=c*r,o[g+1]=a[1]+_*Math.cos(a[2]),o[g+2]=a[0]+_*Math.sin(a[2]),s[u+e]=i.b>.9?0:this.str[l]*Math.min(1,d*12)*(1-d/1.8)**1.5*.7}}let c=this.mesh.geometry;c.attributes.position.needsUpdate=!0,c.attributes.aA.needsUpdate=!0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}},su={deck:0xffd23f,slick:1710626,rail:0xff5a3c,suit:1450028,suit2:2078374,skin:0xd9a27a,hair:3811868,fins:0xff5a3c},cu=(e,t,n)=>new J(new Mr(e,t,4,10),n);function lu(e,t,n,r,i){let a=n.clone().sub(t),o=a.length(),s=cu(r,Math.max(.01,o-r*.6),i);return s.position.copy(t).addScaledVector(a,.5),s.quaternion.setFromUnitVectors(new B(0,1,0),a.normalize()),s.castShadow=!0,e.add(s),s}var uu=class{root=new mt;spin=new mt;body=new mt;board=new mt;legL=new mt;legR=new mt;torso=new mt;head;mats=[];constructor(e=su){let t=(e,t=.6)=>{let n=new ma({color:e,roughness:t,metalness:0});return this.mats.push(n),n},n=t(e.deck,.75),r=t(e.slick,.25),i=t(e.rail,.6),a=t(e.suit,.5),o=t(e.suit2,.5),s=t(e.skin,.7),c=t(e.hair,.9),l=t(e.fins,.5),u=1.06,d=new pi,f=.27,p=.235;d.moveTo(u/2,-.165),d.lineTo(u/2,.165),d.quadraticCurveTo(u*.42,f*.92,u*.12,f),d.quadraticCurveTo(-.265,f,-.53,p),e.tail===`bat`?(d.quadraticCurveTo(-.53+.05,p*.5,-.52,0),d.quadraticCurveTo(-.53+.05,-.1175,-.53,-.235)):d.quadraticCurveTo(-.445,0,-.53,-.235),d.quadraticCurveTo(-.265,-.27,u*.12,-.27),d.quadraticCurveTo(u*.42,-.27*.92,u/2,-.165);let m=(e,t)=>{let n=new Zi(d,{depth:e,bevelEnabled:!0,bevelSize:t,bevelThickness:t,bevelSegments:2,curveSegments:10});return n.rotateX(Math.PI/2),n},h=new J(m(.03,.014),i);h.position.y=.03;let g=new J(m(.006,.004),n);g.position.y=.05,g.scale.set(.965,1,.94);let _=new J(m(.006,.004),r);_.position.y=-.006,_.scale.set(.975,1,.955);for(let e of[h,g,_]){let t=e.geometry.attributes.position;for(let e=0;e<t.count;e++){let n=t.getX(e);n>.1&&t.setY(e,t.getY(e)+((n-.1)/.43)**2*.035)}e.geometry.computeVertexNormals(),e.castShadow=!0,this.board.add(e)}let v=this.body,y=this.torso;y.position.set(-.38,.1,0);let b=cu(.125,.3,a);b.rotation.z=Math.PI/2-.2,b.position.set(.3,.085,0),b.scale.set(1,1,1.3),y.add(b);let x=cu(.128,.05,o);x.rotation.z=Math.PI/2-.2,x.position.set(.37,.1,0),x.scale.set(1,1,1.31),y.add(x);let S=cu(.115,.14,a);S.rotation.z=Math.PI/2,S.position.set(.02,.03,0),S.scale.set(1,1,1.25),y.add(S),this.head=new J(new na(.105,14,10),s),this.head.position.set(.62,.24,0),y.add(this.head);let C=new J(new na(.111,14,10,0,Math.PI*2,0,Math.PI*.55),c);C.position.copy(this.head.position),C.rotation.z=.5,y.add(C);let w=cu(.05,.05,s);w.position.set(.53,.18,0),w.rotation.z=-.9,y.add(w);let T=(e,t,n)=>new B(e,t,n);lu(y,T(.46,.12,.15),T(.6,-.02,.2),.045,a),lu(y,T(.6,-.02,.2),T(.88,0,.1),.04,a);let E=new J(new na(.045,8,6),s);E.position.set(.9,0,.09),y.add(E),lu(y,T(.46,.12,-.15),T(.56,-.02,-.24),.045,a),lu(y,T(.56,-.02,-.24),T(.74,0,-.265),.04,a);let D=new J(new na(.045,8,6),s);D.position.set(.76,0,-.265),y.add(D);for(let[e,t]of[[this.legL,-.085],[this.legR,.085]]){e.position.set(-.06,.02,t),lu(e,T(0,0,0),T(-.4,-.02,t*.4),.07,a);let n=new mt;n.position.set(-.4,-.02,t*.4),lu(n,T(0,0,0),T(-.36,.1,0),.052,a);let r=new J(new jr(.3,.025,.17),l);r.position.set(-.52,.16,0),r.rotation.z=-.35,n.add(r),e.add(n),e.shin=n,y.add(e)}v.add(y),v.add(this.board),this.spin.add(v),this.root.add(this.spin),this.root.traverse(e=>{e.castShadow=!0})}pose(e,t,n,r){let i=Math.sin(e*14)*.22*t;this.legL.rotation.z=i-r*.15,this.legR.rotation.z=-i-r*.15,this.legL.shin.rotation.z=-r*.9-Math.max(0,i)*.6,this.legR.shin.rotation.z=-r*.9-Math.max(0,-i)*.6,this.torso.rotation.z=n*.08,this.head.position.y=.24+n*.02}dispose(){this.root.traverse(e=>e.geometry?.dispose()),this.mats.forEach(e=>e.dispose())}},du={gold:{skyTop:3112912,skyMid:9357806,horizon:0xffe9c4,sun:0xfff3d0,sunDir:[-.45,.42,-.8],sunSize:1,deep:739939,mid:1873827,lit:8382152,foam:0xffffff,foamShade:0xb9dfe6,cloud:0xffffff,cloudShade:0xe6c9b0,clouds:.45,haze:.012,land:4745802,landLit:0xdcc48c,amb:.9,sunLight:1.5,landKind:`dunes`},cold:{skyTop:5078438,skyMid:0xa9c3d3,horizon:0xe6ecea,sun:0xffffff,sunDir:[.5,.5,-.7],sunSize:.8,deep:1064010,mid:2850694,lit:0x9ad9c6,foam:0xf6fbfa,foamShade:0xa9c6cc,cloud:0xf2f5f5,cloudShade:0x9db0bb,clouds:.75,haze:.016,land:3754046,landLit:9407082,amb:.95,sunLight:1.1,landKind:`cliff`},emerald:{skyTop:2066136,skyMid:8376562,horizon:0xdaf5ee,sun:0xfffbe6,sunDir:[.3,.7,-.6],sunSize:.9,deep:414287,mid:1288076,lit:0x9af5b6,foam:0xffffff,foamShade:0xb5e8dc,cloud:0xffffff,cloudShade:0xc9dfe6,clouds:.35,haze:.01,land:2054712,landLit:7319134,amb:1,sunLight:1.6,landKind:`peaks`},dusk:{skyTop:3686526,skyMid:0xd67a6a,horizon:0xffc56e,sun:0xffd58a,sunDir:[-.2,.16,-.95],sunSize:1.6,deep:1716050,mid:3960718,lit:0xffb27a,foam:0xffe9d6,foamShade:0xb58aa0,cloud:0xffb48a,cloudShade:8018566,clouds:.55,haze:.014,land:2761792,landLit:7622762,amb:.8,sunLight:1.3,landKind:`jetty`},dawn:{skyTop:4878256,skyMid:0xf0b9a0,horizon:0xffe2b8,sun:0xfff0cf,sunDir:[.55,.22,-.8],sunSize:1.3,deep:1194586,mid:2919066,lit:0xb9f0d0,foam:0xfff6ec,foamShade:0xc4b6c6,cloud:0xffd9c2,cloudShade:0xa98fa6,clouds:.4,haze:.015,land:6965818,landLit:0xd9a070,amb:.85,sunLight:1.35,landKind:`desert`},lava:{skyTop:2845880,skyMid:0x9cc7e6,horizon:0xeef2e6,sun:0xffffff,sunDir:[-.6,.55,-.55],sunSize:.85,deep:405330,mid:1470624,lit:7332070,foam:0xffffff,foamShade:0xa6cfe0,cloud:0xffffff,cloudShade:0xb8c6d6,clouds:.5,haze:.011,land:2367266,landLit:5917252,amb:.95,sunLight:1.5,landKind:`cliff`},tropic:{skyTop:1406678,skyMid:7325429,horizon:0xd9f6ff,sun:0xffffff,sunDir:[.15,.8,-.5],sunSize:.8,deep:342650,mid:0xf9fc4,lit:8386018,foam:0xffffff,foamShade:0xa8e0ee,cloud:0xffffff,cloudShade:0xc2d6ea,clouds:.6,haze:.009,land:1858106,landLit:5611610,amb:1.05,sunLight:1.7,landKind:`peaks`},storm:{skyTop:3625070,skyMid:9348790,horizon:0xe9e2cf,sun:0xfff2d9,sunDir:[-.5,.3,-.8],sunSize:1.2,deep:734032,mid:2064278,lit:0x9be8d6,foam:0xfcfcf6,foamShade:0x9fb8c2,cloud:0xe9e4da,cloudShade:7109772,clouds:.85,haze:.013,land:2375726,landLit:7113298,amb:.9,sunLight:1.25,landKind:`palms`}},fu=e=>{let t=new K;return t.setHex(e),t},pu=class{group=new mt;gulls=[];ski=new mt;floaters=[];constructor(e){let t=e*7+3,n=()=>(t=t*16807%0x7fffffff,(t&65535)/65535),r=new _n;r.setAttribute(`position`,new q([0,0,0,.75,.08,.1,.35,0,-.22,.75,.08,.1,1.25,-.05,-.05,.35,0,-.22],3)),r.computeVertexNormals();let i=new kn({color:fu(0xf4f4f0),side:2}),a=new kn({color:fu(0xdadad2)});for(let e=0;e<6;e++){let e=new mt,t=new J(r,i),o=new J(r,i);o.scale.x=-1;let s=new J(new Fr(.09,.5,5),a);s.rotation.x=Math.PI/2,e.add(t,o,s),this.group.add(e),this.gulls.push({g:e,l:t,r:o,ph:n()*6.28,rad:14+n()*22,h:7+n()*9,sp:(.25+n()*.2)*(n()<.5?-1:1),cx:(n()-.5)*50,cz:-18-n()*40})}let o=(e,t=.5)=>new ma({color:e,roughness:t}),s=new J(new Mr(.42,2,4,10),o(0xf2f2ee,.3));s.rotation.z=Math.PI/2,s.scale.set(1,1,1.15),s.position.y=.18;let c=new J(new Mr(.43,1.2,4,10),o(0xff5a3c,.4));c.rotation.z=Math.PI/2,c.scale.set(.5,1,1.16),c.position.set(.1,.3,0);let l=new J(new jr(1,.25,.42),o(1450028,.8));l.position.set(-.25,.68,0);let u=new J(new jr(.08,.35,.7),o(1450028));u.position.set(.45,.85,0);let d=new J(new Mr(.19,.5,4,8),o(0xffc93c,.7));d.position.set(-.2,1.2,0),d.rotation.z=-.25;let f=new J(new na(.15,10,8),o(0xd9a27a,.7));f.position.set(-.08,1.72,0);let p=new J(new jr(1.5,.12,1),o(0xffc93c,.8));p.position.set(-2.2,.1,0),this.ski.add(s,c,l,u,d,f,p),this.group.add(this.ski),this.floaters.push({o:this.ski,x:0,z:-12,rot:2.6});let m=[0xff5a3c,2340292,0xb6e34a,0xf2f2ee];for(let e=0;e<4;e++){let t=new mt,r=new J(new jr(1,.07,.5),o(m[e],.7));r.position.y=.02,r.rotation.z=.25;let i=new J(new Mr(.17,.42,4,8),o(1450028,.6));i.position.set(-.1,.42,0);let a=new J(new na(.13,10,8),o([0xd9a27a,0xb0774f,0xf2c9a5,8212017][e],.7));a.position.set(-.08,.86,0),t.add(r,i,a),this.group.add(t),this.floaters.push({o:t,x:0,z:-10,rot:n()*6.28})}}update(e,t,n,r,i){for(let e of this.gulls){let r=e.ph+t*e.sp,i=n+e.cx+Math.cos(r)*e.rad,a=e.cz+Math.sin(r)*e.rad*.6;e.g.position.set(i,e.h+Math.sin(t*.7+e.ph)*1.2,a),e.g.rotation.y=-r+(e.sp>0?-Math.PI/2:Math.PI/2)+Math.PI/2;let o=Math.sin(t*5.5+e.ph*3)*.55;e.l.rotation.z=o,e.r.rotation.z=-o}for(let i=0;i<this.floaters.length;i++){let a=this.floaters[i];a.z-=2.2*e,((a.x-n)*r<-45||a.z<-70)&&(a.x=n+r*(55+i*37%50),a.z=-9-i*13%9),a.o.position.set(a.x,Math.sin(t*1.5+i*2.1)*.12-(i?.05:0),a.z),a.o.rotation.set(Math.sin(t*1.3+i)*.05,a.rot+(r>0?0:Math.PI),Math.sin(t*1.1+i)*.05)}}reset(e,t){this.floaters.forEach((n,r)=>{n.x=e+t*(8+r*24),n.z=-9-r*13%9-r*2})}dispose(){this.group.traverse(e=>{let t=e;t.geometry?.dispose(),t.material?.dispose?.()})}},mu=()=>new B,hu=class{eng;spot;scene=new Ct;cam=new Za(50,1,.1,2500);water;sky;spray;wakeTrail;extras;rider;look;dir;ride=null;time=0;shake=0;shakeOn=!0;camMode=`ride`;orbit=0;s=Bl();s2=Bl();fp2=[0,0,0];fp=[0,0,0];rp=mu();camP=mu();camL=mu();first=!0;F=mu();Nn=mu();Rr=mu();m4=new W;q=new z;qa=new z;sun;outSplash=!1;tuck=0;prevV=0;landKick=0;wake=0;constructor(e,t,n=su){this.eng=e,this.spot=t;let r=this.look=du[t.look];this.dir=t.dir,this.water=new eu(r,this.dir,t.wave.reef),this.sky=new nu(r,t.id.length*13+t.wave.H*10),this.spray=new iu(r.foam,r.foamShade),this.wakeTrail=new ou(r.foam),this.extras=new pu(t.id.length*31+Math.round(t.wave.H*10)),this.rider=new uu(n),this.rider.root.scale.setScalar(1.2),this.scene.add(this.extras.group,this.sky.group,this.water.far,this.water.mesh,this.wakeTrail.mesh,this.rider.root,this.spray.points);let i=new za(new K(r.skyMid),new K(r.mid),r.amb*1.6);this.sun=new eo(new K(r.sun),r.sunLight*2.2),this.sun.position.set(...r.sunDir).multiplyScalar(50);let a=new eo(0xffffff,.9);a.position.set(0,6,20),this.scene.add(i,this.sun,a)}setRide(e){this.ride=e,this.first=!0,this.spray.clear(),this.wakeTrail.clear(),this.outSplash=!1,this.extras.reset(e.x*this.dir,this.dir)}place(e,t){let n=e.wave.sample(e.x,e.t,this.s),r=this.fp,i=this.dir;if(e.mode===`air`){Kl(n,1,r);let a=e.airTimeLeft,o=e.airT/Math.max(.05,e.airT+a),s=Kl(n,.8,[0,0,0]);t.set(e.x*i,r[1]+e.airH+(s[1]-r[1])*o*o,r[0]+Math.sin(o*Math.PI)*(.6+.25*e.airMax)+(s[0]-r[0])*o),r[2]=.9}else Kl(n,e.mode===`done`&&e.endWhy!==`wipeout`?Math.min(1,e.v+e.doneT*1.6):e.v,r),t.set(e.x*i,r[1]+.07*Math.cos(r[2]),r[0]+.07*Math.sin(r[2])),(e.inFoam||e.mode===`wipe`)&&(t.y+=.25*n.H*X(n.b-.6)+Math.sin(this.time*17)*.05);return r[2]}update(e){this.time+=e;let t=this.ride;if(!t)return;let n=this.dir,r=this.time,i=mu(),a=this.place(t,i);this.first?this.rp.copy(i):this.rp.lerp(i,1-Math.exp(-e*(t.mode===`air`?40:28)));let o=this.rp,s=this.s,c=t.mode===`air`?Ml(1,.45,X(t.airT*1.5)):a,l=t.mode===`air`?Math.atan2(t.airVh*.6,Math.abs(t.airVx)+3)*.8+.2:t.th,u=mu().set(0,Math.sin(c),-Math.cos(c)),d=this.Nn.set(0,Math.cos(c),Math.sin(c)),f=t.mode===`air`?(t.airVx>=0?1:-1)*Math.cos(l):Math.cos(l),p=this.F.set(n*f,0,0).addScaledVector(u,Math.sin(l)).normalize(),m=this.Rr.crossVectors(p,d).normalize();this.m4.makeBasis(p,d,m),this.q.setFromRotationMatrix(this.m4);let h=this.rider.root;h.position.copy(o),this.first?h.quaternion.copy(this.q):h.quaternion.slerp(this.q,1-Math.exp(-e*22));let g=this.rider.spin;g.quaternion.identity();let _=n;g.quaternion.multiply(this.qa.setFromAxisAngle(new B(0,1,0),t.yaw*_)),g.quaternion.multiply(this.qa.setFromAxisAngle(new B(1,0,0),(t.rollA+t.invert*2.6)*-_+t.lean*.5*_)),g.quaternion.multiply(this.qa.setFromAxisAngle(new B(0,0,1),t.pitchA)),g.position.y=t.mode===`air`||t.mode===`wipe`?.15:0,this.landKick=Math.max(0,this.landKick-e*4),this.tuck+=((t.mode===`air`?t.cur?1:.5:t.spinning?.6:0)-this.tuck)*Math.min(1,e*10),this.rider.pose(r,t.mode===`ride`?X(1.2-t.V/6)+(t.stalling?.3:0):0,X(t.V/10)+this.landKick,this.tuck),h.visible=!(t.mode===`wipe`&&t.wipeT>.5||t.mode===`done`&&(t.endWhy===`wipeout`||t.doneT>.55)),t.mode===`done`&&t.endWhy!==`wipeout`&&t.doneT>.55&&!this.outSplash&&(this.outSplash=!0,this.spray.burst(o.x,o.y,o.z-.5,40,2.5,3,.2,.8,0,-2)),t.mode===`ride`&&!t.inFoam?this.wakeTrail.add(e,t.x,t.v,t.th,s.S,.5+Math.abs(t.lean)*.5,X(t.V/9)*(.55+.45*Math.abs(t.lean))+(t.spinning?.4:0)):t.mode===`air`&&t.airT<.05&&this.wakeTrail.cut(),this.wakeTrail.update(e,t.wave,t.t,n),this.water.update(t.wave,t.t,t.x+12,r),this.emit(t,e),this.spray.update(e),this.camera(t,e),this.sky.update(this.cam,r,n),this.extras.update(e,r,o.x,n,Kl(s,0,this.fp2)[0]),this.first=!1,this.prevV=t.V}camera(e,t){let n=this.dir,r=this.rp,i=e.wave.spec.H,a=.62+.2*i,o=this.cam,s,c,l,u,d,f;if(this.camMode===`orbit`){let e=this.orbit;s=r.x+Math.sin(e)*9,c=r.y+2.5,l=r.z+Math.cos(e)*9+3,u=r.x,d=r.y+.3,f=r.z}else if(e.inTube){let t=e.x+3.8+i*.45,a=Kl(e.wave.sample(t,e.t,this.s2),0,this.fp2)[0];s=t*n,c=Math.max(.55,r.y*.5+.3),l=Math.max(r.z+1.2,a+.9+i*.15),u=r.x-n*1.5,d=r.y+.2,f=r.z-.4}else{let t=e.mode===`air`?e.airH:0;s=r.x+n*4.6*a,c=1.1+i*.3+r.y*.35+t*.35,l=r.z+6.4*a+t*.8,u=r.x-n*1.2*a,d=r.y*.75+i*.22+.2,f=r.z-1.2}let p=this.first?1:1-Math.exp(-t*(e.inTube?2.6:4.2));this.camP.x+=(s-this.camP.x)*(this.first?1:1-Math.exp(-t*9)),this.camP.y+=(c-this.camP.y)*p,this.camP.z+=(l-this.camP.z)*p;let m=this.first?1:1-Math.exp(-t*8);this.camL.x+=(u-this.camL.x)*(this.first?1:1-Math.exp(-t*12)),this.camL.y+=(d-this.camL.y)*m,this.camL.z+=(f-this.camL.z)*m,this.shake=Math.max(0,this.shake-t*2.4);let h=this.shakeOn?this.shake*this.shake*.35:0,g=this.time;o.position.set(this.camP.x+Math.sin(g*47)*h,Math.max(.35,this.camP.y+Math.sin(g*53+1)*h),this.camP.z+Math.sin(g*41+2)*h),o.lookAt(this.camL);let _=50+X((e.V-5)/9)*9+(e.inTube?6:0),v=this.eng.w/this.eng.h,y=v<1?_+(1-v)*30:_;(Math.abs(o.fov-y)>.01||o.aspect!==v)&&(o.fov+=(y-o.fov)*(this.first?1:Math.min(1,t*3)),o.aspect=v,o.updateProjectionMatrix()),this.spray.setScale(this.eng.h,o.fov)}emit(e,t){let n=this.spray,r=this.water.tips,i=this.water.cols,a=this.dir,o=e.wave.spec.H,s=this.rp;for(let e=4;e<i-4;e++){let i=r[e*4+3];if(i<=0)continue;let s=r[e*4],c=r[e*4+1],l=r[e*4+2];i<1?Math.random()<t*14&&n.emit(s+(Math.random()-.5)*.7,c,l+Math.random()*.2,a*(1+Math.random()*2),-1-Math.random()*2+(i<.3?2.5:0),1+Math.random()*2.2,.5+Math.random()*.5,.09+Math.random()*.12*o,.55,9):i<1.5?Math.random()<t*30&&n.emit(s+(Math.random()-.5)*.7,Math.random()*o*.5,l+o*(.5+Math.random()*.8),Math.random()*3*a,2+Math.random()*(3+o*1.6),1.5+Math.random()*3,.7+Math.random()*.9,.3+Math.random()*.35*o,.42,4.5):i<7&&Math.random()<t*5&&n.emit(s+(Math.random()-.5)*.7,o*.25*Math.random(),l+o*(.7+Math.random()*1.6),0,.5+Math.random()*1.5,1+Math.random()*2,.8+Math.random(),.3+Math.random()*.4*o,.3,2)}if(e.mode===`ride`){let r=X(e.V/11)*(.25+Math.abs(e.lean)*1.4)+(e.spinning?.6:0)+(e.stalling?.5:0);for(this.wake+=r*70*t;this.wake>1;){this.wake--;let t=e.lean>=0?1:-1,r=this.Rr,i=this.F,a=this.Nn,o=1.5+Math.abs(e.lean)*4.5*X(e.V/9);n.emit(s.x-i.x*.4+r.x*t*.2,s.y+.05,s.z-i.z*.4+r.z*t*.2,-i.x*e.V*.25+r.x*t*o+a.x*1.5+(Math.random()-.5)*1.5,1.2+Math.random()*2.2+Math.abs(e.lean)*2.5,-i.z*e.V*.25+r.z*t*o+a.z*1.5+(Math.random()-.5)*1.5,.35+Math.random()*.5,.08+Math.random()*.14,.6,8)}e.inFoam&&Math.random()<t*40&&n.emit(s.x+(Math.random()-.5),s.y,s.z+Math.random()*.5,a*2,2+Math.random()*3,2*Math.random(),.6,.35,.5,5)}else e.mode===`wipe`&&e.wipeT<.9&&Math.random()<t*60&&n.emit(s.x+(Math.random()-.5),s.y,s.z+Math.random(),(Math.random()-.5)*4,2+Math.random()*5,2*Math.random()+1,.8,.4,.55,6)}event(e){let t=this.rp,n=this.spray,r=this.dir,i=this.ride?.wave.spec.H??2;if(e.k===`launch`)n.burst(t.x,t.y,t.z,26,2.2,3.5+e.vh*.3,.16,.7,r*2,1),e.pop&&(this.shake=Math.max(this.shake,.25));else if(e.k===`land`)n.burst(t.x,t.y-.2,t.z,46,3.2,3.6,.22,.8,r*2.5,1.5),this.shake=Math.max(this.shake,e.clean?.4:.6),this.landKick=1;else if(e.k===`wipe`)n.burst(t.x,t.y,t.z,110,4,5.5,.36,1.1,r*2,2),this.shake=1;else if(e.k===`tubeOut`&&e.made&&e.t>.6){for(let e=0;e<70;e++)n.emit(t.x-r*(1+Math.random()*2),t.y+(Math.random()-.3)*i*.3,t.z+(Math.random()-.5)*i*.3,r*(9+Math.random()*9),(Math.random()-.3)*2,.5+Math.random()*1.5,.6+Math.random()*.5,.25+Math.random()*.4,.45,1.5);this.shake=Math.max(this.shake,.35)}else e.k===`lip`?n.burst(t.x,t.y,t.z,16,2,3+e.hard*.3,.14,.6,r*2,-1):e.k===`move`&&(e.id===`cutback`||e.id===`snap`)&&n.burst(t.x,t.y,t.z,30,3.5,3.5,.17,.7,0,1.5)}render(){this.eng.r.render(this.scene,this.cam)}dispose(){this.extras.dispose(),this.wakeTrail.dispose(),this.water.dispose(),this.sky.dispose(),this.spray.dispose(),this.rider.dispose()}},gu={up:[`KeyW`,`ArrowUp`],down:[`KeyS`,`ArrowDown`],left:[`KeyA`,`ArrowLeft`],right:[`KeyD`,`ArrowRight`],spin:[`KeyJ`,`KeyZ`],roll:[`KeyK`,`KeyX`],flip:[`KeyL`,`KeyC`],pop:[`Space`],stall:[`ShiftLeft`,`ShiftRight`],kickout:[`KeyQ`,`Backspace`],pause:[`Escape`,`KeyP`],restart:[`KeyR`],use:[`KeyE`]},_u=e=>e.replace(/^Key/,``).replace(/^Arrow/,``).replace(`ShiftLeft`,`Shift`).replace(`ShiftRight`,`Shift`).replace(`Escape`,`Esc`).replace(`Backspace`,`Bksp`),vu=class{keys=structuredClone(gu);down=new Set;pad={};padAxes=[0,0];padPrev={};touch={sx:0,sy:0,spin:!1,roll:!1,flip:!1,pop:!1,stall:!1,on:!1};onAction=()=>{};lastDevice=`keys`;enabled=!0;constructor(){addEventListener(`keydown`,e=>{if(e.repeat){this.isBound(e.code)&&e.preventDefault();return}if(e.metaKey||e.ctrlKey||e.altKey)return;let t=e.target;if(t&&(t.tagName===`INPUT`||t.tagName===`TEXTAREA`))return;this.down.add(e.code),this.lastDevice=`keys`;let n=document.activeElement?.tagName===`BUTTON`&&(e.code===`Enter`||e.code===`Space`),r=e.code===`Enter`||e.code===`Space`;(this.isBound(e.code)||r)&&!n&&e.preventDefault();let i=this.keys;i.pause.includes(e.code)&&this.onAction(`pause`),i.kickout.includes(e.code)&&this.onAction(`kickout`),i.restart.includes(e.code)&&this.onAction(`restart`),(e.code===`Enter`||e.code===`Space`)&&this.onAction(`confirm`),(e.code===`Escape`||e.code===`Backspace`)&&this.onAction(`back`),i.use.includes(e.code)&&this.onAction(`use`),i.up.includes(e.code)&&this.onAction(`up`),i.down.includes(e.code)&&this.onAction(`down`),i.left.includes(e.code)&&this.onAction(`left`),i.right.includes(e.code)&&this.onAction(`right`)}),addEventListener(`keyup`,e=>this.down.delete(e.code)),addEventListener(`blur`,()=>this.down.clear())}isBound(e){for(let t in this.keys)if(this.keys[t].includes(e))return!0;return!1}held(e){for(let t of this.keys[e])if(this.down.has(t))return!0;return!1}poll(){let e=(navigator.getGamepads?.()??[]).find(e=>e&&e.connected&&e.mapping===`standard`)??null,t={};if(e){let n=t=>!!e.buttons[t]?.pressed||(e.buttons[t]?.value??0)>.4,r=e.axes[0]??0,i=e.axes[1]??0,a=.22,o=Math.abs(r)>a?r:0,s=Math.abs(i)>a?-i:0;n(14)&&(o=-1),n(15)&&(o=1),n(12)&&(s=1),n(13)&&(s=-1),this.padAxes=[o,s],t.pop=n(0),t.roll=n(1),t.spin=n(2),t.flip=n(3),t.stall=n(6)||n(7)||n(4)||n(5),t.pause=n(9),t.kickout=n(8),t.up=s>.6,t.down=s<-.6,t.left=o<-.6,t.right=o>.6,Object.values(t).some(Boolean)&&(this.lastDevice=`pad`);let c=(e,n)=>{t[e]&&!this.padPrev[e]&&this.onAction(n)};c(`pause`,`pause`),c(`kickout`,`kickout`),c(`pop`,`confirm`),c(`pop`,`use`),c(`roll`,`back`),c(`up`,`up`),c(`down`,`down`),c(`left`,`left`),c(`right`,`right`),c(`flip`,`restart`)}else this.padAxes=[0,0];this.pad=t,this.padPrev=t}running(){return this.held(`stall`)||!!this.pad.stall}stick(){let e=+!!this.held(`right`)-!!this.held(`left`),t=+!!this.held(`up`)-!!this.held(`down`);!e&&!t&&(e=this.padAxes[0],t=this.padAxes[1]),!e&&!t&&this.touch.on&&(e=this.touch.sx,t=this.touch.sy);let n=Math.hypot(e,t);return n>1&&(e/=n,t/=n),[e,t]}hush(){this.quiet=!0}quiet=!1;read(e,t){if(!this.enabled)return e.sx=e.sy=0,e.spin=e.roll=e.flip=e.pop=e.stall=!1,e;let[n,r]=this.stick(),i=this.touch,a=this.pad;return e.sx=n*t,e.sy=r,e.spin=this.held(`spin`)||!!a.spin||i.spin,e.roll=this.held(`roll`)||!!a.roll||i.roll,e.flip=this.held(`flip`)||!!a.flip||i.flip,e.pop=this.held(`pop`)||!!a.pop||i.pop,e.stall=this.held(`stall`)||!!a.stall||i.stall,this.quiet&&(e.spin||e.roll||e.flip||e.pop?e.spin=e.roll=e.flip=e.pop=!1:this.quiet=!1),e}label(e){return this.lastDevice===`pad`?{spin:`X`,roll:`B`,flip:`Y`,pop:`A`,stall:`RT`,kickout:`Back`,pause:`Start`}[e]??e:_u(this.keys[e][0])}};function Z(e,t,...n){let[r,...i]=e.split(`.`),[a,o]=r.split(`#`),s=document.createElement(a||`div`);if(o&&(s.id=o),i.length&&(s.className=i.join(` `)),t&&typeof t==`object`&&!(t instanceof Node)&&!Array.isArray(t))for(let e in t){let n=t[e];if(n!=null&&n!==!1){if(e.startsWith(`on`))s.addEventListener(e.slice(2),n);else if(e===`style`&&typeof n==`object`)Object.assign(s.style,n);else if(e===`html`)s.innerHTML=n;else if(e in s&&e!==`list`)try{s[e]=n}catch{s.setAttribute(e,n)}else s.setAttribute(e,n===!0?``:n)}}else n.unshift(t);let c=e=>{e!=null&&e!==!1&&(Array.isArray(e)?e.forEach(c):s.append(e instanceof Node?e:String(e)))};return n.forEach(c),s}var yu=e=>`#`+e.toString(16).padStart(6,`0`),bu=e=>`$`+Math.round(e).toLocaleString(`en-US`),xu={cutback:{id:`cutback`,name:`Cutback`,base:.75,tier:1,learn:!1,how:`Carve back toward the curl, then turn down the line again.`},snap:{id:`snap`,name:`Snap`,base:.6,tier:1,learn:!1,how:`Turn hard off the top of the wave.`},spin:{id:`spin`,name:`Spin 360`,base:.7,tier:1,learn:!1,how:`Press Spin on the face.`},rspin:{id:`rspin`,name:`Reverse Spin`,base:1,tier:2,learn:!0,how:`Hold toward the curl and press Spin on the face.`},air:{id:`air`,name:`Air`,base:.6,tier:1,learn:!1,how:`Hit the lip with speed.`},rollo:{id:`rollo`,name:`El Rollo`,base:1.6,tier:2,learn:!0,how:`Press Roll in the air. Best off a pitching lip.`},invert:{id:`invert`,name:`Invert`,base:1.5,tier:3,learn:!0,how:`Hold Stall in the air to turn the board to the sky. Let go before you land.`},airfwd:{id:`airfwd`,name:`Air Forward`,base:1.9,tier:3,learn:!0,how:`Press Spin in the air.`},airrev:{id:`airrev`,name:`Air Reverse`,base:2.3,tier:4,learn:!0,how:`Hold toward the curl and press Spin in the air.`},ars:{id:`ars`,name:`ARS`,base:3,tier:4,learn:!0,how:`Roll, then Spin, in one air.`},backflip:{id:`backflip`,name:`Backflip`,base:3.3,tier:5,learn:!0,how:`Press Flip in a big air off a steep lip.`},drollo:{id:`drollo`,name:`Double Rollo`,base:3.5,tier:5,learn:!0,how:`Two Rolls in one air.`},air720:{id:`air720`,name:`Air 720`,base:3.6,tier:5,learn:!0,how:`Two Spins in one air.`},tube:{id:`tube`,name:`Barrel`,base:1.3,tier:2,learn:!1,how:`Stall under the falling lip, then race out before it shuts.`},combo:{id:`combo`,name:`Combo`,base:1,tier:5,learn:!1,how:`Link air moves.`}},Su=Object.values(xu).filter(e=>e.learn),Cu=[`cutback`,`snap`,`spin`,`air`,`tube`,`combo`],wu=1/120,Tu=()=>({sx:0,sy:0,stall:!1,spin:!1,roll:!1,flip:!1,pop:!1}),Eu=(e=Object.keys(xu))=>({speed:1,turn:1,pop:1,hold:1,balance:1,moves:new Set(e)}),Du={roll:.62,spin:.58,flip:.92},Ou=15,ku=8.6,Au=.03,ju=3.1,Mu=class{wave;st;t=0;x=9;v=.86;V=4.5;th=-.75;mode=`ride`;endWhy=null;wipeWhy=null;s=Bl();events=[];log=[];raw=0;yaw=0;rollA=0;pitchA=0;lean=0;stalling=!1;invert=0;spinning=null;inTube=!1;tubeT=0;tubeDepth=0;foamT=0;inFoam=!1;airH=0;airVh=0;airVx=0;airT=0;airMax=0;airP=0;airPop=!1;cur=null;queued=null;done=[];invT=0;invDone=!1;wipeT=0;doneT=0;bestAir=0;dist=0;vSum=0;rideT=0;pocketT=0;maxV=0;airs=0;hurt=0;prev=Tu();popT=-9;slowT=0;counts=new Map;cb=null;fwd=!0;upT=-9;upV=0;lipT=-9;x0;constructor(e,t=Eu()){this.wave=e,this.st=t,this.x0=this.x,e.sample(this.x,0,this.s),this.events.push({k:`drop`})}get H(){return this.s.H}get sizeMult(){return X((this.wave.spec.H/2.2)**.55,.75,1.6)}has(e){return this.st.moves.has(e)}step(e){if(this.mode===`done`){this.t+=wu,this.doneT+=wu;return}let t=wu;this.t+=t;let n=this.prev,r=e.spin&&!n.spin,i=e.roll&&!n.roll,a=e.flip&&!n.flip;e.pop&&!n.pop&&(this.popT=this.t),this.mode===`ride`?this.rideStep(e,t,r):this.mode===`air`?this.airStep(e,t,r,i,a):this.mode===`wipe`&&(this.wipeT+=t,this.V*=1-2.5*t,this.x+=Math.min(this.V,this.s.peel)*t*.5,this.rollA+=9*t,this.yaw+=5*t,this.wipeT>1.7&&this.finish(`wipeout`)),this.prev={...e}}rideStep(e,t,n){let r=this.st,i=this.wave,a=i.sample(this.x,this.t,this.s),o=Math.hypot(e.sx,e.sy),s=this.th,c=r.turn*(2.5+2.6/(1+this.V/7));if(this.spinning&&(c*=.35),this.inFoam&&(c*=.6),o>.25){let n=Il(Math.atan2(e.sy,e.sx),this.th);Math.abs(n)>2.83&&(n=this.th>0?-Math.abs(n):Math.abs(n)),this.th=Ll(this.th+X(n,-c*t,c*t))}else{let e=this.inTube?X((Math.min(.46,Ul.roof(a)-.16)-this.v)*4,-.7,.7):this.v>.75?-.25:this.v<.3?.3:0;this.th=Ll(this.th+X(Il(e,this.th),-(this.inTube?2.2:.9)*t,(this.inTube?2.2:.9)*t))}let l=Il(this.th,s)/t;this.lean+=(X(l/3.2,-1,1)-this.lean)*Math.min(1,10*t);let u=Ul.slope(a,this.v),d=Math.sin(u),f=Math.sin(this.th),p=Math.cos(this.th);this.stalling=e.stall&&!this.spinning;let m=a.b>0&&a.b<1&&a.tube?Math.max(d,.85+.3*a.b):d,h=-9.2*d*f+r.speed*ku*m*(.55+.45*a.p)-Au/(.9+.1*r.speed)*this.V*this.V-.085*Math.abs(l)*this.V;this.stalling&&(h-=1.5*this.V),this.spinning&&(h-=.25*this.V),this.V<3.6&&(h+=3),this.V=Math.max(.5,this.V+h*t);let g=3*(1-X(this.V/6))+(this.v<0?5*Math.min(1,-this.v*5):0),_=this.V*p*t;if(this.x+=_,this.v+=(this.V*f+g)/a.S*t,this.dist=Math.max(this.dist,this.x-this.x0),this.rideT+=t,this.vSum+=this.V*t,a.p>.45&&(this.pocketT+=t),this.V>this.maxV&&(this.maxV=this.V),this.v<-.32&&(this.v=-.32,this.th<0&&(this.th*=1-6*t)),n&&!this.spinning){let t=e.sx<-.3;t&&!this.has(`rspin`)?this.events.push({k:`denied`,id:`rspin`}):this.spinning={ang:0,dir:t?-1:1,dur:.62/(.7+.3*r.turn),rev:t}}if(this.spinning){let e=this.spinning;e.ang+=Fl/e.dur*t,this.yaw=e.ang*e.dir,e.ang>=Fl&&(this.spinning=null,this.yaw=0,this.inFoam||this.award(e.rev?`rspin`:`spin`,X(.55+.5*a.p+this.V/40,.4,1.25)))}else this.yaw*=1-12*t;if(this.rollA*=1-10*t,this.pitchA*=1-10*t,this.invert*=1-10*t,this.fwd&&p<-.35?(this.fwd=!1,this.cb=this.V>5?{V:this.V,t:this.t}:null):!this.fwd&&p>.35&&(this.fwd=!0,this.cb&&this.t-this.cb.t<2.6&&!this.inFoam&&this.award(`cutback`,X(this.cb.V/11,.4,1.1)*(.65+.5*a.p)),this.cb=null),this.th>.5&&this.v>.66&&(this.upT=this.t,this.upV=this.V),this.th<-.5&&this.t-this.upT<.5&&this.v>.6&&this.t-this.lipT>.8&&this.upV>5.5&&(this.lipT=this.t,this.upT=-9,this.inFoam||this.award(`snap`,X(this.upV/10,.4,1.15)*(.6+.6*a.p))),this.v>=1){let e=this.V*f;if(e>ju&&a.b<.25){this.launch(e,p);return}this.v=1,this.th>0&&(e>1.5&&this.events.push({k:`lip`,hard:e}),this.th=p>=0?-.35:-Math.PI+.35,this.V*=.9)}if(a.b<=0)this.inTube&&this.tubeExit(!0),this.inFoam&&=!1,this.foamT=Math.max(0,this.foamT-t*1.5);else if(a.b<1&&a.tube){if(this.v>Ul.roof(a)+.04*r.hold){let e=this.V*f;if(e>2&&a.b<.6){this.launch(Math.max(e,3.6),p);return}if(i.spec.power>.3)return this.wipe(`lip`);this.enterFoam()}else if(a.b>.55&&this.v<.1){if(i.spec.power>.3)return this.wipe(`pit`);this.enterFoam()}else if(a.b>.35&&this.v>.1){this.inTube||(this.inTube=!0,this.tubeT=0,this.tubeDepth=0,this.events.push({k:`tubeIn`})),this.tubeT+=t,this.tubeDepth=Math.max(this.tubeDepth,a.b),this.foamT=0,this.inFoam=!1;let e=(.25+.9*a.b+.12*this.tubeT)*i.spec.power/r.hold;this.v+=(Math.sin(this.t*5.3+this.x*.4)+.7*Math.sin(this.t*8.9+1.3))*e*.42*t}else this.inTube&&this.tubeExit(!0),this.inFoam=!1}else{if(this.inTube){if(a.b>=1)return this.tubeExit(!1),this.wipe(`swallowed`);this.tubeExit(!0)}this.enterFoam(),this.foamT+=t*(this.v<.35?.35:1);let e=(this.v<.35?i.spec.peel*1.6:Math.min(a.peel,i.spec.peel*1.3)*1.06)+.5;this.V+=(e-this.V)*(this.V>e?2.2:3)*t,this.v>.28&&(this.v-=1.3*t);let n=i.spec.power<.35;if(this.foamT>(n?3.2:Ml(2.3,.45,i.spec.power))*(.75+.25*r.hold))return n?this.finish(`faded`):this.wipe(`foam`)}if(this.x>i.len+18)return this.finish(`complete`);if(this.V<2.9&&this.v>.8||a.until>11){if(this.slowT+=t,this.slowT>.9)return this.finish(`faded`)}else this.slowT=Math.max(0,this.slowT-t)}enterFoam(){this.inFoam||(this.inFoam=!0,this.events.push({k:`foam`}))}tubeExit(e){this.inTube=!1;let t=this.tubeT;if(this.events.push({k:`tubeOut`,t,made:e}),t<.3)return;let n=3.1*(1-Math.exp(-t/2.1))*(.55+.9*this.tubeDepth)*(e?1:.3);this.award(`tube`,n,(e?``:`no exit, `)+t.toFixed(1)+`s`,t<.7?`Cover-up`:t>2.2?`Deep Barrel`:`Barrel`)}launch(e,t){let n=this.s,r=this.st,i=this.wave.spec.power,a=this.t-this.popT<.2,o=(e*.8*(.5+.5*n.p)+3.3*n.p*(.55+.6*i))*r.pop*X(.62+.17*this.wave.spec.H,.8,1.25)+2.4*Math.min(1,n.bump*2.2);a&&(o*=1.2),this.mode=`air`,this.airH=0,this.airVh=o,this.airVx=t>=0?Math.max(t*this.V*.9,Math.min(n.peel,this.wave.spec.peel*1.3)*(.8+.3*n.p)):Math.min(t,-.3)*this.V*.9,this.airT=0,this.airMax=0,this.airP=n.p,this.airPop=a,this.cur=null,this.queued=null,this.done=[],this.invT=0,this.invDone=!1,this.spinning=null,this.yaw=0,this.inFoam=!1,this.airs++,this.events.push({k:`launch`,vh:o,p:n.p,pop:a})}canStart(e,t){let n=this.done.filter(e=>e.id===`roll`).length,r=this.done.filter(e=>e.id===`spin`).length;if(e===`roll`){if(!this.has(`rollo`))return`rollo`;if(n>=1&&!this.has(`drollo`))return`drollo`;if(r>=1&&!this.has(`ars`))return`ars`}if(e===`spin`){if(n>=1)return this.has(`ars`)?null:`ars`;if(r>=1&&!this.has(`air720`))return`air720`;if(t<0&&!this.has(`airrev`))return`airrev`;if(t>0&&!this.has(`airfwd`))return`airfwd`}return e===`flip`&&!this.has(`backflip`)?`backflip`:null}airStep(e,t,n,r,i){this.airT+=t,this.airH+=this.airVh*t,this.airVh-=Ou*t,this.x+=this.airVx*t,this.airH>this.airMax&&(this.airMax=this.airH,this.airH>this.bestAir&&(this.bestAir=this.airH)),!this.airPop&&this.airT<.1&&this.t-this.popT<.05&&(this.airPop=!0,this.airVh*=1.12,this.events.push({k:`launch`,vh:this.airVh,p:this.airP,pop:!0}));let a=r?`roll`:n?`spin`:i?`flip`:null;if(a){let t=a===`spin`&&e.sx<-.3?-1:1,n=this.canStart(a,t);n?this.events.push({k:`denied`,id:n}):this.cur?this.queued={id:a,dir:t}:this.startTrick(a,t)}if(this.cur){let e=this.cur;e.ang+=Fl/(Du[e.id]/(.8+.2*this.st.balance))*t;let n=Math.min(e.ang,Fl)*e.dir;if(e.id===`roll`?this.rollA=n:e.id===`spin`?this.yaw=n:this.pitchA=n,e.ang>=Fl&&(this.done.push({id:e.id,dir:e.dir}),this.cur=null,this.rollA=this.yaw=this.pitchA=0,this.queued)){let e=this.queued;this.queued=null,this.canStart(e.id,e.dir)||this.startTrick(e.id,e.dir)}}else e.stall&&this.has(`invert`)&&!this.invDone?(this.invT+=t,this.invert=Math.min(1,this.invert+7*t),this.invT>.02&&this.invT-t<=.02&&this.events.push({k:`trick`,id:`invert`})):(this.invT>.28?this.invDone=!0:e.stall||(this.invT=0),this.invert=Math.max(0,this.invert-7*t));this.airH<=0&&this.airVh<0&&this.land()}startTrick(e,t){this.cur={id:e,ang:0,dir:t},this.invert=0,this.invT>.28&&(this.invDone=!0),this.events.push({k:`trick`,id:e})}land(){let e=this.wave.sample(this.x,this.t,this.s),t=this.st.balance,n=1,r=!1;if(this.cur){let e=this.cur.ang/Fl;if(e<.78-.06*(t-1)*5)return this.mode=`ride`,this.wipe(`landing`);e<.93&&(r=!0,n*=.55),this.done.push({id:this.cur.id,dir:this.cur.dir}),this.cur=null}if(this.invert>.55)return this.mode=`ride`,this.wipe(`landing`);this.invT>.28&&(this.invDone=!0);let i=e.b>0;this.mode=`ride`,this.v=i?.3:.8;let a=2.5+Math.abs(this.airVh)*.45;this.V=Math.max(5,Math.hypot(this.airVx,a))*(r?.7:1),this.th=Math.atan2(-a,this.airVx),this.rollA=this.yaw=this.pitchA=0,this.invert=0,this.fwd=this.airVx>=0,this.upT=-9,this.lipT=this.t,i&&e.b>=1&&this.wave.spec.power>.75&&this.airMax>1.2&&(n*=.8),i&&(this.foamT=0,this.enterFoam());let o=this.done.filter(e=>e.id===`roll`).length,s=this.done.filter(e=>e.id===`spin`&&e.dir>0).length,c=this.done.filter(e=>e.id===`spin`&&e.dir<0).length,l=s+c,u=this.done.filter(e=>e.id===`flip`).length,d=+!!this.invDone,f=`air`,p=``,m=0,h=o+l+u+d;if(!(h===0&&this.airMax<.5)){if(h===0)f=`air`,m=xu.air.base*X(.5+this.airMax/2.2,.5,1.6),p=this.airMax>2.4?`Big Air`:`Air`;else if(o===1&&h===1)f=`rollo`;else if(o===2&&h===2)f=`drollo`;else if(o===1&&l===1&&h===2)f=`ars`;else if(l===1&&h===1)f=c?`airrev`:`airfwd`;else if(l===2&&h===2)f=`air720`;else if(u===1&&h===1)f=`backflip`;else if(d===1&&h===1)f=`invert`;else{f=`combo`;let e=[];d&&(e.push(`Invert`),m+=xu.invert.base),u&&(e.push(u>1?`Double Backflip`:`Backflip`),m+=xu.backflip.base*u),o&&(e.push(o>1?(o>2?`Triple`:`Double`)+` Rollo`:`Rollo`),m+=xu.rollo.base*o*1.05),l&&(e.push(l>1?`Air `+l*360:c?`Air Reverse`:`Air Forward`),m+=xu.airfwd.base*l),p=e.join(` to `),m*=1.2}m||=xu[f].base,p||=xu[f].name,n*=(.5+.75*this.airP)*X(.8+this.airMax/6,.8,1.35)*(i&&o===0?.85:1),this.events.push({k:`land`,clean:!r,foam:i}),this.award(f,n,r?`sketchy landing`:this.airP>.75?`critical section`:void 0,p,m)}}award(e,t,n,r=xu[e].name,i=xu[e].base){let a=e===`combo`?r:e,o=this.counts.get(a)??0;this.counts.set(a,o+1);let s=[1,.6,.35,.2,.1,.05][Math.min(o,5)],c=i*t*s*this.sizeMult;o>=1&&!n&&(n=`repeat`),this.raw+=c;let l={id:e,name:r,pts:c,q:t,t:this.t,note:n};this.log.push(l),this.events.push({k:`move`,...l})}wipe(e){this.inTube&&this.tubeExit(!1),this.mode=`wipe`,this.wipeT=0,this.wipeWhy=e,this.cur=null,this.spinning=null,this.inFoam=!0;let t=this.wave.spec;this.hurt=t.reef*(.4+.6*t.power)*(e===`landing`?.7:1),this.events.push({k:`wipe`,why:e})}kickOut(){this.mode===`ride`&&!this.inFoam&&!this.inTube&&this.finish(`kickout`)}finish(e){this.mode!==`done`&&(this.inTube&&this.tubeExit(!1),this.mode=`done`,this.endWhy=e,this.events.push({k:`end`,why:e}))}get airTimeLeft(){if(this.mode!==`air`)return 0;let e=this.airVh*this.airVh+30*this.airH;return(this.airVh+Math.sqrt(Math.max(0,e)))/Ou}},Nu=[1,1,.8,.6,.4,.25,.15,.1];function Pu(e){let t=e.map(e=>e.pts).sort((e,t)=>t-e),n=0;for(let e=0;e<t.length;e++)n+=t[e]*(Nu[e]??.05);return n}function Fu(e){let t=e.wave.spec,n=e.rideT>0?e.vSum/e.rideT:0,r=(.5*X(e.dist/t.len)+.5*X((n-5)/6)+.45*X(e.pocketT/Math.max(4,e.rideT)))*e.sizeMult;return Lu(Pu(e.log)+r,Ru(e))}var Iu=8.5,Lu=(e,t=1)=>Math.min(10,10.4*(1-Math.exp(-Math.max(0,e)/(Iu*t)))),Ru=e=>e.sizeMult*(1+.55*X((e.wave.spec.hollow-.3)/.6));function zu(e,t=1){let n=e.wave.spec,r=e.rideT>0?e.vSum/e.rideT:0,i=e.endWhy!==`wipeout`,a=(.5*X(e.dist/n.len)+.5*X((r-5)/6)+.45*X(e.pocketT/Math.max(4,e.rideT)))*e.sizeMult*(i?1:.45),o=Pu(e.log)+a,s=Lu(o,Ru(e)),c=t*0x9e3779b1>>>0,l=[];for(let e=0;e<5;e++){c=Math.imul(c^c>>>13,0x4bf19f61)+e*7919>>>0;let t=((c&1023)/1023+(c>>>10&1023)/1023-1)*.45;l.push(X(Math.round((s+t)*10)/10,.1,10))}let u=[...l].sort((e,t)=>e-t),d=Math.round((u[1]+u[2]+u[3])/3*100)/100,f=e.log.reduce((e,t)=>!e||t.pts>e.pts?t:e,null),p=[],m=new Set(e.log.map(e=>e.name)).size;return i||p.push(`Did not finish the wave`),f&&p.push(`Best move: `+f.name),m>=4?p.push(`Good variety`):e.log.length>=3&&m<=2&&p.push(`Repeated moves score less`),e.pocketT/Math.max(1,e.rideT)>.5?p.push(`Stayed in the critical section`):e.rideT>6&&e.pocketT/e.rideT<.2&&p.push(`Too far out on the shoulder`),e.log.length===0&&i&&p.push(`No scoring moves`),{score:d,judges:l,raw:o,flow:a,moves:e.log,why:e.endWhy??`complete`,best:f,lines:p}}var Bu={foam:`Caught by the whitewater`,lip:`Hit by the lip`,swallowed:`Swallowed by the barrel`,landing:`Missed the landing`,pit:`Landed in the pit`},Vu=class{ctl;el=Z(`div.hud`);score=Z(`b`,`0.0`);list=Z(`ol.hud-moves`);call=Z(`div.hud-call`);speed=Z(`i`);speedN=Z(`span`,`0`);tag=Z(`div.hud-tag`);hint=Z(`div.hud-hint`);state=Z(`div.hud-state`);strip=Z(`canvas.hud-strip`,{width:560,height:44});air=Z(`div.hud-air`,Z(`i`));box=Z(`div.hud-box`);callT=0;hintT=0;hintKey=``;shown=-1;seen=new Set;coach=!0;airBar;constructor(e){this.ctl=e,this.airBar=this.air.firstChild,this.el.append(Z(`div.hud-tl`,this.tag,this.box),Z(`div.hud-tr`,Z(`div.hud-score`,Z(`span`,`Wave`),this.score),this.list),this.call,this.state,this.air,Z(`div.hud-bl`,Z(`div.hud-speed`,this.speed),Z(`div.hud-speedn`,this.speedN,Z(`small`,`km/h`))),Z(`div.hud-bc`,this.hint,this.strip))}reset(e,t){this.tag.textContent=e,this.box.replaceChildren(),t&&this.box.append(t),this.list.replaceChildren(),this.call.className=`hud-call`,this.call.replaceChildren(),this.score.textContent=`0.0`,this.shown=-1,this.hint.textContent=``,this.hint.classList.remove(`on`),this.hintKey=``,this.state.textContent=``,this.state.className=`hud-state`}setBox(e){this.box.replaceChildren(e)}say(e,t,n=3.5,r=!0){!this.coach&&r||r&&this.seen.has(e)||this.hintKey!==e&&(this.seen.add(e),this.hintKey=e,this.hint.textContent=t,this.hint.classList.add(`on`),this.hintT=n)}pop(e,t,n){let r=this.call;r.replaceChildren(Z(`b`,e)),t&&r.append(Z(`span`,t)),r.className=`hud-call`,r.offsetWidth,r.className=`hud-call on `+n,this.callT=1.9}event(e,t){if(e.k===`move`){let t=e.pts>2.4?`huge`:e.pts>1.2?`big`:``;for(this.pop(e.name,`+`+e.pts.toFixed(1)+(e.note?` · `+e.note:``),t),this.list.prepend(Z(`li`,Z(`span`,e.name),Z(`b`,e.pts.toFixed(1))));this.list.children.length>6;)this.list.lastChild.remove()}else e.k===`wipe`?this.pop(`Wipeout`,Bu[e.why]??``,`bad`):e.k===`denied`?this.say(`deny-`+e.id,xu[e.id].name+` is not learned yet. Train it with the coach.`,3,!1):e.k===`launch`&&e.pop?this.pop(`Pop!`,``,`mini`):e.k===`end`&&e.why===`faded`?this.pop(`Wave lost`,`Stay near the curl to keep speed`,`bad`):e.k===`tubeOut`&&!e.made&&e.t}update(e,t){let n=Math.round(Fu(e)*10);n!==this.shown&&(this.shown=n,this.score.textContent=(n/10).toFixed(1)),this.speed.style.transform=`scaleX(${X(e.V/14).toFixed(3)})`,this.speedN.textContent=String(Math.round(e.V*3.6)),this.callT>0&&(this.callT-=t,this.callT<=0&&this.call.classList.remove(`on`)),this.hintT>0&&(this.hintT-=t,this.hintT<=0&&(this.hint.classList.remove(`on`),this.hintKey=``));let r=``,i=`hud-state`;e.inTube?(r=`Barrel `+e.tubeT.toFixed(1)+`s`,i+=` tube on`):e.mode===`air`?(r=e.cur?{roll:`Roll`,spin:`Spin`,flip:`Flip`}[e.cur.id]:e.invert>.3?`Invert`:``,i+=` on`):e.inFoam&&e.mode===`ride`?(r=`In the foam`,i+=` warn on`):e.stalling&&(r=`Stall`,i+=` on`),this.state.textContent!==r&&(this.state.textContent=r),this.state.className!==i&&(this.state.className=i);let a=e.mode===`air`;if(this.air.classList.toggle(`on`,a),a){let t=e.airTimeLeft,n=e.airT+t;this.airBar.style.transform=`scaleX(${X(t/Math.max(.1,n)).toFixed(3)})`,this.air.classList.toggle(`risk`,!!e.cur&&(1-e.cur.ang/6.283)*.62>t)}this.drawStrip(e),this.coach&&this.coaching(e)}coaching(e){let t=this.ctl,n=e.s,r=t.lastDevice===`touch`||t.lastDevice!==`pad`&&matchMedia(`(pointer: coarse)`).matches,i=e=>r?e[0].toUpperCase()+e.slice(1):t.label(e);e.t<.4?this.say(`steer`,r?`Drag the left stick to steer across the wave.`:`Steer with the arrow keys or WASD. Point where you want to go on the wave.`,4.5):e.t>5&&e.mode===`ride`&&n.until>3.2?this.say(`cut`,`The wave is weak out here. Turn back toward the white water to find speed.`,4):e.t>7&&e.airs===0&&e.mode===`ride`&&n.p>.4?this.say(`air`,`Drop to the bottom, then steer up and hit the lip to launch. Tap `+i(`pop`)+` as you leave for extra height.`,5):e.mode===`air`&&e.airs===1&&e.st.moves.has(`rollo`)?this.say(`roll`,`In the air: `+i(`roll`)+` rolls, `+i(`spin`)+` spins. Finish before you land.`,4):e.t>12&&e.mode===`ride`&&!e.log.some(e=>e.id===`spin`)?this.say(`spin`,`Press `+i(`spin`)+` on the face for a spin.`,4):n.tube&&n.until<1&&n.until>0&&e.mode===`ride`?this.say(`tube`,`This section is hollow. Hold `+i(`stall`)+` to slow down and let the lip cover you, then race out.`,5):e.inFoam&&e.mode===`ride`&&this.say(`foam`,`Steer down and forward to get out of the foam.`,3)}drawStrip(e){let t=this.strip,n=t.getContext(`2d`),r=t.width,i=t.height,a=e.wave,o=e.x-26,s=e.x+84,c=e=>(e-o)/(s-o)*r,l=a.curl(e.t);n.clearRect(0,0,r,i);for(let e of a.sections){let t=Math.max(o,e.x),r=Math.min(s,e.x+e.len);r<=t||(n.fillStyle=e.kind===`bowl`?`#7fe6c8`:e.kind===`racy`?`#ffc93c`:e.kind===`close`?`#ff5a3c`:`rgba(255,255,255,.28)`,n.fillRect(c(t),26,c(r)-c(t)-1,8))}a.len<s&&(n.fillStyle=`rgba(255,255,255,.75)`,n.fillRect(c(a.len),20,2,18)),n.fillStyle=`#fff`;for(let t of a.peaks){let r=t.x0-t.v*e.t;if(r>o&&r<s){let e=c(r);n.beginPath(),n.moveTo(e-7,24),n.lineTo(e,10),n.lineTo(e+7,24),n.fill()}}let u=X(c(l),0,r);n.fillStyle=`rgba(255,255,255,.92)`,n.fillRect(0,22,u,16);let d=n.createLinearGradient(u,0,u+70,0);d.addColorStop(0,`rgba(127,230,200,.9)`),d.addColorStop(1,`rgba(127,230,200,0)`),n.fillStyle=d,n.fillRect(u,22,70,16);let f=c(e.x);n.fillStyle=`#0c2233`,n.beginPath(),n.arc(f,30,8,0,6.3),n.fill(),n.fillStyle=`#ffc93c`,n.beginPath(),n.arc(f,30,5.5,0,6.3),n.fill()}},Hu=class{ctl;el=Z(`div.touch`);knob=Z(`div.t-knob`,Z(`i`));id=-1;ox=0;oy=0;constructor(e,t){this.ctl=e;let n=Z(`div.t-stick`,this.knob),r=e.touch,i=(t,n,i=``)=>{let a=Z(`button`+i,t),o=t=>i=>{i.preventDefault(),r[n]=t,a.classList.toggle(`on`,t),e.lastDevice=`touch`};return a.addEventListener(`pointerdown`,o(!0)),a.addEventListener(`pointerup`,o(!1)),a.addEventListener(`pointercancel`,o(!1)),a.addEventListener(`pointerleave`,o(!1)),a};this.el.append(n,Z(`div.t-btns`,i(`Spin`,`spin`),i(`Roll`,`roll`),i(`Flip`,`flip`),i(`Stall`,`stall`),i(`Pop`,`pop`),Z(`button`,{onpointerdown:e=>{e.preventDefault(),t(`kickout`)}},`Exit`)),Z(`button.t-pause`,{onpointerdown:e=>{e.preventDefault(),t(`pause`)}},`II`)),n.addEventListener(`pointerdown`,t=>{if(this.id>=0)return;this.id=t.pointerId,n.setPointerCapture(t.pointerId),this.ox=t.clientX,this.oy=t.clientY;let i=n.getBoundingClientRect();this.knob.style.display=`block`,this.knob.style.left=t.clientX-i.left+`px`,this.knob.style.top=t.clientY-i.top+`px`,r.on=!0,r.sx=r.sy=0,e.lastDevice=`touch`}),n.addEventListener(`pointermove`,e=>{if(e.pointerId!==this.id)return;let t=(e.clientX-this.ox)/52,n=(e.clientY-this.oy)/52,i=Math.hypot(t,n);i>1&&(t/=i,n/=i),r.sx=t,r.sy=-n,this.knob.firstChild.style.transform=`translate(${t*52}px,${n*52}px)`});let a=e=>{e.pointerId===this.id&&(this.id=-1,r.on=!1,r.sx=r.sy=0,this.knob.style.display=`none`,this.knob.firstChild.style.transform=``)};n.addEventListener(`pointerup`,a),n.addEventListener(`pointercancel`,a)}show(e){this.el.classList.remove(`walk`),this.el.classList.toggle(`on`,e&&matchMedia(`(pointer: coarse)`).matches)}walk(e){let t=e&&matchMedia(`(pointer: coarse)`).matches;this.el.classList.toggle(`on`,t),this.el.classList.toggle(`walk`,t)}},Uu=[{id:`drollo`,t:1.36,seq:[`roll`,`roll`],worth:3.5},{id:`air720`,t:1.3,seq:[`spin`,`spin`],worth:3.6},{id:`ars`,t:1.32,seq:[`roll`,`spin`],worth:3},{id:`backflip`,t:1.02,seq:[`flip`],worth:3.3},{id:`airrev`,t:.68,seq:[`rspin`],worth:2.3},{id:`airfwd`,t:.68,seq:[`spin`],worth:1.9},{id:`rollo`,t:.72,seq:[`roll`],worth:1.6},{id:`invert`,t:.62,seq:[`invert`],worth:1.5}],Wu=class{ride;skill;plan=`drop`;r;next=1.2;gap=0;seq=[];inAir=!1;holdInv=0;tubeOut=!1;inp=Tu();constructor(e,t=.7,n=1){this.ride=e,this.skill=t,this.r=new Rl(n)}step(){let e=this.ride,t=e.s,n=this.inp,r=this.skill;if(n.spin=n.roll=n.flip=n.pop=!1,n.stall=!1,n.sx=1,n.sy=0,e.mode===`air`){if(!this.inAir){this.inAir=!0,this.seq=[],this.holdInv=0;let t=e.airTimeLeft,n=new Set(e.log.map(e=>e.id)),i=.12-.1*r+(this.r.next()-.5)*.3*(1-r),a=Uu.filter(n=>e.st.moves.has(n.id)&&n.t+i<t);a.sort((e,t)=>t.worth*(n.has(t.id)?.4:1)-e.worth*(n.has(e.id)?.4:1)),a.length&&this.r.next()<.35+.65*r&&(this.seq=[...a[Math.min(a.length-1,this.r.next()<r?0:1)].seq])}if(this.holdInv>0)this.holdInv-=1/120,n.stall=!0;else if(this.seq.length&&!e.cur&&!e.queued&&this.gap<=0){let e=this.seq.shift();e===`roll`?n.roll=!0:e===`spin`?n.spin=!0:e===`rspin`?(n.spin=!0,n.sx=-1):e===`flip`?n.flip=!0:this.holdInv=.36,this.gap=4}return this.gap--,n}if(this.inAir=!1,e.mode!==`ride`)return n;let i=t.until,a=e.t;if(this.plan===`drop`)return n.sx=.7,n.sy=-.7,(e.v<.35||a>1.2)&&(this.plan=`trim`),n;if(e.inFoam)return n.sx=1,n.sy=e.v>.3?-.8:0,this.plan=`trim`,n;if(e.inTube||t.tube&&i<.45&&this.plan!==`climb`&&this.plan!==`cut`){this.plan!==`tube`&&(this.plan=`tube`,this.tubeOut=!1);let a=.42+.3*r;(t.b>a||e.tubeT>.5+2.2*r)&&(this.tubeOut=!0),n.stall=!this.tubeOut&&e.V>t.peel*.72;let o=Math.min(.46,Ul.roof(t)-.17);return n.sy=Math.max(-1,Math.min(1,(o-e.v)*6-Math.sin(e.th)*.9)),n.sx=1,t.b<=0&&i>.6&&(this.plan=`trim`),n}return this.plan===`tube`&&(this.plan=`trim`,this.next=a+.4),this.plan===`cut`?(n.sx=-1,n.sy=e.v>.6?-.4:.25,i<1.3+(1-r)&&(this.plan=`trim`,this.next=a+.6),n):this.plan===`climb`?(n.sx=.42,n.sy=1,e.v>.93&&(n.pop=this.r.next()<r),(e.V<4.5||i<.15||a>this.next+2.2)&&(this.plan=`trim`,this.next=a+.5),n):(n.sx=1,n.sy=Math.max(-1,Math.min(1,(.55-e.v)*3-Math.sin(e.th)*.8)),a>this.next&&(i>2.6+(1-r)*1.5?this.plan=`cut`:i<2.2&&i>.5&&e.V>7.5&&this.r.next()<.3+r*.5?(this.plan=`climb`,this.next=a):this.r.next()<.2*r&&!e.spinning&&i>.8?(n.spin=!0,e.st.moves.has(`rspin`)&&this.r.next()<.5&&(n.sx=-1),this.next=a+1.2):this.next=a+.3+(1-r)*.5),n)}},Gu=(e,t,n,r,i,a,o,s,c)=>({kind:e,H:t,len:n,peel:r,hollow:i,power:a,racy:o,wedge:s,reef:c}),Ku=[{id:`home`,name:`Sandy Lane`,place:`Home break`,blurb:`A friendly beach break. Soft walls, room for mistakes.`,tip:`Carve back to the curl when the wave goes flat.`,dir:1,look:`gold`,water:`cool`,wave:Gu(`beach`,1.5,240,7,.2,.2,.25,0,0)},{id:`sintra`,name:`Praia Grande`,place:`Sintra, Portugal`,blurb:`Punchy Atlantic beach break. Sections close fast.`,tip:`Hit closing sections instead of running from them.`,dir:-1,look:`cold`,water:`cold`,wave:Gu(`beach`,1.9,250,7.8,.38,.4,.6,.15,0)},{id:`itacoa`,name:`Itacoatiara`,place:`Niterói, Brazil`,blurb:`Heavy, wedging beach peaks that throw you skyward.`,tip:`Meet the side-wave peak at the lip for the biggest airs.`,dir:1,look:`emerald`,water:`warm`,wave:Gu(`wedge`,2.2,210,8,.5,.6,.45,.8,0)},{id:`wedge`,name:`The Wedge`,place:`California, USA`,blurb:`A jetty wedge: short, steep and enormous at the peak.`,tip:`One huge move, then get out before the shorebreak.`,dir:-1,look:`dusk`,water:`cool`,wave:Gu(`shore`,2.9,125,8.4,.62,.8,.5,1,0)},{id:`arica`,name:`El Gringo`,place:`Arica, Chile`,blurb:`A shallow reef peak over urchin-covered rock.`,tip:`Wipe out here and the reef takes its share.`,dir:1,look:`dawn`,water:`cold`,wave:Gu(`reef`,2.5,260,8.6,.66,.75,.4,.1,.8)},{id:`fronton`,name:`El Frontón`,place:`Gran Canaria`,blurb:`A lava slab below the cliff. Very fast, very square.`,tip:`Launch as the lip starts to pitch, not after.`,dir:-1,look:`lava`,water:`cool`,wave:Gu(`slab`,3,180,9.6,.8,.9,.55,.4,.9)},{id:`chopes`,name:`Teahupoʻo`,place:`Tahiti`,blurb:`The heaviest barrel on tour. Thick lip, dry reef.`,tip:`Stall deep, hold your line, and race out.`,dir:-1,look:`tropic`,water:`warm`,wave:Gu(`slab`,3.4,220,9,.95,1,.25,0,1)},{id:`pipe`,name:`Pipeline`,place:`Oʻahu, Hawaiʻi`,blurb:`The final. Perfect, powerful and judged hard.`,tip:`Barrel first, then finish with your best air.`,dir:-1,look:`storm`,water:`warm`,wave:Gu(`reef`,3.7,280,9.2,.88,.95,.35,.15,.85)}],qu=[`speed`,`turn`,`pop`,`hold`,`balance`],Ju=[{id:`tern`,name:`Tern`,blurb:`A used starter board. Forgiving, a bit slow.`,price:0,core:`PE`,tail:`crescent`,speed:.94,turn:.96,pop:.92,hold:.97,deck:0xffd23f,slick:1710626,rail:0xff5a3c},{id:`saltbox`,name:`Saltbox`,blurb:`Soft core and a crescent tail. Likes cold water and steep faces.`,price:450,core:`PE`,tail:`crescent`,speed:.98,turn:1,pop:.95,hold:1.04,deck:3108767,slick:0xf2efe6,rail:1454666},{id:`kestrel`,name:`Kestrel`,blurb:`Stiff core and a bat tail. Loose, with plenty of pop.`,price:900,core:`PP`,tail:`bat`,speed:1.01,turn:1.01,pop:1.05,hold:.94,deck:0xe8542f,slick:2106412,rail:0xffe3a1},{id:`slate`,name:`Slate`,blurb:`The fastest board here. Built to hold a line in heavy barrels.`,price:1600,core:`PP`,tail:`crescent`,speed:1.07,turn:.98,pop:.99,hold:1.08,deck:3817291,slick:0x9fe0d0,rail:1119e3},{id:`magpie`,name:`Magpie`,blurb:`A light air board. Big pop and quick turns, less grip.`,price:2500,core:`NRG`,tail:`bat`,speed:1,turn:1.07,pop:1.1,hold:.95,deck:0xf4f4ef,slick:1316380,rail:4156376},{id:`meridian`,name:`Meridian Pro`,blurb:`An all-round tour board. Good at everything, not the best at any one thing.`,price:3900,core:`NRG`,tail:`crescent`,speed:1.03,turn:1.04,pop:1.05,hold:1.05,deck:1222036,slick:0xffc53d,rail:736064}],Yu=`tern`,Xu=e=>Ju.find(t=>t.id===e)??Ju[0],Zu=[{id:`stringers`,name:`Stringers`,blurb:`Carbon rods. More speed and pop.`,prices:[250,480],per:{speed:.012,pop:.02}},{id:`slick`,name:`Surlyn slick`,blurb:`A harder, faster bottom skin.`,prices:[220],per:{speed:.02}},{id:`channels`,name:`Channels`,blurb:`Grooves near the tail. More grip on steep faces.`,prices:[280],per:{hold:.035}},{id:`contours`,name:`Deck contours`,blurb:`Shaped elbow and hand rests. Easier to turn.`,prices:[260],per:{turn:.03}}],Qu=e=>Zu.find(t=>t.id===e)??Zu[0],$u=()=>({stringers:0,slick:0,channels:0,contours:0}),ed=[{name:`Club fins`,blurb:`Old rubber fins. They work.`,price:0,speed:0,turn:0},{name:`Channel fins`,blurb:`Stiffer blades. A bit more drive.`,price:180,speed:.012,turn:.005},{name:`Race fins`,blurb:`Long, stiff blades. The most drive.`,price:520,speed:.024,turn:.01}],td={PE:{warm:{speed:-.04,pop:-.02},cold:{turn:.015}},PP:{cold:{turn:-.05,pop:-.02},warm:{speed:.01}},NRG:{}};function nd(e,t){return e===`PE`&&t===`warm`?`PE goes soft in warm water. You lose some speed.`:e===`PP`&&t===`cold`?`PP goes stiff in cold water. It turns less easily.`:``}var rd=[.85,1.3];function id(e,t,n,r){let i=Xu(e),a=ed[n]??ed[0],o=r?td[i.core][r.water]??{}:{},s={speed:i.speed+a.speed,turn:i.turn+a.turn,pop:i.pop,hold:i.hold,balance:1};for(let e of qu){s[e]+=o[e]??0;for(let n of Zu)s[e]+=(n.per[e]??0)*t[n.id]}return s}var ad=(e,t)=>{let n=e=>X(e,rd[0],rd[1]);return{speed:n(e.speed),turn:n(e.turn),pop:n(e.pop),hold:n(e.hold),balance:n(e.balance),moves:t}},od=[{id:`moana`,name:`Keoni Moana`,country:`US`,rating:.97,style:`Sits deep in the barrel and waits for the big sets.`,fit:{reef:1,slab:.6,beach:-.4}},{id:`arrieta`,name:`Nuno Arrieta`,country:`ES`,rating:.94,style:`Launches early off square lips.`,fit:{slab:1,beach:-.2}},{id:`teriitua`,name:`Manu Teriitua`,country:`PF`,rating:.9,style:`Calm in heavy water. Rarely falls.`,fit:{slab:.9,reef:.5,wedge:-.5}},{id:`caldas`,name:`Rafa Caldas`,country:`BR`,rating:.88,style:`Huge rolls off side waves.`,fit:{wedge:1,shore:.5,reef:-.3}},{id:`vanwyk`,name:`Dirk van Wyk`,country:`ZA`,rating:.84,style:`Fast lines and big forwards.`,fit:{reef:.5,beach:.3}},{id:`penrose`,name:`Jack Penrose`,country:`AU`,rating:.81,style:`Links two airs on one wave whenever he can.`,fit:{slab:.5,shore:.3}},{id:`quispe`,name:`Mateo Quispe`,country:`CL`,rating:.77,style:`Grew up over shallow rock. Never backs off.`,fit:{reef:.8,beach:-.3}},{id:`loureiro`,name:`Tiago Loureiro`,country:`PT`,rating:.74,style:`Attacks closing sections.`,fit:{beach:.9,slab:-.4}},{id:`hale`,name:`Cody Hale`,country:`US`,rating:.7,style:`One big move, every wave.`,fit:{shore:1,wedge:.7,reef:-.4}},{id:`maillard`,name:`Yann Maillard`,country:`RE`,rating:.67,style:`Smooth reverse spins and long rides.`,fit:{reef:.4}},{id:`kuroda`,name:`Ren Kuroda`,country:`JP`,rating:.63,style:`Precise and tidy. Picks waves well.`,fit:{beach:.4,slab:-.2}},{id:`santana`,name:`Airam Santana`,country:`ES`,rating:.6,style:`Slab specialist who struggles in small surf.`,fit:{slab:1,beach:-.7}},{id:`oconnell`,name:`Finn O'Connell`,country:`IE`,rating:.56,style:`Happy in cold water and bad weather.`,fit:{slab:.4,beach:.3,wedge:-.3}},{id:`barreto`,name:`Caio Barreto`,country:`BR`,rating:.53,style:`Goes for everything. Lands about half.`,fit:{wedge:.8}},{id:`ngata`,name:`Wiremu Ngata`,country:`NZ`,rating:.49,style:`Powerful carves, few airs.`,fit:{point:.8,reef:.2,shore:-.4}},{id:`leclerc`,name:`Hugo Leclerc`,country:`FR`,rating:.45,style:`Quick spins on small, fast waves.`,fit:{beach:.7,slab:-.6}},{id:`botha`,name:`Ruan Botha`,country:`ZA`,rating:.41,style:`New on tour. Strong but patchy.`,fit:{shore:.5}},{id:`salazar`,name:`Diego Salazar`,country:`PE`,rating:.37,style:`Long rides, safe choices.`,fit:{point:.7,reef:.3}},{id:`whitlock`,name:`Sam Whitlock`,country:`GB`,rating:.33,style:`Works hard on poor waves.`,fit:{beach:.6,slab:-.7}},{id:`fontana`,name:`Luca Fontana`,country:`IT`,rating:.3,style:`The youngest rider on tour.`,fit:{beach:.3}},{id:`dunne`,name:`Pip Dunne`,country:`AU`,rating:.2,style:`Runs the kiosk at Sandy Lane. Knows every bank.`,fit:{beach:.4},local:!0},{id:`marlow`,name:`Theo Marlow`,country:`AU`,rating:.12,style:`Good spins, no airs yet.`,fit:{},local:!0},{id:`okafor`,name:`Ike Okafor`,country:`AU`,rating:.07,style:`Started last summer. Learning fast.`,fit:{},local:!0}],sd=od.filter(e=>!e.local),cd=od.filter(e=>e.local),ld=new Map(od.map(e=>[e.id,e])),ud=e=>ld.get(e),dd=e=>{let t=e.indexOf(` `);return t>0?e[0]+`. `+e.slice(t+1):e},fd={par:{home:7,sintra:7.7,itacoa:8,wedge:7.6,arica:7.9,fronton:7.5,chopes:7.8,pipe:7.9},parDefault:6,lo:.3,hi:.95,fit:.5,perRound:.12,sdLo:1.4,sdHi:1,fallLo:.24,fallHi:.1,fallMin:.5,fallMax:3,form:.35,min:.5,max:10,seasonStep:.05,seasonMax:.25,wavesMin:3,wavesMax:5},pd=(e,t)=>e.rating+(e.local?0:Math.min(fd.seasonMax,fd.seasonStep*Math.max(0,t-1)));function md(e,t,n,r,i,a){let o=fd,s=pd(e,n),c=X(s);return a.chance(Ml(o.fallLo,o.fallHi,c))?gd(a.range(o.fallMin,o.fallMax)):gd(X((o.par[t.id]??o.parDefault)*Ml(o.lo,o.hi,s)+o.fit*(e.fit[t.wave.kind]??0)+o.perRound*r+i+a.norm()*Ml(o.sdLo,o.sdHi,c),o.min,o.max))}function hd(e,t,n,r,i,a){let o=new Rl(a^zl(e.id)),s=o.int(fd.wavesMin,fd.wavesMax),c=o.norm()*fd.form,l=[];for(let a=0;a<s;a++)l.push({t:Math.round((a+o.range(.15,.9))/s*i),score:md(e,t,n,r,c,o)});return l}var gd=e=>Math.round(e*100)/100;function _d(e){let t=[...e].sort((e,t)=>t-e),n=t[0]??0,r=t[1]??0;return{waves:[...e],best:[n,r],total:gd(n+r)}}var vd=(e,t)=>t.total-e.total||t.best[0]-e.best[0],yd={sets:7,maxWaves:4,seconds:1200,sizeVar:.2,rideSeconds:45},bd={start:300,appearance:60,prize:{1:4e3,2:2500,3:1600,5:1050,7:800,9:550,13:400},prizePerEvent:.06,qualifier:[400,300,150,120],sponsor:[{rank:1,pay:700},{rank:4,pay:450},{rank:8,pay:250},{rank:12,pay:100}],photoScore:8,photoPay:50,season:[5e3,2500,1200],medical:150,medicalCap:200,medicalCapFree:80},xd={1:1e3,2:780,3:610,5:470,7:390,9:250,13:150},Sd={max:5,prices:[120,220,360,550,800],step:.025,names:{speed:`Fitness`,turn:`Edge control`,pop:`Leg drive`,hold:`Line holding`,balance:`Balance`},blurbs:{speed:`Kick harder and trim faster.`,turn:`Turn quicker on the face.`,pop:`Launch higher off the lip.`,hold:`Stay in steep and hollow spots longer.`,balance:`Rotate faster and land rough airs more often.`}},Cd={2:{price:200,reps:2},3:{price:450,reps:2},4:{price:900,reps:3},5:{price:1500,reps:3}},wd={invert:[[`rollo`,`rspin`]],airfwd:[[`rollo`,`rspin`]],airrev:[[`airfwd`]],ars:[[`rollo`],[`airfwd`]],backflip:[[`invert`,`rollo`]],drollo:[[`rollo`]],air720:[[`airfwd`]]},Td=[`Round 1`,`Quarter-final`,`Semi-final`,`Final`],Ed=[2,2,1,1],Dd=[[0,0,9,13],[0,0,5,7],[0,3],[1,2]],Od=Ku.length-1,kd=[{id:`night`,name:`Night`,suit:1450028,suit2:2078374},{id:`ember`,name:`Ember`,suit:2759194,suit2:0xff6a3c},{id:`sand`,name:`Sand`,suit:4866616,suit2:0xf1d9a0},{id:`reef`,name:`Reef`,suit:0xf4a5a,suit2:0xff8fa3},{id:`plain`,name:`Plain black`,suit:1316122,suit2:2895672},{id:`signal`,name:`Signal`,suit:1978219,suit2:0xffd23f}],Ad=[{id:`stock`,name:`Stock colours`,paint:null},{id:`sunrise`,name:`Sunrise`,paint:{deck:0xff7a45,slick:0xffd9a0,rail:8003638}},{id:`lagoon`,name:`Lagoon`,paint:{deck:2340292,slick:0xf4fbfa,rail:868188}},{id:`lime`,name:`Lime`,paint:{deck:0xb6e34a,slick:1710626,rail:2841130}},{id:`mono`,name:`Mono`,paint:{deck:0xf2f2ee,slick:1513501,rail:1513501}}],jd=[0xf2c9a5,0xd9a27a,0xb0774f,8212017,5583647],Md=[1774866,3811868,9067051,0xd9b36a,0xa83f24],Nd=()=>({bestWave:0,bestHeat:0,waves:0,contestWaves:0,barrels:0,biggestAir:0,wipeouts:0,heats:0,heatsWon:0,events:0,eventsWon:0,titles:0,earned:0}),Pd=(e,t)=>({v:1,seed:t,name:e,look:{suit:`night`,paint:`stock`,skin:1,hair:1},cash:bd.start,boards:{[Yu]:$u()},board:Yu,fins:0,train:{speed:0,turn:0,pop:0,hold:0,balance:0},learned:[...Cu],training:{},qualified:!1,tries:0,season:1,eventIndex:0,event:null,points:{},log:[],lastRank:16,reached:0,sessions:0,life:Nd(),history:[]}),Fd=e=>(typeof e==`string`?e.replace(/[\u0000-\u001f<>]/g,``).trim().slice(0,18):``)||`Rookie`,Id=[`Poor`,`Fair`,`Good`,`Very good`,`Excellent`];function Ld(e){let t=e.spec,n=e.sections,r=e=>n.filter(t=>t.kind===e).length,i=[],a=0,o=0;for(let e of n)o=e.kind===`wall`?o+e.len:0,a=Math.max(a,o);let s=r(`close`),c=r(`bowl`),l=X(t.hollow+.28);return c&&i.push(l>.34&&(.35+1.15*l)*t.peel*.74>2.4&&t.H*l>.5?c>1?`barrel sections`:`barrel section`:`steep bowl`),e.peaks.some(e=>e.amp>.25)&&i.push(`wedge peak`),a>=46&&i.push(`long wall`),s&&i.push(s>1?`closeout sections`:`one closeout`),r(`racy`)>=2&&i.push(`fast sections`),i.length||i.push(`soft shoulder`),i}function Rd(e,t,n=1){let r=e.wave.H*X(n+t.range(-1,1)*yd.sizeVar,1-yd.sizeVar,1+yd.sizeVar),i=t.int(1,999983);return{wave:new Ul({...e.wave,H:r},i),seed:i}}function zd(e,t){let n=e.quality+(e.spec.H/t.wave.H-1)*.5,r=.45+t.wave.hollow*.15,i=X(Math.round(3+(n-r)*9),1,5);return{size:Math.round(e.spec.H*10)/10,quality:i,hint:Id[i-1],tags:Ld(e)}}function Bd(e,t){let n=t,r=e=>typeof e==`number`&&isFinite(e)?Math.max(0,e):0;return{score:X(r(e.score),0,10),barrels:e.moves.filter(e=>e.id===`tube`&&!e.note?.startsWith(`no exit`)).length,air:r(n?.bestAir??n?.airMax),hurt:X(r(n?.hurt)),wiped:e.why===`wipeout`}}var Vd=class{setup;ticker=[];notes=[];clock=0;done=!1;set=0;cur=null;riding=null;r;swell;times=[];feed=[];next=0;scores=new Map;constructor(e){this.setup=e,this.r=new Rl(e.seed),this.swell=this.r.range(.94,1.06);for(let e=0;e<yd.sets;e++)this.times.push(Math.round((e+this.r.range(.2,.6))/yd.sets*yd.seconds));for(let t of e.riders){this.scores.set(t,[]);let n=ud(t);if(n)for(let r of hd(n,e.spot,e.season,e.round,yd.seconds,e.seed))this.feed.push({id:t,...r})}this.feed.sort((e,t)=>e.t-t.t||(e.id<t.id?-1:1)),this.runTo(this.times[0])}get key(){return this.setup.key}get wavesRidden(){return this.notes.length}get wavesLeft(){return yd.maxWaves-this.notes.length}get secondsLeft(){return Math.max(0,yd.seconds-this.clock)}get isRiding(){return this.riding!==null}offer(){return this.done||this.riding?null:(this.cur??=Rd(this.setup.spot,this.r,this.swell),{set:this.set+1,sets:yd.sets,...zd(this.cur.wave,this.setup.spot),clock:this.clock,wavesLeft:this.wavesLeft,last:this.set===yd.sets-1})}take(){if(this.riding)return this.riding;if(!this.offer())throw Error(`No wave on offer`);return this.riding=this.cur,this.cur=null,this.riding}pass(){this.offer()&&(this.cur=null,this.nextSet())}submit(e,t){if(!this.riding)return;this.riding=null;let n=Bd(e,t);this.notes.push(n),this.runTo(Math.min(yd.seconds,this.clock+yd.rideSeconds)),this.post(this.clock,`you`,gd(n.score)),this.nextSet()}end(){this.done||=(this.riding=this.cur=null,this.runTo(yd.seconds),!0)}nextSet(){this.set++,this.set>=yd.sets||this.wavesLeft<=0?this.end():this.runTo(Math.max(this.clock,this.times[this.set]))}runTo(e){for(;this.next<this.feed.length&&this.feed[this.next].t<=e;){let e=this.feed[this.next++];this.post(e.t,e.id,e.score)}this.clock=e}post(e,t,n){this.scores.get(t)?.push(n);let r=this.standings().find(e=>e.id===t);r&&this.ticker.push({t:e,id:t,short:r.short,score:n,total:r.total,place:r.place,you:r.you})}standings(){return this.setup.riders.map(e=>({id:e,...Hd(e,this.setup.playerName),you:e===`you`,..._d(this.scores.get(e)??[])})).sort(vd).map((e,t)=>({...e,place:t+1,through:t<this.setup.advance}))}needs(){let e=this.standings(),t=e.find(e=>e.you),n=(n,r)=>{if(t.place<=n)return{state:`holding`,score:0,text:n===1?`Leading the heat`:`In a qualifying place`};let i=Math.max(.1,gd(e[n-1].total-t.best[0]+.01));return i<=10?{state:`one`,score:i,text:`Needs ${i.toFixed(2)} to ${r}`}:{state:`two`,score:gd(e[n-1].total+.01),text:`Needs two waves to ${r}`}};return{advance:n(this.setup.advance,this.setup.round===3?`win`:`advance`),win:n(1,`win`)}}};function Hd(e,t){let n=ud(e),r=n?.name??t;return{name:r,short:n?dd(r):r,country:n?.country??``}}var Ud=class{career;spot;cur=null;riding=null;n=0;bill=0;cards=[];r;constructor(e,t,n){this.career=e,this.spot=t,this.r=new Rl(n)}offer(){return this.riding?null:(this.cur??=Rd(this.spot,this.r),{set:this.n+1,sets:0,...zd(this.cur.wave,this.spot),clock:0,wavesLeft:99,last:!1})}take(){return this.riding||(this.offer(),this.riding=this.cur,this.cur=null),this.riding}pass(){this.offer()&&(this.cur=null,this.n++)}submit(e,t){if(!this.riding)return[];this.riding=null,this.n++;let n=Bd(e,t);this.cards.push(n.score);let r=this.career,i=Math.min(Wd(n.hurt),bd.medicalCapFree-this.bill,r.save.cash);return i>0&&(this.bill+=i,r.save.cash-=i),r.record(n,!1),r.practise(e)}},Wd=e=>Math.round(e*bd.medical/5)*5,Gd={ok:!0},Kd=e=>({ok:!1,why:e}),qd=class e{save;lastResult=null;constructor(e){this.save=e}static fresh(t,n){let r=Fd(t);return new e(Pd(r,(n===void 0?zl(r):Math.floor(Math.abs(n))>>>0)||1))}static fromJSON(t){try{let n=typeof t==`string`?JSON.parse(t):t;if(Zd(n)&&n.v===1)return new e(of(n))}catch{}return e.fresh()}toJSON(){return JSON.parse(JSON.stringify(this.save))}get cash(){return this.save.cash}setName(e){this.save.name=Fd(e)}setLook(e){this.save.look=af({...this.save.look,...e})}riderLook(){let e=this.save.look,t=Xu(this.save.board),n=kd.find(t=>t.id===e.suit)??kd[0],r=Ad.find(t=>t.id===e.paint)?.paint??t;return{deck:r.deck,slick:r.slick,rail:r.rail,suit:n.suit,suit2:n.suit2,skin:jd[e.skin],hair:Md[e.hair],fins:r.rail,tail:t.tail}}stats(e,t){let n=this.save,r=id(n.board,n.boards[n.board]??$u(),n.fins,e);for(let e of qu)r[e]*=1+Sd.step*n.train[e];return ad(r,new Set(t===`training`?[...n.learned,...this.inTraining()]:n.learned))}inTraining(){return Su.filter(e=>this.save.training[e.id]!==void 0).map(e=>e.id)}spend(e){return this.save.cash<e?Kd(`You need $${e-this.save.cash} more.`):(this.save.cash-=e,Gd)}shopBoards(){let e=this.save;return Ju.map(t=>{let n=e.boards[t.id];return{def:t,owned:!!n,equipped:e.board===t.id,affordable:e.cash>=t.price,upgrades:Zu.map(e=>{let t=n?.[e.id]??0;return{def:e,level:t,max:e.prices.length,price:e.prices[t]??null}})}})}buyBoard(e){let t=Ju.find(t=>t.id===e);if(!t)return Kd(`No such board.`);if(this.save.boards[t.id])return Kd(`You already own this board.`);let n=this.spend(t.price);return n.ok&&(this.save.boards[t.id]=$u(),this.save.board=t.id),n}equipBoard(e){return Object.hasOwn(this.save.boards,e)?(this.save.board=e,Gd):Kd(`You do not own this board.`)}buyUpgrade(e,t=this.save.board){let n=this.save.boards[t],r=Zu.find(t=>t.id===e);if(!n)return Kd(`You do not own this board.`);if(!r)return Kd(`No such upgrade.`);let i=r.prices[n[e]];if(i===void 0)return Kd(`Already at the top level.`);let a=this.spend(i);return a.ok&&n[e]++,a}nextFins(){let e=this.save.fins+1,t=ed[e];return t?{...t,tier:e}:null}buyFins(){let e=this.nextFins();if(!e)return Kd(`You have the best fins.`);let t=this.spend(e.price);return t.ok&&(this.save.fins=e.tier),t}trainPrice(e){return Sd.prices[this.save.train[e]]??null}trainStat(e){if(!qu.includes(e))return Kd(`No such skill.`);let t=this.trainPrice(e);if(t===null)return Kd(`Already at the top level.`);let n=this.spend(t);return n.ok&&this.save.train[e]++,n}missing(e){for(let t of wd[e]??[])if(!t.some(e=>this.save.learned.includes(e)))return`Learn ${t.map(e=>xu[e].name).join(` or `)} first.`;return null}lessons(){let e=this.save;return Su.map(t=>{let n=Cd[t.tier],r=e.training[t.id],i=e.learned.includes(t.id),a=i||r!==void 0?null:this.missing(t.id);return{move:t,price:n.price,reps:n.reps,landed:i?n.reps:r??0,state:i?`learned`:r===void 0?a?`locked`:`open`:`training`,why:a??void 0,affordable:e.cash>=n.price}})}buyLesson(e){let t=Su.find(t=>t.id===e),n=this.save;if(!t)return Kd(`There is no lesson for this move.`);if(n.learned.includes(e))return Kd(`You already know this move.`);if(n.training[e]!==void 0)return Kd(`You are already practising this move.`);let r=this.missing(e);if(r)return Kd(r);let i=this.spend(Cd[t.tier].price);return i.ok&&(n.training[e]=0),i}practise(e){let t=this.save,n=[];for(let r of this.inTraining()){let i=e.moves.filter(e=>(e.id===r||e.id===`combo`&&e.name.includes(r===`rollo`?`Rollo`:xu[r].name))&&e.note!==`sketchy landing`).length;if(!i)continue;let a=Cd[xu[r].tier].reps,o=Math.min(a,(t.training[r]??0)+i),s=o>=a;s?(delete t.training[r],t.learned.push(r)):t.training[r]=o,n.push({id:r,name:xu[r].name,landed:o,need:a,learned:s})}return n}unlockedSpots(){return Ku.slice(0,this.save.reached+1)}startSession(e){let t=this.unlockedSpots().find(t=>t.id===e)??Ku[0];return new Ud(this,t,this.seedFor(`free`,this.save.sessions++))}seedFor(...e){return zl(this.save.seed+`|`+e.join(`|`))||1}currentEvent(){let e=this.save,t=this.ensureEvent(),n=t.index<0,r=Ku[t.index+1],i=this.mySlot(t);return{kind:n?`qualifier`:`tour`,index:t.index,title:n?`Home Qualifier`:`Tour stop ${t.index+1} of ${Od}`,spot:r,season:e.season,round:t.round,roundName:n?`Qualifying heat`:Td[t.round],heat:i.riders.map(t=>({id:t,...Hd(t,e.name),you:t===`you`,style:ud(t)?.style??``})),advance:Ed[t.round],rounds:t.rounds,firstPrize:n?bd.qualifier[0]:Jd(1,t.index),points:n?0:xd[1]}}startHeat(){let e=this.save,t=this.currentEvent();return new Vd({key:this.heatKey(),seed:this.seedFor(`heat`,this.heatKey()),spot:t.spot,season:e.season,round:t.round,title:`${t.title}, ${t.roundName}`,riders:t.heat.map(e=>e.id),advance:t.advance,playerName:e.name})}heatKey(){let e=this.save,t=this.ensureEvent();return t.index<0?`q${e.tries}`:`s${e.season}e${t.index}r${t.round}`}mySlot(e){return e.rounds[e.round].find(e=>e.riders.includes(`you`))}ensureEvent(){let e=this.save;if(e.event)return e.event;if(e.eventIndex>=Od&&this.nextSeason(),!e.qualified)return e.event={index:-1,round:0,rounds:[[{riders:[`you`,...cd.slice(0,3).map(e=>e.id)],totals:null}]]};let t=e.eventIndex;e.reached=Math.max(e.reached,t+1);let n=this.field(t);return e.event={index:t,round:0,rounds:[[0,1,2,3].map(e=>({riders:[n[e],n[7-e],n[8+e],n[15-e]],totals:null}))]}}field(e){let t=this.save,n=[...sd].sort((e,t)=>t.rating-e.rating),r=n.slice(0,11),i=n.slice(11),a=new Rl(this.seedFor(`field`,t.season,e));for(;r.length<15;)r.push(i.splice(a.int(0,i.length-1),1)[0]);let o=e=>t.points[e]??0,s=r.sort((e,t)=>o(t.id)-o(e.id)||t.rating-e.rating).map(e=>e.id),c=e===0?X(t.lastRank,1,16)-1:s.filter(e=>o(e)>=o(`you`)).length;return s.splice(c,0,`you`),s}simHeat(e,t,n,r){let i=this.save,a=this.seedFor(`sim`,i.season,t.index,r,n),o=e.riders.map(e=>({id:e,..._d(hd(ud(e),Ku[t.index+1],i.season,r,yd.seconds,a).map(e=>e.score))})).sort(vd);e.riders=o.map(e=>e.id),e.totals=o.map(e=>e.total)}closeRound(e){let t=e.rounds[e.round];if(t.forEach((t,n)=>{t.totals||this.simHeat(t,e,n,e.round)}),e.round>=3)return;let n=(e,n)=>t[e].riders[n],r=e.round===0?[[n(0,0),n(3,0),n(1,1),n(2,1)],[n(1,0),n(2,0),n(0,1),n(3,1)]]:e.round===1?[[n(0,0),n(1,1)],[n(1,0),n(0,1)]]:[[n(0,0),n(1,0)]];e.rounds.push(r.map(e=>({riders:e,totals:null}))),e.round++}finishHeat(e){if(this.lastResult?.key===e.key)return this.lastResult.result;if(e.key!==this.heatKey())throw Error(`This heat is not the current one`);e.end();let t=this.save,n=this.ensureEvent(),r=n.index<0,i=Ku[n.index+1],a=n.round,o=e.standings(),s=o.find(e=>e.you),c=this.mySlot(n),l=s.place<=Ed[a],u=[];c.riders=o.map(e=>e.id),c.totals=o.map(e=>e.total);for(let t of e.notes)this.record(t,!0);let d=t.life;d.heats++,s.place===1&&d.heatsWon++,d.bestHeat=Math.max(d.bestHeat,s.total);let f={appearance:bd.appearance,prize:0,sponsor:0,season:0,medical:0,net:0},p=0,m=0,h=null,g=null,_=!0;if(r)f.prize=bd.qualifier[s.place-1]??0,t.tries++,t.event=null,p=s.place,h=o[0].id,l?(t.qualified=!0,t.reached=Math.max(t.reached,1),u.push(`You are on the world tour.`,`First stop: ${Ku[1].name}.`)):u.push(`Top two go through. You can enter again.`);else{f.sponsor+=bd.photoPay*e.notes.filter(e=>e.score>=bd.photoScore).length;let r=!l||a===3;if(this.closeRound(n),!r)_=!1,u.push(`Through to the ${Td[n.round].toLowerCase()}.`);else{for(;n.rounds.some(e=>e.some(e=>!e.totals));)this.closeRound(n);h=n.rounds[3][0].riders[0];let e=Xd(n);for(let[n,r]of e)t.points[n]=(t.points[n]??0)+(xd[r]??0);p=e.get(`you`),m=xd[p],f.prize=Jd(p,n.index),d.events++,p===1&&d.eventsWon++;let r=this.myRank();if(f.sponsor+=bd.sponsor.find(e=>r<=e.rank)?.pay??0,t.log.push({index:n.index,winner:h,place:p,points:m}),t.event=null,t.eventIndex++,u.push(p===1?`You won at ${i.name}.`:`You finished ${Yd(p)}. ${Hd(h,t.name).name} won.`),t.eventIndex<Od)t.reached=Math.max(t.reached,t.eventIndex+1),u.push(`Next stop: ${Ku[t.eventIndex+1].name}.`);else{let e=this.standings(),n=e[0].id;f.season=bd.season[r-1]??0,r===1&&d.titles++,g={champion:n,rank:r,table:e},t.history.push({season:t.season,champion:n,rank:r,points:t.points.you??0}),t.history.length>50&&t.history.shift(),u.push(r===1?`You are the world champion.`:`${e[0].name} is the world champion. You finished ${Yd(r)}.`)}}}e.wavesRidden||(f.appearance=f.prize=0,u.push(`No waves ridden, so no pay.`));let v=f.appearance+f.prize+f.sponsor+f.season;f.medical=Math.min(bd.medicalCap,e.notes.reduce((e,t)=>e+Wd(t.hurt),0),t.cash+v),f.net=v-f.medical,t.cash+=f.net,d.earned+=v,f.medical>0&&u.push(`Medical bill: $${f.medical}.`);let y={kind:r?`qualifier`:`tour`,spot:i,round:a,roundName:r?`Qualifying heat`:Td[a],rows:o,place:s.place,advanced:l,eventOver:_,eventPlace:p,eventWinner:h,qualified:t.qualified,points:m,pay:f,season:g,lines:u};return this.lastResult={key:e.key,result:y},y}record(e,t){let n=this.save.life;n.waves++,t&&n.contestWaves++,n.bestWave=Math.max(n.bestWave,e.score),n.barrels+=e.barrels,n.biggestAir=Math.max(n.biggestAir,gd(e.air)),e.wiped&&n.wipeouts++}standings(){let e=this.save,t=[...sd.map(e=>e.id),...e.qualified?[`you`]:[]],n=e=>ud(e)?.rating??-1;return t.map(t=>({id:t,...Hd(t,e.name),points:e.points[t]??0,you:t===`you`})).sort((e,t)=>t.points-e.points||n(t.id)-n(e.id)).map((e,t)=>({rank:t+1,...e}))}myRank(){return this.standings().find(e=>e.you)?.rank??sd.length+1}get seasonOver(){return this.save.eventIndex>=Od}nextSeason(){let e=this.save;this.seasonOver&&(e.lastRank=X(this.myRank(),1,16),e.season++,e.eventIndex=0,e.event=null,e.points={},e.log=[])}rivalRating(e){return X(pd(e,this.save.season))}},Jd=(e,t)=>Math.round((bd.prize[e]??0)*(1+bd.prizePerEvent*t)/10)*10,Yd=e=>e+(e%100>=11&&e%100<=13?`th`:[`th`,`st`,`nd`,`rd`][e%10]??`th`);function Xd(e){let t=new Map;return e.rounds.forEach((e,n)=>e.forEach(e=>e.riders.forEach((e,r)=>{let i=Dd[n][r];i&&t.set(e,i)}))),t}var Zd=e=>typeof e==`object`&&!!e&&!Array.isArray(e),Qd=(e,t,n,r)=>typeof e==`number`&&isFinite(e)?X(e,t,n):r,$d=(e,t,n,r)=>Math.floor(Qd(e,t,n,r)),ef=e=>Zd(e)?e:{},tf=e=>Array.isArray(e)?e:[],nf=1e9,rf=e=>typeof e==`string`&&(e===`you`||!!ud(e));function af(e){let t=ef(e);return{suit:kd.find(e=>e.id===t.suit)?.id??kd[0].id,paint:Ad.find(e=>e.id===t.paint)?.id??Ad[0].id,skin:$d(t.skin,0,jd.length-1,1),hair:$d(t.hair,0,Md.length-1,1)}}function of(e){let t=Pd(Fd(e.name),$d(e.seed,1,0xffffffff,1));t.look=af(e.look),t.cash=$d(e.cash,0,nf,bd.start);let n=ef(e.boards);for(let e of Ju)if(Zd(n[e.id])){let r=ef(n[e.id]),i=$u();for(let e of Zu)i[e.id]=$d(r[e.id],0,Qu(e.id).prices.length,0);t.boards[e.id]=i}t.board=Ju.find(n=>n.id===e.board&&t.boards[n.id])?.id??`tern`,t.fins=$d(e.fins,0,ed.length-1,0);let r=ef(e.train);for(let e of qu)t.train[e]=$d(r[e],0,Sd.max,0);let i=tf(e.learned),a=ef(e.training);for(let e of Su)i.includes(e.id)?t.learned.push(e.id):typeof a[e.id]==`number`&&(t.training[e.id]=$d(a[e.id],0,Cd[e.tier].reps-1,0));if(t.qualified=e.qualified===!0,t.tries=$d(e.tries,0,nf,0),t.sessions=$d(e.sessions,0,nf,0),t.lastRank=$d(e.lastRank,1,16,16),t.qualified){t.season=$d(e.season,1,9999,1),t.eventIndex=$d(e.eventIndex,0,Od,0);let n=ef(e.points);for(let e of[`you`,...sd.map(e=>e.id)])Object.hasOwn(n,e)&&(t.points[e]=$d(n[e],0,xd[1]*Od,0))}t.reached=$d(e.reached,0,Ku.length-1,0),t.qualified&&(t.reached=Math.max(t.reached,Math.min(t.eventIndex+1,Ku.length-1)));for(let n of tf(e.log).slice(0,Od))Zd(n)&&rf(n.winner)&&t.log.push({index:$d(n.index,0,Od-1,0),winner:n.winner,place:$d(n.place,1,16,13),points:$d(n.points,0,xd[1],0)});for(let n of tf(e.history).slice(-50))Zd(n)&&rf(n.champion)&&t.history.push({season:$d(n.season,1,9999,1),champion:n.champion,rank:$d(n.rank,1,sd.length+1,16),points:$d(n.points,0,xd[1]*Od,0)});let o=ef(e.life);for(let e of Object.keys(t.life))t.life[e]=Qd(o[e],0,e===`bestWave`?10:e===`bestHeat`?20:nf,0);return t.event=sf(e.event,t),t}function sf(e,t){if(!Zd(e))return null;let n=tf(e.rounds),r=t.qualified?t.eventIndex:-1,i=n.length-1,a=t.qualified?[[4,4],[2,4],[2,2],[1,2]]:[[1,4]];if(e.index!==r||e.round!==i||i<0||i>=a.length||r>=Od)return null;let o=[],s=new Set;for(let e=0;e<=i;e++){let t=tf(n[e]),r=new Set,c=new Set,l=[];if(t.length!==a[e][0])return null;for(let n of t){if(!Zd(n))return null;let t=tf(n.riders).filter(rf),o=tf(n.totals);if(t.length!==a[e][1]||t.length!==tf(n.riders).length)return null;for(let n of t){if(r.has(n)||e>0&&!s.has(n))return null;r.add(n)}let u=e<i;if(u?o.length!==t.length||!o.every(e=>typeof e==`number`&&isFinite(e)&&e>=0&&e<=20):n.totals!==null)return null;t.slice(0,Ed[e]).forEach(e=>c.add(e)),l.push({riders:t,totals:u?o:null})}if(!r.has(`you`))return null;s=c,o.push(l)}return{index:r,round:i,rounds:o}}var cf=()=>matchMedia(`(prefers-reduced-motion:reduce)`).matches,lf=e=>e[0].toUpperCase()+e.slice(1),uf=(e,t,n=t+`s`)=>`${e} ${e===1?t:n}`,df=e=>`${e.toFixed(1)}\u00a0m (${Math.round(e*3.281)}\u00a0ft)`,ff=e=>`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,`0`)}`,pf={beach:`Beach break`,wedge:`Wedge`,shore:`Shorebreak`,reef:`Reef break`,slab:`Slab`,point:`Point break`},mf={cold:`Cold`,cool:`Cool`,warm:`Warm`},hf={US:[`USA`,`United States`],ES:[`ESP`,`Spain`],PF:[`TAH`,`Tahiti`],BR:[`BRA`,`Brazil`],ZA:[`RSA`,`South Africa`],AU:[`AUS`,`Australia`],CL:[`CHI`,`Chile`],PT:[`POR`,`Portugal`],RE:[`REU`,`Réunion`],JP:[`JPN`,`Japan`],IE:[`IRL`,`Ireland`],NZ:[`NZL`,`New Zealand`],FR:[`FRA`,`France`],PE:[`PER`,`Peru`],GB:[`GBR`,`Great Britain`],IT:[`ITA`,`Italy`]},gf=e=>hf[e]?.[0]??``,_f=e=>hf[e]?.[1]??``,Q=(e,t,n,r={})=>Z(`button.btn`+t,{type:`button`,onclick:n,...r},e),vf=(e,t,n=``)=>Z(`span.pips`,{role:`img`,"aria-label":`${n?n+`: `:``}${e} of ${t}`},Array.from({length:t},(t,n)=>Z(`i`+(n<e?`.on`:``)))),yf=e=>Z(`div.chips`,e.map(e=>Z(`span`,lf(e))));function bf(e,t){return e.ctl.lastDevice===`touch`||e.ctl.lastDevice!==`pad`&&matchMedia(`(pointer: coarse)`).matches?null:e.ctl.lastDevice===`pad`?e.ctl.label(t):_u(e.ctl.keys[t][0])}function xf(e,t){return t.split(/\b(Spins?|Rolls?|Flips?|Stall)\b/).map((t,n)=>{if(n%2==0)return t;let r=bf(e,t.toLowerCase().replace(/s$/,``));return r?[t+` `,Z(`kbd`,r)]:Z(`b`,t)})}function Sf(e,t,n,r){let i=n,a=Z(`i`),o=Z(`b`),s=Z(`div.slider`,{role:`slider`,tabindex:0,"data-k":e,"data-slider":1,"aria-label":t,"aria-valuemin":0,"aria-valuemax":100},Z(`span`,a)),c=()=>{a.style.width=i*100+`%`,o.textContent=String(Math.round(i*100)),s.setAttribute(`aria-valuenow`,o.textContent)},l=e=>{let t=Math.round(Math.min(1,Math.max(0,e))*20)/20;t!==i&&(i=t,c(),r(i))};s.addEventListener(`step`,e=>l(i+e.detail));let u=e=>{let t=s.getBoundingClientRect();l((e.clientX-t.left)/t.width)};return s.addEventListener(`pointerdown`,e=>{s.setPointerCapture(e.pointerId),u(e)}),s.addEventListener(`pointermove`,e=>{s.hasPointerCapture(e.pointerId)&&u(e)}),c(),Z(`div.field`,Z(`label`,t),s,o)}function Cf(e,t,n,r,i){let a=Z(`div.seg`,{role:`group`,"aria-label":t});return n.forEach((t,n)=>a.append(Z(`button`,{type:`button`,"data-k":e+n,"aria-pressed":String(t.v===r),onclick:()=>{[...a.children].forEach((e,t)=>e.setAttribute(`aria-pressed`,String(n===t))),i(t.v)}},t.name))),Z(`div.field`,Z(`label`,t),a)}var wf=null;function Tf(e,t,n,r,i=700){if(t===n||cf()){e.textContent=r(n);return}let a=performance.now(),o=++Ef;e.dataset.tw=String(o),e.textContent=r(t);let s=c=>{if(e.dataset.tw!==String(o))return;let l=Math.min(1,Math.max(0,(c-a)/i)),u=1-(1-l)**3;e.textContent=r(t+(n-t)*u),l<1&&requestAnimationFrame(s)};requestAnimationFrame(s)}var Ef=0;function Df(e){let t=Z(`b`),n=Z(`span.cash`,{"aria-label":`Cash`},t),r=()=>{let r=e.career?.cash??0,i=wf??r;wf=r,n.classList.remove(`down`,`up`),i!==r&&(n.offsetWidth,n.classList.add(r<i?`down`:`up`)),Tf(t,i,r,bu)};return r(),{el:n,draw:r}}var Of=()=>{wf=null},kf=null,Af=0;function jf(e,t,n=`good`){kf?.remove(),clearTimeout(Af),kf=Z(`div.toast.`+n,{role:`status`},t),e.ui.append(kf),Af=window.setTimeout(()=>kf?.remove(),2800)}var Mf=()=>kf?.remove();function Nf(e,t,n,r,i=`buy`){t.ok?(e.sfx(i),e.saveGame(),jf(e,n),r.refresh()):(e.sfx(`deny`),jf(e,t.why??`You cannot do that yet.`,`bad`))}function Pf(e,t){Mf();let n=t.tab??t.tabs?.[0].id??``,r=t.cash===!1||!e.career?null:Df(e),i=Z(`div.sheet-body`,{"data-scroll":1}),a=Z(`footer.sheet-foot`),o=Z(`div.tabs`,{role:`tablist`}),s=Q(t.backLabel??`Back`,`.ghost.small`,t.back,{"data-back":1,"data-k":`back`}),c=Z(`div.screen.scrim`,Z(`section.sheet`+(t.tabs?`.tabbed`:``),Z(`header.sheet-head`,s,Z(`div.grow`,Z(`h2`,t.title),t.sub?Z(`p`,t.sub):null),r?.el),t.tabs?o:null,i,a)),l=()=>{i.replaceChildren(Z(`div.sheet-in`,t.body(n,u)));let e=t.foot?.(n);a.replaceChildren(),e&&a.append(...(Array.isArray(e)?e:[e]).filter(Boolean)),t.tabs&&o.replaceChildren(...t.tabs.map(e=>Z(`button`,{type:`button`,role:`tab`,"data-k":`tab-`+e.id,"data-sfx":`tab`,"aria-selected":String(e.id===n),onclick:()=>{n!==e.id&&(n=e.id,i.scrollTop=0,u.refresh(),i.scrollTop=0)}},e.name)))},u={el:c,refresh(){let e=document.activeElement?.dataset?.k,t=i.scrollTop;l(),r?.draw(),i.scrollTop=t,(e&&c.querySelector(`[data-k="${e}"]`)||s).focus({preventScroll:!0})}};return l(),c.querySelector(`[autofocus]`)||s.setAttribute(`autofocus`,``),e.show(t.name,c),u}function Ff(e,t){e.show(`ask`,Z(`div.screen.scrim`,Z(`div.card.stack.askbox`,{role:`alertdialog`,"aria-label":t.title},Z(`h2`,t.title),Z(`p`,t.text),Z(`div.row.end`,Q(t.no??`Cancel`,`.ghost`,t.onNo,{"data-back":1,autofocus:!0}),Q(t.yes,t.danger?`.danger`:`.go`,t.onYes)))))}var If=``;function Lf(e,t=Ku[0]){let n=e.career?.riderLook(),r=t.id+JSON.stringify(n??0);(e.hubOn||e.opts||!e.bot||e.view?.spot.id!==t.id||r!==If)&&(If=r,e.demo(t,n))}var Rf=(e,t,n,r,i)=>Z(`button.swatch`,{type:`button`,"data-k":e,"aria-pressed":String(r),"aria-label":n,title:n,onclick:i},t.map(e=>Z(`i`,{style:{background:yu(e)}}))),zf=(e,t,n,r=``)=>Z(`span.`+e,{html:`<svg viewBox="${t}" ${r?`role="img" aria-label="${r}"`:`aria-hidden="true"`}>${n}</svg>`}),Bf=e=>`M106,-16.5 L106,16.5 Q95,24.8 65,27 Q26.5,27 0,23.5 `+(e===`bat`?`Q13,11 1,0 Q13,-11 0,-23.5`:`Q15,0 0,-23.5`)+` Q26.5,-27 65,-27 Q95,-24.8 106,-16.5Z`,Vf=(e,t)=>`<path d="${Bf(e.tail)}" fill="${yu(t===`deck`?e.deck:e.slick)}" stroke="${yu(e.rail)}" stroke-width="4" stroke-linejoin="round"/>`+(t===`deck`?`<path d="M30,-9 Q60,-13 88,-8 M30,9 Q60,13 88,8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round"/>`:`<path d="M8,-13 H34 M8,13 H34" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>`),Hf=e=>zf(`art-board`,`0 0 150 92`,`<g transform="translate(34 40) rotate(-9)">${Vf(e,`slick`)}</g><g transform="translate(8 52) rotate(-9)">${Vf(e,`deck`)}</g>`);function Uf(e){let t=yu(e.suit),n=yu(e.suit2),r=yu(e.skin),i=yu(e.fins),a=(e,t,n)=>`<path d="${e}" fill="none" stroke="${t}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"/>`;return zf(`art-rider`,`0 0 220 110`,`<g transform="translate(92 58) rotate(-8)">${Vf(e,`deck`)}
    ${a(`M10,-8 L-34,-14`,t,14)}${a(`M10,8 L-34,16`,t,14)}
    <path d="M-36,-20 L-72,-27 Q-78,-15 -72,-6 L-36,-9Z" fill="${i}"/><path d="M-36,11 L-72,8 Q-78,20 -72,30 L-36,22Z" fill="${i}"/>
    <path d="M-60,-24 L-70,-25 M-60,-9 L-70,-8 M-60,12 L-70,11 M-60,25 L-70,27" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
    ${a(`M46,-14 L62,-25 L88,-17`,t,11)}${a(`M46,14 L66,24 L86,14`,t,11)}<circle cx="93" cy="-15" r="6" fill="${r}"/><circle cx="91" cy="12" r="6" fill="${r}"/>
    <path d="M2,-13 Q28,-15 48,-20 Q60,0 48,20 Q28,15 2,13 Q-4,0 2,-13Z" fill="${t}"/><path d="M36,-17.5 L46,-19.5 Q57,0 46,19.5 L36,17.5 Q44,0 36,-17.5Z" fill="${n}"/>
    <circle cx="67" cy="0" r="12.5" fill="${r}"/><path d="M71,-12 A12.8,12.8 0 1 0 71,12 Q64,0 71,-12Z" fill="${yu(e.hair)}"/></g>`)}function Wf(e,t,n){let r=e*20,i=100-r,a=r*(.12+t*.75),o=e=>e.toFixed(1),s=`M0,100 C46,100 62,${o(i)} 104,${o(i)} C${o(104+a*.7)},${o(i)} ${o(104+a)},${o(i+r*.14)} ${o(104+a)},${o(i+r*(.12+t*.42))} C${o(104+a*.72)},${o(i+r*.16)} ${o(104+r*.14)},${o(i+r*.1)} ${o(104+r*.1)},${o(i+r*.5)} C${o(104+r*.1)},${o(100-r*.12)} ${o(104+r*.45)},100 ${o(104+r*1.05)},100 L260,100 V112 H0Z`;return zf(`art-wave`,`0 0 260 112" preserveAspectRatio="xMidYMax slice`,`<rect width="260" height="112" fill="${n}"/><path d="${s}" fill="#114a60"/><path d="${s.slice(0,s.indexOf(` L260`))}" fill="none" stroke="#fff" stroke-width="2.5" stroke-opacity=".9"/>
    <g fill="#fff" transform="translate(232 66)"><circle cx="0" cy="4" r="4"/><path d="M-5,10 H5 L4,22 H3 L2.6,34 H.5 L0,24 L-.5,34 H-2.6 L-3,22 H-4Z"/></g>`,`Wave height next to a person`)}function Gf(e,t){let n=58+e*20,r=(r,i)=>`<g transform="translate(24 ${r}) rotate(${i})"><path d="M0,-9 Q-6,0 0,9 L34,14 L${34+n},${20+e*2} Q${28+n},4 ${36+n},${-18-e*3} L34,-12Z" fill="${t}" stroke="#0c2233" stroke-width="3" stroke-linejoin="round"/><ellipse cx="17" cy="0" rx="11" ry="5" fill="#0c2233"/><path d="M42,-7 L${26+n},${-10-e} M42,8 L${24+n},${12+e}" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/></g>`;return zf(`art-fins`,`0 0 200 122`,r(38,-5)+r(82,6))}var Kf={gold:`#eab65a`,cold:`#7ea6b8`,emerald:`#4bab86`,dusk:`#e08876`,dawn:`#e9a988`,lava:`#b0705c`,tropic:`#4fc0c4`,storm:`#8b9db0`},qf=()=>zf(`art-swell`,`0 0 1200 700`,Array.from({length:9},(e,t)=>`<ellipse cx="1010" cy="760" rx="${150+t*130}" ry="${95+t*92}" style="animation-delay:${t*60}ms"/>`).join(``));function Jf(e,t,n,r){return Z(`section.offer`,Z(`div.offer-art`,Wf(e.size,t.wave.hollow,Kf[t.look])),Z(`div.offer-in`,Z(`div.offer-top`,Z(`h2`,df(e.size)),Z(`div.quality`,Z(`b`,e.hint),vf(e.quality,5,`Wave quality`))),yf(e.tags),r?Z(`p.fine`,r):null,Z(`div.row.offer-go`,n)))}function Yf(e,t=[],n=!0){let r=e.career.save,i=new Set([...t.map(e=>e.id),...e.career.inTraining()]);return i.size?Z(`ul.drills`,[...i].map(i=>{let a=t.find(e=>e.id===i),o=Cd[xu[i].tier].reps,s=a?.landed??r.training[i]??0;return Z(`li`+(a?`.hit`:``),Z(`b`,xu[i].name),vf(s,o,`Clean landings`),Z(`span.num`,`${s} of ${o}`),n&&!a?.learned?Z(`p`,xf(e,xu[i].how)):null)})):null}function Xf(e,t){let n=e.career,r=new Set(n.unlockedSpots().map(e=>e.id)),i=n.save.reached;Pf(e,{name:`water`,title:`Free surf`,sub:`No judges. Take your time and practise.`,back:t,body:()=>[Yf(e,[],!1),Z(`div.breaks`,Ku.map((n,a)=>Z(`button.break`,{type:`button`,disabled:!r.has(n.id),autofocus:a===i,onclick:()=>Zf(e,n.id,()=>Xf(e,t))},Wf(n.wave.H,n.wave.hollow,Kf[n.look]),Z(`span.break-in`,Z(`b`,n.name),Z(`small`,a?n.place:`Home break`),Z(`span`,r.has(n.id)?`${pf[n.wave.kind]}, ${df(n.wave.H)}`:`Reach this tour stop to unlock`)))))]})}function Zf(e,t,n){let r=e.career.startSession(t);e.saveGame(),e.music(`ride`,.4),Qf(e,r,n)}function Qf(e,t,n){let r=e.career,i=t.spot;Mf(),Lf(e,i);let a=t.offer(),o=nd(Xu(r.save.board).core,i.water),s=t.cards.length,c=()=>{let a=t.take(),o=r.inTraining();e.startRide({spot:i,wave:a.wave,seed:a.seed,stats:r.stats(i,`training`),look:r.riderLook(),tag:i.name,box:o.length?Z(`div.hudbox`,o.slice(0,2).map(e=>Z(`div`,Z(`b`,xu[e].name),Z(`span`,`${r.save.training[e]??0} of ${Cd[xu[e].tier].reps}`)))):void 0,canRestart:!1,onDone:(r,i)=>$f(e,t,r,i,n),onQuit:n})};e.show(`session`,Z(`div.screen.dock`,Z(`div.dock-in`,Z(`header.dockhead`,Q(`Leave`,`.small`,n,{"data-back":1}),Z(`div`,Z(`h3`,i.name),Z(`p`,s?`${uf(s,`wave`)} ridden, best ${Math.max(...t.cards).toFixed(2)}`:i.tip))),Jf(a,i,[Q(`Let it go`,`.ghost`,()=>{t.pass(),Qf(e,t,n)}),Q(`Take it`,`.go`,c,{autofocus:!0,"data-sfx":`start`})],o||void 0),Yf(e))))}function $f(e,t,n,r,i){let a=t.bill,o=t.submit(n,r),s=t.bill-a,c=o.filter(e=>e.learned);e.saveGame();let l=Z(`div.stack`,c.map(e=>Z(`div.gotmove`,Z(`b`,e.name+` learned`),Z(`span`,`You can use it in contests now.`))),Yf(e,o.filter(e=>!e.learned)),s>0?Z(`p.fine`,`You hit the reef. Medical bill: ${bu(s)}.`):null);sm(e,n,r,{next:()=>Qf(e,t,i),nextLabel:`Next wave`,back:i,backLabel:`Leave the water`,extra:l.childNodes.length?l:void 0});let u=e.screen;c.length&&setTimeout(()=>{u?.isConnected&&e.sfx(`learn`)},1700)}function ep(e){let t=e.career,n=()=>Np(e);Lf(e),e.show(`first`,Z(`div.screen.scrim`,Z(`div.card.stack.first`,Z(`h2`,`Welcome to ${Ku[0].name}, ${t.save.name}`),Z(`p`,`You have a used board, a little cash and three locals to beat.`),Z(`ol.steps`,Z(`li`,Z(`b`,`Practise.`),` Surf a few waves here. Nobody is scoring.`),Z(`li`,Z(`b`,`Learn a roll.`),` The coach teaches El Rollo and Reverse Spin first. Land a new move twice and it is yours.`),Z(`li`,Z(`b`,`Enter the qualifier.`),` Your best two waves count. The top two riders join the world tour.`)),Z(`div.row.end`,Q(`Go to the beach`,`.ghost`,n,{"data-back":1}),Q(`Surf a practice wave`,`.go`,()=>Zf(e,Ku[0].id,n),{autofocus:!0})))))}function tp(e,t,n){let r=e.career.unlockedSpots();Zf(e,(t<=2?r[0]:r[r.length-1]).id,n)}var np=[`#ff5a3c`,`#ffffff`,`#ffc93c`,`#2f7fd8`],rp=[`Red`,`White`,`Yellow`,`Blue`],ip=(e,t)=>{let n=Math.max(0,e.indexOf(t))%4;return Z(`span.vest`,{style:{color:np[n]},role:`img`,"aria-label":rp[n]+` vest`})},ap=(e,t)=>{let n=Math.max(1,Math.round(t*5));return Z(`div`,Z(`dt`,e),Z(`dd`,vf(n,5,e)))};function op(e){return e.kind===`qualifier`?null:Z(`ol.rounds`,{"aria-label":`Rounds`},Td.map((t,n)=>Z(`li`+(n<e.round?`.past`:n===e.round?`.now`:``),{"aria-current":n===e.round?`step`:null},t)))}function sp(e,t){let n=(t,n,r)=>Z(`ul.slot`,Array.from({length:n},(n,i)=>{let a=t?.riders[i];return Z(`li`+(a?``:`.tbd`)+(a===`you`?`.you`:``)+(t?.totals&&i>=r?`.out`:``),Z(`span`,a?a===`you`?e.save.name:Hd(a,``).short:`To be decided`),t?.totals?Z(`b`,t.totals[i].toFixed(2)):null)}));return Z(`div.draw`,[[4,4,2],[2,4,2],[2,2,1],[1,2,1]].map(([e,r,i],a)=>Z(`div.draw-col`,Z(`h3`,Td[a]),Array.from({length:e},(e,o)=>n(t.rounds[a]?.[o]??null,r,i)))))}function cp(e,t){let n=e.career,r=n.currentEvent(),i=r.spot,a=r.heat.map(e=>e.id),o=!!up(n)?.acts.length;e.saveGame(),Lf(e,i),e.music(`heat`,.3);let s=()=>[Z(`div.event`,Z(`div.event-spot`,Wf(i.wave.H,i.wave.hollow,Kf[i.look]),Z(`div.event-words`,Z(`p`,i.blurb),Z(`p.tip`,i.tip)),Z(`dl.facts`,Z(`div`,Z(`dt`,`Usual size`),Z(`dd`,df(i.wave.H))),Z(`div`,Z(`dt`,`Wave`),Z(`dd`,pf[i.wave.kind])),Z(`div`,Z(`dt`,`Water`),Z(`dd`,mf[i.water])),ap(`Hollow`,i.wave.hollow),ap(`Power`,i.wave.power)),...[nd(Xu(n.save.board).core,i.water)].filter(Boolean).map(e=>Z(`p.warn`,`Your board, ${Xu(n.save.board).name}: ${e}`))),Z(`div.event-heat`,op(r),Z(`h3`,r.heat.length>2?`Your heat`:`Head to head`),Z(`ul.riders`,r.heat.map(e=>Z(`li`+(e.you?`.you`:``),ip(a,e.id),Z(`div`,Z(`b`,e.name),e.country?Z(`small`,_f(e.country)):null,Z(`p`,e.you?`You`:e.style))))),Z(`p.stake`,r.advance===1?r.round===3?`The winner takes the event.`:`The winner goes through.`:`The top ${r.advance} of ${r.heat.length} ${r.kind===`qualifier`?`join the world tour`:`go through`}.`,` `,`First place pays ${bu(r.firstPrize)}${r.points?` and ${r.points.toLocaleString(`en-US`)} points`:``}.`)))];Pf(e,{name:`event`,title:i.name,sub:`${r.title}, ${r.kind===`qualifier`?`entry is free`:r.roundName.toLowerCase()}`,back:t,tabs:r.kind===`tour`?[{id:`heat`,name:`Your heat`},{id:`draw`,name:`Full draw`}]:void 0,body:e=>e===`draw`?sp(n,r):s(),foot:()=>[Z(`p.fine.grow`,`Best two waves count. You can ride up to ${yd.maxWaves} of the ${yd.sets} sets.`),Q(o?`Back to your heat`:`Paddle out`,`.go`,()=>pp(e,t),{autofocus:!0,"data-k":`go`,"data-sfx":`none`})]})}var lp=`slabtour-heat-v1`;function up(e){try{let t=JSON.parse(localStorage.getItem(lp)??`null`);return t&&t.seed===e.save.seed&&t.key===e.startHeat().key&&Array.isArray(t.acts)?t:null}catch{return null}}var dp=e=>{try{localStorage.setItem(lp,JSON.stringify(e))}catch{}},fp=()=>{try{localStorage.removeItem(lp)}catch{}};function pp(e,t){let n=e.career,r=n.startHeat(),i=up(n),a=!i?.acts.length;try{for(let e of i?.acts??[]){if(r.done)break;e.c?(r.take(),r.submit(e.c,{bestAir:e.air,hurt:e.hurt})):r.pass()}}catch{r=n.startHeat(),i=null}i??={seed:n.save.seed,key:r.key,acts:[]},dp(i),a&&e.sfx(`horn`),_p(e,{heat:r,rec:i,seen:a?0:r.ticker.length,back:t})}function mp(e,t){let n=new Map(e.setup.riders.map(e=>[e,[]]));for(let r of e.ticker.slice(0,t))n.get(r.id)?.push(r.score);return e.setup.riders.map(t=>({id:t,...Hd(t,e.setup.playerName),you:t===`you`,..._d(n.get(t))})).sort(vd).map((t,n)=>({...t,place:n+1,through:n<e.setup.advance}))}var hp=(e,t)=>t?`Wins the event`:e===1?`Winner goes through`:`Top ${e} go through`,gp=class{heat;el=Z(`ol.board`);rows=new Map;cut;constructor(e,t){this.heat=e,this.cut=Z(`li.cut`,hp(e.setup.advance,e.setup.round===3));for(let n of mp(e,t)){let t={el:Z(`li.brow`+(n.you?`.you`:``)),place:Z(`b.pl`),a:Z(`span.wv`),b:Z(`span.wv`),total:Z(`b.tot`),sum:n.total};t.el.append(t.place,ip(e.setup.riders,n.id),Z(`span.nm`,n.name,n.country?Z(`small`,{title:_f(n.country)},gf(n.country)):Z(`small`,`You`)),t.a,t.b,t.total),t.total.textContent=n.total.toFixed(2),this.rows.set(n.id,t)}this.set(t)}set(e,t){let n=mp(this.heat,e),r=new Map([...this.rows].map(([e,t])=>[e,t.el.offsetTop]));this.el.replaceChildren(...n.flatMap((e,t)=>[...t===this.heat.setup.advance?[this.cut]:[],this.rows.get(e.id).el]));for(let e of n){let n=this.rows.get(e.id),i=e=>e?e.toFixed(2):`–`;n.place.textContent=String(e.place),n.a.textContent=i(e.best[0]),n.b.textContent=i(e.best[1]),n.el.classList.toggle(`in`,e.through),n.el.classList.remove(`hot`),n.sum!==e.total&&(Tf(n.total,n.sum,e.total,e=>e.toFixed(2),380),n.sum=e.total),e.id===t&&(n.el.offsetWidth,n.el.classList.add(`hot`));let a=(r.get(e.id)??0)-n.el.offsetTop;t&&a&&!cf()&&n.el.animate([{transform:`translateY(${a}px)`},{transform:`none`}],{duration:380,easing:`cubic-bezier(.2,.9,.3,1)`})}}};function _p(e,t){let{heat:n,back:r}=t,i=e.career,a=n.setup.spot,o=n.ticker.length,s=t.seen;fm.text=``,Lf(e,a),e.music(`heat`,n.done?.3:.6);let c=new gp(n,s),l=Z(`b.clock`,ff(yd.seconds-(s?n.ticker[s-1].t:0))),u=Z(`div.need`,{"aria-live":`polite`}),d=Z(`ol.tick`),f=Z(`div.lobby-side`),p=e=>{let t=n.ticker[e-1];if(t)for(d.prepend(Z(`li`+(t.you?`.you`:``),Z(`time`,ff(yd.seconds-t.t)),ip(n.setup.riders,t.id),Z(`span`,t.you?i.save.name:t.short),Z(`b`,t.score.toFixed(2))));d.children.length>14;)d.lastChild.remove()};for(let e=Math.max(1,s-13);e<=s;e++)p(e);let m=()=>{t.seen=o,c.set(o),Tf(l,yd.seconds-(n.ticker[o-1]?.t??0),n.secondsLeft,ff,500);let r=n.needs(),i=n.standings().find(e=>e.you),a=n.setup.round===3;u.className=`need `+(n.done?i.through?`in`:`out`:r.advance.state),u.replaceChildren(...n.done?[Z(`b`,i.through?a?`You won the final`:`You go through`:`You are out`),Z(`span`,`${Yd(i.place)} with ${i.total.toFixed(2)}`)]:[Z(`b`,r.advance.text),r.win.text!==r.advance.text&&r.win.state!==`holding`?Z(`span`,r.win.text):null].filter(Boolean)),n.done&&e.sfx(`horn`)},h=n.offer();if(h){let r=h.sets-h.set,i=h.last?`Last set of the heat. Let it go and the heat ends.`:`${uf(r,`more set`)} after this one.`;f.append(Jf(h,a,[Q(`Let it go`,`.ghost`,()=>{n.pass(),t.rec.acts.push({}),dp(t.rec),t.seen=o,_p(e,t)}),Q(`Take it`,`.go`,()=>bp(e,t),{autofocus:!0,"data-sfx":`start`})],i),Z(`div.left`,Z(`span`,`${uf(n.wavesLeft,`wave`)} left`),vf(n.wavesLeft,yd.maxWaves,`Waves left`)))}else f.append(Z(`section.offer.over`,Z(`h2`,`Heat over`),Z(`p`,n.wavesRidden>=yd.maxWaves?`You have used all your waves. The others have finished theirs.`:`The horn has gone. No more scores can come in.`),Z(`div.row.offer-go`,Q(`See the result`,`.go`,()=>Sp(e,t),{autofocus:!0,"data-back":1}))));let g=Z(`div.screen.dock.lobby`,Z(`header.lobbyhead`,n.done?null:Q(`Heat menu`,`.small`,()=>vp(e,t),{"data-back":1}),Z(`div.grow`,Z(`h3`,a.name),Z(`p`,`${n.setup.title.split(`, `).pop()}${h?`, set ${h.set} of ${h.sets}`:``}`)),Z(`div.clockbox`,Z(`small`,`Time left`),l)),Z(`div.lobby-grid`,Z(`section.scores`,u,c.el,d),f));e.show(`lobby`,g);let _=Math.min(560,Math.max(170,3400/Math.max(1,o-s))),v=s,y=()=>{if(!g.isConnected)return;if(v>=o){m();return}v++,t.seen=v;let r=n.ticker[v-1];c.set(v,r.id),p(v),l.textContent=ff(yd.seconds-r.t),e.sfx(r.score>=8?`scoreBig`:`score`),setTimeout(y,_)};s<o&&!cf()?(u.className=`need wait`,u.append(Z(`b`,`Scores coming in`)),setTimeout(y,420)):m()}function vp(e,t){let n=()=>vp(e,t);e.show(`heatmenu`,Z(`div.screen.scrim`,Z(`div.card.stack.pause`,Z(`h2`,`Heat menu`),Q(`Back to the heat`,`.go`,()=>_p(e,t),{autofocus:!0,"data-back":1}),Q(`Controls`,`.ghost`,()=>lm(e,n)),Q(`Settings`,`.ghost`,()=>dm(e,n)),Q(`Leave and come back later`,`.ghost`,()=>{e.saveGame(),t.back()}),Q(`End my heat now`,`.ghost`,()=>Ff(e,{title:`End your heat?`,text:`Scores you already have still count. The other riders finish their waves.`,yes:`End my heat`,danger:!0,onNo:n,onYes:()=>{for(;!t.heat.done;)t.heat.pass(),t.rec.acts.push({});dp(t.rec),_p(e,t)}})))))}var yp={score:0,judges:[0,0,0,0,0],raw:0,flow:0,moves:[],why:`kickout`,best:null,lines:[]};function bp(e,t){let{heat:n}=t,r=e.career,i=n.setup.spot,a=n.standings().find(e=>e.you),o=n.needs(),s=n.wavesRidden+1,c=n.take();t.seen=n.ticker.length;let l=(e,r)=>{let i=r;n.submit(e,r),t.rec.acts.pop(),t.rec.acts.push({c:e,air:i?i.bestAir??i.airMax:0,hurt:i?.hurt??0}),dp(t.rec),fm.text=``};t.rec.acts.push({c:yp,air:0,hurt:0}),dp(t.rec),fm.text=`Leaving now scores this wave 0.00.`,e.startRide({spot:i,wave:c.wave,seed:c.seed,stats:r.stats(i,`contest`),look:r.riderLook(),tag:`${n.setup.title.split(`, `).pop()}, wave ${s} of ${yd.maxWaves}`,canRestart:!1,box:Z(`div.hudbox`,Z(`div`,Z(`b`,Yd(a.place)),Z(`span`,`of ${n.setup.riders.length}, total ${a.total.toFixed(2)}`)),Z(`div`,Z(`span`,o.advance.text)),o.advance.state===`holding`&&o.win.state!==`holding`?Z(`div`,Z(`span`,o.win.text)):null),onDone:(r,i)=>{l(r,i);let o=_d(n.ticker.filter(e=>e.you).map(e=>e.score)),s=o.total>a.total;sm(e,r,i,{next:()=>_p(e,t),nextLabel:n.done?`See the scores`:`Back to the line-up`,extra:Z(`div.counts`+(s?`.yes`:``),Z(`span`,s?`In your best two`:`Not in your best two`),Z(`b`,o.total.toFixed(2)),Z(`small`,`heat total`))})},onQuit:()=>{l(yp),jf(e,`You left the wave. It scores 0.00.`,`bad`),_p(e,t)}})}function xp(e){let t=(e,t)=>t?Z(`div`,Z(`dt`,e),Z(`dd`,t<0?`−`+bu(-t):bu(t))):null;return Z(`dl.pay`,t(`Appearance fee`,e.appearance),t(`Prize money`,e.prize),t(`Sponsors`,e.sponsor),t(`Season bonus`,e.season),t(`Medical bill`,-e.medical),Z(`div.net`,Z(`dt`,`Added to your cash`),Z(`dd`,e.net<0?`−`+bu(-e.net):bu(e.net))))}function Sp(e,t){let n=e.career,r=Df(e),i=n.save.log.length?n.myRank():0,a=new gp(t.heat,t.heat.ticker.length),o=n.finishHeat(t.heat);fp(),e.saveGame();let s=o.kind===`qualifier`&&o.advanced;if(o.eventOver&&o.eventPlace===1&&o.kind===`tour`){wp(e,t,o,i);return}e.sfx(o.advanced?`win`:`lose`),e.music(`heat`,.2);let c=()=>o.eventOver?o.kind===`tour`?wp(e,t,o,i):t.back():cp(e,t.back),l=s?`You are on the world tour`:o.advanced?`Into the ${Td[o.round+1].toLowerCase()}`:o.round===3?`Runner-up`:o.kind===`qualifier`?`Not this time`:`Knocked out`,u=o.lines.filter(e=>!/^(Medical|You are on|Through to|You finished)/.test(e)&&!(o.eventOver&&o.kind===`tour`));e.show(`heatresult`,Z(`div.screen.dock.result`+(o.advanced?`.good`:``),Z(`div.shout`,Z(`h1`,l),Z(`p`,`${Yd(o.place)} in ${o.kind===`tour`&&o.round===0?``:`the `}${o.roundName.toLowerCase()} at ${o.spot.name}.`,u.length?` `+u.join(` `):``)),Z(`div.result-grid`,Z(`section.scores`,a.el),Z(`section.offer.paybox`,Z(`div.row`,Z(`h3.grow`,`Money`),r.el),xp(o.pay),Z(`div.row.offer-go`,Q(o.eventOver?o.kind===`tour`?`Event result`:`Back to the beach`:`Next round`,`.go`,c,{autofocus:!0,"data-back":1})))))),setTimeout(r.draw,500)}function Cp(e,t=!1){return Z(`ol.table`+(t?`.two`:``),e.map(e=>Z(`li`+(e.you?`.you`:``),Z(`b`,String(e.rank)),Z(`span`,e.name,e.country?Z(`small`,{title:_f(e.country)},gf(e.country)):null),Z(`b.num`,e.points.toLocaleString(`en-US`)))))}function wp(e,t,n,r){let i=e.career,a=n.eventPlace===1,o=n.season?.table??i.standings(),s=o.findIndex(e=>e.you),c=o[s].rank,l=Df(e),u=o.slice(Math.max(0,Math.min(s-2,o.length-5))).slice(0,5);e.sfx(a?`win`:`move`),e.music(a?`menu`:`beach`);let d=()=>n.season?Tp(e,t,n):t.back(),f=r&&r!==c?`, ${r>c?`up`:`down`} from ${Yd(r)}`:``,p=Z(`dl.facts`,Z(`div`,Z(`dt`,`Finished`),Z(`dd`,Yd(n.eventPlace))),Z(`div`,Z(`dt`,`Points`),Z(`dd`,n.points.toLocaleString(`en-US`))),Z(`div`,Z(`dt`,`World rank`),Z(`dd`,Yd(c)+f))),m=n.lines.find(e=>e.startsWith(`Next stop`))??``;e.show(`eventresult`,Z(`div.screen.dock.result`+(a?`.moment`:``),a?qf():null,Z(`div.shout`,Z(`h1`,a?`Event winner`:`${Yd(n.eventPlace)} place`),Z(`p`,a?`${i.save.name} wins at ${n.spot.name}.`:`${Hd(n.eventWinner??``,i.save.name).name} won at ${n.spot.name}.`,m?` `+m:``)),a?Z(`div.hero`,Uf(i.riderLook())):null,Z(`div.result-grid`,Z(`section.offer`,p,Z(`h3`,`World rankings`),Cp(u)),Z(`section.offer.paybox`,Z(`div.row`,Z(`h3.grow`,`Money`),l.el),xp(n.pay),Z(`div.row.offer-go`,Q(n.season?`Season result`:`Back to the beach`,`.go`,d,{autofocus:!0,"data-back":1})))))),setTimeout(l.draw,500)}function Tp(e,t,n){let r=e.career,i=n.season,a=i.rank===1,o=r.save.history[r.save.history.length-1];e.sfx(a?`win`:`lose`),e.music(`menu`),e.show(`season`,Z(`div.screen.dock.result`+(a?`.moment.world`:``),a?qf():null,Z(`div.shout`,Z(`h1`,a?`World champion`:`Season ${o?.season??r.save.season} is over`),Z(`p`,a?`${r.save.name} wins the world title with ${(o?.points??0).toLocaleString(`en-US`)} points.`:`You finished ${Yd(i.rank)}. ${Hd(i.champion,r.save.name).name} is the world champion.`)),a?Z(`div.hero`,Uf(r.riderLook())):null,Z(`div.result-grid`,Z(`section.offer`,Z(`h3`,`Final standings`),Z(`div.scrollbox`,{"data-scroll":1},Cp(i.table.slice(0,Math.max(16,i.rank))))),Z(`section.offer`,Z(`h3`,`What comes next`),Z(`p`,`Season ${(o?.season??r.save.season)+1} starts at the first stop again, with points back to zero. The other riders come back stronger.`),Z(`p`,`You keep your cash, boards, moves and fitness.`),n.pay.season?Z(`p`,`Season bonus: ${bu(n.pay.season)}.`):null,Z(`div.row.offer-go`,Q(`Back to the beach`,`.go`,t.back,{autofocus:!0,"data-back":1}))))))}var Ep=`contest`,Dp=null;function Op(e,t,n){e.career?(Ep=t,{shop:Bp,shaper:Hp,coach:Up,contest:cp,water:Xf,van:Kp,board:Wp}[t](e,n)):em(e)}var kp=e=>e.shopBoards().find(e=>e.equipped).upgrades.some(t=>t.price!==null&&t.price<=e.cash),Ap=e=>{let t=e.nextFins();return e.shopBoards().some(e=>!e.owned&&e.affordable)||!!t&&t.price<=e.cash};function jp(e){let t=e.career;if(!t)return[];let n=[`contest`];return t.lessons().some(e=>e.state===`training`||e.state===`open`&&e.affordable)&&n.push(`coach`),Ap(t)&&n.push(`shop`),kp(t)&&n.push(`shaper`),n}var Mp=e=>e.save.qualified?e.save.log.length?`${Yd(e.myRank())} in the world`:`No points yet`:`Not on tour yet`;function Np(e){let t=e.career;if(!t){em(e);return}t!==Dp&&(Dp=t,Ep=`contest`);let n=t.save,r=()=>Np(e),i=new Set(jp(e));Mf(),e.music(`beach`);let a=t.seasonOver?null:t.currentEvent(),o=a?.spot??Ku[1],s=t.lessons(),c=s.filter(e=>e.state===`training`),l=s.filter(e=>e.state===`open`),u=t.nextFins(),d=Xu(n.board),f=n.boards[n.board],p=Zu.reduce((e,t)=>e+f[t.id],0),m=Zu.reduce((e,t)=>e+t.prices.length,0),h=Df(e),g=!e.hub||e.hub.spot.id!==o.id,_=e.enterHub(o,t.riderLook());_.setBadges([...i]),g&&_.standAt(Ep===`water`||Ep===`van`?`contest`:Ep);let v={contest:[a?a.title:`Season ${n.season+1}`,a?a.kind===`qualifier`?`Top ${a.advance} of ${a.heat.length} join the world tour`:`${a.roundName} at ${o.name}`:`A new season is ready to start`],water:[`Paddle out`,c.length?`Practising ${c[0].move.name}, ${c[0].landed} of ${c[0].reps}`:`Free surf. ${uf(t.unlockedSpots().length,`break`)} open`],coach:[`Coach`,c.length?`${uf(c.length,`move`)} in training`:l.length?l.some(e=>e.affordable)?`${uf(l.filter(e=>e.affordable).length,`lesson`)} you can afford`:`Next lesson ${bu(Math.min(...l.map(e=>e.price)))}`:`All moves learned`],shop:[`Surf shop`,Ap(t)?`New gear within your budget`:u||t.shopBoards().some(e=>!e.owned)?`Boards and fins`:`You own everything here`],shaper:[`Shaper`,p===m?`Your ${d.name} is finished`:`Your ${d.name}: ${p} of ${m} upgrades`],board:[`Rankings`,n.history.length?`${uf(n.life.titles,`world title`)}`:n.log.length?`${uf(n.log.length,`event`)} done this season`:`World tour table and your records`],van:[`Your van`,`Rider look and settings`]},y=t=>{e.hubAct=null,e.onHubFrame=null,Op(e,t,r)},b=_.places.map(e=>({id:e.id,el:Z(`button.hubtag`,{type:`button`,"data-k":e.id,onclick:()=>y(e.id)},Z(`b`,v[e.id][0],i.has(e.id)?Z(`i.dot`,{role:`img`,"aria-label":`Something new`}):null),Z(`span`,v[e.id][1]))})),x=Z(`div.hub-hint`,{role:`status`}),S=()=>e.ctl.lastDevice===`touch`||matchMedia(`(pointer: coarse)`).matches,C=``,w=Z(`div.screen.hub`,Z(`header.status`,Z(`b.who`,n.name),Z(`span`,`Season ${n.season}`),Z(`span`,Mp(t)),Z(`span.hide-s`,`Riding the ${d.name}`),h.el),b.map(e=>e.el),x),T=e.time;e.hubAct=t=>{e.time!==T&&(t===`back`?y(`van`):t!==`confirm`&&t!==`use`||t===`confirm`&&e.ctl.lastDevice!==`pad`&&w.contains(document.activeElement)||_.near&&(e.sfx(`select`),y(_.near)))},e.onHubFrame=()=>{let t=w.firstElementChild.getBoundingClientRect().bottom+12;for(let e of b){let n=_.screenPos(e.id),r=_.near===e.id;if(e.el.style.display=n?``:`none`,n){let r=e.el.offsetWidth/2+8,i=Math.min(innerWidth-r,Math.max(r,n.x)),a=Math.max(t+e.el.offsetHeight,n.y);e.el.style.transform=`translate(${Math.round(i)}px,${Math.round(a)}px) translate(-50%,-100%)`}e.el.classList.toggle(`near`,r)}let n=_.near,r=e.ctl.lastDevice===`pad`?`A`:`Enter`,i=n?S()?`Tap the sign to go in`:`${r}: ${v[n][0]}`:S()?`Drag to walk, or tap a sign`:e.ctl.lastDevice===`pad`?`Walk up to a place. Hold a trigger to jog.`:`Walk with WASD or the arrow keys. Hold Shift to jog.`;i!==C&&(C=i,x.textContent=i,x.classList.toggle(`go`,!!n))},e.show(`beach`,w),e.touch.walk(!0),e.onHubFrame()}var Pp={speed:`Speed`,turn:`Turn`,pop:`Pop`,hold:`Hold`,balance:`Balance`},Fp=[`speed`,`turn`,`pop`,`hold`],Ip=e=>Math.min(100,Math.max(4,(e-.86)/.38*100));function Lp(e,t){return Z(`dl.stats`,Fp.map(n=>{let r=t?Math.round((e[n]-t[n])*100):0,i=t?Math.min(e[n],t[n]):e[n],a=t?Math.max(e[n],t[n]):e[n];return Z(`div`,Z(`dt`,Pp[n]),Z(`dd`,Z(`span.bar`,Z(`i`,{style:{width:Ip(i)+`%`}}),r?Z(`i.`+(r>0?`plus`:`minus`),{style:{left:Ip(i)+`%`,width:Ip(a)-Ip(i)+`%`}}):null),t?Z(`b`+(r>0?`.plus`:r<0?`.minus`:``),r?(r>0?`+`:`−`)+Math.abs(r):`=`):Z(`b`)))}))}var Rp={PE:`PE, soft`,PP:`PP, stiff`,NRG:`NRG, for any water`},zp={crescent:`Crescent, more grip`,bat:`Bat, looser`};function Bp(e,t){let n=e.career;Pf(e,{name:`shop`,title:`Surf shop`,sub:`Compared with the board you ride now.`,back:t,tabs:[{id:`boards`,name:`Boards`},{id:`fins`,name:`Fins`}],body:(t,r)=>{if(t===`fins`){let t=n.save.fins;return Z(`div.fins`,ed.map((i,a)=>{let o=a<=t,s=a===t+1,c=(e,t)=>Math.round((e-t)*1e3)/10;return Z(`article.item`+(a===t?`.on`:o?`.past`:``),Gf(a,[`#8b9db0`,`#2f8fa3`,`#ff5a3c`][a]),Z(`h3`,i.name),Z(`p`,i.blurb),Z(`p.fine`,a>t?`Speed +${c(i.speed,ed[t].speed)}, turn +${c(i.turn,ed[t].turn)} over your fins now.`:a===t?`You are wearing these.`:`You have moved on from these.`),Z(`div.buyrow`,Z(`b.price`,a<=t?`Yours`:bu(i.price)),a>t?Q(`Buy`,s&&i.price<=n.cash?`.go`:`.ghost`,()=>s?Nf(e,n.buyFins(),`${i.name} are yours`,r):(e.sfx(`deny`),jf(e,`Buy ${ed[t+1].name} first.`,`bad`)),{"data-k":`fin`+a,"data-sfx":`none`,autofocus:s,"aria-label":`Buy ${i.name}`}):Z(`span.tag`,a===t?`In use`:`Spare`)))}))}let i=n.seasonOver?Ku[1]:n.currentEvent().spot,a=n.save.boards[n.save.board],o=id(n.save.board,a,n.save.fins);return[Z(`div.boards`,n.shopBoards().map((t,a)=>{let s=t.def,c=n.save.boards[s.id],l=nd(s.core,i.water),u=id(s.id,c??{stringers:0,slick:0,channels:0,contours:0},n.save.fins);return Z(`article.item.board-item`+(t.equipped?`.on`:``),Z(`div.board-top`,Hf(s),Z(`div`,Z(`h3`,s.name),Z(`p`,s.blurb))),Z(`dl.specs`,Z(`div`,Z(`dt`,`Core`),Z(`dd`,Rp[s.core])),Z(`div`,Z(`dt`,`Tail`),Z(`dd`,zp[s.tail]))),Lp(u,t.equipped?void 0:o),l?Z(`p.warn`,`${i.name} is next. ${l}`):null,Z(`div.buyrow`,Z(`b.price`+(!t.owned&&!t.affordable?`.short`:``),t.owned?`Yours`:bu(s.price)),t.equipped?Z(`span.tag`,`Riding this`):t.owned?Q(`Ride this board`,``,()=>Nf(e,n.equipBoard(s.id),`You are riding the ${s.name}`,r,`select`),{"data-k":`b`+a,"data-sfx":`none`,"aria-label":`Ride the ${s.name}`}):Q(`Buy`,t.affordable?`.go`:`.ghost`,()=>Nf(e,n.buyBoard(s.id),`The ${s.name} is yours. You are riding it now.`,r),{"data-k":`b`+a,"data-sfx":`none`,"aria-label":`Buy the ${s.name}`})))})),Z(`p.fine`,`Upgrades from the shaper stay with the board they were made for.`)]}})}var Vp={speed:`speed`,turn:`turn`,pop:`pop`,hold:`hold`,balance:`balance`};function Hp(e,t){let n=e.career;Pf(e,{name:`shaper`,title:`Shaper`,sub:`Work on the board you ride now.`,back:t,body:(t,r)=>{let i=n.shopBoards().find(e=>e.equipped),a=!0;return Z(`div.bench`,Z(`div.bench-board`,Hf(i.def),Z(`h3`,i.def.name),Lp(id(i.def.id,n.save.boards[i.def.id],n.save.fins))),Z(`div.jobs`,i.upgrades.map(t=>{let i=t.price!==null&&t.price<=n.cash,o=i&&a;return o&&(a=!1),Z(`article.item.job`+(t.price===null?`.past`:``),Z(`div.grow`,Z(`h3`,t.def.name,vf(t.level,t.max,`Level`)),Z(`p`,t.def.blurb),Z(`p.fine`,t.price===null?`Finished.`:`Next level: `+Object.entries(t.def.per).map(([e,t])=>`${Vp[e]} +${Math.round(t*1e3)/10}`).join(`, `)+`.`)),t.price===null?Z(`span.tag`,`Done`):Q(bu(t.price),i?`.go`:`.ghost`,()=>Nf(e,n.buyUpgrade(t.def.id),`${t.def.name} done`,r),{"data-k":`u`+t.def.id,"data-sfx":`none`,autofocus:o,"aria-label":`${t.def.name}, ${bu(t.price)}`}))})))}})}function Up(e,t){let n=e.career,r=()=>Up(e,t);Pf(e,{name:`coach`,title:`Coach`,back:t,sub:`Take a lesson, then land the move in free surf.`,tabs:[{id:`moves`,name:`Moves`},{id:`fitness`,name:`Fitness`}],body:(t,i)=>{if(t===`fitness`)return Z(`div.jobs`,qu.map(t=>{let r=n.save.train[t],a=n.trainPrice(t);return Z(`article.item.job`+(a===null?`.past`:``),Z(`div.grow`,Z(`h3`,Sd.names[t],vf(r,Sd.max,`Level`)),Z(`p`,Sd.blurbs[t]),Z(`p.fine`,`Each level: ${Vp[t]} +${Sd.step*100}`)),a===null?Z(`span.tag`,`Done`):Q(bu(a),a<=n.cash?`.go`:`.ghost`,()=>Nf(e,n.trainStat(t),`${Sd.names[t]} is now level ${r+1}`,i),{"data-k":`t`+t,"data-sfx":`none`,"aria-label":`Train ${Sd.names[t]}, ${bu(a)}`}))}));let a=[...n.lessons()].sort((e,t)=>e.move.tier-t.move.tier),o=a.find(e=>e.state===`training`)??a.find(e=>e.state===`open`&&e.affordable);return Z(`div.jobs`,a.map(t=>{let a=t.move,s=t.state===`learned`?Z(`span.tag.ok`,`Learned`):t.state===`locked`?Z(`span.tag`,`Locked`):t.state===`training`?Q(`Practise now`,`.go`,()=>tp(e,a.tier,r),{"data-k":a.id,autofocus:t===o,"aria-label":`Practise ${a.name} now`}):Q(`Lesson ${bu(t.price)}`,t.affordable?`.go`:`.ghost`,()=>Nf(e,n.buyLesson(a.id),`Lesson done. Land ${a.name} cleanly ${uf(t.reps,`time`)} in free surf.`,i),{"data-k":a.id,"data-sfx":`none`,autofocus:t===o,"aria-label":`${a.name} lesson, ${bu(t.price)}`});return Z(`article.item.job.`+t.state,Z(`div.grow`,Z(`h3`,a.name,t.state===`training`?[vf(t.landed,t.reps,`Clean landings`),Z(`span.num`,`${t.landed} of ${t.reps}`)]:null),Z(`p`,t.state===`locked`?t.why:xf(e,a.how)),Z(`p.fine`,`Worth about ${a.base.toFixed(1)} points before style`)),s)}))}})}function Wp(e,t){let n=e.career,r=n.save,i=e=>Hd(e,r.name).name;Pf(e,{name:`rankings`,title:`Rankings`,sub:`Season ${r.season}. ${n.seasonOver?`All events are done`:`${r.log.length} of ${Od} events done`}.`,cash:!1,back:t,tabs:[{id:`tour`,name:`World tour`},{id:`log`,name:`This season`},{id:`past`,name:`Past seasons`},{id:`life`,name:`Your records`}],body:e=>{if(e===`tour`){let e=n.standings(),t=e.find(e=>e.you),i=e.slice(0,16);return[r.qualified?null:Z(`p.empty`,`You join this table when you get through the home qualifier.`),Cp(i,!0),t&&t.rank>16?Cp([t]):null]}if(e===`log`)return Z(`ol.evlog`,Ku.slice(1).map((e,t)=>{let n=r.log.find(e=>e.index===t),a=r.qualified&&!n&&t===r.eventIndex;return Z(`li`+(a?`.now`:n?``:`.later`),Z(`span.swell`,{style:{background:Kf[e.look]}}),Z(`div.grow`,Z(`b`,e.name),Z(`small`,e.place)),n?[Z(`span`,n.winner===`you`?`You won`:`${i(n.winner)} won`),Z(`b.num`,Yd(n.place)),Z(`span.num`,`${n.points.toLocaleString(`en-US`)} points`)]:Z(`span`,a?r.event&&r.event.round>0?Td[r.event.round]:`Up next`:`To come`))}));if(e===`past`)return r.history.length?Z(`ol.table.past`,[...r.history].reverse().map(e=>Z(`li`+(e.rank===1?`.you`:``),Z(`b`,String(e.season)),Z(`span`,e.rank===1?`You won the world title`:`${i(e.champion)} won the world title`,Z(`small`,`You finished ${Yd(e.rank)}`)),Z(`b.num`,e.points.toLocaleString(`en-US`))))):Z(`p.empty`,`No finished seasons yet. A season is seven events.`);let t=r.life,a=(e,t)=>Z(`div`,Z(`dt`,e),Z(`dd`,t));return Z(`dl.records`,a(`Best wave`,t.bestWave.toFixed(2)),a(`Best heat total`,t.bestHeat.toFixed(2)),a(`Biggest air`,Gp(t.biggestAir)),a(`Barrels made`,String(t.barrels)),a(`Waves ridden`,String(t.waves)),a(`Wipeouts`,String(t.wipeouts)),a(`Heats won`,`${t.heatsWon} of ${t.heats}`),a(`Events won`,`${t.eventsWon} of ${t.events}`),a(`World titles`,String(t.titles)),a(`Money earned`,bu(t.earned)))}})}var Gp=e=>`${e.toFixed(1)} m (${(e*3.281).toFixed(1)} ft)`;function Kp(e,t){let n=e.career,r=n.save,i=()=>Kp(e,t);Pf(e,{name:`van`,title:`Van`,cash:!1,back:t,tabs:[{id:`rider`,name:`Rider`},{id:`settings`,name:`Settings`},{id:`controls`,name:`Controls`},{id:`career`,name:`Career`}],body:t=>t===`rider`?rm(e,r.name,r.look,(t,r)=>{n.setName(t),n.setLook(r),e.saveGame()},()=>{}):t===`settings`?um(e):t===`controls`?cm(e):Z(`div.stack.careerbox`,Z(`p`,`Your career saves by itself after every wave, purchase and heat.`),Z(`div.row`,Q(`Back to title`,``,()=>{e.saveGame(),em(e)},{"data-k":`totitle`}),Q(`Delete this career`,`.ghost`,()=>Ff(e,{title:`Delete ${r.name}'s career?`,text:`All money, boards, moves and results are removed. You cannot get them back.`,yes:`Delete it`,danger:!0,onNo:i,onYes:()=>{e.deleteCareer(),em(e)}}),{"data-k":`delete`})))})}var qp=[`Slab`,`Tour`],Jp=`button:not([disabled]),input:not([disabled]),[tabindex="0"]`,Yp=!1;function Xp(e){Yp||(Yp=!0,document.addEventListener(`click`,t=>{let n=t.target.closest?.(`button`);if(!n||!e.screen?.contains(n))return;let r=n.dataset.sfx;r!==`none`&&e.sfx(n.hasAttribute(`data-back`)?`back`:r===`tab`?`tab`:`select`)},!0),document.addEventListener(`pointerdown`,t=>{e.ui.classList.remove(`keys`),t.pointerType===`touch`?e.ctl.lastDevice=`touch`:e.ctl.lastDevice===`touch`&&(e.ctl.lastDevice=`keys`)},!0),document.addEventListener(`keydown`,t=>{t.key===`Tab`&&e.ui.classList.add(`keys`)}))}var Zp=(e,t)=>{if(!e)return!1;let n=e.scrollTop;return e.scrollBy({top:t,behavior:cf()?`auto`:`smooth`}),t<0?n>1:n+e.clientHeight<e.scrollHeight-1};function Qp(e,t){let n=e.screen;if(!n)return;let r=[...n.querySelectorAll(Jp)].filter(e=>e.offsetParent!==null);if(!r.length)return;let i=document.activeElement,a=r.indexOf(i);if(t===`confirm`){a<0?r[0].focus():e.ctl.lastDevice===`pad`&&i.click();return}if(t===`back`){n.querySelector(`[data-back]`)?.click();return}if(t!==`up`&&t!==`down`&&t!==`left`&&t!==`right`)return;e.ui.classList.add(`keys`);let o=t===`left`||t===`right`,s=t===`right`||t===`down`;if(a<0){(n.querySelector(`[autofocus]`)??r[0]).focus();return}if(o&&i.dataset.slider){i.dispatchEvent(new CustomEvent(`step`,{detail:s?.1:-.1}));return}let c=i.getBoundingClientRect(),l=null,u=1e9;for(let e of r){if(e===i)continue;let t=e.getBoundingClientRect(),n=o?(t.left+t.right-c.left-c.right)/2:(t.top+t.bottom-c.top-c.bottom)/2;if((s?n:-n)<4)continue;let r=Math.max(0,o?s?t.left-c.right:c.left-t.right:s?t.top-c.bottom:c.top-t.bottom),a=o?Math.max(0,t.top-c.bottom,c.top-t.bottom):Math.max(0,t.left-c.right,c.left-t.right),d=o?Math.abs(t.top+t.bottom-c.top-c.bottom)/2:Math.abs(t.left+t.right-c.left-c.right)/2;if(o&&a>0)continue;let f=r+a*3+d*.2+(o?t.top:t.left)*.02;f<u&&(u=f,l=e)}let d=n.querySelector(`[data-scroll]`),f=!!d?.contains(i),p=!!l&&!d?.contains(l);(o||!d||l&&!p||!f&&l&&t!==`up`||!Zp(d,s?120:-120))&&l&&(l.focus(),e.sfx(`move`))}var $p=(e,t)=>Z(`dl.saveline`,Z(`div`,Z(`dt`,`Rider`),Z(`dd`,e.name)),Z(`div`,Z(`dt`,`Season`),Z(`dd`,String(e.season))),Z(`div`,Z(`dt`,`Rank`),Z(`dd`,e.qualified?e.log.length?Yd(t.myRank()):`No points yet`:`Not on tour yet`)),Z(`div`,Z(`dt`,`Cash`),Z(`dd`,bu(e.cash))));function em(e){Xp(e),!e.career&&e.hasSave()&&e.loadCareer();let t=e.career;Of(),Lf(e),e.music(`menu`);let n=()=>im(e),r=()=>em(e);e.show(`title`,Z(`div.screen.title`,Z(`div`,Z(`h1`,qp[0],Z(`em`,qp[1])),Z(`p.tagline`,`Bodyboard the heaviest waves on Earth. Train your moves, shape your board, win the world tour.`),t?$p(t.save,t):null,Z(`div.row`,t?Q(`Continue`,`.go`,()=>Np(e),{autofocus:!0}):null,Q(`New career`,t?`.ghost`:`.go`,()=>t?Ff(e,{title:`Start again?`,text:`This replaces ${t.save.name}'s career, with all its money, boards and results. You cannot get it back.`,yes:`Replace it`,danger:!0,onYes:n,onNo:r}):n(),{autofocus:!t}),Q(`Settings`,`.ghost`,()=>dm(e,r)),Q(`Controls`,`.ghost`,()=>lm(e,r))))))}var tm=(e,t=Xu(`tern`))=>{let n=Ad.find(t=>t.id===e.paint)?.paint??t,r=kd.find(t=>t.id===e.suit)??kd[0];return{deck:n.deck,slick:n.slick,rail:n.rail,tail:t.tail,suit:r.suit,suit2:r.suit2,skin:jd[e.skin],hair:Md[e.hair],fins:n.rail}},nm=[`Maya`,`Leo`,`Isla`,`Tane`,`Rosa`,`Kai`,`Noor`,`Bram`,`Lucia`,`Ash`,`Joss`,`Mina`];function rm(e,t,n,r,i){let a=t,o={...n},s=Z(`div.preview`),c=Xu(e.career?.save.board??`tern`),l=Z(`input`,{type:`text`,value:a,maxLength:18,"data-k":`name`,"aria-label":`Rider name`,autocomplete:`off`,spellcheck:!1,placeholder:`Rider name`});l.addEventListener(`input`,()=>{a=l.value,r(a,o)}),l.addEventListener(`keydown`,t=>{let n={Enter:i,ArrowDown:()=>Qp(e,`down`),ArrowUp:()=>Qp(e,`up`),Escape:()=>Qp(e,`back`)};n[t.key]&&(t.preventDefault(),n[t.key]())});let u=()=>s.replaceChildren(Uf(tm(o,c))),d=(e,t,n)=>{let i=Z(`div.swatches`,{role:`group`,"aria-label":e}),s=Z(`span.picked`),c=()=>{[...i.children].forEach((e,n)=>e.setAttribute(`aria-pressed`,String(t[n].on()))),s.textContent=t.find(e=>e.on())?.name??``};return t.forEach((e,t)=>i.append(Rf(n+t,e.colours,e.name,!1,()=>{o={...o,...e.put},c(),u(),r(a,o)}))),c(),Z(`div.lookrow`,Z(`label`,e,s),i)};u();let f=Q(`Suggest a name`,`.ghost.small`,()=>{let e=nm.filter(e=>e!==a);a=l.value=e[Math.floor(Math.random()*e.length)],r(a,o)},{"data-k":`suggest`});return Z(`div.looks`,Z(`div.lookleft`,s,Z(`div.namebox`,Z(`label`,`Name`),Z(`div.row`,l,f))),Z(`div.stack`,d(`Wetsuit`,kd.map(e=>({colours:[e.suit,e.suit2],name:e.name,put:{suit:e.id},on:()=>o.suit===e.id})),`suit`),d(`Board colours`,Ad.map(e=>{let t=e.paint??c;return{colours:[t.deck,t.slick,t.rail],name:e.name,put:{paint:e.id},on:()=>o.paint===e.id}}),`paint`),d(`Skin`,jd.map((e,t)=>({colours:[e],name:`Skin tone ${t+1}`,put:{skin:t},on:()=>o.skin===t})),`skin`),d(`Hair`,Md.map((e,t)=>({colours:[e],name:[`Black`,`Dark brown`,`Light brown`,`Blond`,`Red`][t],put:{hair:t},on:()=>o.hair===t})),`hair`)))}function im(e){let t=nm[Math.floor(Math.random()*nm.length)],n={suit:`night`,paint:`stock`,skin:1,hair:1},r=()=>{e.newCareer(t).setLook(n),e.saveGame(),Of(),e.sfx(`start`),ep(e)};Pf(e,{name:`new`,title:`Your rider`,sub:`You can change all of this later, in the van.`,cash:!1,back:()=>em(e),body:()=>rm(e,t,n,(e,r)=>{t=e,n=r},r),foot:()=>Q(`Start career`,`.go`,r,{autofocus:!0,"data-sfx":`none`})})}var am={complete:`Rode it to the end`,kickout:`Kicked out`,faded:`Lost the wave`,wipeout:`Wiped out`};function om(e){let t=new Map;for(let n of e.moves){let e=t.get(n.name);e?(e.n++,e.pts+=n.pts):t.set(n.name,{name:n.name,note:n.note??``,pts:n.pts,n:1})}return[...t.values()]}function sm(e,t,n,r){let i=[...t.judges].map((e,t)=>[e,t]).sort((e,t)=>e[0]-t[0]),a=new Set([i[0]?.[1],i[i.length-1]?.[1]]),o=performance.now(),s=e=>()=>{performance.now()-o>450&&e()};e.show(`card`,Z(`div.screen.scrim`,Z(`div.card.wcard`,Z(`div.wc-score`,Z(`div.bigscore`+(t.score>=8?`.gold`:``),Z(`small`,am[t.why]??``),t.score.toFixed(2)),Z(`div.judges`,{"aria-label":`Judges`},t.judges.map((e,t)=>Z(`i`+(a.has(t)?`.drop`:``),{style:{animationDelay:t*.14+`s`}},e.toFixed(1)))),Z(`p.fine`,`Highest and lowest are dropped.`)),Z(`div.wc-side`,t.moves.length?Z(`ul.mlist`,{"data-scroll":1},om(t).map(e=>Z(`li`,Z(`span`,e.name+(e.n>1?` × ${e.n}`:``)),e.note?Z(`small`,e.note):null,Z(`b`,`+`+e.pts.toFixed(1))))):Z(`p.empty`,`Carve, spin, hit the lip or find a barrel to put points on the board.`),t.lines.length?Z(`div.notes`,t.lines.map(e=>Z(`span`,e))):null),r.extra?Z(`div.wc-extra`,r.extra):null,Z(`div.row.end.wc-foot`,r.back?Q(r.backLabel??`Back`,`.ghost`,s(r.back),{"data-back":1}):null,Q(r.nextLabel,`.go`,s(r.next),{autofocus:!0,...r.back?{}:{"data-back":1}})))));let c=e.screen;setTimeout(()=>{c?.isConnected&&e.sfx(t.score>=8?`scoreBig`:`score`)},cf()?0:900)}function cm(e){let t=e.ctl.keys,n=(...e)=>e.map(e=>Z(`kbd`,[...new Set(t[e].map(_u))].join(` / `))),r=(e,t,n,r)=>Z(`div.ctl`,Z(`b`,e),Z(`span.kk`,t),Z(`span.kk`,Z(`kbd.pad`,n)),Z(`p`,r));return Z(`div.ctls`,Z(`div.ctl.head`,Z(`b`,`Action`),Z(`span`,`Keyboard`),Z(`span`,`Gamepad`),Z(`p`,`What it does`)),r(`Steer`,[Z(`kbd`,`W A S D`),Z(`kbd`,`Arrows`)],`Left stick`,`Point where you want to go on the wave.`),r(`Pop`,n(`pop`),`A`,`Tap as you leave the lip for a higher air.`),r(`Spin`,n(`spin`),`X`,xu.spin.how.replace(`Press Spin on the face.`,`Spin on the face, or in the air once you have learned it.`)),r(`Roll`,n(`roll`),`B`,`Roll in the air, once you have learned El Rollo.`),r(`Flip`,n(`flip`),`Y`,`Backflip in the air, once you have learned it.`),r(`Stall`,n(`stall`),`Triggers`,`Slow down to sit in the barrel. In the air it starts an Invert.`),r(`Kick out`,n(`kickout`),`Back`,`End the ride and keep your points.`),r(`Pause`,n(`pause`),`Start`,`Stop the game and open the menu.`),Z(`p.fine`,`On a touch screen, drag on the left side to steer and use the buttons on the right.`))}function lm(e,t){Pf(e,{name:`controls`,title:`Controls`,cash:!1,back:t,body:()=>cm(e)})}function um(e){let t=e.settings,n=n=>r=>{t[n]=r,e.applySettings()},r=[{v:!0,name:`On`},{v:!1,name:`Off`}];return Z(`div.fields`,Sf(`v-master`,`Overall volume`,t.master,n(`master`)),Sf(`v-sfx`,`Sound effects`,t.sfx,t=>{n(`sfx`)(t),e.sfx(`select`)}),Sf(`v-music`,`Music`,t.music,n(`music`)),Cf(`quality`,`Graphics`,[{v:0,name:`Low`},{v:1,name:`Medium`},{v:2,name:`High`}],t.quality,n(`quality`)),Z(`p.fine`,`Choose a lower setting if the game does not run smoothly.`),Cf(`coach`,`Coaching hints`,r,t.coach,n(`coach`)),Cf(`shake`,`Screen shake`,r,t.shake,n(`shake`)))}function dm(e,t){Pf(e,{name:`settings`,title:`Settings`,cash:!1,back:t,body:()=>um(e)})}var fm={text:``};function pm(e){let t=()=>pm(e);e.show(`pause`,Z(`div.screen.scrim`,Z(`div.card.stack.pause`,Z(`h2`,`Paused`),Q(`Resume`,`.go`,()=>e.pause(!1),{autofocus:!0}),e.opts?.canRestart?Q(`New wave`,``,()=>{e.paused=!1,e.show(``,null),e.action(`restart`)}):null,Q(`Controls`,`.ghost`,()=>lm(e,t)),Q(`Settings`,`.ghost`,()=>dm(e,t)),Q(`Leave the water`,`.ghost`,()=>e.quitRide()),fm.text?Z(`p.fine`,fm.text):null)))}var mm={master:.8,sfx:.9,music:.6,quality:2,coach:!0,shake:!0},hm=`slabtour-settings-v1`,gm=`slabtour-save-v1`;function _m(){try{let e=JSON.parse(localStorage.getItem(hm)??`{}`),t=(e,t)=>typeof e==`number`&&isFinite(e)?Math.min(1,Math.max(0,e)):t;return{master:t(e.master,mm.master),sfx:t(e.sfx,mm.sfx),music:t(e.music,mm.music),quality:[0,1,2].includes(e.quality)?e.quality:mm.quality,coach:typeof e.coach==`boolean`?e.coach:mm.coach,shake:typeof e.shake==`boolean`?e.shake:mm.shake}}catch{return{...mm}}}function vm(e){try{localStorage.setItem(hm,JSON.stringify(e))}catch{}}function ym(){try{let e=localStorage.getItem(gm);return e?JSON.parse(e):null}catch{return null}}function bm(e){try{return localStorage.setItem(gm,JSON.stringify(e)),!0}catch{return!1}}function xm(){try{localStorage.removeItem(gm)}catch{}}var Sm=34,Cm=Math.PI*2,wm=(e,t=0,n=1)=>e<t?t:e>n?n:e,Tm=(e,t,n)=>e+(t-e)*n,Em=(e,t=0)=>Number.isFinite(e)?e:t,Dm=(e,t)=>e+Math.random()*(t-e),Om=e=>e[Math.random()*e.length|0],km=e=>440*2**((e-69)/12);function Am(e,t,n){let r=e.sampleRate,i=Math.floor(n*r),a=Math.floor(.25*r),o=e.createBuffer(2,i,r),s=new Float32Array(i+a);for(let e=0;e<2;e++){let n=0,r=0,c=0,l=0;for(let e=0;e<i+a;e++){let i=Math.random()*2-1;t===`white`?s[e]=i:t===`pink`?(n=.99765*n+i*.099046,r=.963*r+i*.2965164,c=.57*c+i*1.0526913,s[e]=n+r+c+i*.1848):(l=l*.996+i*.06,s[e]=l)}let u=o.getChannelData(e),d=0;for(let e=0;e<i;e++){let t=s[e];if(e<a){let n=e/a*Math.PI/2;t=t*Math.sin(n)+s[i+e]*Math.cos(n)}u[e]=t,d+=t*t}let f=.2/Math.sqrt(d/i);for(let e=0;e<i;e++)u[e]*=f}return o}function jm(e){let t=e.sampleRate,n=t*9,r=e.createBuffer(1,n,t),i=r.getChannelData(0);for(let[e,t]of[[63,.65],[207,.35]]){let r=Array.from({length:e},()=>Math.random()*2-1);for(let a=0;a<n;a++){let o=a/n*e,s=o|0,c=o-s,l=c*c*(3-2*c);i[a]+=t*(r[s]+(r[(s+1)%e]-r[s])*l)}}return r}function Mm(e,t,n,r){let i=e.sampleRate,a=Math.floor(t*i),o=Math.floor(r*i),s=e.createBuffer(2,a,i);for(let e=0;e<2;e++){let t=s.getChannelData(e),r=0,i=0;for(let e=o;e<a;e++){let s=(e-o)/(a-o),c=Tm(.7,n,s);r+=(Math.random()*2-1-r)*c,t[e]=r*(1-s)**2*Math.exp(-3.2*s),i+=t[e]*t[e]}let c=1/Math.sqrt(i);for(let e=0;e<a;e++)t[e]*=c}return s}function Nm(e,t,n,r,i,a,o){let s=Math.floor(n*t),c=new Float32Array(s),l=t/e,u=i*.5,d=Math.floor(l-u-.2),f=l-u-d,p=(1-f)/(1+f),m=.001**(1/(e*a)),h=new Float32Array(d),g=0,_=0;for(let e=0;e<d;e++)g+=(Math.random()*2-1-g)*r,h[e]=g,_+=g;_/=d;let v=Math.max(1,Math.floor(d*o)),y=0,b=0,x=0;for(let e=0;e<s;e++){let t=e<d?h[e]-_-.8*(h[(e-v+d)%d]-_):0,n=e>=d?c[e-d]:0,r=m*((1-u)*n+u*y);y=n;let i=p*r+b-p*x;b=r,x=i,c[e]=t+i}return c}function Pm(e,t,n){if(e===`nylon`)return Nm(t,n,2.2,.32,.75,2.6,.22);if(e===`electric`)return Nm(t,n,2.2,.62,.35,3.4,.13);if(e===`mute`)return Nm(t,n,.35,.4,.9,.32,.16);let r=Math.floor((e===`bass`?1.3:e===`rhodes`?2.4:e===`bell`?2:.8)*n),i=new Float32Array(r);for(let a=0;a<r;a++){let r=a/n,o=Cm*t*r;e===`bass`?i[a]=(Math.sin(o)+.45*Math.sin(2*o)*Math.exp(-r*5)+.22*Math.sin(3*o)*Math.exp(-r*9))*Math.exp(-r*2.4):e===`rhodes`?i[a]=Math.sin(o+1.1*Math.exp(-r*4)*Math.sin(o))*Math.exp(-r*1.9)+.12*Math.sin(o*7)*Math.exp(-r*16):e===`marimba`?i[a]=Math.sin(o)*Math.exp(-r*7)+.28*Math.sin(3.93*o)*Math.exp(-r*22)+.08*Math.sin(9.2*o)*Math.exp(-r*45):i[a]=Math.sin(o)*Math.exp(-r*3)+.35*Math.sin(2.76*o)*Math.exp(-r*6)+.16*Math.sin(5.4*o)*Math.exp(-r*11)}return i}function Fm(e,t){let n={kick:.4,snare:.28,rim:.09,hat:.07,open:.32,shaker:.11,tom:.4,chuck:.07,clap:.22}[e],r=Math.floor(n*t),i=new Float32Array(r),a=0,o=0,s=0,c=0;for(let n=0;n<r;n++){let r=n/t,l=Math.random()*2-1;s=l-c,c=l,o+=(l-o)*.25,e===`kick`?(a+=Cm*(46+95*Math.exp(-r*32))/t,i[n]=Math.sin(a)*Math.exp(-r*9)+o*.5*Math.exp(-r*200)):e===`tom`?(a+=Cm*(92+60*Math.exp(-r*18))/t,i[n]=Math.sin(a)*Math.exp(-r*9)+o*.25*Math.exp(-r*60)):e===`snare`?(a+=Cm*(178+60*Math.exp(-r*40))/t,i[n]=Math.sin(a)*.6*Math.exp(-r*20)+(l*.5+s*.2)*Math.exp(-r*17)):e===`rim`?i[n]=(Math.sin(Cm*1650*r)+.6*Math.sin(Cm*830*r))*Math.exp(-r*75)+o*.3*Math.exp(-r*150):e===`hat`?i[n]=s*Math.exp(-r*70):e===`open`?i[n]=s*Math.exp(-r*13):e===`shaker`?i[n]=(s*.6+l*.2)*Math.min(1,r*45)*Math.exp(-Math.max(0,r-.022)*48):e===`chuck`?i[n]=(o+l*.25)*Math.exp(-r*60):i[n]=(l*.5+o)*(Math.exp(-(r%.011)*160)*+(r<.033)+(r>=.033?Math.exp(-(r-.033)*26):0))}return i}function Im(e,t){let n=1e-6;for(let t of e)n=Math.max(n,Math.abs(t));let r=Math.floor(.012*t),i=e.length;for(let t=0;t<i;t++)e[t]*=.9/n*Math.min(1,(i-1-t)/r);return e}var Lm=class{a;c;prio;set;nodes=[];out;dying=!1;srcs=[];live=0;constructor(e,t,n,r){this.a=e,this.c=t,this.prio=n,this.set=r,this.out=this.add(t.createGain()),r.add(this)}add(e){return this.nodes.push(e),e}src(e){return this.add(e),this.srcs.push(e),this.live++,e.onended=()=>{--this.live<=0&&this.free()},e}noise(e,t,n,r=1){let i=this.src(this.c.createBufferSource());return i.buffer=this.a.noise(e),i.loop=!0,i.playbackRate.value=r,i.start(t,Math.random()*4),i.stop(t+n),i}osc(e,t,n,r){let i=this.src(this.c.createOscillator());return i.type=e,i.frequency.setValueAtTime(t,n),i.start(n),i.stop(n+r),i}play(e,t,n=1){let r=this.src(this.c.createBufferSource());return r.buffer=e,r.playbackRate.value=n,r.start(t),r}filt(e,t,n=.7){let r=this.add(this.c.createBiquadFilter());return r.type=e,r.frequency.value=t,r.Q.value=n,r}gain(e){let t=this.add(this.c.createGain());return t.gain.value=e,t}pan(e){let t=this.add(this.c.createStereoPanner());return t.pan.value=wm(e,-1,1),t}env(e,t,n,r,i=0){let a=this.gain(0),o=a.gain,s=e+t+i;return o.setValueAtTime(0,e),o.linearRampToValueAtTime(n,e+t),i&&o.setValueAtTime(n,s),o.exponentialRampToValueAtTime(Math.max(1e-5,n*.002),s+r),o.linearRampToValueAtTime(0,s+r+.01),a}sweep(e,t,n){e.setValueAtTime(n[0][1],t+n[0][0]);for(let r=1;r<n.length;r++)e.exponentialRampToValueAtTime(n[r][1],t+n[r][0])}chain(...e){for(let t=0;t<e.length;t++)e[t].connect(e[t+1]??this.out)}burst(e,t,n,r,i,a,o,s,c=0,l){let u=this.noise(e,t,a+c+s+.03),d=this.filt(n,typeof r==`number`?r:r[0][1],i);typeof r!=`number`&&this.sweep(d.frequency,t,r);let f=this.env(t,a,e===`brown`?o:o*2.8,s,c);return l===void 0?this.chain(u,d,f):this.chain(u,d,f,this.pan(l)),d}thud(e,t,n,r,i){let a=this.osc(`sine`,t,e,i+.03);this.sweep(a.frequency,e,[[0,t],[i*.6,n]]),this.chain(a,this.env(e,.003,r,i))}kill(e){if(!this.dying){this.dying=!0,this.out.gain.setTargetAtTime(0,e,.012);for(let t of this.srcs)try{t.stop(e+.07)}catch{}}}free(){for(let e of this.nodes)e.disconnect();for(let e of this.srcs)e.onended=null;this.nodes.length=0,this.srcs.length=0,this.set.delete(this)}},Rm=class{a;c;nodes=[];out;srcs=[];last=new Map;endAt=1/0;constructor(e,t,n,r){this.a=e,this.c=t,this.out=this.add(t.createGain());let i=this.out.gain,a=t.currentTime;i.setValueAtTime(0,a),i.linearRampToValueAtTime(1,a+r),this.out.connect(n)}add(e){return this.nodes.push(e),e}gain(e,t){let n=this.add(this.c.createGain());return n.gain.value=e,t&&n.connect(t),n}filt(e,t,n=.7,r){let i=this.add(this.c.createBiquadFilter());return i.type=e,i.frequency.value=t,i.Q.value=n,r&&i.connect(r),i}loop(e,t=1){let n=this.add(this.c.createBufferSource());return n.buffer=e,n.loop=!0,n.playbackRate.value=t,n.start(0,Math.random()*e.duration*.9),this.srcs.push(n),n}osc(e,t){let n=this.add(this.c.createOscillator());return n.type=e,n.frequency.value=t,n.start(),this.srcs.push(n),n}layer(e,t,n,r,i,a=1){let o=this.loop(this.a.noise(e),a);for(let e of t)o.connect(e),o=e;if(n){let e=this.gain(1),t=this.gain(r,void 0);n.connect(t),t.connect(e.gain),o.connect(e),o=e}let s=this.gain(0,i);return o.connect(s),s}set(e,t,n=.06){let r=this.last.get(e);r!==void 0&&Math.abs(t-r)<=Math.abs(r)*.004+1e-5||(this.last.set(e,t),e.setTargetAtTime(t,this.c.currentTime,n))}fade(e){if(this.endAt<1/0)return;let t=this.c.currentTime,n=this.out.gain;n.cancelScheduledValues(t),n.setTargetAtTime(0,t,e/5),this.endAt=t+e}free(){for(let e of this.srcs)try{e.stop()}catch{}for(let e of this.nodes)e.disconnect();this.nodes.length=0,this.srcs.length=0,this.last.clear()}},zm=class extends Rm{o;side;t0=-1;thump=.8;drip=.2;bub=0;wasTube=!1;tubeIn;dryLP;wet;water;roarPan;hissPan;bed;deep;mid;crash;midF;deepF;hiss;hissF;chat;chatW;spray;foam;fizz;drag;wind;windF;drone;churn;constructor(e,t,n,r){super(e,t,n,.7),this.o=r,this.side=-r.dir;let i=e.wobble(),a=this.loop(i,.35),o=this.loop(i,1.3),s=this.chatW=this.loop(i,3);this.dryLP=this.filt(`lowpass`,18e3,.5,this.out),this.water=this.gain(1,this.dryLP),this.wet=this.gain(0,this.out),this.tubeIn=this.gain(.5);let c=this.filt(`highpass`,170,.5);this.tubeIn.connect(c),this.water.connect(this.tubeIn);let l=this.add(t.createConvolver());l.normalize=!1,l.buffer=e.room();let u=this.filt(`lowpass`,2600,.6,this.wet);l.connect(u),c.connect(l);for(let[e,n]of[[8.3,-.5],[11.9,.5]]){let i=this.add(t.createDelay(.05)),a=this.gain(.66),o=this.filt(`lowpass`,2300,.4),s=this.add(t.createStereoPanner());i.delayTime.value=e/1e3*(.7+r.H*.14),s.pan.value=n,c.connect(i),i.connect(o),o.connect(a),a.connect(i),o.connect(s),s.connect(this.wet)}this.roarPan=this.add(t.createStereoPanner()),this.roarPan.connect(this.water),this.roarPan.pan.value=this.side*.6,this.deepF=this.filt(`lowpass`,110,.8),this.midF=this.filt(`bandpass`,700,.45),this.deep=this.layer(`brown`,[this.deepF],o,.45,this.roarPan,.8),this.mid=this.layer(`pink`,[this.midF],o,.3,this.roarPan),this.crash=this.layer(`white`,[this.filt(`highpass`,1900,.5),this.filt(`lowpass`,7500,.4)],s,.5,this.roarPan,.9),this.bed=this.layer(`pink`,[this.filt(`lowpass`,420,.4),this.filt(`highpass`,45,.5)],a,.4,this.water,.7),this.hissPan=this.add(t.createStereoPanner()),this.hissPan.connect(this.water),this.hissF=this.filt(`bandpass`,1500,.55),this.hiss=this.layer(`white`,[this.hissF],o,.18,this.hissPan),this.chat=this.layer(`pink`,[this.filt(`bandpass`,240,1.1)],s,.95,this.hissPan,1.1),this.spray=this.layer(`white`,[this.filt(`highpass`,2800,.6)],s,.35,this.hissPan,1.05),this.foam=this.layer(`pink`,[this.filt(`lowpass`,620,.9),this.filt(`highpass`,70,.5)],s,.8,this.water,.9),this.fizz=this.layer(`white`,[this.filt(`bandpass`,5200,.6)],o,.4,this.water),this.drag=this.layer(`pink`,[this.filt(`bandpass`,480,1.6)],s,.8,this.hissPan),this.windF=this.filt(`bandpass`,600,.8),this.wind=this.layer(`pink`,[this.windF],o,.35,this.out),this.churn=this.layer(`brown`,[this.filt(`lowpass`,420,1.2)],s,.85,this.out,1.4),this.drone=this.gain(0,this.out);let d=74-r.H*7;for(let[e,t]of[[1,.5],[1.007,.5],[2.02,.16]])this.osc(`sine`,d*e).connect(this.gain(t,this.drone));let f=this.loop(e.noise(`pink`)),p=this.filt(`bandpass`,d*3.1,9,this.gain(1.6,this.drone));f.connect(p)}update(e,t){let n=this.c.currentTime;t=wm(Em(t),0,.1);let r=this.a,i=wm(Em(e.V)/13,0,1.15),a=wm(Em(e.H,2),.5,5),o=this.o.power,s=wm(a/3.7,.2,1.2)**.8,c=Em(e.curlDist,20),l=wm(Math.abs(Em(e.lean))),u=Math.exp(c>0?-c/9:c/25),d=e.inTube,f=e.mode===`air`,p=e.mode===`wipe`,m=e.mode===`done`,h=e.mode===`ride`,g=h&&e.inFoam;if((h||f)&&u>.3&&(this.thump-=t*(.5+u))<0&&(this.thump=Dm(.45,1.25),r.lipThump(u*s*(.45+.55*o)*(f?.4:1),this.side*(d?.2:.55))),d&&(this.drip-=t)<0&&(this.drip=Dm(.07,.34),r.drip()),p&&(this.bub-=t)<0&&(this.bub=Dm(.03,.11),r.bubble()),n-this.t0<.03&&d===this.wasTube)return;this.t0=n,this.wasTube=d;let _=m?.3:1,v=m?.7:.09,y=(.08+.92*u)*(.4+.6*s)*(.55+.45*o)*_;this.set(this.water.gain,f?Tm(.5,.26,wm(Em(e.airH)/1.6)):p?.8:1,f?.07:.05),this.set(this.bed.gain,.42*_,.3),this.set(this.deep.gain,.85*y*u**.6*(d?.5:1),v*1.5),this.set(this.deepF.frequency,230-90*u*s,.2),this.set(this.mid.gain,1.75*y,v),this.set(this.midF.frequency,950-520*u*(.5+.5*s),.2),this.set(this.crash.gain,.62*y*(.5+.5*wm(Em(e.p))),v),this.set(this.roarPan.pan,this.side*(d?.12:.78-.4*u),.15);let b=+!!h,x=i**1.5;this.set(this.hiss.gain,b*(.03+.62*x)*(g?.35:1)*(e.stalling?.6:1),h?.07:.025),this.set(this.hissF.frequency,750+3300*i+500*l,.09),this.set(this.chat.gain,b*(.08+.75*i*i)*(g?1.8:1),.05),this.set(this.chatW.playbackRate,1.5+5*i,.1),this.set(this.spray.gain,b*l*l*.55*(.15+i)*(g?.4:1),.045),this.set(this.hissPan.pan,wm(Em(e.lean),-1,1)*-.45*this.side,.1),this.set(this.foam.gain,g?1.25*(.6+.4*s):0,.08),this.set(this.fizz.gain,g?.5:p?.12:0,g?.1:.4),this.set(this.drag.gain,b*(e.stalling?.55*(.3+i):0),.06),this.set(this.wind.gain,f?.5+.5*wm(Em(e.airH)/2):b*.16*x,f?.09:.06),this.set(this.windF.frequency,f?620+380*wm(Em(e.airH)/2.5):420,.15),this.set(this.churn.gain,p?1.7:0,p?.12:.35),this.set(this.dryLP.frequency,d?850:18e3,d?.12:.05),this.set(this.wet.gain,d?1.1:0,d?.12:.16),this.set(this.drone.gain,d?.13*(.6+.4*this.o.hollow):0,d?.35:.15)}},Bm=class extends Rm{wave=.3;gull=5;last0;constructor(e,t,n){super(e,t,n,1.8);let r=this.loop(e.wobble(),.12),i=this.loop(e.wobble(),.3);this.last0=t.currentTime,this.layer(`brown`,[this.filt(`lowpass`,260,.4)],r,.4,this.out,.7).gain.value=.1,this.layer(`pink`,[this.filt(`bandpass`,560,.7)],i,.7,this.out,.8).gain.value=.09}tick(){let e=this.c.currentTime,t=e-this.last0;this.last0=e,this.endAt<1/0||((this.wave-=t)<0&&(this.wave=Dm(4.2,7.5),this.a.shoreWave(this.out)),(this.gull-=t)<0&&(this.gull=Dm(11,32),this.a.gulls(this.out)))}},Vm={"":[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],maj9:[0,4,11,14],add9:[0,4,7,14],6:[0,4,7,9],sus4:[0,5,7],"7sus4":[0,5,7,10],m9:[0,3,10,14]},Hm={C:0,D:2,E:4,F:5,G:7,A:9,B:11},Um=[0,2,4,5,7,9,11],Wm=[0,2,3,5,7,8,10],Gm=e=>{let t=/^([A-G])([#b]?)(.*)$/.exec(e),n=(Hm[t[1]]+(t[2]===`#`?1:t[2]===`b`?11:0))%12;return{root:n,tones:Vm[t[3]].map(e=>(n+e)%12)}},Km={menu:{bpm:80,swing:.2,key:2,scale:Um,tonic:62,vol:1.05,mix:[.95,.62,.5,2.6,.4],form:`A0 A1 B1 A2 C1 B2 A2 C2 B1 C0`,sec:{A:`Dmaj7 Dmaj7 Gmaj7 Gmaj7 Bm7 A6 Gmaj7 A7sus4`,B:`Gmaj7 A6 F#m7 Bm7 Em7 A7sus4 Dmaj9 Dmaj7`,C:`Bm7 F#m7 Gmaj7 Dadd9 Em7 F#m7 Gmaj7 A7sus4`},tune:{A:[`....4.5.4...2.....1.2...4.......`,`....4.5.7...5...4...2.1...0.....`],B:[`7...6.4...5.....4...2.1...2.....`,`7...8.7...4.....5.4.2...1.......`],C:[`..2.4...7...6.4...4.2...1.......`,`..2.4...5.4.2...1...2...0.......`]}},beach:{bpm:96,swing:.12,key:7,scale:Um,tonic:67,vol:.9,mix:[1.35,.76,.57,.65,.36],form:`A1 A2 B2 A2 C1 B2 C2 A1 B3 A0`,sec:{A:`G Cadd9 G D Em7 Cadd9 G Dsus4`,B:`Cadd9 D G Em7 Cadd9 D G G`,C:`Am7 Bm7 Cadd9 D Am7 Bm7 Cadd9 Dsus4`},tune:{A:[`0.2.4...2.4.5...4...2.0...1.....`,`0.2.4...2.4.7...5...4.2...4.....`],B:[`..7.7.5.4...2...4.5.4.2...0.....`,`..7.7.8.7...4...5.4.2.1...0.....`],C:[`4...5.4.2.......2...4.2.1.......`,`4...5.7.4.......5.4.2...1.......`]}},ride:{bpm:126,swing:0,key:4,scale:Wm,tonic:64,vol:1.15,mix:[1.5,1.15,.42,.52,.42],form:`A1 A2 B2 A2 C2 B3 A1 C2 A3 B2 C1`,sec:{A:`Em Em G D Em Em C D`,B:`C D Em G C D Em Em`,C:`Am Em C G Am Em F B7`},tune:{A:[`0.0.2.3.4.4.3.2.0...2...4.......`,`0.0.2.3.4.4.6.4.7...6.4...2.....`],B:[`7...6.4.5...4.2.3...2.0...2.....`,`7...8.7.6...4...3.4.3.2...0.....`],C:[`4.4.4.5.4.2.0...0.2.3.4...2.....`,`4.4.4.5.7.5.4...3.2.0.2...0.....`]}},heat:{bpm:142,swing:0,key:9,scale:Wm,tonic:57,vol:1.1,mix:[2.2,1.18,.43,.43,.43],form:`A1 B2 A2 C2 A3 B2 C3 A1 D1 C3`,sec:{A:`Am Am F G Am Am F E7`,B:`Dm Am F G Dm F E7 E7`,C:`F G Am Am F G C E7`,D:`Am Am Am Am F F G E7`},tune:{A:[`0.....2.0...4...3.2...0.........`,`0.....2.0...4...5.4...2.........`],B:[`3...3.4.5...4...2.....0.2.......`,`3...3.4.5...7...6.....4.........`],C:[`4...4.5.4...2...4...6...7.......`,`7...6...5...4...2.4...2.0.......`],D:[`0...........2...............4...`,`0...........4...............3...`]}}},qm=[`0.2.1.3.0.2.3.1.`,`0..2.3.1.2.3..1.`,`0.3.2.1.4.2.3.1.`,`0.2.3.4.3.2.1.2.`],Jm=[`D...D.xU..U.x.U.`,`D..UD.xU.UD.x.DU`,`D...x.DU..DUx...`],Ym=class extends Rm{track;song;voices=new Set;intensity=.5;next;step=0;bar=0;form;fi=0;pass=0;gtr;lead;low;kit;padF;verb;L;R;ch=Gm(`C`);vo=[];mid=62;pick=0;leadInst=`nylon`;sing=!0;line=[];constructor(e,t,n,r,i,a){super(e,t,n,a),this.track=i;let o=this.song=Km[i],s=i===`menu`||i===`beach`;this.next=t.currentTime+.12,this.form=o.form.split(` `).map(e=>({s:e[0],e:+e[1]}));let c=this.gain(o.vol,this.out),l=this.filt(`lowpass`,s?6200:9500,.4,c);this.verb=this.gain(s?.3:.2,r),this.out.connect(this.verb);let[u,d,f,p,m]=o.mix;this.gtr=this.gain(u);let h=this.filt(`peaking`,210,.9);h.gain.value=3;let g=this.filt(`highpass`,95,.5,h);this.gtr.connect(g),h.connect(l);let _=this.add(t.createStereoPanner()),v=this.add(t.createStereoPanner());_.pan.value=-.4,v.pan.value=.4,_.connect(this.gtr),v.connect(this.gtr),this.L=_,this.R=v,this.lead=this.gain(d);let y=this.gain(1,l);this.osc(`sine`,s?4.2:6.3).connect(this.gain(s?.12:.3,void 0)).connect(y.gain),this.lead.connect(y),this.low=this.gain(f,c),this.kit=this.gain(p,l),this.padF=this.filt(`lowpass`,s?750:950,.6,this.gain(m,l)),this.osc(`sine`,.07).connect(this.gain(180,void 0)).connect(this.padF.frequency)}tick(e){let t=this.c.currentTime,n=60/this.song.bpm/4;for(this.next<t-.05&&(this.next=t+.03);this.next<t+e&&this.next<this.endAt;){let e=this.step&1?this.song.swing*n:0;this.play(this.next+e,n),this.next+=n,++this.step===16&&(this.step=0,++this.bar===8&&(this.bar=0,++this.fi===this.form.length&&(this.fi=0,this.pass++)))}}note(e,t,n,r,i,a=0){if(r<.004)return;let o=new Lm(this.a,this.c,0,this.voices),s=this.a.tone(e,t);o.out.gain.value=r;let c=o.play(s.buf,n,s.rate*Dm(.9988,1.0012));o.chain(c),a&&(o.out.gain.setValueAtTime(r,n),o.out.gain.setTargetAtTime(0,n+a,.025),c.stop(n+a+.2)),o.out.connect(i)}hit(e,t,n,r=1){let i=new Lm(this.a,this.c,0,this.voices);i.out.gain.value=n*Dm(.88,1.08),i.chain(i.play(this.a.drum(e),t,r*Dm(.985,1.015))),i.out.connect(this.kit)}pads(e,t,n){let r=new Lm(this.a,this.c,0,this.voices),i=r.env(e,t*.22,n,t*.75,t*.66);for(let n of this.vo.slice(1,5))for(let a of[-6,6]){let o=r.osc(`sawtooth`,km(n),e,t*1.66);o.detune.value=a+Dm(-2,2),o.connect(i)}i.connect(r.out),r.out.connect(this.padF)}voice(e){let t=[],n=1e9;for(let r=52;r<64;r++){if(!e.tones.includes(r%12))continue;let i=[r];for(let t=r+2;i.length<4;t++)e.tones.includes(t%12)&&i.push(t);let a=(i[0]+i[3])/2,o=Math.abs(a-this.mid)+.35*Math.abs(a-62);o<n&&(n=o,t=i)}return this.mid=(t[0]+t[3])/2,[40+(e.root+8)%12,...t]}degree(e){return this.song.tonic+12*Math.floor(e/7)+this.song.scale[e%7]}compose(e){let[t,n]=this.song.tune[e],r=this.bar/2,i=r%2?n:t,a=[];for(let e=0;e<32;e++){let t=i[e],n=t===`.`?null:parseInt(t,16);n!==null&&(e%8&&Math.random()<.1?n=null:e%4==2&&Math.random()<.15&&(n=Math.max(0,n+Om([-1,1]))),r===3&&e>20&&(n=null)),a.push(n)}this.line=a}play(e,t){let n=this.step,r=this.bar,i=this.form[this.fi],a=this.track,o=a===`menu`||a===`beach`,s=wm(Math.round(i.e+(this.intensity-.5)*2.4),0,3),c=r===7,l=()=>Dm(0,.006);n===0&&(r===0&&(this.pick=Math.random()*4|0,this.sing=s>=1&&(this.fi+this.pass)%4!=0,this.leadInst=a===`menu`?Om([`rhodes`,`nylon`]):a===`beach`?Om([`marimba`,`nylon`,`rhodes`]):`electric`),this.ch=Gm(this.song.sec[i.s].split(` `)[r]),this.vo=this.voice(this.ch),r%2==0&&this.compose(i.s),(s>=1||o)&&this.pads(e,t*16,o?.026+.006*s:.016+.006*s));let u=this.vo;if(a===`menu`||a===`beach`&&s===0){let t=qm[this.pick][n];t!==`.`&&this.note(`nylon`,u[+t],e+l(),(t===`0`?.3:.23)*Dm(.8,1.1),t%2?this.L:this.R)}else if(a===`beach`){let t=Jm[this.pick%3][n];if(t===`x`)this.hit(`chuck`,e,.2);else if(t!==`.`){let n=t===`U`;(n?u.slice(2).reverse():u).forEach((t,r)=>this.note(`nylon`,t,e+r*.011+l(),(n?.1:.155)*Dm(.85,1.1),r%2?this.L:this.R))}}else if(a===`ride`)n%2==0&&this.note(`mute`,u[n%8==6?2:0]+12,e+l(),.24*(n%8?.75:1),this.L),s>=2&&(n===4||n===12||n===14&&r%2==1)&&u.slice(2).forEach((t,n)=>this.note(`electric`,t,e+n*.007,.085,this.R));else{let t=[1,3,2,4,3,2,4,3][n%8];s>=1&&this.note(`mute`,u[t]+12,e+l(),.15*(n%4?.7:1),n%2?this.L:this.R),s>=2&&n===0&&u.slice(1).forEach((t,n)=>this.note(`electric`,t,e+n*.009,.09,this.R))}let d=this.line[r%2*16+n];if(this.sing&&d!=null){let t=this.degree(d);if(n%8==0){for(let e of[0,-1,1,-2,2])if(this.ch.tones.includes((t+e+120)%12)){t+=e;break}}let r={nylon:.36,rhodes:.15,marimba:.24,electric:.2,mute:0,bass:0,bell:0}[this.leadInst];this.note(this.leadInst,t,e+l()*1.5,r*(n%4?.8:1)*Dm(.85,1.08),this.lead),a===`heat`&&s===3&&this.note(`electric`,t+12,e,.09,this.lead)}let f=u[0]-(u[0]>45?12:0),p=this.ch.tones.includes((this.ch.root+7)%12)?7:12,m=(n,r,i)=>this.note(`bass`,n,e,r,this.low,t*i);o?s>=1&&(n===0?m(f,.24,8):n===10?m(f+(r%2?p:0),.18,3.5):n===14&&Math.random()<.4&&m(f+p,.14,1.6)):a===`ride`?n%2==0&&m(f+(n===6||n===14?12:n===12&&r%2?p:0),n%8?.15:.2,1.4):n%4!=1&&m(f+(n%8==6?12:0),n%4?.12:.19,n%4?.8:1.5);let h=c&&s>=2&&n>=10;if(a===`menu`)s>=1&&this.hit(`shaker`,e,n%4==2?.085:n%2?.03:.05),s>=2&&((n===0||n===10&&r%2)&&this.hit(`kick`,e,.24),(n===4||n===12)&&this.hit(`rim`,e,.08));else if(a===`beach`)s>=1&&this.hit(`shaker`,e,n%4==2?.1:n%2?.035:.055),s>=1&&(n===0||n===8||n===7&&r%2)&&this.hit(`kick`,e,.26),s>=2&&(n===4||n===12)&&this.hit(s===3?`snare`:`rim`,e,s===3?.12:.1),s>=2&&c&&n>=13&&this.hit(`tom`,e,.12,1.5-(n-13)*.18);else{let t=a===`heat`;(t?n%4==0:n===0||n===10||n===8&&s>=3||n===7&&r%2==1)&&this.hit(`kick`,e,.34),h?(n%2==0||Math.random()<.6)&&this.hit(n<13?`snare`:`tom`,e,.15,1.35-(n-10)*.07):(n===4||n===12)&&(s>=2||t)&&(this.hit(`snare`,e,.2),s===3&&this.hit(`clap`,e,.09)),n%2==0?this.hit(n%8==6&&s>=2?`open`:`hat`,e,(n%4?.085:.055)*(s>=1?1:.6)):t&&s>=2&&this.hit(`hat`,e,.03),r===0&&n===0&&s>=2&&this.hit(`open`,e,.13,.7),t&&s>=1&&[3,6,11,14].includes(n)&&this.hit(`tom`,e,.1,n%4==3?1.3:1)}}free(){for(let e of[...this.voices])e.kill(this.c.currentTime),e.free();super.free()}},Xm=class{opt;k=null;vol={master:1,sfx:1,music:1};muted=!1;held=!1;failed=!1;paused=!1;bufs=new Map;voices=new Set;gates=new Map;timer=0;warm=[];ride=null;beds=new Set;shore=null;player=null;want=`none`;wantI=.5;wantAmb=!1;info={H:2,power:.5,hollow:.5,dir:1};riding=!1;chainN=0;foot=1;constructor(e={}){this.opt=e}unlock(){if(!this.failed){if(!this.k)try{this.build()}catch(e){this.failed=!0,this.k=null,console.warn(`Audio unavailable`,e);return}this.wake()}}wake(){let e=this.k?.c;e&&!this.opt.ctx&&!this.held&&e.state!==`running`&&e.resume().catch(()=>{})}suspend(){this.held=!0;let e=this.k?.c;e&&!this.opt.ctx&&e.state===`running`&&e.suspend().catch(()=>{})}resume(){this.held=!1,this.wake()}pause(e){this.paused=e;let t=this.k;if(!t)return;let n=t.c.currentTime;t.ride.gain.setTargetAtTime(+!e,n,.08),t.duck.gain.setTargetAtTime(e?.45:1,n,.12)}setVolume(e,t){this.vol[e]=wm(Em(t)),this.applyVol()}mute(e){this.muted=e,this.applyVol()}applyVol(){let e=this.k;if(!e)return;let t=e.c.currentTime,n=e=>e*e;e.master.gain.setTargetAtTime(this.muted?0:n(this.vol.master),t,.03),e.sfx.gain.setTargetAtTime(n(this.vol.sfx),t,.03),e.mus.gain.setTargetAtTime(n(this.vol.music),t,.03)}get context(){return this.k?.c??null}get output(){return this.k?.out??null}stats(){let e=0;for(let t of this.voices)e+=t.nodes.length;for(let t of this.beds)if(e+=t.nodes.length,t instanceof Ym)for(let n of t.voices)e+=n.nodes.length;return{voices:this.voices.size,beds:this.beds.size,nodes:e,buffers:this.bufs.size}}build(){let e=globalThis,t=e.AudioContext??e.webkitAudioContext;if(!this.opt.ctx&&!t){this.failed=!0;return}let n=this.opt.ctx??new t({latencyHint:`interactive`}),r=(e,t)=>{let r=n.createGain();return r.gain.value=e,t&&r.connect(t),r},i=e=>{let t=n.createBiquadFilter();return t.type=`lowpass`,t.frequency.value=2e4,t.Q.value=.5,t.connect(e),t},a=n.createWaveShaper(),o=4097,s=new Float32Array(o);for(let e=0;e<o;e++){let t=(e/4096*2-1)*3,n=Math.abs(t);s[e]=Math.sign(t)*(n<.6?n:.6+.34*Math.tanh((n-.6)/.34))}a.curve=s,a.connect(n.destination);let c=r(1/3,a),l=n.createDynamicsCompressor();l.threshold.value=-16,l.knee.value=14,l.ratio.value=3.5,l.attack.value=.006,l.release.value=.2;let u=r(.62,c);l.connect(u);let d=r(0,l),f=r(1,d),p=r(1,d),m=r(1,p),h=i(f),g=i(m),_=r(1,h),v=r(1,f),y=r(1,f),b=Mm(n,1.9,.12,.012),x=e=>{let t=n.createConvolver();return t.normalize=!1,t.buffer=b,t.connect(e),r(.5,t)};this.k={c:n,fx:v,amb:y,sfx:f,mus:p,duck:m,master:d,hall:x(f),mhall:x(m),under:h,musUnder:g,ride:_,out:a},this.applyVol(),this.paused&&this.pause(!0),this.opt.ctx||(this.timer=setInterval(()=>this.tick(),50));let S=(e,t,n)=>{for(let r=t;r<=n;r+=3)this.warm.push(()=>this.tone(e,r))};S(`electric`,57,87),S(`mute`,51,75),S(`rhodes`,48,81),S(`bell`,72,105),S(`bass`,33,54);for(let e of[`tom`,`clap`,`open`,`hat`,`snare`,`rim`,`chuck`,`shaker`,`kick`])this.warm.push(()=>this.drum(e));if(S(`nylon`,39,81),S(`marimba`,60,93),this.wantAmb&&this.ambience(`beach`),this.want!==`none`){let e=this.want;this.want=`none`,this.music(e,this.wantI)}}tick(){let e=this.k;if(!e)return;let t=e.c.currentTime;if(this.held)return;this.opt.ctx||this.warm.pop()?.();let n=typeof document<`u`&&document.hidden&&!this.opt.ctx;for(let e of[...this.beds])t>e.endAt+.05?(e.free(),this.beds.delete(e)):e instanceof Ym?e.tick(n?1.6:.28):e instanceof Bm&&e.tick()}dispose(){clearInterval(this.timer);for(let e of this.beds)e.free();this.beds.clear();for(let e of[...this.voices])e.free();let e=this.k?.c;this.k=null,this.ride=null,this.player=null,this.shore=null,e&&`close`in e&&e.close()}buf(e,t){let n=this.bufs.get(e);return n||this.bufs.set(e,n=t(this.k.c)),n}noise(e){return this.buf(e,t=>Am(t,e,e===`white`?5:6.7))}wobble(){return this.buf(`wobble`,jm)}room(){return this.buf(`room`,e=>Mm(e,.42,.3,.004))}mono(e,t){return this.buf(e,e=>{let n=Im(t(e.sampleRate),e.sampleRate),r=e.createBuffer(1,n.length,e.sampleRate);return r.getChannelData(0).set(n),r})}tone(e,t){let n=Math.round(t/3)*3;return{buf:this.mono(e+n,t=>Pm(e,km(n),t)),rate:2**((t-n)/12)}}drum(e){return this.mono(e,t=>Fm(e,t))}shot(e,t,n){let r=this.k;if(!r||this.held)return;let i=0,a=null;for(let e of this.voices)e.dying||(i++,(!a||e.prio<a.prio)&&(a=e));if(i>=Sm){if(!a||a.prio>e)return;a.kill(r.c.currentTime)}let o=new Lm(this,r.c,e,this.voices),s=r.c.currentTime+.004+(t.at??0);if(o.out.gain.value=t.gain??1,o.out.connect(t.to??r.fx),t.verb){let e=o.gain(t.verb);o.out.connect(e),e.connect(r.hall)}n(o,s)}gate(e,t){let n=this.k?.c.currentTime??0;return n-(this.gates.get(e)??-9)<t?!1:(this.gates.set(e,n),!0)}notes(e,t,n,r,i={}){this.shot(i.prio??2,{gain:r,verb:i.verb??.25,at:i.at},(r,a)=>t.forEach((t,o)=>{let s=this.tone(e,t);r.chain(r.play(s.buf,a+o*n,s.rate),r.pan((i.pan??0)+(o%2?.18:-.18)))}))}penta(e){let t=this.player?.song,n=t?.scale===Wm?[0,3,5,7,10]:[0,2,4,7,9];return 60+((t?.key??7)+5)%12-5+n[(e%5+5)%5]+12*Math.floor(e/5)}lipThump(e,t){this.shot(0,{gain:wm(e)*.8},(e,n)=>{let r=t+Dm(-.15,.15),i=Dm(70,105);e.burst(`brown`,n,`lowpass`,[[0,i*4],[.35,i]],.8,.03,.9,Dm(.45,.8),0,r),e.burst(`white`,n+.05,`bandpass`,Dm(1600,3200),.5,.06,.13,Dm(.3,.6),0,r)})}drip(){this.shot(0,{gain:Dm(.03,.1),verb:.9},(e,t)=>{let n=Dm(900,2300),r=e.osc(`sine`,n,t,.1);e.sweep(r.frequency,t,[[0,n],[.05,n*Dm(1.3,1.9)]]),e.chain(r,e.env(t,.002,1,.07),e.pan(Dm(-.8,.8)))})}bubble(){this.shot(0,{gain:Dm(.05,.16)},(e,t)=>{let n=Dm(170,620),r=Dm(.04,.11),i=e.osc(`sine`,n,t,r+.03);e.sweep(i.frequency,t,[[0,n],[r,n*Dm(1.4,2.3)]]),e.chain(i,e.env(t,.008,1,r),e.pan(Dm(-.7,.7)))})}shoreWave(e){this.shot(1,{to:e,gain:Dm(.65,1)},(e,t)=>{let n=Dm(1.4,2.2),r=Dm(-.5,.5),i=Dm(2.2,3.4),a=e.pan(r);a.pan.linearRampToValueAtTime(-r*.5,t+n+i),a.connect(e.out);let o=(n,r,i,o,s,c,l,u)=>{let d=e.noise(n,t+s,c+u+.05),f=e.filt(o,r[0][1],i),p=e.env(t+s,c,l,u);e.sweep(f.frequency,t+s,r),d.connect(f),f.connect(p),p.connect(a)};o(`brown`,[[0,120],[n,420],[n+1.6,130]],.6,`lowpass`,0,n,.24,2.4),o(`pink`,[[0,350],[n,1500],[n+i,520]],.4,`lowpass`,n*.25,n*.8,.62,i*1.3),o(`white`,[[0,2600],[i,5200]],.5,`bandpass`,n*.85,.7,.22,i*1.5)})}gulls(e){let t=2+(Math.random()*4|0),n=Dm(1050,1450),r=Dm(-.8,.8);this.shot(1,{to:e,gain:Dm(.012,.03),verb:.8},(e,i)=>{let a=i,o=e.pan(r);o.connect(e.out);for(let r=0;r<t;r++){let t=r===0?Dm(.4,.6):Dm(.2,.32),i=e.osc(`sawtooth`,n,a,t+.03),s=n*Dm(.95,1.06);e.sweep(i.frequency,a,[[0,s*.75],[t*.2,s*1.3],[t,s*.72]]);let c=e.filt(`bandpass`,s*1.9,1.6),l=e.env(a,.03,1,t-.03);i.connect(c),c.connect(l),l.connect(o),a+=t+Dm(.05,.16)}})}whoosh(e,t,n,r,i,a=0,o=0,s=.9,c=.15,l=0){this.shot(e,{gain:t*2.1,verb:c,at:l},(e,t)=>{let c=e.noise(`pink`,t,r+i+.03),l=e.filt(`bandpass`,n[0][1],s),u=e.pan(a);e.sweep(l.frequency,t,n),u.pan.setValueAtTime(a,t),u.pan.linearRampToValueAtTime(o,t+r+i),e.chain(c,l,e.env(t,r,1,i),u)})}submerge(e){let t=this.k;if(!t)return;let n=t.c.currentTime;for(let[r,i]of[[t.under.frequency,230],[t.musUnder.frequency,320]])r.cancelScheduledValues(n),r.setTargetAtTime(i,n+.1,.05),r.setTargetAtTime(2e4,n+e,.22)}surface(){let e=this.k;if(!e)return;let t=e.c.currentTime;for(let n of[e.under.frequency,e.musUnder.frequency])n.cancelScheduledValues(t),n.setTargetAtTime(2e4,t,.05)}rideStart(e){let t=this.k;if(this.info={H:Em(e.H,2),power:wm(Em(e.power,.5)),hollow:wm(Em(e.hollow,.5)),dir:e.dir??1},this.chainN=0,!t){this.riding=!0;return}this.rideStop(),this.riding=!0,this.surface();let n=this.ride=new zm(this,t.c,t.ride,this.info);this.beds.add(n),t.fx.connect(n.tubeIn)}rideStop(){this.riding=!1;let e=this.ride,t=this.k;e&&t&&(this.ride=null,t.fx.disconnect(e.tubeIn),e.fade(.9))}rideUpdate(e,t){this.k&&!this.held&&this.riding&&(this.ride||this.rideStart(this.info),this.ride.update(e,t))}event(e){if(!this.k||this.held)return;let{H:t,power:n,dir:r}=this.info,i=wm(t/3.7,.3,1.1),a=-r;switch(e.k){case`move`:{let t=wm(e.pts/3.6),n=2+Math.round(t*4),r=3+Math.min(4,this.chainN++)+Math.round(t*2),i=e.pts>=2,a=Array.from({length:n},(e,t)=>this.penta(r+t));if(this.notes(`marimba`,a,.062,.4+.14*t,{at:.07,prio:3}),this.notes(`bell`,a.slice(-2).map(e=>e+12),.062,.035+.08*t,{at:.07+.062*(n-2),verb:.5,prio:2}),i){let e=.07+.062*n;this.notes(`rhodes`,[0,2,4].map(e=>this.penta(r+e-5)),.012,.17,{at:e,verb:.5,prio:3}),this.shot(3,{gain:.5,at:e},(e,t)=>{e.thud(t,110,42,.8,.5),e.burst(`white`,t,`highpass`,[[0,4e3],[.8,9e3]],.6,.02,.16,.9)}),this.notes(`bell`,[5,7,9,10].map(e=>this.penta(r+e)),.075,.07,{at:e+.12,verb:.7})}break}case`launch`:{if(!e.pop&&!this.gate(`launch`,.15))break;let t=wm(e.vh/9);this.shot(2,{gain:.9+.5*t},(e,n)=>{e.burst(`white`,n,`bandpass`,[[0,1500],[.28,5200]],.5,.012,.55,.34,0,a*.2),e.burst(`pink`,n,`bandpass`,[[0,260],[.4,1100+600*t]],1.1,.05,.8,.4)}),e.pop&&this.shot(3,{gain:.65},(e,t)=>{e.thud(t,210,75,.9,.16),e.burst(`white`,t,`highpass`,3e3,.6,.002,.3,.09);let n=e.osc(`triangle`,300,t,.24);e.sweep(n.frequency,t,[[0,300],[.2,820]]),e.chain(n,e.env(t,.01,.12,.2))});break}case`trick`:if(e.id===`roll`)this.whoosh(2,.95,[[0,420],[.2,1500],[.5,500]],.2,.32,a*.7,-a*.7);else if(e.id===`spin`)for(let e=0;e<2;e++)this.whoosh(2,.8,[[0,800],[.09,2300],[.22,900]],.09,.15,e?.6:-.6,e?-.6:.6,1.2,.15,e*.17);else e.id===`flip`?this.whoosh(2,1,[[0,300],[.3,2e3],[.7,380]],.3,.42,0,0,1.1,.25):this.whoosh(2,.8,[[0,1300],[.35,380]],.08,.32,0,0,1.4,.3);break;case`land`:this.shot(3,{gain:1.7*(.75+.25*i),verb:.08},(t,n)=>{e.foam?(t.burst(`brown`,n,`lowpass`,[[0,900],[.4,160]],.7,.012,1.4,.5),t.burst(`white`,n,`bandpass`,3600,.4,.03,.4,.6),t.thud(n,110,48,.7,.26)):(t.thud(n,170,52,.95,.24),t.burst(`white`,n,`lowpass`,[[0,6500],[.12,1100]],.7,.002,.85,.13),t.burst(`white`,n+.015,`highpass`,2600,.5,.03,e.clean?.34:.2,.5)),e.clean||(t.thud(n+.13,130,60,.55,.16),t.burst(`pink`,n+.13,`lowpass`,1500,.8,.003,.8,.12,0,.3),t.burst(`pink`,n+.25,`bandpass`,700,1.2,.004,.6,.1,0,-.3))});break;case`wipe`:{let t=.65+.35*n;this.chainN=0,this.submerge(1.5),this.shot(5,{gain:t*.95,verb:.12},(t,n)=>{t.thud(n,135,34,1.1,.8),t.burst(`brown`,n,`lowpass`,[[0,1700],[.25,420],[1.1,90]],.8,.004,2,1.2),t.burst(`white`,n,`lowpass`,[[0,9e3],[.18,1500],[.6,260]],.6,.002,.8,.6),e.why===`landing`&&t.burst(`white`,n,`bandpass`,1300,1,.001,.8,.07),t.thud(n+.24,80,32,.5+.4*i,.7)}),this.shot(4,{gain:.42,at:1.45},(e,t)=>{e.burst(`white`,t,`bandpass`,[[0,700],[.22,3600],[.7,2400]],.5,.12,.6,.6),e.burst(`pink`,t+.1,`lowpass`,900,.6,.05,.6,.4)});break}case`tubeIn`:this.whoosh(3,.85,[[0,2600],[.5,260]],.12,.55,a*.6,0,.8,.3),this.shot(2,{gain:.35,verb:.3},(e,t)=>e.thud(t,95,46,1,.7));break;case`tubeOut`:if(e.made){let t=wm(.35+e.t/2.5);this.shot(4,{gain:.5+.45*t,verb:.2},(e,n)=>{for(let r of[-.75,.75])e.burst(`white`,n+(r>0?.03:0),`bandpass`,[[0,500],[.16,2600],[.5+t,1300]],.45,.09,.75,.45+.7*t,0,r);e.burst(`pink`,n,`lowpass`,[[0,260],[.14,1700],[.7,300]],.8,.07,1.1,.75),e.burst(`white`,n+.12,`highpass`,5e3,.5,.2,.2*t,.9+.7*t)})}else this.shot(3,{gain:.7},(e,t)=>{e.burst(`brown`,t,`lowpass`,[[0,800],[.4,110]],1,.02,1.8,.5),e.thud(t,100,38,.6,.4)});break;case`lip`:{if(!this.gate(`lip`,.18))break;let t=wm(e.hard/7,.25,1);this.shot(2,{gain:.7+.7*t},(e,n)=>{e.burst(`white`,n,`bandpass`,[[0,1200],[.3,4200]],.5,.006,.6,.38),e.burst(`pink`,n,`lowpass`,800,.7,.003,.9,.16),e.thud(n,140,62,.5*t,.15)});break}case`denied`:this.gate(`denied`,.2)&&this.notes(`marimba`,[this.penta(0),this.penta(0)-1],.09,.34,{verb:.05});break;case`foam`:this.gate(`foam`,.3)&&this.shot(2,{gain:.7},(e,t)=>{e.burst(`brown`,t,`lowpass`,[[0,260],[.2,800],[.8,180]],.7,.1,1.4,.7),e.burst(`white`,t,`bandpass`,4200,.5,.1,.35,.8)});break;case`drop`:this.whoosh(3,1,[[0,350],[.5,1700],[1.1,700]],.45,.8,a*.4,0,.6,.15),this.shot(2,{gain:.5,at:.5},(e,t)=>{e.burst(`white`,t,`bandpass`,3e3,.5,.05,.4,.5),e.thud(t,90,45,.6,.35)});break;case`end`:this.chainN=0,e.why===`complete`||e.why===`kickout`?(this.whoosh(3,.7,[[0,500],[.3,1900],[1,500]],.25,.8,a*.5,-a*.4,.6,.35),this.notes(`rhodes`,[0,2,5].map(e=>this.penta(e)),.11,.16,{at:.25,verb:.5})):e.why===`faded`&&this.notes(`rhodes`,[this.penta(2),this.penta(0)],.2,.15,{at:.1,verb:.4})}}ui(e){if(!this.k||this.held)return;let t=e=>this.penta(e),n=this.notes.bind(this);switch(e){case`move`:this.gate(`uimove`,.03)&&n(`marimba`,[t(5)],0,.36,{verb:.06});break;case`tab`:n(`marimba`,[t(3),t(5)],.045,.26,{verb:.08});break;case`select`:n(`marimba`,[t(5),t(7)],.055,.34,{verb:.15}),this.shot(2,{gain:.16},(e,t)=>e.burst(`white`,t,`bandpass`,2600,.8,.002,.5,.05));break;case`back`:n(`marimba`,[t(5),t(3)],.06,.3,{verb:.1});break;case`deny`:n(`marimba`,[t(1),t(1)-1],.1,.36,{verb:.05});break;case`start`:n(`nylon`,[t(0),t(2),t(3),t(5),t(7)],.05,.34,{verb:.3,prio:3}),this.whoosh(3,.7,[[0,300],[.5,2600],[1.2,700]],.45,.8,-.5,.5,.5,.3);break;case`coin`:n(`bell`,[t(8),t(10)],.07,.24,{verb:.2});break;case`buy`:this.shot(3,{gain:.4},(e,t)=>{e.thud(t,170,80,.7,.12),e.burst(`white`,t,`highpass`,3800,.7,.002,.25,.06)}),n(`bell`,[t(7),t(9),t(10)],.06,.16,{verb:.25,at:.05}),n(`nylon`,[t(0),t(2),t(5)],.015,.25,{at:.17});break;case`score`:this.shot(3,{gain:.4},(e,t)=>{e.thud(t,190,90,.6,.1),e.burst(`white`,t,`bandpass`,2200,1,.002,.4,.05)}),n(`rhodes`,[t(2),t(5)],.03,.2,{verb:.3});break;case`scoreBig`:this.shot(4,{gain:.6},(e,t)=>{e.thud(t,120,40,.9,.5),e.burst(`white`,t,`highpass`,[[0,3500],[1,8500]],.5,.01,.22,1.1)}),n(`rhodes`,[t(0),t(2),t(3),t(5)],.02,.2,{verb:.45,prio:3}),n(`bell`,[t(5),t(7),t(8),t(10),t(12)],.07,.13,{verb:.5,at:.05,prio:3});break;case`learn`:n(`nylon`,[0,2,4,5,7,9].map(t),.08,.34,{verb:.4,prio:3}),n(`bell`,[t(10),t(12),t(15)],.09,.12,{verb:.6,at:.48,prio:3}),n(`rhodes`,[t(0),t(2),t(3)],.01,.17,{verb:.4,at:.48,prio:3});break;case`win`:{let e=[t(0),t(2),t(3),t(5)];n(`nylon`,[t(3),t(3),t(5),t(7)],.13,.38,{prio:4,verb:.3}),n(`rhodes`,e,.015,.24,{at:.52,verb:.5,prio:4}),n(`nylon`,[t(-5),...e,t(7)],.018,.32,{at:.52,verb:.4,prio:4}),n(`bell`,[7,8,10,12,13,15].map(t),.09,.12,{at:.6,verb:.6,prio:3}),this.shot(4,{gain:.55,at:.52},(e,t)=>{e.thud(t,120,42,.9,.5),e.burst(`white`,t,`highpass`,5e3,.5,.01,.22,1.4)});break}case`lose`:n(`rhodes`,[t(5),t(3),t(2),t(0)],.24,.22,{verb:.5,prio:4}),n(`nylon`,[t(-5),t(-3),t(0)],.03,.26,{verb:.4,at:.98,prio:4});break;case`horn`:this.shot(5,{gain:.24,verb:.35},(e,t)=>{let n=e.filt(`lowpass`,700,1.2),r=e.env(t,.05,1,.3,1.25);e.sweep(n.frequency,t,[[0,700],[.12,2800],[1.3,2300],[1.6,700]]);for(let[r,i]of[[233,.5],[294.5,.42],[349,.34],[117,.3]])for(let a of[-7,7]){let o=e.osc(`sawtooth`,r,t,1.64);o.detune.value=a,e.sweep(o.frequency,t,[[0,r*.93],[.07,r],[1.3,r],[1.6,r*.96]]);let s=e.gain(i*.5);o.connect(s),s.connect(n)}e.chain(n,r)});break;case`step`:this.foot=-this.foot,this.shot(1,{gain:Dm(.8,1.05)},(e,t)=>{let n=Dm(.85,1.15),r=this.foot*.15;e.burst(`pink`,t,`lowpass`,520*n,.7,.012,1,.09,0,r),e.burst(`white`,t+.035,`bandpass`,3100*n,.7,.03,.2,.1,0,r)})}}music(e,t=.5){this.wantI=wm(Em(t,.5));let n=this.want===e;this.want=e;let r=this.k;if(!r)return;if(this.player&&n){this.player.intensity=this.wantI;return}let i=this.player;if(this.player=null,i?.fade(1.8),e===`none`)return;let a=this.player=new Ym(this,r.c,r.musUnder,r.mhall,e,i?1.4:.4);a.intensity=this.wantI,this.beds.add(a)}ambience(e){this.wantAmb=e===`beach`;let t=this.k;t&&(e===`beach`?this.shore||this.beds.add(this.shore=new Bm(this,t.c,t.amb)):this.shore&&=(this.shore.fade(1.8),null))}},$=new Rl(77),Zm=new W,Qm=new z,$m=new Xe,eh=new B,th=new B,nh=new K,rh=new B,ih=new B,ah=new B,oh=new B(0,1,0),sh=class{pos=[];nor=[];col=[];sway=[];M=new W;stack=[];baseY=0;ao=.34;push(e,t,n,r=0,i=1){return this.stack.push(this.M.clone()),this.M.multiply(Zm.compose(eh.set(e,t,n),Qm.setFromEuler($m.set(0,r,0)),th.set(i,i,i))),this.stack.length===1&&(this.baseY=t),this}pop(){return this.M.copy(this.stack.pop()),this}world(e,t,n,r=[0,0,0]){return this.M.clone().multiply(new W().compose(new B(e,t,n),new z().setFromEuler(new Xe(...r)),new B(1,1,1)))}add(e,t,n,r={}){let i=e.index?e.toNonIndexed():e,a=i.attributes.position,o=i.attributes.normal,s=[];if(r.sway)for(let e=0;e<a.count;e++){let t=r.sway(a.getX(e),a.getY(e),a.getZ(e));s.push(t[0],t[1])}let c=n?this.M.clone().multiply(n):this.M,l=new V().getNormalMatrix(c),u=1+($.next()-.5)*(r.vary??.06);nh.setHex(t);for(let e=0;e<a.count;e+=3){let t=this.pos.length;for(let t=0;t<3;t++)eh.fromBufferAttribute(a,e+t).applyMatrix4(c),this.pos.push(eh.x,eh.y,eh.z);let n=this.pos;rh.set(n[t+3]-n[t],n[t+4]-n[t+1],n[t+5]-n[t+2]),ih.set(n[t+6]-n[t],n[t+7]-n[t+1],n[t+8]-n[t+2]),ah.crossVectors(rh,ih).normalize();for(let i=0;i<3;i++){r.smooth?th.fromBufferAttribute(o,e+i).applyMatrix3(l).normalize():th.copy(ah),this.nor.push(th.x,th.y,th.z);let a=u*(1-this.ao*(1-X((n[t+i*3+1]-this.baseY)/.8)));this.col.push(nh.r*a,nh.g*a,nh.b*a),r.sway?this.sway.push(s[(e+i)*2],s[(e+i)*2+1]):this.sway.push(0,0)}}return i!==e&&i.dispose(),e.dispose(),this}at(e,t,n,r){return new W().compose(new B(e,t,n),new z().setFromEuler(new Xe(...r??[0,0,0])),new B(1,1,1))}box(e,t,n,r,i,a,o,s,c){return this.add(new jr(e,t,n),o,this.at(r,i,a,s),{vary:c})}cyl(e,t,n,r,i,a,o,s,c=8){return this.add(new Pr(e,t,n,c),o,this.at(r,i,a,s))}ball(e,t,n,r,i,a=[1,1,1],o=1){return this.add(new ea(e,o),i,new W().compose(new B(t,n,r),new z,new B(...a)))}rod(e,t,n,r,i=5){let a=new B(...e),o=new B(...t).sub(a),s=o.length();return this.add(new Pr(n,n,s,i),r,new W().compose(a.addScaledVector(o,.5),new z().setFromUnitVectors(oh,o.normalize()),new B(1,1,1)),{smooth:!0})}prism(e,t,n,r,i,a,o){let s=new Zi(new pi(e.map(e=>new R(...e))),{depth:t,bevelEnabled:!1});return s.translate(0,0,-t/2),this.add(s,a,this.at(n,r,i,o))}tris(e,t,n,r=.1){let i=new _n,a=e.slice();for(let t=0;t<e.length;t+=9)a.push(e[t],e[t+1],e[t+2],e[t+6],e[t+7],e[t+8],e[t+3],e[t+4],e[t+5]);return i.setAttribute(`position`,new q(a,3)),this.add(i,t,null,{sway:n,vary:r})}rock(e,t,n,r,i,a=.7){let o=new ea(e,1),s=o.attributes.position,c=$.next()*9;for(let t=0;t<s.count;t++){let n=s.getX(t),r=s.getY(t),i=s.getZ(t),a=1+.2*Math.sin(n*5/e+c)*Math.cos(i*4/e+c)+.12*Math.sin(r*6/e+c*2);s.setXYZ(t,n*a,r*a,i*a)}return this.add(o,i,new W().compose(new B(t,n,r),new z().setFromEuler(new Xe(0,c,0)),new B(1,a,.85)),{vary:.2})}build(){let e=new _n,t=(t,n,r)=>e.setAttribute(t,new q(n,r));return t(`position`,this.pos,3),t(`normal`,this.nor,3),t(`color`,this.col,3),t(`aSway`,this.sway,2),this.pos=[],this.nor=[],this.col=[],this.sway=[],e}};function ch(e,t){let n=new ha({vertexColors:!0});return n.onBeforeCompile=n=>{n.uniforms.uTime=e,n.uniforms.uWind={value:t},n.vertexShader=`attribute vec2 aSway; uniform float uTime, uWind; varying float vFold;
`+n.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
      float gust = 0.75 + 0.35 * sin(uTime * 0.7 + position.x * 0.08);
      transformed.x += aSway.x * uWind * gust * (0.6 + sin(uTime * 1.7 + position.x * 0.5 + position.z * 0.3) + 0.25 * sin(uTime * 5.3 + position.x * 3.1));
      transformed.y -= aSway.x * uWind * 0.25 * sin(uTime * 1.9 + position.z);
      float ph = aSway.y * 4.2 - uTime * 7. + position.x * 0.4 + position.y * 0.9;
      transformed.z += sin(ph) * 0.13 * min(aSway.y, 1.4) * uWind; transformed.y += cos(ph) * 0.04 * aSway.y * uWind;
      vFold = min(aSway.y, 1.) * cos(ph) * 0.16;`),n.fragmentShader=`varying float vFold;
`+n.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
 diffuseColor.rgb *= 1. + vFold;`)},n}function lh(e=`crescent`,t=1.06,n=5){let r=new pi,i=.27,a=.235;r.moveTo(t/2,-.165),r.lineTo(t/2,.165),r.quadraticCurveTo(t*.42,i*.92,t*.12,i),r.quadraticCurveTo(-t*.25,i,-t/2,a),e===`bat`?(r.quadraticCurveTo(-t/2+.05,a*.5,-t/2+.01,0),r.quadraticCurveTo(-t/2+.05,-.1175,-t/2,-.235)):r.quadraticCurveTo(-t/2+.085,0,-t/2,-.235),r.quadraticCurveTo(-t*.25,-.27,t*.12,-.27),r.quadraticCurveTo(t*.42,-.27*.92,t/2,-.165);let o=(e,t,i,a,o)=>{let s=new Zi(r,{depth:e,bevelEnabled:!0,bevelSize:t,bevelThickness:t,bevelSegments:1,curveSegments:n});return s.rotateX(Math.PI/2),s.scale(a,1,o),s.translate(0,i,0),s};return{rail:o(.03,.014,.015,1,1),deck:o(.006,.004,.038,.95,.92),slick:o(.006,.004,-.032,.95,.92)}}var uh=e=>{$.s=e>>>0||1},dh=1024,fh=(e,t=800)=>`${t} ${e}px "Bricolage Grotesque", "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif`,ph={shop:[0,0,1024,190],shaper:[0,200,640,170],coach:[650,200,374,170],tour:[0,380,1024,130],ranks:[0,520,600,420],lesson:[610,520,260,330],paddle:[880,520,140,420],start:[610,860,260,80],cold:[0,950,400,74]};function mh(e){let t=(t,n,r)=>{e.fillStyle=n,e.fillRect(...t),r&&(e.strokeStyle=r,e.lineWidth=10,e.strokeRect(t[0]+12,t[1]+12,t[2]-24,t[3]-24))},n=(t,n,r,i,a,o=`center`,s)=>{e.font=fh(i),e.fillStyle=a,e.textAlign=o,e.textBaseline=`middle`,e.fillText(t,n,r,s)},r=(t,n,r,i)=>{e.strokeStyle=i,e.lineWidth=r*.16,e.lineCap=`round`,e.beginPath(),e.moveTo(t-r,n+r*.45),e.bezierCurveTo(t-r*.3,n+r*.45,t-r*.5,n-r*.7,t+r*.25,n-r*.6),e.bezierCurveTo(t+r*.8,n-r*.5,t+r*.75,n+r*.15,t+r*.3,n+r*.1),e.stroke(),e.beginPath(),e.moveTo(t-r,n+r*.8),e.lineTo(t+r,n+r*.8),e.stroke()};e.clearRect(0,0,dh,dh),t(ph.shop,`#fff4d9`,`#ef5b3a`),n(`SURF SHOP`,560,102,142,`#ef5b3a`,`center`,780),r(112,88,54,`#12908f`),t(ph.shaper,`#2b3440`,`#f4c04a`),n(`SHAPER`,320,290,126,`#ffe9b8`,`center`,560),t(ph.coach,`#ffffff`,`#d8372f`),n(`COACH`,837,290,98,`#d8372f`,`center`,320),t(ph.tour,`#14284a`),n(`SLAB TOUR`,512,450,108,`#ffffff`,`center`,700),r(90,436,34,`#ffb02e`),r(934,436,34,`#ffb02e`),t(ph.ranks,`#f7efdc`),e.fillStyle=`#14284a`,e.fillRect(0,520,600,92),n(`RANKINGS`,300,569,68,`#ffd45e`);let i=[`#ef5b3a`,`#ffb02e`,`#12908f`,`#3f6fb5`,`#8a5aa8`];for(let t=0;t<5;t++){let r=650+t*60;n(String(t+1),50,r,48,`#14284a`),e.fillStyle=i[t],e.fillRect(90,r-20,40,40),e.fillStyle=`#6b6457`,e.fillRect(150,r-9,240-t*53%90,18),e.fillStyle=`#14284a`,e.fillRect(560-(190-t*28),r-12,190-t*28,24)}t(ph.lesson,`#f9fbfa`,`#8c9aa0`),e.strokeStyle=`#2a7fb8`,e.lineWidth=9,e.beginPath(),e.moveTo(640,760),e.bezierCurveTo(700,760,700,610,780,610),e.bezierCurveTo(830,612,820,680,790,672),e.stroke(),e.strokeStyle=`#d8372f`,e.setLineDash([18,14]),e.beginPath(),e.moveTo(650,800),e.bezierCurveTo(740,830,800,760,840,700),e.stroke(),e.setLineDash([]),n(`LESSON`,740,566,42,`#2b3440`),t(ph.paddle,`#12a5a0`),r(950,585,44,`#ffffff`),e.save(),e.translate(950,780),e.rotate(-Math.PI/2),n(`PADDLE OUT`,0,0,52,`#ffffff`,`center`,270),e.restore(),t(ph.start,`#d8372f`),n(`HEATS TODAY`,740,902,34,`#ffffff`),t(ph.cold,`#ffffff`),n(`BOARDS  FINS  WAX`,200,988,36,`#12908f`)}var hh=class{pos=[];uv=[];nor=[];tex;mat;mesh;dead=!1;constructor(){let e=document.createElement(`canvas`);e.width=e.height=dh;let t=e.getContext(`2d`);mh(t),this.tex=new Dr(e),this.tex.colorSpace=k,this.tex.anisotropy=8,this.mat=new ha({map:this.tex}),document.fonts?.load(fh(60)).then(()=>{this.dead||(mh(t),this.tex.needsUpdate=!0)}).catch(()=>{})}quad(e,t,n,r){let i=new B(0,0,1).transformDirection(e),a=new B,o=r[0]/dh,s=(r[0]+r[2])/dh,c=1-r[1]/dh,l=1-(r[1]+r[3])/dh;for(let[r,u]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])a.set((r-.5)*t,(u-.5)*n,0).applyMatrix4(e),this.pos.push(a.x,a.y,a.z),this.nor.push(i.x,i.y,i.z),this.uv.push(r?s:o,u?c:l)}build(){let e=new _n;return e.setAttribute(`position`,new q(this.pos,3)),e.setAttribute(`normal`,new q(this.nor,3)),e.setAttribute(`uv`,new q(this.uv,2)),this.mesh=new J(e,this.mat),this.mesh}dispose(){this.dead=!0,this.mesh.geometry.dispose(),this.mat.dispose(),this.tex.dispose()}},gh=[[`hips`,-1,0,.9,0],[`torso`,0,0,.98,0],[`head`,1,0,1.47,0],[`armL`,1,.205,1.37,0],[`foreL`,3,.205,1.1,0],[`armR`,1,-.205,1.37,0],[`foreR`,5,-.205,1.1,0],[`thighL`,0,.09,.88,0],[`shinL`,7,.09,.48,0],[`thighR`,0,-.09,.88,0],[`shinR`,9,-.09,.48,0],[`board`,1,-.3,1.02,.05]],_h=0,vh=1,yh=2,bh=3,xh=4,Sh=5,Ch=6,wh=7,Th=8,Eh=9,Dh=10,Oh=11;function kh(e){let t=[],n=[],r=[],i=[],a=[],o=new K,s=(e,s,c,l,u,d,f=[1,1,1],p=[0,0,0])=>{let m=new W().compose(new B(l,u,d),new z().setFromEuler(new Xe(...p)),new B(...f));e.applyMatrix4(m);let h=e.index?e.toNonIndexed():e,g=h.attributes.position,_=h.attributes.normal;o.setHex(c);for(let e=0;e<g.count;e++)t.push(g.getX(e),g.getY(e),g.getZ(e)),n.push(_.getX(e),_.getY(e),_.getZ(e)),r.push(o.r,o.g,o.b),i.push(s,0,0,0),a.push(1,0,0,0);h!==e&&h.dispose(),e.dispose()},c=(e,t)=>new Mr(e,t,3,9),l=(e,t=12,n=9)=>new na(e,t,n),u=(e,t,n)=>new Pr(e,t,n,9,1),d=e.short?e.skin:e.suit,f=e.short?e.skin:e.suit;s(c(.135,.07),_h,e.suit,0,.93,0,[1.12,1,.84]),s(u(.165,.125,.34),vh,e.suit,0,1.16,0,[1.12,1,.76]),s(u(.152,.167,.13),vh,e.suit2,0,1.335,0,[1.13,1,.78]),s(l(.152,12,8),vh,e.suit2,0,1.4,0,[1.13,.4,.78]),s(u(.142,.138,.045),vh,e.suit2,0,1.06,0,[1.12,1,.8]),s(u(.055,.065,.12),vh,e.skin,0,1.47,.005),s(l(.125),yh,e.skin,0,1.62,.012,[.9,1.08,.98]),s(new na(.138,12,8,0,Math.PI*2,0,Math.PI*.56),yh,e.hat??e.hair,0,1.635,-.012,[.94,1.05,1],[-.34,0,0]),e.hat!=null&&s(new Pr(.115,.13,.02,10),yh,e.hat,0,1.68,.12,[.9,1,1],[.12,0,0]),e.longHair&&s(c(.075,.16),yh,e.hair,0,1.5,-.105,[1.15,1,.6]),s(l(.022,6,5),yh,e.skin,0,1.605,.138);for(let t of[-1,1])s(l(.016,6,5),yh,1709330,t*.043,1.637,.118),s(l(.028,6,5),yh,e.skin,t*.114,1.61,0,[.6,1,1]);for(let[t,n,r]of[[bh,xh,1],[Sh,Ch,-1]])s(l(.066,9,7),t,e.suit2,r*.2,1.37,0),s(c(.05,.2),t,d,r*.205,1.235,0),s(c(.042,.17),n,d,r*.205,.99,0),s(l(.047,8,6),n,e.skin,r*.205,.845,.01,[.8,1.15,1]),e.short||s(u(.046,.044,.03),n,e.suit2,r*.205,.905,0);for(let[t,n,r]of[[wh,Th,1],[Eh,Dh,-1]])s(c(.08,.3),t,e.short?e.suit2:e.suit,r*.09,.69,0,[1,e.short?.75:1,1]),e.short&&s(c(.066,.2),t,f,r*.09,.6,0),s(c(.06,.32),n,f,r*.09,.31,-.004),e.short||s(u(.064,.062,.04),n,e.suit2,r*.09,.15,-.004),s(c(.043,.13),n,e.skin,r*.09,.043,.055,[1,1,.8],[Math.PI/2,0,0]);if(e.carry){let t=lh(e.tail,1.06,8),n=new W().makeBasis(new B(0,0,1),new B(-1,0,0),new B(0,-1,0)),r=new W().makeRotationFromEuler(new Xe(-.1,-.42,.1));for(let[i,a]of[[t.rail,e.rail],[t.deck,e.deck],[t.slick,e.slick]])i.applyMatrix4(n),i.applyMatrix4(r),s(i,Oh,a,-.31,1.07,.07);for(let t of[-1,1])s(u(.05,.105,.27),xh,e.fins,.225+t*.035,.64,.02+t*.02,[1,1,.22],[.1*t,1.1,.12*t]),s(u(.05,.05,.09),xh,1316895,.225+t*.035,.79,.02,[1,1,.5],[0,1.1,0])}let p=new _n;return p.setAttribute(`position`,new q(t,3)),p.setAttribute(`normal`,new q(n,3)),p.setAttribute(`color`,new q(r,3)),p.setAttribute(`skinIndex`,new rn(i,4)),p.setAttribute(`skinWeight`,new q(a,4)),p}var Ah=class{outfit;root=new mt;mesh;ghost=null;bones=[];phase=0;constructor(e,t,n){this.outfit=e;for(let[e,t,n,r,i]of gh){let a=new $n;if(a.name=e,t>=0){let e=gh[t];a.position.set(n-e[2],r-e[3],i-e[4]),this.bones[t].add(a)}else a.position.set(n,r,i);this.bones.push(a)}let r=kh(e);this.mesh=new Qn(r,t),this.mesh.add(this.bones[0]),this.mesh.updateMatrixWorld(!0);let i=new rr(this.bones);this.mesh.bind(i),this.mesh.castShadow=!0,this.mesh.receiveShadow=!0,this.mesh.frustumCulled=!1,this.root.add(this.mesh),n&&(this.ghost=new Qn(r,n),this.ghost.bind(i,this.mesh.bindMatrix),this.ghost.frustumCulled=!1,this.ghost.renderOrder=1,this.root.add(this.ghost))}dress(e){this.outfit=e;let t=this.mesh.geometry,n=kh(e);this.mesh.geometry=n,this.ghost&&(this.ghost.geometry=n),t.dispose()}pose(e,t,n,r,i){let a=this.bones,o=this.phase,s=Math.sin(o),c=Math.cos(o),l=t*Ml(.5,.82,n),u=t*(Ml(.75,1.45,n)+i*.5),d=Math.sin(e*1.9),f=1-t,p=-l*s-t*n*.18-t*i*.35*Math.max(0,c),m=l*s-t*n*.18-t*i*.35*Math.max(0,-c),h=.06+u*Math.max(0,c)+t*n*.2,g=.06+u*Math.max(0,-c)+t*n*.2;a[wh].rotation.x=p-.03,a[Th].rotation.x=h,a[Eh].rotation.x=m-.03,a[Dh].rotation.x=g,a[wh].rotation.z=.05*f,a[Eh].rotation.z=-.05*f;let _=Math.max(.4*Math.cos(p)+.44*Math.cos(p+h),.4*Math.cos(m)+.44*Math.cos(m+g));a[_h].position.y=_+.055+t*n*.07*Math.abs(c),a[_h].position.x=-Math.sin(e*.6)*.012*f,a[_h].rotation.set(t*Ml(.03,.12,n),s*.12*t,-r*.5+.03*c*t),a[vh].rotation.set(t*Ml(.02,.08,n)+d*.012*f,-s*.2*t,-r*.3),a[vh].scale.set(1,1+d*.006,1+d*.018*f),a[yh].rotation.set(-t*Ml(.04,.16,n),s*.08*t+Math.sin(e*.43)*.32*f,0),a[bh].rotation.set(s*t*Ml(.55,.85,n)+d*.02,0,.1),a[xh].rotation.x=-.12-t*Ml(.15,.55,n),this.outfit.carry?(a[Sh].rotation.set(.1-s*.05*t,0,-.55),a[Ch].rotation.set(-.12,0,.62),a[Oh].rotation.set(s*.05*t,0,.02*c*t)):(a[Sh].rotation.set(-s*t*.55+d*.02,0,-.1),a[Ch].rotation.x=-.15-t*.2)}gesture(e,t){this.pose(t,0,0,0,0);let n=this.bones,r=Math.sin(t*1.3);if(e===`crossed`)n[bh].rotation.set(-.55,0,.12),n[xh].rotation.set(-1.5,0,-1.15),n[Sh].rotation.set(-.5,0,-.12),n[Ch].rotation.set(-1.4,0,1.15);else if(e===`hips`)n[bh].rotation.set(.35,0,.75),n[xh].rotation.set(-.5,0,-1.5),n[Sh].rotation.set(.35,0,-.75),n[Ch].rotation.set(-.5,0,1.5);else if(e===`wave`){let e=X(Math.sin(t*.5)*4);n[Sh].rotation.set(0,0,-.1-2.5*e),n[Ch].rotation.set(0,0,-.3*e+Math.sin(t*9)*.35*e)}else e===`point`?(n[Sh].rotation.set(-1.45+r*.05,0,-.15),n[Ch].rotation.set(-.06,0,0),n[bh].rotation.set(.35,0,.75),n[xh].rotation.set(-.5,0,-1.5)):(n[bh].rotation.set(-.95,0,.35),n[xh].rotation.set(-1.9,0,-.55))}dispose(){this.mesh.geometry.dispose(),this.mesh.skeleton.dispose()}},jh=6.5,Mh={gold:{sand:0xf2d49c,sand2:0xdcb276,wet:0xa07e52,grass:9412684,grass2:0xb9b264,leaf:6261308,rock:9271906,rock2:0xb59d7c,top:8229968,key:1,rise:3.4,wind:1},cold:{sand:0xd3c8ae,sand2:0xb3a68a,wet:8221791,grass:7307082,grass2:0x98985e,leaf:5008188,rock:7826264,rock2:0xa39272,top:6715455,key:.95,rise:1.6,wind:1.35},emerald:{sand:0xf0dfb6,sand2:0xd9bd86,wet:0xa98c60,grass:5216836,grass2:8829263,leaf:3115582,rock:7170652,rock2:9406578,top:3836480,key:1,rise:1.2,wind:.8},dusk:{sand:0xdcab84,sand2:0xb98468,wet:8149592,grass:7827530,grass2:10258e3,leaf:5596734,rock:6640732,rock2:9269872,top:6972488,key:1.02,rise:.8,wind:.7},dawn:{sand:0xe0b484,sand2:0xc08a5c,wet:9068616,grass:0x9a8c56,grass2:0xb9a468,leaf:7047754,rock:0xa5623f,rock2:0xd08e5a,top:0xb87a4c,key:1.02,rise:2.2,wind:.8},lava:{sand:7234654,sand2:5458760,wet:2894123,grass:8161870,grass2:0xa39a5c,leaf:5929536,rock:3814198,rock2:6048838,top:6969924,key:1.12,rise:1.6,wind:1.3},tropic:{sand:0xf4e6c8,sand2:0xe0c89c,wet:0xb09a74,grass:5218378,grass2:9225302,leaf:2920264,rock:4868676,rock2:7236188,top:3115594,key:.9,rise:1.2,wind:.9},storm:{sand:0xecc996,sand2:0xd0a66e,wet:9335376,grass:5933636,grass2:9087056,leaf:3832380,rock:5261375,rock2:7826008,top:4880960,key:1.05,rise:1.6,wind:1.7}},Nh=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function Ph(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r;return i=i*i*(3-2*i),a=a*a*(3-2*a),Ml(Ml(Nh(n,r),Nh(n+1,r),i),Ml(Nh(n,r+1),Nh(n+1,r+1),i),a)}function Fh(e,t,n){let r=t- -12,i=r<0?.09*r:r<9?.05*r:.45+.015*(r-9),a=Pl(4,9,r)*(Ph(e*.16+7,t*.2)-.5)*.3,o=Pl(19,34,Math.abs(e))*Pl(2,15,r)*n*(.45+.8*Ph(e*.09+3,t*.09));return i+a+o}function Ih(e,t){let n=t/jh+.07*Math.sin(e*.11);return n-=Math.floor(n),-12.5+(n<.28?Pl(0,.28,n):1-Pl(.28,1,n))*(2.1+.55*Math.sin(e*.31)+.25*Math.sin(e*.83+1))}var Lh=`
float swash(float x, float t){ float p = fract(t / ${jh.toFixed(1)} + 0.07 * sin(x * 0.11)); float r = p < 0.28 ? smoothstep(0., 0.28, p) : 1. - smoothstep(0.28, 1., p); return ${(-12).toFixed(1)} - 0.5 + r * (2.1 + 0.55 * sin(x * 0.31) + 0.25 * sin(x * 0.83 + 1.)); }`;function Rh(e,t){let n=[],r=[];for(let e=-150;e<-26;e+=5)n.push(e);for(let e=-26;e<=26;e+=.65)n.push(e);for(let e=27;e<=152;e+=5)n.push(e);for(let e=-34;e<-18;e+=4)r.push(e);for(let e=-18;e<=14;e+=.65)r.push(e);for(let e=15;e<60;e+=4)r.push(e);let i=0;for(let e=1;e<r.length;e++)Math.abs(r[e]- -12)<Math.abs(r[i]- -12)&&(i=e);r[i]=-12;let a=n.length,o=r.length,s=new Float32Array(a*o*3),c=new Float32Array(a*o*3),l=[],u=new K(e.sand),d=new K(e.sand2),f=new K(e.grass),p=new K;for(let i=0;i<o;i++)for(let m=0;m<a;m++){let h=n[m],g=r[i],_=(i*a+m)*3;s[_]=h,s[_+1]=Fh(h,g,e.rise),s[_+2]=g,p.copy(u).lerp(d,X((Ph(h*.22,g*.3+5)-.35)*1.1));let v=Math.max(Pl(23,33,Math.abs(h)+(Ph(h*.4,g*.4)-.5)*9)*Pl(3,9,g- -12),Pl(11.5,15,g+(Ph(h*.5,3)-.5)*3));p.lerp(f,v*.72);let y=1;for(let e of t){let t=Math.hypot(h-e.x,g-e.z)/e.r;t<1&&(y*=1-e.k*(1-t*t)*(1-t*t))}if(c[_]=p.r*y,c[_+1]=p.g*y,c[_+2]=p.b*y,m<a-1&&i<o-1){let e=i*a+m;l.push(e,e+a,e+1,e+1,e+a,e+a+1)}}let m=new _n;return m.setAttribute(`position`,new nn(s,3)),m.setAttribute(`color`,new nn(c,3)),m.setIndex(l),m.computeVertexNormals(),m}function zh(e,t,n){let r=new ha({vertexColors:!0});return r.onBeforeCompile=r=>{Object.assign(r.uniforms,n,{uWet:{value:new K(e.wet)},uSunXZ:{value:new R(t.sunDir[0],t.sunDir[2]).normalize()},uSheen:{value:new K(t.skyMid).lerp(new K(t.horizon),.5)}}),r.vertexShader=`varying vec3 vW;
`+r.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 vW = position;`),r.fragmentShader=`varying vec3 vW; uniform vec3 uWet, uSheen; uniform vec2 uSunXZ; uniform float uTime, uNear; uniform vec3 uSpots[7]; float gWet;\n${ql}${Lh}
      float relief(vec2 p){ // wind ripples, scuffed by footprints
        float a = vnoise(p * vec2(1.1, 2.6) + vnoise(p * 0.7) * 2.); vec2 c = p * 2.9 + vnoise(p * 0.4) * 4., f = fract(c) - 0.5; float h = hash(floor(c)); float d = length((f + (h - 0.5) * 0.4) * vec2(1., 0.7));
        return a * 0.5 - (h > 0.62 ? smoothstep(0.34, 0.12, d) * 0.75 : 0.); }\n`+r.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
      { vec2 p = vW.xz; float dist = length(cameraPosition - vW), fade = exp(-dist * 0.035);
        float dry = smoothstep(${(-9.6).toFixed(1)}, ${(-7.4).toFixed(1)}, p.y + (vnoise(p * vec2(0.35, 0.8)) - 0.5) * 1.6);
        float k = relief(p + uSunXZ * 0.09) - relief(p - uSunXZ * 0.09);
        diffuseColor.rgb *= 1. - k * 0.46 * fade * dry; diffuseColor.rgb *= 0.95 + 0.1 * vnoise(p * 38.) * fade + 0.05 * (vnoise(p * 1.3) - 0.5);
        diffuseColor.rgb = mix(uWet * (0.92 + 0.16 * vnoise(p * vec2(0.8, 5.))), diffuseColor.rgb, dry);
        // drift line: weed and shell grit left by the last tide
        float dl = abs(p.y - ${(-7.7).toFixed(1)} - sin(p.x * 0.37) * 0.5 - (vnoise(p * vec2(1.2, 0.)) - 0.5) * 1.1); diffuseColor.rgb *= 1. - 0.4 * smoothstep(0.22, 0., dl) * step(0.52, vnoise(p * 7.));
        gWet = (1. - dry) * smoothstep(3.4, 0.2, p.y - swash(p.x, uTime));
        diffuseColor.rgb *= 1. - 0.22 * gWet;
      }`).replace(`#include <opaque_fragment>`,`{ // wet sand mirrors the sky at a low angle
        vec3 V = normalize(cameraPosition - vW); outgoingLight = mix(outgoingLight, uSheen, gWet * (0.12 + 0.6 * pow(1. - max(V.y, 0.), 3.)));
        // walk-up spots: a dashed ring drawn in the sand, bright when you can use it
        for (int i = 0; i < 7; i++) { vec2 d = vW.xz - uSpots[i].xy; float r = length(d); if (r < 1.7) { float on = float(i) == uNear ? 1. : 0., R = 1.02 + on * 0.06 * sin(uTime * 5.), w = 0.045 + 0.03 * on, a = atan(d.y, d.x) + uTime * 0.35;
          float ring = smoothstep(w + 0.03, w, abs(r - R)) * smoothstep(0.1, 0.2, abs(fract(a * 1.5915) - 0.5) + on * 0.2); outgoingLight = mix(outgoingLight, vec3(1., 0.97, 0.86), ring * mix(0.5, 0.95, on)); outgoingLight += vec3(1., 0.85, 0.45) * on * 0.12 * smoothstep(R, 0., r); } }
      }
#include <opaque_fragment>`)},r}var Bh=class{mesh;mat;constructor(e,t,n,r){let i=[];for(let e=-8.6;e>-60;e-=.62)i.push(e);for(let e=-60,t=.8;e>-2600;e-=t,t*=1.09)i.push(e);let a=i.length,o=new Float32Array(110*a*3),s=[];for(let e=0;e<a;e++)for(let t=0;t<110;t++){let n=(e*110+t)*3;if(o[n]=(t/109*2-1)*(75+Math.max(0,-i[e]-10)*1.7),o[n+1]=0,o[n+2]=i[e],t<109&&e<a-1){let n=e*110+t;s.push(n,n+1,n+110,n+1,n+110+1,n+110)}}let c=new _n;c.setAttribute(`position`,new nn(o,3)),c.setIndex(s);let l=e=>{let t=new K;return t.setHex(e,A),t};this.mat=new fa({transparent:!0,uniforms:{uTime:r,uDeep:{value:l(e.deep)},uMid:{value:l(e.mid)},uLit:{value:l(e.lit)},uSky:{value:l(e.skyTop)},uHorizon:{value:l(e.horizon)},uSun:{value:l(e.sun)},uFoam:{value:l(e.foam)},uFoamShade:{value:l(e.foamShade)},uSunDir:{value:new B(...e.sunDir).normalize()},uHaze:{value:e.haze},uDir:{value:t},uSize:{value:n},uWader:{value:new B}},vertexShader:`
uniform float uTime, uDir, uSize; varying vec3 vW, vN; varying vec4 vF;
// one set wave: returns height, foam, thinness
vec3 roll(float x, float z, float i){ float u = fract(uTime / ${(jh*4).toFixed(1)} + i * 0.25), X = x * uDir;
  float zw = mix(-118., ${(-12.5).toFixed(1)}, pow(u, 0.8)) + 4.2 * sin(x * 0.027 + i * 1.7) + 1.3 * sin(x * 0.085 + i * 2.), d = z - zw;
  float ub = 0.4 + 0.4 * smoothstep(-0.9, 0.9, sin(X * 0.085 + i * 2.4 + 0.9 * sin(X * 0.031))); float b = smoothstep(ub, ub + 0.035, u), grow = smoothstep(0.02, ub, u);
  float h = uSize * mix(0.15, 1., grow * grow) * (0.62 + 0.38 * sin(X * 0.085 + i * 2.4 + 2.6)) * mix(1., 0.5 * (1. - smoothstep(0.8, 1., u) * 0.8), b);
  float w1 = mix(5., 1.15, grow) + b * 0.4, w2 = mix(7., 3.2, grow); float s = d > 0. ? exp(-d * d / (w1 * w1)) : exp(-d * d / (w2 * w2));
  float trail = d < 0. ? exp(d * 0.16) : exp(-d * d * 0.35); return vec3(h * s, b * (trail * 0.85 + s * 0.45) * (1. - 0.45 * smoothstep(0.88, 1., u)) + (1. - b) * smoothstep(ub - 0.05, ub, u) * exp(-d * d * 4.) * 0.75, (1. - b) * s * grow * smoothstep(-1., 1.2, d)); }
vec3 sea(vec2 p){ vec3 a = roll(p.x, p.y, 0.) + roll(p.x, p.y, 1.) + roll(p.x, p.y, 2.) + roll(p.x, p.y, 3.); a.x += 0.05 * sin(p.x * 0.5 + uTime * 1.1 + p.y * 0.8) * smoothstep(-13., -20., p.y); return a; }
void main(){ vec3 p = position; float s = p.z - ${(-12).toFixed(1)}; vec3 a = vec3(0.);
  if (p.z > -170.) { a = sea(p.xz); float hx = sea(p.xz + vec2(0.5, 0.)).x, hz = sea(p.xz + vec2(0., 0.4)).x; vN = normalize(vec3((a.x - hx) / 0.5, 1., (a.x - hz) / 0.4)); } else vN = vec3(0., 1., 0.);
  float bed = s > 0. ? 0.05 * s : 0.09 * s; p.y = max(a.x * smoothstep(0.5, -2., s), bed + 0.022); vF = vec4(a.y, a.z, p.y - bed, s); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,fragmentShader:`
precision highp float; varying vec3 vW, vN; varying vec4 vF; uniform vec3 uDeep, uMid, uLit, uSky, uHorizon, uSun, uSunDir, uFoam, uFoamShade, uWader; uniform float uTime, uHaze;
${ql}${Lh}
void main(){ vec2 p = vW.xz; float edge = swash(p.x, uTime) + (vnoise(vec2(p.x * 1.7, uTime * 0.25)) - 0.5) * 0.45, inl = edge - p.y; if (inl < 0.) discard;
  float d = length(cameraPosition - vW), calm = exp(-d * 0.012);
  vec2 uv = p * vec2(0.8, 1.25) + vec2(0., -uTime * 0.7); float e = 0.3, n0 = fbm(uv * 0.8), nx = fbm((uv + vec2(e, 0.)) * 0.8) - n0, ny = fbm((uv + vec2(0., e)) * 0.8) - n0;
  vec3 N = normalize(vN + vec3(nx, 0., ny) * (0.35 + 0.9 * calm) * smoothstep(0., 5., inl)); vec3 V = normalize(cameraPosition - vW); float ndv = max(dot(N, V), 0.), fres = 0.03 + 0.8 * pow(1. - ndv, 4.); fres *= mix(0.62, 1., calm);
  vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 sky = mix(uHorizon, uSky, pow(R.y, 0.55));
  float dep = clamp(vF.z / 2.2, 0., 1.), out1 = smoothstep(8., 75., inl);
  vec3 body = mix(mix(uLit, uMid, smoothstep(0.05, 0.5, dep)), mix(uMid, uDeep, 0.72), clamp(out1 + (n0 - 0.5) * 0.5, 0., 1.)); body = mix(body, mix(uMid, uLit, 0.75), clamp(vF.y * 1.1, 0., 0.9)); body *= 0.82 + 0.26 * clamp(dot(N, uSunDir), 0., 1.) + 0.1 * (n0 - 0.5);
  vec3 col = mix(body, sky, fres); vec3 Hh = normalize(uSunDir + V); float nh = max(dot(N, Hh), 0.); col += uSun * (pow(nh, 220.) * 1.7 + pow(nh, 30.) * 0.1);
  // tiny moving glints, kept to a scale the pixels can hold
  float gl = vnoise(p * vec2(2.2, 5.) + uTime * vec2(0.9, 0.5)) * vnoise(p * vec2(3.1, 6.3) - uTime * vec2(0.7, 0.8)); col += uSun * smoothstep(0.55, 0.75, gl) * 0.65 * calm * smoothstep(2., 8., inl);
  // foam: whitewater, lace left behind it, and the bright lip of the swash
  float lace = 1. - abs(vnoise(p * vec2(0.9, 1.3) + vec2(0., -uTime * 0.25) + n0) * 2. - 1.), cell = fbm(p * 1.6 + vec2(0., -uTime * 0.6));
  float f = smoothstep(0.5, 0.8, vF.x * 1.15 + (cell - 0.5) * 1.5 + (lace - 0.6) * 0.25) + smoothstep(0.8, 0.95, lace) * smoothstep(16., 3., inl) * 0.55 * smoothstep(0.3, 1.2, inl);
  float ln = smoothstep(0.34 + 0.25 * cell, 0.04, inl); f = max(f, ln); f = max(f, smoothstep(0.09, 0.03, abs(inl - 1.1 - cell * 0.9)) * 0.5);
  float wr = length(p - uWader.xy); f = max(f, uWader.z * smoothstep(0.12, 0.03, abs(wr - 0.38 - 0.5 * fract(uTime * 1.4))) * (1. - fract(uTime * 1.4)) * 0.8);
  vec3 fc = mix(uFoamShade, uFoam, clamp(0.45 + 0.9 * (cell - 0.35) + 0.4 * N.y, 0., 1.)); f = clamp(f, 0., 1.); col = mix(col, fc, f);
  float fog = 1. - exp(-pow(d * uHaze * 0.42, 1.5)); col = mix(col, uHorizon, clamp(fog, 0., 1.));
  gl_FragColor = vec4(col, max(f * 0.95, mix(0.3, 1., smoothstep(0.05, 0.85, vF.z)) * smoothstep(0., 0.3, inl))); }`}),this.mesh=new J(c,this.mat),this.mesh.frustumCulled=!1,this.mesh.renderOrder=3}dispose(){this.mesh.geometry.dispose(),this.mat.dispose()}},Vh=(e,t,n,r,i,a=0)=>({x:e,z:t,ry:n,sx:e+Math.sin(n)*r+Math.cos(n)*a,sz:t+Math.cos(n)*r-Math.sin(n)*a,top:i,lx:e,lz:t}),Hh={shop:Vh(-8.8,-2.4,.2,3.5,4.5),shaper:Vh(15.6,2.6,-.32,3.6,4.1),coach:Vh(-1.4,-7.8,.05,3.3,5),contest:Vh(10.4,-5,-.12,2.6,4.9),water:{x:3.7,z:-11.1,ry:0,sx:2.4,sz:-11.1,top:3.9,lx:3.7,lz:-11.1},van:Vh(-15.4,4.2,.3,2.7,3.3),board:Vh(4.3,-1.3,0,1.75,2.9)},Uh=0xe2452f,Wh=0xfff0d2,Gh=1548442,Kh=1848672,qh=0xa9794c,Jh=7293486,Yh=0xd9b98a,Xh=0xf6f3ea,Zh=0xffc533,Qh=0x9aa5ad,$h=[0xffd23f,3127256,0xff6a4d,8046415,0xf59ac0,0xf4f1e6,9072593,0xff9d2e],eg=new z,tg=new z().setFromRotationMatrix(new W().makeBasis(new B(0,1,0),new B(0,0,1),new B(1,0,0)));function ng(e,t,n,r,i,a){let o=(e,t,n,a,o,s=1.5)=>{let c=Math.cos(e.ry),l=Math.sin(e.ry),u=e.x+t*c+n*l,d=e.z-t*l+n*c;r.push({x:u,z:d,hw:a,hd:o,c,s:l});let f=Math.max(.7,Math.min(a,o));for(let e=-a+f/2;e<=a-f/2+.01;e+=f)i.push({x:u+e*c,z:d-e*l,r:f+s,k:.24})},s=t=>e.push(t.x,Fh(t.x,t.z,n.rise),t.z,t.ry),c=(t,n,r,i,a,o=1)=>{let s=lh(a%3==0?`bat`:`crescent`,1.06,3),c=new W().compose(new B(t,n,r),new z().setFromEuler(new Xe(...i,`YXZ`)),new B(o,o,o)),l=$h[a%$h.length];e.add(s.rail,$h[(a*3+2)%$h.length],c),e.add(s.deck,l,c),e.add(s.slick,a%2?1909808:0xf4f1e6,c)},l=(e,t,n,r,i,a,o=1,s=0)=>{eg.setFromEuler(new Xe(-r,i,s,`YXZ`)).multiply(tg);let l=new Xe().setFromQuaternion(eg,`YXZ`);c(e,t,n,[l.x,l.y,l.z],a,o)},u=(t,n,r,i,a,o,s,c,l=!1,u=.07)=>{for(let d=0;d<c;d++){let f=(d+.5)/c-.5;l?e.box(t/c-.015,n,u,r+Math.cos(o)*f*t,i,a-Math.sin(o)*f*t,s,[0,o,0],.16):e.box(t,n/c-.012,u,r,i+f*n,a,s,[0,o,0],.14)}},d=(t,n,r,i,a,o=.62)=>{e.rod([t,-.2,n],[t,r,n],.03,3817544);for(let s=0;s<9;s++){let c=.8+(r-.8)*(s/9),l=.8+(r-.8)*((s+1)/9),u=e=>o*Math.min(1,Math.sqrt(Math.max(0,(r-e)/(r*.3))))*(.86+.14*Math.sin(e)),d=u(c),f=u(l);e.tris([t,c,n,t+d,c,n,t+f,l,n,t,c,n,t+f,l,n,t,l,n],s>5||s<1?a:i,e=>[0,e-t],.03)}},f=(t,n,r)=>{let i=e=>[t[0]+(n[0]-t[0])*e,t[1]+(n[1]-t[1])*e-Math.sin(e*Math.PI)*.45,t[2]+(n[2]-t[2])*e],a=[Uh,Zh,Gh,Xh];for(let t=0;t<r;t++){let n=i(t/r),o=i((t+1)/r);e.rod(n,o,.012,0xf2eee0,3);let s=i((t+.2)/r),c=i((t+.8)/r),l=i((t+.5)/r);e.tris([...s,l[0],l[1]-.34,l[2],...c],a[t%4],(e,t)=>[0,Math.max(0,l[1]-t)*1.6])}};{let n=Hh.shop;s(n);let r=5.6,i=3.2,a=i/2;e.box(6.3,.34,4.7,0,-.02,.45,Yh);for(let t=0;t<11;t++)e.box(6.3/11-.03,.05,1.5,-3.15+(t+.5)*6.3/11,.17,2.0500000000000003,qh,void 0,.2);e.box(5.5,2.6,.1,0,1.45,-1.5,0xffe2a6);for(let e of[-1,1])u(i,2.7,r/2*e,1.5,0,Math.PI/2,2864045,9);u(1.05,2.7,-2.28,1.5,a,0,2864045,9),u(1.5,2.7,r/2-.75,1.5,a,0,2864045,9),u(3.05,.8,-.22,.55,a,0,2864045,3),u(r,.45,0,2.65,a,0,2864045,2),e.box(3.1999999999999997,.09,.62,-.22,.98,1.8,Wh),e.box(.9,2.05,.09,r/2-.78,1.2,1.6500000000000001,Uh),e.box(.62,.7,.1,r/2-.78,1.65,1.6700000000000002,0xbfe6ea),e.ball(.05,r/2-1.12,1.15,1.73,Zh),e.box(5,.05,.4,0,1.25,-1.25,qh);for(let e=0;e<5;e++)l(-1.75+e*.68,1.82,-1.6+.36,.1,0,e+1,.95);e.prism([[-1.6-.55,0],[0,.95],[2.1500000000000004,0],[2.1500000000000004,.12],[0,1.09],[-1.6-.55,.12]],6.3,0,2.8,0,0xf2e2bd,[0,-Math.PI/2,0]);for(let t of[-1,1])e.prism([[-1.6,0],[0,.86],[a,0]],.08,t*r/2,2.82,0,2864045,[0,Math.PI/2,0]);e.box(4.3,.86,.1,0,3.7,1.85,Jh),t.quad(e.world(0,3.7,1.9100000000000001),4.15,.77,ph.shop);for(let t of[-1.7,1.7])e.rod([t,2.9,1.5],[t,3.8,1.8],.045,Jh);let c=3.6;for(let t=0;t<9;t++){let n=-.22-c/2+t*c/9,r=n+c/9,i=t%2?Xh:Uh;e.tris([n,2.62,1.6600000000000001,n,2.12,2.85,r,2.12,2.85,n,2.62,1.6600000000000001,r,2.12,2.85,r,2.62,1.6600000000000001],i,void 0,.02),e.tris([n,2.12,2.85,(n+r)/2,1.86,2.87,r,2.12,2.85],i,(e,t)=>[0,(2.12-t)*1.2],.02)}t.quad(e.world(-.22,.62,1.6500000000000001),1.9,.35,ph.cold),e.rod([3.3499999999999996,.35,2.95],[5.4,.35,2.35],.04,Jh),e.rod([3.3499999999999996,.95,2.7],[5.4,.95,2.1],.04,Jh);for(let t of[0,1]){let n=3.3499999999999996+t*2.05,r=2.85-t*.6;e.rod([n,-.2,r+.2],[n,1.05,r-.18],.045,Jh),e.rod([n,-.2,r-.55],[n,1.05,r-.18],.045,Jh)}for(let e=0;e<4;e++)l(3.5199999999999996+e*.57,.74,2.8-e*.167,.34,.285,e*2+ +(e>1));for(let[t,n]of[[0,-2.8-.42],[1,-3.78]])e.add(new na(1,10,8),t?Zh:0xf7f3e8,new W().compose(new B(n,1.12,1.5-t*.12),new z().setFromEuler(new Xe(-.2,.15,.06-t*.12)),new B(.27,1.25,.045)));e.box(.62,.42,.45,-2.4,.4,2.5,qh,[0,.2,0]),e.box(.5,.06,.34,-2.4,.62,2.5,0xf59ac0,[0,.2,0]),e.pop(),o(n,0,-.35,3.1999999999999997,2.1),o(n,4.4,1.9,1.1,.45,.6)}{let n=Hh.shaper;s(n);let r=3.2,i=r/2;e.box(5.2,.3,3.5,0,-.06,0,0xb9b3a6),u(5,2.5,0,1.32,-1.6,0,0xeee6d4,12,!0);for(let e of[-1,1])u(r,2.5,e*5/2,1.32,0,Math.PI/2,0x9c3b2c,8,!0);for(let t of[-2.5,2.5])e.box(.18,2.75,.18,t,1.3,i,Jh);e.box(5.3,.2,.16,0,2.62,i,Jh);for(let t=0;t<17;t++)e.box(5.8/17,.05+t%2*.05,4.5,-2.9+(t+.5)*5.8/17,2.78,.15,t%2?9413549:8032155,[-.11,0,0],.05);e.box(2.7,.76,.09,-.7,3.32,2.3200000000000003,2106926,[0,0,.025]),t.quad(e.world(-.7,3.32,2.375,[0,0,.025]),2.55,.67,ph.shaper);for(let t of[-1.7,.3])e.rod([t,2.75,2],[t,3.5,2.2600000000000002],.035,Jh);for(let t of[-.75,.55]){for(let n of[-1,1])e.rod([t+n*.18,-.1,1.6500000000000001+n*.32],[t,1,1.6500000000000001],.035,qh);e.box(.12,.09,.8,t,1,1.6500000000000001,qh)}{let t=lh(`crescent`,1.3,4),n=new W().compose(new B(-.1,1.11,1.6500000000000001),new z().setFromEuler(new Xe(.22,0,0)),new B(1.55,1.8,1.55));e.add(t.rail,0xfdfcf6,n),e.add(t.deck,0xffffff,n),t.slick.dispose(),e.box(1.7,.012,.025,-.1,1.215,1.6600000000000001,2785208,[.22,0,0])}e.cyl(.95,1.15,.05,-.1,.1,1.6500000000000001,0xfbfaf4,void 0,12);for(let e=0;e<4;e++)l(-1.85+e*.68,1.6,-1.46,0,0,[5,7,1,3][e],.88+e*.04);for(let t=0;t<6;t++)e.box(1,.09,.62,1.7,.14+t*.1,-1,[0xf59ac0,3127256,0xf4f1e6,8046415,0xffd23f,0xff6a4d][t],[0,t*.04,0]);e.cyl(.2,.3,.16,-.1,2.35,.4,Zh,void 0,10),e.rod([-.1,2.4,.4],[-.1,2.7,.4],.012,2236962),e.cyl(.32,.28,.75,3.1,.35,1.4000000000000001,4157365,void 0,10);for(let t=0;t<4;t++)e.box(.1,.6+t*.09,.07,3+t*.07,.75,1.35+t%2*.12,0xfbfaf4,[.12*(t-1),0,.16*(t-1.5)]);e.pop(),o(n,0,-.15,2.75,2.0500000000000003),o(n,3.1,1.4000000000000001,.3,.3,.4)}{let n=Hh.coach;s(n);let r=1.75;for(let t of[-1,1])for(let n of[-1,1])e.rod([t*1.3,-.4,n*1.15],[t*.95,r,n*.9],.075,Xh,6);for(let t of[-1,1])e.rod([-1.22,.2,t*1.1],[1,1.65,t*.92],.04,Xh);for(let t of[-1,1])e.rod([t*1.22,.2,-1.1],[+t,1.65,.92],.04,Xh);e.box(2.9,.12,2.7,0,r,.1,Yh);for(let t of[-1.38,1.38]){e.rod([t,2.5,-1.1],[t,2.5,1.4],.03,Xh);for(let n of[-.4,.5,1.4])e.rod([t,r,n],[t,2.5,n],.03,Xh)}for(let t of[-1,1])e.rod([t*1.38,2.5,1.4],[t*.5,2.5,1.4],.03,Xh),e.rod([t*.5,r,1.4],[t*.5,2.5,1.4],.03,Xh);u(2.1,1.55,0,2.6,-1,0,Zh,5);for(let e of[-1,1])u(1.5,1.55,e*1.05,2.6,-.25,Math.PI/2,Zh,5);u(.5,1.55,-.8,2.6,.5,0,Zh,5),u(.5,1.55,.8,2.6,.5,0,Zh,5),e.box(1.3,.35,.08,0,3.2,.5,Zh),e.box(1.1,.5,.05,0,2.08,.46,0xe8a91e),e.box(1.9,1.4,.05,0,2.6,-.9,3884628),e.prism([[-1.45,0],[0,.6],[1.45,0],[1.45,.1],[0,.72],[-1.45,.1]],2.4,0,3.37,-.2,Uh),e.box(1.6,.68,.07,0,3.73,1.08,Xh),t.quad(e.world(0,3.73,1.125),1.5,.62,ph.coach);for(let t of[-1,1])e.rod([t*.36,-.2,2.3],[t*.36,1.85,1.42],.045,Xh);for(let t=0;t<6;t++)e.box(.72,.06,.16,0,.12+t*.29,2.15-t*.133,qh);e.add(new ra(.27,.075,6,14),Uh,new W().makeTranslation(-1.42,2.17,.95).multiply(new W().makeRotationY(Math.PI/2))),e.add(new na(1,10,8),Uh,new W().compose(new B(-1.55,1.2,.9),new z().setFromEuler(new Xe(-.1,0,-.22)),new B(.3,1.4,.06))),e.box(1.1,1.35,.05,1.95,1,1.75,6056048,[-.12,-.25,0]),t.quad(e.world(1.94,1,1.75,[-.12,-.25,0]).multiply(new W().makeTranslation(0,0,.032)),.98,1.24,ph.lesson);for(let t of[-.45,.45])e.rod([1.95+t,-.2,1.85+t*.25],[1.95+t,1.5,1.68+t*.25],.03,Jh);e.rod([1.95,-.2,1],[1.95,1.4,1.66],.03,Jh),e.rod([1,3.45,-1],[1,4.85,-1],.025,Xh),e.tris([1,4.8,-1,1,4.3,-1,1.95,4.55,-1],Uh,e=>[0,e-1]),e.pop(),o(n,0,.3,1.45,1.45),o(n,0,2,.45,.35,.3),o(n,1.95,1.7,.6,.3,.4)}{let n=Hh.contest;s(n);let r=2.05;for(let t=0;t<12;t++){let n=Math.PI*t/12,i=Math.PI*(t+1)/12,a=e=>[Math.cos(e)*r,1.45+Math.sin(e)*1.75,0];e.rod(a(n),a(i),.31,(t>>1)%2?Xh:Uh,10),e.ball(.31,...a(i),(t>>1)%2?Xh:Uh)}for(let t of[-2.05,r])e.cyl(.31,.38,1.7,t,.62,0,Kh,void 0,10),e.cyl(.5,.55,.16,t,-.02,0,2764600,void 0,10);e.box(3.7,.56,.12,0,2.62,.3,Kh),t.quad(e.world(0,2.62,.37),3.62,.46,ph.tour),e.box(1.24,.42,.08,0,2.12,.3,Uh),t.quad(e.world(0,2.12,.345),1.2,.37,ph.start);let i=4.5,a=-.6,c=1.35,l=1.05,u=1.9,p=3.9;for(let t of[-1.35,c])for(let n of[-1.05,l])e.rod([i+t,-.3,a+n],[i+t,p,a+n],.05,Qh),e.cyl(.14,.14,.06,i+t,.05,a+n,5594211);for(let t of[.5,u,2.75,p]){for(let n of[-1.05,l])e.rod([3.15,t,a+n],[5.85,t,a+n],.035,Qh);for(let n of[-1.35,c])e.rod([i+n,t,-1.65],[i+n,t,.45000000000000007],.035,Qh)}for(let t of[-1.05,l])e.rod([3.15,.5,a+t],[5.85,u,a+t],.03,Qh);for(let t of[-1.35,c])e.rod([i+t,.5,-1.65],[i+t,u,.45000000000000007],.03,Qh);e.box(2.9,.09,2.3,i,1.95,a,qh),e.box(2.72,.78,.05,i,2.36,.5000000000000001,2060226),e.box(.05,.78,2.1,3.1,2.36,a,2060226),e.box(2.72,.16,.055,i,2.4,.5020000000000001,Xh),e.box(2.3,.07,.5,i,2.8,-1.65+.35,Yh),e.prism([[-1.05-.4,0],[0,.62],[1.4500000000000002,0],[1.4500000000000002,.07],[0,.71],[-1.05-.4,.07]],3.3,i,p,a,2787038,[0,-Math.PI/2,0]);for(let t=0;t<8;t++)e.box(.4,.2,.03,3.05+t*.414,3.84,.8500000000000001,t%2?Xh:2787038);for(let t=0;t<7;t++)e.rod([5.97,.15+t*.27,-.85],[5.97,.15+t*.27,-.35],.025,Qh);e.box(.55,.8,.5,3.9,.4,-.19999999999999996,2106926),e.cyl(.18,.18,.03,3.9,.45,.06000000000000005,5858156,[Math.PI/2,0,0],10),d(-3.3,.9,3.9,Uh,Zh),d(-4.2,.2,3.5,Kh,Xh),d(2.75,1.7,3.6,Gh,Xh),f([2.15,2.5,.05],[3.15,3.6,.45000000000000007],7),f([-2.15,2.5,.05],[-3.3,3.5,.9],5),e.pop();for(let e of[-2.05,r])o(n,e,0,.35,.35,.4);o(n,i,a,1.55,1.1500000000000001)}{let t=Hh.van;s(t);let n=1.75,r=[[-2.15,.42],[2.1,.42],[2.22,.75],[2.16,1.2],[1.78,1.92],[1.5,2.06],[-1.95,2.06],[-2.13,1.9],[-2.2,1.15]],i=[[-2.17,.4],[2.12,.4],[2.25,.75],[2.19,1.18],[-2.23,1.18]],a=(t,n,r)=>{let i=new Zi(new pi(t.map(e=>new R(...e))),{depth:n-.16,bevelEnabled:!0,bevelSize:.05,bevelThickness:.08,bevelSegments:2});i.translate(0,0,-(n-.16)/2),e.add(i,r)};a(r,n,Wh),a(i,1.785,0xef7a2f),e.box(4.5,.07,1.88,0,1.17,0,Xh);for(let t of[-2.27,2.29])e.box(.12,.17,1.85,t,.52,0,Qh);for(let t of[-1.35,1.38])for(let r of[-.815,n/2-.02])e.cyl(.36,.36,.24,t,.33,r,2303531,[Math.PI/2,0,0],14),e.cyl(.19,.19,.26,t,.33,r,0xe8e4da,[Math.PI/2,0,0],10);let l=3231838,u=.903;e.box(.72,.52,.03,-1.52,1.55,u,l),e.box(.66,.52,.03,1.33,1.55,u,l),e.box(.05,.55,1.4,1.99,1.55,0,l,[0,0,.48]);for(let t of[-.55,.55])e.cyl(.13,.13,.08,2.29,.85,t,0xfff6d8,[0,0,Math.PI/2],10);e.box(1.62,1.42,.03,-.16,1.2,u,3811874),e.box(1.5,.36,.05,-.16,.78,.913,0xd8c39a),e.box(1.5,.16,.06,-.16,1.02,.918,Gh),e.box(.3,1.34,.06,-.8,1.22,.923,0xffd98a),e.box(.24,.24,.07,.3,1.18,.923,Xh),e.box(.5,.05,.3,-.16,.4,1.063,9080724);for(let t of[-1.4,0,1.25]){e.box(.06,.05,1.85,t,2.24,0,2764597);for(let n of[-.8,.8])e.box(.05,.2,.05,t,2.16,n,2764597)}c(-.85,2.34,-.25,[0,.05,0],0,1.15),c(-.8,2.42,-.2,[0,-.1,0],1,1.1),c(.65,2.34,.28,[0,.08,0],6,1.15),e.add(new na(1,12,6),0xf7f3e8,new W().compose(new B(.3,2.36,-.45),new z,new B(1.5,.05,.27)));for(let t=0;t<7;t++){let n=-1.35+t*.36,r=t%2?Xh:Gh;e.tris([n,2.05,u,n,1.92,2.253,n+.36,1.92,2.253,n,2.05,u,n+.36,1.92,2.253,n+.36,2.05,u],r,void 0,.02)}for(let t of[-1.33,1.15])e.rod([t,-.2,2.233],[t,1.92,2.233],.025,Qh);e.box(.6,.34,.38,-1.75,.18,1.5230000000000001,3110857),e.box(.63,.09,.41,-1.75,.39,1.5230000000000001,Xh),e.box(.5,.05,.48,1.85,.42,1.703,Uh,[.08,-.4,0]),e.box(.5,.55,.05,1.94,.68,1.483,Uh,[-.25,-.4,0]);for(let[t,n]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])e.rod([1.85+t,-.1,1.703+n],[1.85+t,.42,1.703+n],.018,Qh);e.pop(),o(t,0,0,2.3,.995),o(t,-1.75,1.5,.35,.25,.3),o(t,1.85,1.65,.3,.3,.3)}{let n=Hh.board;s(n);for(let t of[-1.05,1.05])e.box(.13,2.4,.13,t,1,0,Jh);e.box(2.35,1.6,.09,0,1.3,0,qh),e.box(2.45,.09,.15,0,.5,0,Jh),e.box(2.45,.09,.15,0,2.1,0,Jh),t.quad(e.world(0,1.3,.055),2.06,1.44,ph.ranks),e.prism([[-.42,0],[0,.32],[.42,0],[.42,.07],[0,.4],[-.42,.07]],2.75,0,2.18,0,3108751,[0,-Math.PI/2,0]),e.cyl(.14,.17,.08,0,2.6,0,Kh,void 0,10),e.cyl(.035,.07,.14,0,2.7,0,Zh,void 0,8),e.cyl(.2,.08,.26,0,2.88,0,Zh,void 0,12);for(let t of[-1,1])e.add(new ra(.085,.022,5,10),Zh,new W().makeTranslation(t*.2,2.9,0));e.pop(),o(n,0,0,1.25,.16,.8)}{let t=Hh.water;e.push(t.x,Fh(t.x,t.z,n.rise),t.z),e.rod([0,-.4,0],[0,3.35,0],.045,Xh,6),e.ball(.09,0,3.4,0,Zh);let a=1.05,o=.95;for(let t=0;t<6;t++){let n=a+2.2*t/6,r=a+2.2*(t+1)/6;for(let i=0;i<4;i++){let a=i/4*o,s=(i+1)/4*o;e.tris([a,n,0,s,n,0,s,r,0,a,n,0,s,r,0,a,r,0],t===0||t===5?Zh:Gh,e=>[0,e*.9],.02)}}e.cyl(.32,.4,.18,0,.02,0,Xh,void 0,10),e.pop(),r.push({x:t.x,z:t.z,hw:.3,hd:.3,c:1,s:0}),i.push({x:t.x,z:t.z,r:1,k:.3})}{let t=e.ao;e.ao=0;for(let[t,r]of[[0,[[-15.6,8.9],[-12.6,7.9],[-7.6,3.9],[-2,2.3],[3.3,2.5],[8,2.2],[10.6,4.4],[12.2,7.4],[14.4,8.3]]],[1,[[.7,1.3],[.9,-2],[1,-5.4],[2.1,-8.9]]]]){let i=new Kr(r.map(e=>new B(e[0],0,e[1]))),o=Math.floor(i.getLength()/.31);for(let r=0;r<=o;r++){let s=i.getPointAt(r/o),c=i.getTangentAt(r/o);a.push(s.x,s.z),e.box(.26,.09,(t?1.25:1.5)+($.next()-.5)*.14,s.x,Fh(s.x,s.z,n.rise)+.012-$.next()*.026,s.z,$.next()>.5?0xb99668:0xa58258,[($.next()-.5)*.03,Math.atan2(-c.z,c.x)+($.next()-.5)*.05,0],.2)}}e.ao=t}let p=(t,r,i,a)=>{e.push(t,Fh(t,r,n.rise),r,i),a(),e.pop()},m=(t,n,a,o)=>{p(t,n,$.next()*6,()=>{e.rod([0,-.2,0],[.18,2.1,0],.03,Xh);for(let t=0;t<10;t++){let n=t/10*Fl,r=(t+1)/10*Fl,i=1.25;e.tris([.18,2.2,0,.12+Math.cos(n)*i,1.72-Math.cos(n)*.12,Math.sin(n)*i,.12+Math.cos(r)*i,1.72-Math.cos(r)*.12,Math.sin(r)*i],t%2?a:o,void 0,.02)}}),r.push({x:t,z:n,hw:.15,hd:.15,c:1,s:0}),i.push({x:t,z:n,r:1.7,k:.2})},h=(t,n,r,i,a)=>p(t,n,r,()=>{let t=e.ao;e.ao=0;for(let t=0;t<5;t++)e.box(.95,.03,.36,0,.02,-.72+t*.36,t%2?i:a,void 0,.02);e.ao=t});m(-13.2,-6.4,Zh,Xh),h(-12.2,-5.2,.3,Gh,Xh),h(-14.4,-5.4,-.2,Uh,Wh),m(18.5,-6.8,Uh,Xh),h(17.2,-5.6,-.4,4157365,Xh);for(let[t,a,o]of[[5.7,-10.3,1],[6.4,-10.6,6],[-5.2,-9.9,7]])e.push(t,Fh(t,a,n.rise),a,o*.2-.5),l(0,.4,0,.14,0,o,1,.12),e.pop(),r.push({x:t,z:a,hw:.2,hd:.2,c:1,s:0}),i.push({x:t,z:a,r:.8,k:.25});p(8.6,7.2,.3,()=>{for(let t=0;t<9;t++){let r=t/9*Fl;e.rock(.17,Math.cos(r)*.62,.05,Math.sin(r)*.62,n.rock2)}for(let t=0;t<4;t++)e.rod([Math.cos(t*1.6)*.42,.02,Math.sin(t*1.6)*.42],[0,.4,0],.05,3811874);for(let[t,n,r]of[[-1.5,.2,.2],[.5,-1.5,1.4],[1.45,.7,2.8]])e.cyl(.19,.21,1.4,t,.14,n,Jh,[Math.PI/2,0,r])}),r.push({x:8.6,z:7.2,hw:.8,hd:.8,c:1,s:0}),i.push({x:8.6,z:7.2,r:1.5,k:.3})}function rg(e,t,n,r,i,a=.5){let o=Fh(t,n,i.rise),s=$.next()*Fl,c=Math.cos(s)*a*r*.3,l=Math.sin(s)*a*r*.3,u=e=>X(e/r)**2*.16;e.push(t,o,n);let d=e=>[c*e*e,r*e-.2,l*e*e];for(let t=0;t<7;t++){let n=d(t/7),r=d((t+1)/7),i=new B(r[0]-n[0],r[1]-n[1],r[2]-n[2]),a=i.length(),o=new Pr(Ml(.17,.1,(t+1)/7),Ml(.2,.12,t/7),a*1.04,7);o.applyMatrix4(new W().compose(new B((n[0]+r[0])/2,(n[1]+r[1])/2,(n[2]+r[2])/2),new z().setFromUnitVectors(new B(0,1,0),i.normalize()),new B(1,1,1))),e.add(o,t%2?9401170:0xa1835e,null,{sway:(e,t)=>[u(t),0]})}let[f,p,m]=d(1);for(let t=0;t<3;t++){let n=t*2.1,r=new ea(.15,1);r.translate(f+Math.cos(n)*.2,p-.12,m+Math.sin(n)*.2),e.add(r,6965804,null,{sway:()=>[.16,0]})}for(let t=0;t<11;t++){let n=t/11*Fl+$.next()*.35,a=r*.42*(.85+$.next()*.3),o=.35+$.next()*.55,s=Math.cos(n),c=Math.sin(n),l=[],u=e=>[f+s*a*e*(1-.12*e),p+o*a*e*.85-a*1.05*e*e*(.55+o*.5),m+c*a*e*(1-.12*e)],d=e=>.3*r/6*Math.sin(Math.min(1,e*1.25+.12)*Math.PI*.86)+.02;for(let e=0;e<6;e++){let t=e/6,n=(e+1)/6,r=u(t),i=u(n),a=d(t),o=d(n);for(let e of[-1,1]){let t=[r[0]-c*a*e,r[1]-a*.55,r[2]+s*a*e],n=[i[0]-c*o*e,i[1]-o*.55,i[2]+s*o*e];l.push(...r,...t,...i,...i,...t,n[0]-s*.1,n[1],n[2]-c*.1)}}e.tris(l,t%3?i.leaf:i.grass,(e,t,n)=>[.16+.2*Math.hypot(e-f,n-m)/a,0],.28)}e.pop()}function ig(e,t,n,r,i,a,o=9){e.push(t,Fh(t,n,a.rise),n);let s=[];for(let e=0;e<o;e++){let e=$.next()*Fl,t=$.next()*.22*r,n=r*(.5+$.next()*.55),i=.28*r*(.4+$.next()),a=Math.cos(e)*t,o=Math.sin(e)*t,c=.035*r+.015;s.push(a-Math.sin(e)*c,-.05,o+Math.cos(e)*c,a+Math.sin(e)*c,-.05,o-Math.cos(e)*c,a+Math.cos(e)*i,n,o+Math.sin(e)*i)}e.tris(s,i,(e,t)=>[Math.max(0,t)*.22,0],.35),e.pop()}var ag=(e,t,n,r,i,a)=>{e.push(t,Fh(t,n,a.rise),n);for(let t=0;t<4;t++){let t=$.next()*Fl;e.rock(r*(.45+$.next()*.3),Math.cos(t)*r*.55,r*(.25+$.next()*.2),Math.sin(t)*r*.45,i,.8)}e.pop()},og=(e,t,n,r,i)=>{e.push(t,Fh(t,n,i.rise),n,$.next()*1.2-.6);let a=6261326;e.cyl(.19,.23,r,0,r/2,0,a),e.ball(.19,0,r,0,a);for(let t of[-1,1]){let n=r*(.42+$.next()*.2),i=r*.3;e.rod([0,n,0],[t*.55,n+.08,0],.12,a,7),e.rod([t*.55,n,0],[t*.55,n+i,0],.13,a,7),e.ball(.13,t*.55,n+i,0,a)}e.pop()};function sg(e,t,n,r,i,a,o,s=34){let c=[],l=[];for(let e=0;e<=s;e++)for(let o=0;o<=s;o++){let u=o/s*2-1,d=e/s*2-1,f=t+u*r+(Ph(o*1.7,e*1.7)-.5)*r*.05,p=n+d*i+(Ph(e*1.9,o*1.3)-.5)*i*.05,m=Math.hypot(u,d)+(Ph(u*3+t,d*3+n)-.5)*.4;l.push([f,p]),c.push(m>.985||o===0||e===0||o===s||e===s?-2.5:a(m,f,p))}let u=e.ao;e.ao=0;let d=(t,n,r)=>{let i=(c[t]+c[n]+c[r])/3;if(i<-2)return;let a=new _n;a.setAttribute(`position`,new q([l[t][0],c[t],l[t][1],l[n][0],c[n],l[n][1],l[r][0],c[r],l[r][1]],3));let s=new B(l[n][0]-l[t][0],c[n]-c[t],l[n][1]-l[t][1]),u=new B(l[r][0]-l[t][0],c[r]-c[t],l[r][1]-l[t][1]),d=s.cross(u).normalize();e.add(a,o(i,1-Math.abs(d.y),l[t][0],l[t][1]),null,{vary:.13})};for(let e=0;e<s;e++)for(let t=0;t<s;t++){let n=e*(s+1)+t,r=n+s+1;(t+e)%2?(d(n,r,n+1),d(n+1,r,r+1)):(d(n,r,r+1),d(n,r+1,n+1))}e.ao=u}var cg=(e,t)=>1-Math.abs(Ph(e,t)*2-1);function lg(e,t,n,r,i,a,o){let s=n.landKind,c=i,l=(e,t)=>Fh(e,t,r.rise),u=(e,t,n,r=.3)=>{a.push({x:e,z:t,hw:n,hd:n,c:1,s:0}),o.push({x:e,z:t,r:n+1,k:r})},d=(e,t,n)=>t<.3&&e>5?r.top:Math.sin(e*1.9+Ph(n*.1,0)*3)>.1?r.rock:r.rock2;if(s===`cliff`)sg(t,c*74,-72,46,42,(e,t,n)=>15*Pl(.95,.72,e)*(.8+.35*Ph(t*.07,n*.07))+cg(t*.16,n*.16)*2.4-1.2,d,60),sg(t,c*30,-92,6,5,e=>9*Pl(1,.55,e)-1.5,d,12),sg(t,-c*128,-150,60,40,(e,t,n)=>15*Pl(1,.7,e)+2*cg(t*.1,n*.1)-2,d,26);else if(s===`peaks`){let e=(e,t,n,i)=>e<.9?r.rock2:t>.62&&e>6?r.rock:Ph(n*.25,i*.25)>.5?r.top:r.leaf,n=e=>(t,n,r)=>e*X(1-t)**.85*(.35+.9*cg(n*.035+3,r*.035)**2)+cg(n*.12,r*.12)*1.8*Pl(1,.8,t)-.8;sg(t,c*92,-98,62,46,n(38),e,58),sg(t,-c*170,-210,95,60,n(52),e,40)}else if(s===`desert`){let e=e=>(t,n,r)=>{let i=X((1-t)*2.1+(Ph(n*.08,r*.08)-.5)*.4)*3,a=Math.floor(i);return e*(a+Pl(.62,.95,i-a))/3+Ph(n*.3,r*.3)*.8-.8},n=(e,t)=>t<.25?r.top:[0xb5653c,0xd99a62,0x9c5236,0xe0b078][Math.floor(e*.75)&3];sg(t,c*76,-78,48,40,e(16),n,58),sg(t,-c*120,-165,58,36,e(17),n,30)}else if(s===`jetty`){for(let e=0;e<120;e++){let n=e/120,i=c*(25+n*5+($.next()-.5)*5.5),a=-7-n*62+($.next()-.5)*2;t.push(i,0,a),t.rock(1+$.next()*.9,0,.15+$.next()*1.1-Math.abs(i-c*(25+n*5))*.25,0,$.next()>.5?r.rock:r.rock2,.75),t.pop()}t.push(c*30,1,-70),t.cyl(.8,1.1,4.2,0,1.6,0,0xf2ead8),t.cyl(.82,.86,.9,0,2.2,0,0xd8372f),t.cyl(.55,.55,.9,0,4.1,0,0xffe08a),t.cyl(.05,.85,.6,0,4.8,0,0xd8372f),t.pop();for(let e=0;e<26;e++){let n=-c*(44+e*.6),r=-20-e*4.6;t.push(n,0,r);for(let e of[-1.6,1.6])t.cyl(.18,.2,7,e,.4,0,4864570);t.box(4.2,.35,4.7,0,4,0,6967624);for(let e of[-2,2])t.box(.08,.08,4.7,e,5,0,5915967);e===23&&(t.box(5,2.8,7,0,5.6,0,0xd9c2a8),t.prism([[-3.2,0],[0,1.7],[3.2,0]],7.6,0,7,0,0x9c4a42)),t.pop()}sg(t,c*150,-230,90,40,(e,t,n)=>20*X(1-e)*(.6+cg(t*.03,n*.03)*.6)-.6,()=>6113890,26)}else if(s===`palms`){sg(t,c*120,-128,82,48,(e,t,n)=>30*X(1-e)**.8*(.4+.75*cg(t*.03,n*.05))-.8,(e,t,n,i)=>e<1?r.rock2:t>.55?r.rock:Ph(n*.2,i*.2)>.5?r.top:r.leaf,44);for(let e=0;e<26;e++){let e=c*(30+$.next()*12),n=-9-$.next()*26;t.push(e,0,n),t.rock(.9+$.next()*1.3,0,.1,0,r.rock,.6),t.pop()}}else{let e=e=>(t,n,r)=>e*Pl(1,.35,t)*(.55+.6*Ph(n*.06,r*.09))-.7,n=(e,t,n,i)=>e>1.9+Ph(n*.2,i*.2)*2.2?Ph(n*.3+9,i*.3)>.45?r.grass:r.top:r.sand;sg(t,c*84,-72,52,32,e(11),n,42),sg(t,-c*130,-170,70,34,e(13),n,28),t.push(c*74,9,-74),t.cyl(.9,1.4,8,0,2.5,0,0xfaf5e8),t.cyl(1.1,1.18,1.6,0,2.6,0,0xe2452f),t.cyl(.7,.7,1.3,0,7.1,0,0xffe9a8),t.cyl(.1,1.1,.9,0,8.2,0,0xe2452f),t.pop()}let f=(e,t)=>{for(let n=0;n<e;n++)t(($.next()<.5?-1:1)*(22+$.next()*$.next()*26),-6+$.next()*21)},p=s===`desert`,m=s===`palms`||s===`peaks`;f(p?60:190,(t,n)=>ig(e,t,n,.5+$.next()*.65,$.next()>.45?r.grass:r.grass2,r));for(let t=0;t<70;t++)ig(e,-26+$.next()*52,12.2+$.next()*3.5,.3+$.next()*.25,$.next()>.5?r.grass:r.grass2,r);p||f(m?30:16,(t,n)=>ag(e,t,n,.6+$.next()*.7,$.next()>.5?r.leaf:r.top,r));for(let t of[-1,1]){let n=0,r=0,i=0;for(let a=0;a<8;a++){let o=t*(21.4+Math.sin(a*.9)*.4),s=-6.5+a*2.1,c=l(o,s);e.push(o,c,s),e.cyl(.06,.07,1.25,0,.42,0,9071176,[0,0,($.next()-.5)*.12],6),e.pop(),a&&(e.rod([n,i+.85,r],[(n+o)/2,(i+c)/2+.68,(r+s)/2],.018,0xd9c9a4,4),e.rod([(n+o)/2,(i+c)/2+.68,(r+s)/2],[o,c+.85,s],.018,0xd9c9a4,4)),n=o,r=s,i=c}}if(m)for(let[t,n,i]of[[-19.3,-3.6,6.4],[-12.4,-6.9,5.4],[18.9,-2.6,6.2],[-23.6,.5,6.8],[23.5,-5,7],[24.5,3,6],[-26,-5.5,6.2],[28,-2,7.2],[-30,3,7],[9.7,-10.2,4.8],[33,-5,6.5],[-34,-4,6.6]])rg(e,t,n,i,r,.5+$.next()*.5),u(t,n,.25,.35);else if(s===`cliff`||s===`jetty`){for(let t=0;t<16;t++){let n=(t%2?1:-1)*(20.8+$.next()*8),i=-11+$.next()*9,a=.4+$.next()*.8;e.push(n,l(n,i),i),e.rock(a,0,a*.15,0,$.next()>.5?r.rock:r.rock2),e.pop(),u(n,i,a*.8)}if(s===`jetty`)for(let[t,n,i]of[[-19.4,-3.4,7.6],[19.6,-3.2,8.2],[-24,2,8.6],[25,1,8]])rg(e,t,n,i,r,.25),u(t,n,.25,.35)}else if(p){for(let[t,n,i]of[[-19.4,-2.6,2.6],[20,-3.4,3],[-23.5,1.5,3.4],[25,2,2.7],[-27,-3,2.9],[29,-2,3.3]])og(e,t,n,i,r),u(t,n,.35);for(let t=0;t<14;t++){let n=(t%2?1:-1)*(21+$.next()*10),i=-9+$.next()*12,a=.4+$.next()*.9;e.push(n,l(n,i),i),e.rock(a,0,a*.2,0,$.next()>.5?r.rock:r.rock2),e.pop()}}}var ug=[{id:`shop`,name:`Surf shop`,hint:`Boards and fins`},{id:`shaper`,name:`Shaper`,hint:`Custom boards`},{id:`coach`,name:`Coach`,hint:`Learn new moves`},{id:`contest`,name:`Contest`,hint:`Enter a heat`},{id:`water`,name:`Paddle out`,hint:`Surf this break`},{id:`van`,name:`Your van`,hint:`Travel and rest`},{id:`board`,name:`Rankings`,hint:`Tour standings`}],dg=4,fg=6.5,pg=.34,mg=19.6,hg=-16.6,gg=9.6,_g=1.7,vg=2.1,yg=56,bg=class{eng;spot;scene=new Ct;cam=new Za(44,1,.3,3e3);places=ug;near=null;onNear=()=>{};onStep=()=>{};pos=new B(-.4,0,3.4);yaw=Math.PI;speed=0;time=0;look;pal;uTime={value:0};uNear={value:-1};sky;sea;signs=new hh;sun=new eo;owned=[];me;extras=[];boxes=[];path=[];vel=new R;go=0;jog=0;turn=0;wade=0;deck=0;camP=new B;camL=new B;first=!0;lead=new R;tmp=new B;prints;printAt=0;m4=new W;q=new z;e=new Xe;one=new B(1,1,1);badges=new Map;sunOff=new B;hadShadows;constructor(e,t,n){this.eng=e,this.spot=t,uh(77+t.id.length*131+t.id.charCodeAt(0));let r=this.look=du[t.look],i=this.pal=Mh[t.look],a=this.scene;this.hadShadows=e.r.shadowMap.enabled,e.r.shadowMap.enabled=!0,e.r.shadowMap.type=1,a.fog=new St(r.horizon,r.haze*.36),this.sky=new nu(r,t.id.length*13+t.wave.H*10),a.add(this.sky.group);let o=new sh,s=new sh,c=[];s.ao=.15,ng(o,this.signs,i,this.boxes,c,this.path),lg(o,s,r,i,t.dir,this.boxes,c);let l=ch(this.uTime,i.wind),u=new J(o.build(),l),d=new J(s.build(),l);u.castShadow=u.receiveShadow=!0;let f=this.signs.build();f.receiveShadow=!0;let p=zh(i,r,{uTime:this.uTime,uNear:this.uNear,uSpots:{value:ug.map(e=>new B(Hh[e.id].sx,Hh[e.id].sz,0))}}),m=new J(Rh(i,c),p);m.receiveShadow=!0,m.renderOrder=2,this.sea=new Bh(r,t.dir,.85+t.wave.H*.3,this.uTime);for(let e of[u,d,f,m])e.matrixAutoUpdate=!1,e.frustumCulled=!1,this.owned.push(e.geometry,e.material);a.add(u,d,f,m,this.sea.mesh),this.lights();{let e=new Nr(.13,10);e.rotateX(-Math.PI/2),e.scale(.55,1,1.15);let t=new kn({color:new K(i.sand2).multiplyScalar(.42),transparent:!0,opacity:.4,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});this.prints=new fr(e,t,yg),this.m4.makeScale(0,0,0);for(let e=0;e<yg;e++)this.prints.setMatrixAt(e,this.m4);this.prints.frustumCulled=!1,this.prints.renderOrder=2,a.add(this.prints),this.owned.push(e,t,this.prints)}let h=new ma({vertexColors:!0,roughness:.6}),g=new kn({color:0xffffff,depthFunc:6,depthWrite:!1,fog:!1});this.owned.push(h,g),g.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`if (mod(floor(gl_FragCoord.x * 0.5) + floor(gl_FragCoord.y * 0.5), 2.) < 0.5) discard;
#include <opaque_fragment>`)},this.me=new Ah({...n,carry:!0},h,g),this.me.mesh.renderOrder=2,a.add(this.me.root);let _=(e,t,n,r,o,s)=>{let c=new Ah({deck:0,slick:0,rail:0,fins:0,suit:1845043,suit2:0xe2452f,skin:0xd9a27a,hair:2759698,...e},h);c.root.position.set(t,s??Fh(t,n,i.rise),n),c.root.rotation.y=r,a.add(c.root),this.extras.push({fig:c,g:o,t0:this.extras.length*2.7}),s??this.boxes.push({x:t,z:n,hw:.04,hd:.04,c:1,s:0})},v=Hh.contest,y=(e,t)=>[v.x+e*Math.cos(v.ry)+t*Math.sin(v.ry),v.z-e*Math.sin(v.ry)+t*Math.cos(v.ry)];_({short:!0,suit:0xffc533,suit2:0xd8372f,skin:0xb87a52,hat:0xd8372f},-3.4,-5,.35,`hips`),_({short:!0,suit:0xf4f1e6,suit2:4157365,longHair:!0,hair:0xc48a3c},6.8,-3.2,Math.PI-.3,`watch`),_({short:!0,suit:0xf59ac0,suit2:2831424,skin:9067066},7.5,-2.7,Math.PI+.1,`crossed`),_({suit:1581614,suit2:8046415,hair:6965804},7.7,-9.4,Math.PI+.35,`point`);let[b,x]=y(4.7,-.75);_({short:!0,suit:0xffffff,suit2:1848672,hat:1848672},b,x,Math.PI+.25,`watch`,Fh(v.x,v.z,i.rise)+2),_({short:!0,suit:0x9c3b2c,suit2:7297608,skin:0xe0b08a,hair:0xd9d2c4},17.3,4.6,-.5,`crossed`),this.gulls(),this.badgeMeshes(),this.update(0,[0,0])}lights(){let e=this.look,t=this.scene,n=e.sunDir,r=this.pal.key;this.sunOff.set(n[0]*1.35||.3,Math.max(n[1],.42),Math.min(n[2]*.42,-.1)).normalize().multiplyScalar(45);let i=this.sun;i.color.set(e.sun),i.intensity=e.sunLight*1.62*r/(this.sunOff.y/45/.9)**.75,i.castShadow=!0;let a=this.eng.quality>=2?2048:1024;i.shadow.mapSize.set(a,a);let o=i.shadow.camera;o.left=-23,o.right=23,o.top=20,o.bottom=-20,o.near=1,o.far=100,i.shadow.bias=-6e-4,i.shadow.normalBias=.05,i.shadow.radius=2.5,i.shadow.intensity=.8;let s=new za(new K(e.skyMid).lerp(new K(0xffffff),.35),new K(this.pal.sand),e.amb*1.15*r),c=new eo(new K(e.horizon).lerp(new K(0xffffff),.4),1.35*r);c.position.set(-Math.sign(n[0]||1)*10,9,26),t.add(s,c,i,i.target)}gulls(){let e=[],t=[],n=t=>e.push(...t);for(let r=0;r<9;r++){let i=e.length/3;for(let e of[-1,1])n([0,0,.16,e*.55,0,.1,0,0,-.12]),n([e*.55,0,.1,e*.5,0,-.1,0,0,-.12]),n([e*.55,0,.1,e*1.15,0,-.16,e*.5,0,-.1]);n([-.09,.02,.1,.09,.02,.1,0,0,.46]),n([-.09,.02,.1,0,0,-.45,.09,.02,.1]);for(let n=i;n<e.length/3;n++)t.push(r,r*.618%1,r*.377%1)}let r=new _n;r.setAttribute(`position`,new q(e,3)),r.setAttribute(`aG`,new q(t,3));let i=new K;i.setHex(this.look.horizon,A);let a=new fa({side:2,uniforms:{uTime:this.uTime,uH:{value:i}},vertexShader:`attribute vec3 aG; uniform float uTime; varying float vS; void main(){ float r = 7. + aG.y * 15., w = (0.32 + aG.z * 0.2) * (mod(aG.x, 2.) * 2. - 1.), a = uTime * w + aG.x * 2.1; vec3 c = vec3(-14. + aG.y * 32., 6.2 + aG.z * 5.5, -34. - aG.z * 26.);
      float glide = smoothstep(-0.2, 0.5, sin(uTime * 0.6 + aG.x * 2.)), f = sin(uTime * 9. + aG.x * 3.) * mix(0.5, 0.05, glide) + 0.12; vec3 p = position; float s = abs(p.x); p.y += s * f - s * s * 0.18; p.xy = mat2(cos(0.35), sin(0.35), -sin(0.35), cos(0.35)) * p.xy; if (w < 0.) p.z = -p.z;
      p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz; vS = s; gl_Position = projectionMatrix * viewMatrix * vec4(c + vec3(cos(a) * r, sin(uTime * 0.5 + aG.x) * 0.8, sin(a) * r * 0.7) + p * 1.5, 1.); }`,fragmentShader:`varying float vS; uniform vec3 uH; void main(){ vec3 c = mix(vec3(0.97), vec3(0.62, 0.66, 0.7), smoothstep(0.1, 0.7, vS)); c = mix(c, vec3(0.16), step(0.92, vS)); gl_FragColor = vec4(mix(c, uH, 0.12), 1.); }`}),o=new J(r,a);o.frustumCulled=!1,this.scene.add(o),this.owned.push(r,a)}badgeMeshes(){let e=new sh;e.ao=0,e.add(new Pr(.36,.36,.13,20),0xff6a2a,new W().makeRotationX(Math.PI/2),{vary:0}),e.prism([[-.2,-.26],[.2,-.26],[0,-.56]],.13,0,0,0,0xff6a2a),e.prism([[-.075,.23],[.075,.23],[.045,-.04],[-.045,-.04]],.05,0,0,.075,0xffffff),e.cyl(.055,.055,.05,0,-.14,.075,0xffffff,[Math.PI/2,0,0],10);let t=e.build(),n=new kn({vertexColors:!0,fog:!1});this.owned.push(t,n);for(let e of ug){let r=new J(t,n);r.visible=!1,r.renderOrder=4,this.badges.set(e.id,r),this.scene.add(r)}}update(e,t,n=!1){e=Math.min(e,.05),this.time+=e;let r=this.time,i=this.pos,a=this.vel;this.uTime.value=r;let o=Math.hypot(t[0],t[1]),s=o>1?1/o:1,c=o<.12?0:1;this.wade+=(X((-12-i.z)/3.2)-this.wade)*Math.min(1,e*6);let l=(n?fg:dg)*Ml(1,.42,this.wade)*c*s,u=1-Math.exp(-e*(c?11:15));a.x+=(t[0]*l-a.x)*u,a.y+=(-t[1]*l-a.y)*u;let d=i.x,f=i.z;if(i.x+=a.x*e,i.z+=a.y*e,this.collide(o>.3?2.2*e:0,t[0]/(o||1),-t[1]/(o||1)),e>0){this.speed=Math.min(fg,Math.hypot(i.x-d,i.z-f)/e);let t=(i.x-d)/e,n=(i.z-f)/e;a.x+=(t-a.x)*.5,a.y+=(n-a.y)*.5;let r=Math.hypot(a.x,a.y);r>fg&&a.multiplyScalar(fg/r)}i.y=Fh(i.x,i.z,this.pal.rise),this.deck+=((this.onPlanks()?.05:0)-this.deck)*Math.min(1,e*14),i.y+=this.deck;let p=0;if(c&&o>.12){let n=Il(Math.atan2(t[0],-t[1]),this.yaw),r=n*(1-Math.exp(-e*13));this.yaw=Il(this.yaw+r,0),p=X(n,-.5,.5)*X(this.speed/5)}this.turn+=(p-this.turn)*Math.min(1,e*9);let m=X(this.speed/2.6),h=X((this.speed-4.2)/2);this.go+=(m-this.go)*Math.min(1,e*12),this.jog+=(h-this.jog)*Math.min(1,e*8);let g=this.me.phase,_=g+e*Fl*this.speed/Ml(1.75,2.75,this.jog)*Ml(1,1.5,this.wade);if(this.speed>.4)for(let[e,t]of xg)Math.floor((_-t)/Fl)>Math.floor((g-t)/Fl)&&(this.print(e),this.onStep());this.me.phase=_>1e3*Fl?_%Fl:_,this.me.root.position.copy(i),this.me.root.rotation.y=this.yaw,this.me.pose(r,this.go,this.jog,this.turn,this.wade);let v=this.sea.mat.uniforms.uWader.value,y=i.z<Ih(i.x,r)-.2;v.set(i.x,i.z,y?.35+.65*this.go:0);for(let e of this.extras)e.fig.gesture(e.g,r+e.t0);let b=null,x=1e9;for(let e of ug){let t=Hh[e.id],n=Math.hypot(i.x-t.sx,i.z-t.sz);n<(e.id===this.near?vg:_g)&&n<x&&(x=n,b=e)}(b?.id??null)!==this.near&&(this.near=b?.id??null,this.uNear.value=b?ug.indexOf(b):-1,this.onNear(b));for(let[e,t]of this.badges)if(t.visible){let n=Hh[e],i=Math.abs(Math.sin(r*3.4+n.x));t.position.set(n.lx,n.top+.75+i*.32,n.lz+.9);let a=1+.1*(1-i);t.scale.set(a*1.25,1.25/a,1.25),t.rotation.y=Math.sin(r*1.7+n.x)*.35}this.camera(e),this.sky.update(this.cam,r,this.spot.dir)}collide(e,t,n){let r=this.pos;for(let i=0;i<2;i++)for(let a of this.boxes){let o=r.x-a.x,s=r.z-a.z,c=o*a.c-s*a.s,l=o*a.s+s*a.c,u=a.hw+pg,d=a.hd+pg;if(Math.abs(c)>=u||Math.abs(l)>=d)continue;let f=X(c,-a.hw,a.hw),p=X(l,-a.hd,a.hd),m=c-f,h=l-p,g=Math.hypot(m,h),_,v;if(g>1e-5){if(g>=pg)continue;_=f+m/g*pg,v=p+h/g*pg}else u-Math.abs(c)<d-Math.abs(l)?(_=Math.sign(c||1)*u,v=l):(_=c,v=Math.sign(l||1)*d);if(e&&i===0){let r=t*a.c-n*a.s,i=t*a.s+n*a.c;a.hw<1.5&&Math.abs(h)>Math.abs(m)*1.5?_+=Math.sign(Math.abs(r)>.2?r:c||1)*e:a.hd<1.5&&Math.abs(m)>Math.abs(h)*1.5&&(v+=Math.sign(Math.abs(i)>.2?i:l||1)*e)}r.x=a.x+_*a.c+v*a.s,r.z=a.z-_*a.s+v*a.c}r.x=X(r.x,-19.6,mg),r.z=X(r.z,hg,gg)}onPlanks(){let e=this.path,t=this.pos;for(let n=0;n<e.length;n+=2){let r=t.x-e[n],i=t.z-e[n+1];if(r*r+i*i<.5)return!0}return!1}print(e){let t=this.pos,n=Math.cos(this.yaw),r=Math.sin(this.yaw);if(t.z<Ih(t.x,this.time)+.1||this.deck>.02)return;let i=t.x+n*e*.1+r*.15,a=t.z-r*e*.1+n*.15;this.m4.compose(this.tmp.set(i,Fh(i,a,this.pal.rise)+.018,a),this.q.setFromEuler(this.e.set(0,this.yaw,0)),this.one),this.prints.setMatrixAt(this.printAt,this.m4),this.printAt=(this.printAt+1)%yg,this.prints.instanceMatrix.needsUpdate=!0}camera(e){let t=this.pos,n=this.eng.w/this.eng.h,r=X(1.45-n),i=this.cam,a=this.first;this.lead.x+=(this.vel.x*.42-this.lead.x)*(a?1:1-Math.exp(-e*2.6)),this.lead.y+=(this.vel.y*.3-this.lead.y)*(a?1:1-Math.exp(-e*2.6));let o=X(t.x+this.lead.x,-17,17),s=X(t.z+this.lead.y,-16,8.5),c=Ml(10.2,12.6,r),l=Ml(4.8,6.1,r),u=a?1:1-Math.exp(-e*5.5);this.tmp.set(o*.97,l,s+c),this.camP.lerp(this.tmp,u),this.tmp.set(o,2.2,s-3),this.camL.lerp(this.tmp,u),i.position.copy(this.camP),i.lookAt(this.camL);let d=Ml(46,58,r);(i.aspect!==n||i.fov!==d)&&(i.aspect=n,i.fov=d,i.updateProjectionMatrix()),i.updateMatrixWorld(),this.first=!1;let f=1.5,p=this.sun;p.target.position.set(Math.round(o*.6/f)*f,0,Math.round((s*.5-4)/f)*f),p.position.copy(p.target.position).add(this.sunOff),p.target.updateMatrixWorld()}render(){this.eng.r.render(this.scene,this.cam)}project(e,t,n,r){let i=this.tmp.set(e,t,n).project(this.cam);return i.z>1||i.z<-1?!1:(r.x=(i.x*.5+.5)*this.eng.w,r.y=(.5-i.y*.5)*this.eng.h,!0)}screenPos(e){let t=Hh[e],n={x:0,y:0},r=this.badges.get(e).visible?1.75:.2;return this.project(t.lx,t.top+r,t.lz,n)?n.x<-40||n.x>this.eng.w+40||n.y<-40||n.y>this.eng.h+40?null:n:null}playerScreen(){let e={x:0,y:0};return this.project(this.pos.x,this.pos.y+1.95,this.pos.z,e),e}standAt(e){let t=Hh[e];this.pos.set(t.sx,0,t.sz),this.yaw=e===`water`?Math.PI:Math.atan2(t.x-t.sx,t.z-t.sz),this.vel.set(0,0),this.lead.set(0,0),this.speed=this.go=this.jog=0,this.first=!0,this.update(0,[0,0])}setLook(e){this.me.dress({...e,carry:!0})}setBadges(e){for(let[t,n]of this.badges)n.visible=e.includes(t)}dispose(){this.eng.r.shadowMap.enabled=this.hadShadows;for(let e of this.owned)e.dispose();this.sea.dispose(),this.sky.dispose(),this.signs.dispose(),this.me.dispose();for(let e of this.extras)e.fig.dispose();this.sun.dispose()}},xg=[[1,Math.PI/2],[-1,Math.PI*1.5]],Sg=class{eng;ctl=new vu;hud;ui=document.getElementById(`ui`);touch;view=null;ride=null;opts=null;bot=null;paused=!1;screen=null;screenName=``;career=null;settings=_m();audio=new Xm;inp=Tu();acc=0;last=0;ended=!1;demoWait=0;demoSeed=1;viewKey=``;demoLook;pausedAt=-1;hub=null;hubOn=!1;hubKey=``;hubAct=null;onHubFrame=null;time=0;fps=60;slow=1;constructor(){this.eng=new jl(document.getElementById(`gl`)),this.hud=new Vu(this.ctl),this.touch=new Hu(this.ctl,e=>this.action(e)),this.ui.append(this.hud.el,this.touch.el),this.ctl.onAction=e=>this.action(e);let e=()=>this.audio?.unlock();addEventListener(`pointerdown`,e,{capture:!0}),addEventListener(`keydown`,e,{capture:!0}),addEventListener(`resize`,()=>this.eng.resize()),document.addEventListener(`visibilitychange`,()=>{document.hidden?(this.ride&&this.opts&&!this.ended&&this.pause(!0),this.audio?.suspend()):this.audio?.resume()})}hasSave(){return ym()!==null}loadCareer(){let e=ym();return this.career=e?qd.fromJSON(e):null,this.career}newCareer(e){return this.career=qd.fresh(e,Date.now()),this.saveGame(),this.career}saveGame(){this.career&&bm(this.career.toJSON())}deleteCareer(){xm(),this.career=null}applySettings(){let e=this.settings;vm(e),this.eng.setQuality(e.quality),this.hud.coach=e.coach,this.view&&(this.view.shakeOn=e.shake),this.audio?.setVolume(`master`,e.master),this.audio?.setVolume(`sfx`,e.sfx),this.audio?.setVolume(`music`,e.music)}sfx(e){this.audio?.ui(e)}music(e,t){this.audio?.music(e,t)}async boot(){this.applySettings(),this.audio?.music(`menu`),this.demo(),em(this),this.last=performance.now(),requestAnimationFrame(e=>this.frame(e))}show(e,t){e!==`beach`&&this.touch.el.classList.contains(`walk`)&&this.touch.walk(!1),this.screen?.remove(),this.screen=t,this.screenName=e,t&&(this.ui.append(t),t.querySelector(`[autofocus]`)?.focus())}action(e){this.ride&&this.opts&&!this.ended&&!this.screen?e===`pause`?this.ride.mode!==`done`&&this.pause(!0):e===`kickout`?this.ride.kickOut():e===`restart`&&this.opts.canRestart&&this.startRide({...this.opts,wave:new Ul(this.opts.wave.spec,this.opts.seed=(this.opts.seed??1)+1)}):this.screenName===`pause`&&(e===`pause`||e===`back`)?this.pausedAt!==this.time&&this.pause(!1):this.screenName===`beach`?this.hubAct?.(e):Qp(this,e)}pause(e){this.ride&&this.opts&&(this.paused=e,this.audio?.pause(e),e?(this.pausedAt=this.time,pm(this)):(this.ctl.hush(),this.show(``,null)))}setView(e,t){let n=e.id+JSON.stringify(t??0);return this.view&&this.viewKey===n||(this.view?.dispose(),this.viewKey=n,this.view=new hu(this.eng,e,t),this.view.shakeOn=this.settings.shake),this.view}enterHub(e,t){return!this.hub||this.hubKey!==e.id?(this.hub?.dispose(),this.hub=new bg(this.eng,e,t),this.hubKey=e.id,this.hub.onStep=()=>this.sfx(`step`)):this.hub.setLook(t),this.hubOn||(this.audio?.rideStop(),this.audio?.pause(!1),this.audio?.ambience(`beach`)),this.hubOn=!0,this.opts=null,this.paused=!1,this.hud.el.classList.remove(`on`),this.hub}startRide(e){this.hubOn=!1,this.opts=e,this.bot=null,this.ended=!1,this.paused=!1,this.acc=0,this.ctl.hush(),this.show(``,null);let t=this.setView(e.spot,e.look),n=e.wave.spec;this.audio?.pause(!1),this.audio?.ambience(`none`),this.audio?.rideStart({H:n.H,power:n.power,hollow:n.hollow,dir:e.spot.dir}),this.ride=new Mu(e.wave,e.stats),t.setRide(this.ride),this.hud.reset(e.tag,e.box),this.hud.el.classList.add(`on`),this.touch.show(!0)}demo(e=Ku[0],t){this.hubOn=!1,this.audio?.rideStop(),this.audio?.pause(!1),this.audio?.ambience(`beach`),this.demoLook=t,this.opts=null,this.ended=!1,this.paused=!1,this.hud.el.classList.remove(`on`),this.touch.show(!1);let n=this.setView(e,t),r=new Ul(e.wave,this.demoSeed++);this.ride=new Mu(r,Eu()),this.bot=new Wu(this.ride,.85,this.demoSeed),n.setRide(this.ride),this.demoWait=0}quitRide(){let e=this.opts,t=e?.onQuit;this.paused=!1,this.show(``,null),this.demo(e?.spot,e?.look),t?t():em(this)}frame(e){requestAnimationFrame(e=>this.frame(e));let t=Math.min(.05,(e-this.last)/1e3);if(this.last=e,this.time+=t,this.fps+=(1/Math.max(t,.001)-this.fps)*.05,this.ctl.poll(),this.hubOn&&this.hub){let e=this.screenName===`beach`;this.hub.update(t,e?this.ctl.stick():[0,0],e&&this.ctl.running()),e&&this.onHubFrame?.(),this.hub.render();return}let n=this.ride,r=this.view;if(n&&r){if(!this.paused){this.acc+=t*this.slow;let e=0;for(;this.acc>=.008333333333333333&&e++<12;){this.acc-=wu;let e=this.bot?this.bot.step():this.ctl.read(this.inp,r.dir);if(n.step(e),n.events.length){for(let e of n.events)r.event(e),this.opts&&(this.hud.event(e,n),this.audio?.event(e));n.events.length=0}}e>=12&&(this.acc=0),r.update(t*this.slow),this.opts&&(this.hud.update(n,t),this.ended||this.audio?.rideUpdate({mode:n.mode,V:n.V,p:n.s.p,b:n.s.b,inTube:n.inTube,inFoam:n.inFoam,stalling:n.stalling,lean:n.lean,airH:n.airH,H:n.s.H,curlDist:n.x-n.wave.curl(n.t)},t)),n.mode===`done`&&(this.opts?!this.ended&&n.doneT>(n.endWhy===`wipeout`?.5:1.1)&&(this.ended=!0,this.audio?.rideStop(),this.audio?.ambience(`beach`),this.hud.el.classList.remove(`on`),this.touch.show(!1),this.opts.onDone(zu(n,(this.opts.seed??1)*31+n.log.length),n)):(this.demoWait+=t,this.demoWait>1.6&&this.demo(this.view.spot,this.demoLook)))}r.render()}}};export{Sg as App};