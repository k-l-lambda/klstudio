var Se=Object.defineProperty;var Ae=(o,e,t)=>e in o?Se(o,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):o[e]=t;var R=(o,e,t)=>Ae(o,typeof e!="symbol"?e+"":e,t);import{G as Ce,z as Re,_ as Te,c as Q,o as Z,a as V,F as _e,g as ke,h as Le,C as Oe}from"./router-BJMgoQCk.js";import{l as ue,B as se,g as O,aF as Ee,au as pe,M as g,c as Ie,k as De,s as $,j as Ne,ac as Be,aG as Ge,aH as ze,a as oe,aI as He,X as $e,D as je,P as z,aJ as ie,aK as qe,aL as Ve,aM as We,m as Xe,o as Ye,N as L,d as Ke,a3 as Ue,av as ve,aN as ae}from"./three.module-B5S2WAxC.js";import{O as Je}from"./OrbitControls-I8u_TUiJ.js";import{G as Qe}from"./GLTFLoader-DsJcuJXa.js";function Ze(){const o=new ue,e=new se;e.deleteAttribute("uv");const t=new O({side:Ee}),s=new O,n=new pe(16777215,5,28,2);n.position.set(.418,16.199,.3),o.add(n);const i=new g(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),o.add(i);const a=new g(e,s);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),o.add(a);const f=new g(e,s);f.position.set(-5.607,-.754,-.758),f.rotation.set(0,.994,0),f.scale.set(1.97,1.534,3.955),o.add(f);const m=new g(e,s);m.position.set(6.167,.857,7.803),m.rotation.set(0,.561,0),m.scale.set(3.927,6.285,3.687),o.add(m);const h=new g(e,s);h.position.set(-2.017,.018,6.124),h.rotation.set(0,.333,0),h.scale.set(2.002,4.566,2.064),o.add(h);const r=new g(e,s);r.position.set(2.291,-.756,-2.621),r.rotation.set(0,-.286,0),r.scale.set(1.546,1.552,1.496),o.add(r);const p=new g(e,s);p.position.set(-2.193,-.369,-5.547),p.rotation.set(0,.516,0),p.scale.set(3.875,3.487,2.986),o.add(p);const u=new g(e,M(50));u.position.set(-16.116,14.37,8.208),u.scale.set(.1,2.428,2.739),o.add(u);const w=new g(e,M(50));w.position.set(-16.109,18.021,-8.207),w.scale.set(.1,2.425,2.751),o.add(w);const b=new g(e,M(17));b.position.set(14.904,12.198,-1.832),b.scale.set(.15,4.265,6.331),o.add(b);const x=new g(e,M(43));x.position.set(-.462,8.89,14.52),x.scale.set(4.38,5.441,.088),o.add(x);const F=new g(e,M(20));F.position.set(3.235,11.486,-12.541),F.scale.set(2.5,2,.1),o.add(F);const P=new g(e,M(100));P.position.set(0,20,0),P.scale.set(1,.1,1),o.add(P);function M(q){const I=new Ie;return I.color.setScalar(q),I}return o}const he={width:4,depth:3.5,height:2.7},ne=[{name:"door",label:"门口",position:[1.6,1.6,3.2],target:[0,.8,0]},{name:"corner",label:"墙角",position:[-1.7,2.3,1.5],target:[.3,.6,-.4]},{name:"top",label:"俯视",position:[0,6.5,.01],target:[0,0,0]},{name:"sofa",label:"沙发",position:[-.55,.75,.1],target:[-1.15,.27,-.95]}],ee=o=>{o.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose(),(Array.isArray(t.material)?t.material:t.material?[t.material]:[]).forEach(n=>{Object.values(n).forEach(i=>{i instanceof Xe&&i.dispose()}),n.dispose()})})};class et{constructor(e){R(this,"renderer");R(this,"scene",new ue);R(this,"camera",new De(50,1,.05,50));R(this,"controls");R(this,"shell",new $);R(this,"models",new $);R(this,"studioFloor",null);R(this,"renderPending",!1);R(this,"disposed",!1);R(this,"loader",new Qe);this.renderer=new Ne({canvas:e,antialias:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputEncoding=Be,this.renderer.toneMapping=Ge,this.renderer.toneMappingExposure=1,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=ze,this.scene.background=new oe(15986407);const t=new He(this.renderer);this.scene.environment=t.fromScene(new Ze,.04).texture,t.dispose(),this.controls=new Je(this.camera,e),this.controls.enableDamping=!1,this.controls.minDistance=.5,this.controls.maxDistance=10,this.controls.maxPolarAngle=Math.PI*.495,this.controls.addEventListener("change",()=>this.requestRender()),this.shell.name="shell",this.models.name="models",this.scene.add(this.shell,this.models),this.buildLights(),this.buildShell(),this.shell.traverse(s=>{const n=s.material;n&&n.isMeshStandardMaterial&&(n.envMapIntensity=.25)}),this.setPreset("door")}buildLights(){this.scene.add(new $e(16775406,12101006,.3));const e=new je(16773852,1.4);e.position.set(-4*.5-2,3.2,.4),e.target.position.set(.4,0,0),e.castShadow=!0,e.shadow.mapSize.set(2048,2048),e.shadow.bias=-5e-4;const t=e.shadow.camera;t.left=-4.5,t.right=4.5,t.top=4.5,t.bottom=-4.5,t.near=.5,t.far=14,this.scene.add(e,e.target);const s=new pe(16767400,.45,8,2);s.position.set(0,he.height-.25,0),this.scene.add(s)}buildShell(){const{width:e,depth:t,height:s}=he,n=new O({color:14268559,roughness:.75}),i=new O({color:16248804,roughness:.95}),a=new O({color:13624298,roughness:.95}),f=new O({color:16777215,roughness:.6}),m=new g(new z(e,t),n);m.name="floor",m.rotation.x=-Math.PI/2,m.receiveShadow=!0,this.shell.add(m);const h=new g(new z(e,s),a);h.name="wall-back",h.position.set(0,s/2,-t/2),h.receiveShadow=!0,this.shell.add(h);const r=new g(new z(t,s),i);r.name="wall-right",r.position.set(e/2,s/2,0),r.rotation.y=-Math.PI/2,r.receiveShadow=!0,this.shell.add(r),this.shell.add(this.windowWall(t,s,i,f));const p=new g(new z(e,t),new O({color:16777215,roughness:1}));p.name="ceiling",p.position.y=s,p.rotation.x=Math.PI/2,p.castShadow=!0,this.shell.add(p);const u=(w,b,x,F)=>{const P=new g(new se(w,.08,.015),f);P.position.set(b,.04,x),P.rotation.y=F,this.shell.add(P)};u(e,0,-t/2+.008,0),u(t,e/2-.008,0,Math.PI/2),u(t,-e/2+.008,0,Math.PI/2)}windowWall(e,t,s,n){const i=new $;i.name="wall-left";const a={z:.2,y:1.45,w:1.3,h:1.2},f=new ie;f.moveTo(-e/2,0),f.lineTo(e/2,0),f.lineTo(e/2,t),f.lineTo(-e/2,t),f.closePath();const m=new qe;m.moveTo(a.z-a.w/2,a.y-a.h/2),m.lineTo(a.z+a.w/2,a.y-a.h/2),m.lineTo(a.z+a.w/2,a.y+a.h/2),m.lineTo(a.z-a.w/2,a.y+a.h/2),m.closePath(),f.holes.push(m);const h=new g(new Ve(f),s);h.castShadow=!0,h.receiveShadow=!0,i.add(h);const r=(p,u,w,b)=>{const x=new g(new se(p,u,.06),n);x.position.set(w,b,0),x.castShadow=!0,i.add(x)};return r(a.w+.08,.05,a.z,a.y-a.h/2),r(a.w+.08,.05,a.z,a.y+a.h/2),r(.05,a.h,a.z-a.w/2,a.y),r(.05,a.h,a.z+a.w/2,a.y),r(.035,a.h,a.z,a.y),i.position.set(-4/2,0,0),i.rotation.y=Math.PI/2,i}addModel(e,t={}){const{position:s=[0,0,0],rotationY:n=0,scale:i=1,shadows:a=!0}=t;return e.position.set(...s),e.rotation.y=n,e.scale.setScalar(i),a&&e.traverse(f=>{f.isMesh&&(f.castShadow=!0,f.receiveShadow=!0)}),this.models.add(e),this.requestRender(),e}async loadModel(e,t={}){const s=await this.loader.loadAsync(e);if(this.disposed)throw ee(s.scene),new Error("scene disposed while loading");return this.addModel(s.scene,t)}removeModel(e){this.models.remove(e),ee(e),this.requestRender()}clearModels(){[...this.models.children].forEach(e=>this.removeModel(e))}setPreset(e){const t=ne.find(s=>s.name===e);t&&(this.camera.position.set(...t.position),this.controls.target.set(...t.target),this.controls.update(),this.requestRender())}setCamera(e,t,s){this.camera.position.set(...e),this.controls.target.set(...t),s&&(this.camera.fov=s,this.camera.updateProjectionMatrix()),this.controls.update(),this.requestRender()}setStudio(e){this.shell.visible=!e,this.renderer.toneMappingExposure=e?.85:1,this.scene.background=new oe(e?16052975:15986407),e&&!this.studioFloor&&(this.studioFloor=new g(new z(8,8),new We({opacity:.22})),this.studioFloor.rotation.x=-Math.PI/2,this.studioFloor.receiveShadow=!0,this.scene.add(this.studioFloor)),this.studioFloor&&(this.studioFloor.visible=e),this.requestRender()}resize(e,t){this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(Math.max(1,e),Math.max(1,t),!1),this.camera.aspect=Math.max(1,e)/Math.max(1,t),this.camera.updateProjectionMatrix(),this.requestRender()}requestRender(){this.renderPending||this.disposed||(this.renderPending=!0,requestAnimationFrame(()=>{this.renderPending=!1,this.disposed||this.renderer.render(this.scene,this.camera)}))}dispose(){this.disposed=!0,this.controls.dispose(),this.scene.environment&&this.scene.environment.dispose(),ee(this.scene),this.renderer.dispose()}}const E=.53,T=.46,X=.5,B=.31,ge=.18,tt=.09,st=.15,j=.013,ot=.105,Y=.1,at=.055,nt=.2,K=E/2-tt,U=-T/2+st,W=-.16,it=.012,S={x0:-.26,x1:.26,y0:.22,y1:.52},we=.35,A={grey:"#aca7ad",cream:"#f3d8bb",white:"#e9e7e2",gold:"#c6a05a",thread:"#a9a3a8",pink:"#e2a6ad",brown:"#5e3527",nose:"#cdbfa8",foot:"#ecebe8"},Me=(o,e,t)=>{const s=Math.max(t-Math.abs(o-e),0)/t;return Math.min(o,e)-s*s*t*.25},be=(o,e,t)=>-Me(-o,-e,t),re=(o,e,t,s,n)=>{const i=Math.abs(o)-t+n,a=Math.abs(e)-s+n;return Math.hypot(Math.max(i,0),Math.max(a,0))+Math.min(Math.max(i,a),0)-n},ce=(o,e,t)=>{const s=o+t,n=e+t;return Math.hypot(Math.max(s,0),Math.max(n,0))+Math.min(Math.max(s,n),0)-t},le=(o,e)=>e+Math.max(0,o-ge)*ot,rt=(o,e)=>{const t=Math.min(1,Math.abs(o)/K),s=Math.min(1,Math.max(0,(e-U)/.06));return .008*(1-t*t)*s},xe=(o,e,t)=>{const s=le(e,t),n=U-.1,i=T/2+.3,a=re(o,s-(n+i)/2,K,(i-n)/2,.04),f=ge+rt(o,t);return ce(a,Math.max(f-e,e-2),.035)},ct=(o,e,t)=>{const s=j-.06,n=re(o,t,E/2,T/2,Y);return ce(n,Math.abs(e-(s+B)/2)-(B-s)/2,at)},ye=(o,e)=>{const t=j-.06;return re(o,e-(t+X)/2,E/2-.012,(X-t)/2,nt)},Fe=(o,e,t)=>{const s=Math.max(-T/2-t,le(e,t)-U);return ce(ye(o,e),s,.045)},Pe=(o,e,t)=>be(ct(o,e,t),-xe(o,e,t),.045),lt=(o,e,t)=>{const s=Me(Pe(o,e,t),Fe(o,e,t),.03);return be(s,j-e,.012)},ht=o=>.337-.03*Math.min(1,(o/K)**2),dt=(o,e,t,s)=>{const n=Math.max(xe(o,e,t),e-B-.03),i=ye(o,e),a=le(e,t),f=Math.max(i+.036,B+.005-e,W-t),m=Math.max(a-(U+.02),Math.abs(o)-K,-(t-W)),h=e-ht(o),r=Math.max(h,m),p=Math.abs(o)-(E/2-Y),u=t-(T/2-Y),w=Fe(o,e,t)-Pe(o,e,t);s[0]=n,s[1]=f,s[2]=r,s[3]=i,s[4]=Math.min(e-B,t-W),s[5]=(p-u)/Math.SQRT2,s[6]=Math.min(p-.04,u-.04,B-.04-e),s[7]=h,s[8]=w,s[9]=m,s[10]=0,s[11]=0},ft=(o,e,t,s)=>{const n=Math.ceil((t[0]-e[0])/s)+1,i=Math.ceil((t[1]-e[1])/s)+1,a=Math.ceil((t[2]-e[2])/s)+1,f=(c,d,l)=>c+n*(d+i*l),m=new Float32Array(n*i*a);for(let c=0;c<a;++c)for(let d=0;d<i;++d)for(let l=0;l<n;++l)m[f(l,d,c)]=o(e[0]+l*s,e[1]+d*s,e[2]+c*s);const h=new Int32Array((n-1)*(i-1)*(a-1)).fill(-1),r=(c,d,l)=>c+(n-1)*(d+(i-1)*l),p=[],u=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],w=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],b=new Float32Array(8);for(let c=0;c<a-1;++c)for(let d=0;d<i-1;++d)for(let l=0;l<n-1;++l){let y=0;for(let v=0;v<8;++v)b[v]=m[f(l+u[v][0],d+u[v][1],c+u[v][2])],y+=b[v]<0?1:0;if(y===0||y===8)continue;let C=0,D=0,G=0,N=0;for(const[v,_]of w){if(b[v]<0==b[_]<0)continue;const k=b[v]/(b[v]-b[_]);C+=u[v][0]+k*(u[_][0]-u[v][0]),D+=u[v][1]+k*(u[_][1]-u[v][1]),G+=u[v][2]+k*(u[_][2]-u[v][2]),++N}h[r(l,d,c)]=p.length/3,p.push(e[0]+(l+C/N)*s,e[1]+(d+D/N)*s,e[2]+(c+G/N)*s)}const x=s*.25,F=(c,d,l)=>[(o(c+x,d,l)-o(c-x,d,l))/(2*x),(o(c,d+x,l)-o(c,d-x,l))/(2*x),(o(c,d,l+x)-o(c,d,l-x))/(2*x)],P=p.length/3,M=new Float32Array(p),q=new Float32Array(P*3);for(let c=0;c<P;++c){let d=M[c*3],l=M[c*3+1],y=M[c*3+2];for(let G=0;G<2;++G){const N=o(d,l,y),v=F(d,l,y),_=v[0]*v[0]+v[1]*v[1]+v[2]*v[2]||1,k=Math.max(-s,Math.min(s,N/_));d-=v[0]*k,l-=v[1]*k,y-=v[2]*k}M.set([d,l,y],c*3);const C=F(d,l,y),D=Math.hypot(C[0],C[1],C[2])||1;q.set([C[0]/D,C[1]/D,C[2]/D],c*3)}const I=[],J=(c,d,l,y,C)=>{c<0||d<0||l<0||y<0||(C?I.push(c,l,d,c,y,l):I.push(c,d,l,c,l,y))};for(let c=1;c<a-1;++c)for(let d=1;d<i-1;++d)for(let l=1;l<n-1;++l){const y=m[f(l,d,c)]<0;y!==m[f(l+1,d,c)]<0&&l<n-1&&J(h[r(l,d-1,c-1)],h[r(l,d,c-1)],h[r(l,d,c)],h[r(l,d-1,c)],!y),y!==m[f(l,d+1,c)]<0&&J(h[r(l-1,d,c-1)],h[r(l-1,d,c)],h[r(l,d,c)],h[r(l,d,c-1)],!y),y!==m[f(l,d,c+1)]<0&&J(h[r(l-1,d-1,c)],h[r(l,d-1,c)],h[r(l,d,c)],h[r(l-1,d,c)],!y)}return{positions:M,normals:q,indices:new Uint32Array(I)}},de=.37,mt=()=>{const o=4096/(S.x1-S.x0),e=document.createElement("canvas");e.width=4096,e.height=Math.round((S.y1-S.y0)*o);const t=e.getContext("2d");t.setTransform(o,0,0,-o,.26*o,S.y1*o);const s=(f,m,h,r,p)=>{t.save(),t.translate(f,m),t.rotate(p),t.beginPath();const u=r/2;t.moveTo(-h/2+u,-u),t.lineTo(h/2-u,-u),t.arc(h/2-u,0,u,-Math.PI/2,Math.PI/2),t.lineTo(-h/2+u,u),t.arc(-h/2+u,0,u,Math.PI/2,Math.PI*1.5),t.closePath(),t.fillStyle=A.brown,t.fill(),t.clip(),t.strokeStyle="rgba(255, 220, 200, 0.16)",t.lineWidth=35e-5;for(let w=-h/2-r;w<h/2+r;w+=.0011)t.beginPath(),t.moveTo(w,-u),t.lineTo(w+r*.6,u),t.stroke();t.restore()},n=0,i=.424;s(n,i+.022,.058,.0085,.03),s(n,i,.044,.0085,.03),s(n,i-.023,.062,.0085,.03),s(n,i,.05,.0085,Math.PI/2+.03);for(const f of[-1,1])[[.105,.428],[.141,.4],[.175,.372]].forEach(([m,h])=>s(f*m,h,.038,.0095,f*-.22));const a=()=>{t.beginPath();const f=96;for(let m=0;m<=f;++m){const h=m/f*Math.PI*2,r=Math.cos(h),p=Math.sin(h),u=1-.38*Math.exp(-(r*r/.12)),w=.05*r,b=de+.02*p*u;m===0?t.moveTo(w,b):t.lineTo(w,b)}t.closePath()};a(),t.fillStyle=A.nose,t.fill(),t.save(),t.clip(),t.fillStyle=A.brown;for(const f of[-1,1])for(let m=0;m<12;++m){const h=m*2.4,r=.0135*Math.sqrt((m+.5)/12);t.beginPath(),t.arc(f*.03+r*Math.cos(h),de+r*Math.sin(h)*.95,.0016,0,Math.PI*2),t.fill()}return t.restore(),a(),t.setLineDash([.0022,.0014]),t.strokeStyle="rgba(120, 100, 80, 0.7)",t.lineWidth=6e-4,t.stroke(),t.setLineDash([]),t.save(),t.setTransform(1,0,0,1,0,0),t.font=`600 ${Math.round(.017*o)}px 'Nunito', 'Varela Round', 'Arial Rounded MT Bold', 'Helvetica Neue', Arial, sans-serif`,t.textAlign="center",t.textBaseline="alphabetic",t.fillStyle=A.gold,t.fillText("mloong",(0-S.x0)*o,(S.y1-.282)*o),t.restore(),e},H=o=>new oe(o).convertSRGBToLinear(),ut=`
	float sofaHash (vec3 p) {
		p = fract(p * 0.3183099 + 0.1);
		p *= 17.0;
		return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
	}
	float sofaNoise (vec3 x) {
		vec3 i = floor(x);
		vec3 f = fract(x);
		f = f * f * (3.0 - 2.0 * f);
		return mix(mix(mix(sofaHash(i), sofaHash(i + vec3(1, 0, 0)), f.x),
				mix(sofaHash(i + vec3(0, 1, 0)), sofaHash(i + vec3(1, 1, 0)), f.x), f.y),
			mix(mix(sofaHash(i + vec3(0, 0, 1)), sofaHash(i + vec3(1, 0, 1)), f.x),
				mix(sofaHash(i + vec3(0, 1, 1)), sofaHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
	}
	// leather grain: pebbled cells (~1.5 mm) over a softer 5 mm undulation, faded out where it would alias
	float sofaGrain (vec3 p) {
		float fw = length(fwidth(p));
		float fine = 1.0 - smoothstep(0.0004, 0.0012, fw);
		float n = (1.0 - abs(sofaNoise(p * 650.0) * 2.0 - 1.0)) * 0.6 * fine;
		n += sofaNoise(p * 190.0) * 0.4;
		return n;
	}
	vec3 sofaBump (vec3 surfPos, vec3 surfNorm, float h, float faceDirection) {
		vec3 vSigmaX = dFdx(surfPos);
		vec3 vSigmaY = dFdy(surfPos);
		vec3 vN = surfNorm;
		vec3 R1 = cross(vSigmaY, vN);
		vec3 R2 = cross(vN, vSigmaX);
		float fDet = dot(vSigmaX, R1) * faceDirection;
		vec2 dHdxy = vec2(dFdx(h), dFdy(h));
		vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
		return normalize(abs(fDet) * surfNorm - vGrad);
	}
	float sofaMask (float f) {
		float w = max(fwidth(f), 1e-5);
		return 1.0 - smoothstep(-w, w, f);
	}
	float sofaLine (float f, float c, float hw) {
		float w = max(fwidth(f), 1e-5);
		return 1.0 - smoothstep(hw - w, hw + w, abs(f - c));
	}
	// a stitch: dashes ~4 mm long with 2.5 mm gaps along any direction (3D cosine lattice)
	float sofaDash (vec3 p) {
		vec3 c = cos(p * 1000.0);
		return smoothstep(-0.2, 0.4, c.x + c.y + c.z);
	}
`,te=(o,e)=>{const t=new ve({color:o.regions?16777215:o.color,roughness:o.roughness,clearcoat:o.clearcoat,clearcoatRoughness:.25,envMapIntensity:we}),s=o.grain??6e-5,n=!!o.regions;return t.onBeforeCompile=i=>{i.uniforms.uDecal={value:e||null},i.uniforms.uGrey={value:H(A.grey)},i.uniforms.uCream={value:H(A.cream)},i.uniforms.uWhite={value:H(A.white)},i.uniforms.uGold={value:H(A.gold)},i.uniforms.uThread={value:H(A.thread)},i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
				varying vec3 vObjPos;
				varying vec3 vObjNormal;
				${n?"attribute vec3 aFieldA; attribute vec3 aFieldB; attribute vec3 aFieldC; attribute vec3 aFieldD; varying vec3 vFA; varying vec3 vFB; varying vec3 vFC; varying vec3 vFD;":""}`).replace("#include <begin_vertex>",`#include <begin_vertex>
				vObjPos = position;
				vObjNormal = normal;
				${n?"vFA = aFieldA; vFB = aFieldB; vFC = aFieldC; vFD = aFieldD;":""}`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
				varying vec3 vObjPos;
				varying vec3 vObjNormal;
				${n?"varying vec3 vFA; varying vec3 vFB; varying vec3 vFC; varying vec3 vFD;":""}
				uniform sampler2D uDecal;
				uniform vec3 uGrey, uCream, uWhite, uGold, uThread;
				${ut}`).replace("#include <color_fragment>",`#include <color_fragment>
				float sRough = roughness;
				float sCoat = 1.0;
				float sHeight = sofaGrain(vObjPos) * ${s.toFixed(7)};
				${n?pt:""}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
				roughnessFactor = sRough + (sofaNoise(vObjPos * 40.0) - 0.5) * 0.08;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
				normal = sofaBump(-vViewPosition, normal, sHeight, faceDirection);`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
				#ifdef CLEARCOAT
					material.clearcoat *= sCoat;
				#endif`)},t.customProgramCacheKey=()=>`tiger-sofa-${n}-${s}`,t},pt=`
	float cav = vFA.x, panel = vFA.y, chin = vFA.z;
	float outline = vFB.x, corner = vFB.z, arc = vFC.y;
	float crease = vFC.z, wall = vFD.x;
	float outlineOn = 1.0 - sofaMask(vFB.y);
	float cornerOn = 1.0 - sofaMask(vFC.x);
	float arcOn = sofaMask(wall - 0.01);
	const float T_CAV = ${it.toFixed(4)};

	float cream = max(sofaMask(cav - T_CAV), sofaMask(panel));
	float white = sofaMask(chin);
	vec3 col = mix(uGrey, uCream, cream);
	col = mix(col, uWhite, white);

	// the face panel and the back wall in the well are matte; the rest is semi-gloss leather
	float matte = max(sofaMask(panel), sofaMask(wall));
	sRough = mix(roughness, 0.74, matte);
	sCoat = 1.0 - matte;

	// piping (welts) on the seams: a raised round cord, a dark crevice beside it, and a stitch on the grey side
	float notPanel = 1.0 - sofaMask(panel - 0.002);
	float onCav = sofaMask(cav - 0.02);
	float pipeCav = sofaLine(cav, T_CAV, 0.0024) * notPanel;
	float pipeOutline = sofaLine(outline, -0.011, 0.0024) * outlineOn;
	float pipeCorner = sofaLine(corner, 0.0, 0.0022) * cornerOn;
	float pipeCrease = sofaLine(crease, 0.0, 0.0028) * onCav * (1.0 - white * 0.0);
	float pipe = max(max(pipeCav, pipeOutline), max(pipeCorner, pipeCrease));
	float rim = clamp((abs(cav - T_CAV) / 0.0024) * pipeCav + (abs(outline + 0.011) / 0.0024) * pipeOutline
		+ (abs(corner) / 0.0022) * pipeCorner + (abs(crease) / 0.0028) * pipeCrease, 0.0, 1.0);
	sHeight += pipe * sqrt(max(0.0, 1.0 - rim * rim)) * 0.0016;
	col = mix(col, uGrey * 0.96, pipe);
	float crevice = sofaLine(cav, T_CAV + 0.0029, 0.0005) * notPanel + sofaLine(cav, T_CAV - 0.0029, 0.0005) * notPanel
		+ (sofaLine(outline, -0.011 - 0.0029, 0.0005) + sofaLine(outline, -0.011 + 0.0029, 0.0005)) * outlineOn;
	col *= 1.0 - 0.35 * clamp(crevice, 0.0, 1.0);
	sHeight -= clamp(crevice, 0.0, 1.0) * 0.0005;

	float dash = sofaDash(vObjPos);
	float stitch = (sofaLine(cav, T_CAV + 0.009, 0.0005) * notPanel + sofaLine(outline, -0.011 - 0.008, 0.0005) * outlineOn
		+ (sofaLine(corner, 0.007, 0.0005) + sofaLine(corner, -0.007, 0.0005)) * cornerOn) * dash;
	stitch = clamp(stitch, 0.0, 1.0);
	col = mix(col, uThread, stitch * 0.85);
	sHeight += stitch * 0.0002;

	// gold cord round the face panel (where it borders grey) and along the chin's arc
	float gold = sofaLine(panel, -0.0012, 0.0013) * sofaMask(-(cav - T_CAV - 0.004)) + sofaLine(arc, 0.0, 0.0013) * arcOn;
	gold = clamp(gold, 0.0, 1.0);
	col = mix(col, uGold, gold);
	sHeight += gold * 0.0005;
	sRough = mix(sRough, 0.45, gold);

	// the embroidered face, projected from the front onto the back's front face
	vec2 duv = vec2((vObjPos.x - ${S.x0.toFixed(3)}) / ${(S.x1-S.x0).toFixed(3)},
		(vObjPos.y - ${S.y0.toFixed(3)}) / ${(S.y1-S.y0).toFixed(3)});
	if (vObjNormal.z > 0.3 && vObjPos.z > ${W.toFixed(3)} && duv.x > 0.0 && duv.x < 1.0 && duv.y > 0.0 && duv.y < 1.0) {
		vec4 d = texture2D(uDecal, duv);
		d.rgb = pow(d.rgb, vec3(2.2));
		col = mix(col, d.rgb, d.a);
		sHeight += d.a * 0.0007;
		sRough = mix(sRough, 0.8, d.a);
		sCoat *= 1.0 - d.a;
	}

	diffuseColor.rgb = col;
`,fe=o=>{const e=new ie,t=-.28;return e.absarc(0,0,o,t,Math.PI-t,!1),e.closePath(),e},me=(o,e,t)=>{const s=new $;s.name=o<0?"ear-left":"ear-right";const n=.014,i=new g(new ae(fe(.06),{depth:n,bevelEnabled:!0,bevelThickness:.006,bevelSize:.006,bevelSegments:4,curveSegments:48}),e);i.position.z=-n/2,s.add(i);const a=new g(new ae(fe(.038),{depth:.0015,bevelEnabled:!0,bevelThickness:.0012,bevelSize:.0015,bevelSegments:2,curveSegments:40}),t);return a.position.set(-o*.004,-.006,n/2+.0055),s.add(a),s.position.set(o*.165,X-.01,-.165),s.rotation.set(-.05,o*.08,-o*.18),s},vt=o=>{const e=E/2-.008,t=T/2-.008,s=Y-.008,n=new ie;n.moveTo(-e+s,-t),n.lineTo(e-s,-t),n.absarc(e-s,-t+s,s,-Math.PI/2,0,!1),n.lineTo(e,t-s),n.absarc(e-s,t-s,s,0,Math.PI/2,!1),n.lineTo(-e+s,t),n.absarc(-e+s,t-s,s,Math.PI/2,Math.PI,!1),n.lineTo(-e,-t+s),n.absarc(-e+s,-t+s,s,Math.PI,Math.PI*1.5,!1);const i=new ae(n,{depth:j-.004,bevelEnabled:!0,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:16});i.rotateX(-Math.PI/2),i.translate(0,.002,0);const a=new g(i,o);return a.name="foot",a},gt=(o={})=>{const e=o.cell??.0035,t=performance.now(),s=ft(lt,[-E/2-.01,j-.01,-T/2-.01],[E/2+.01,X+.01,T/2+.01],e),n=s.positions.length/3,i=new Float32Array(n*3),a=new Float32Array(n*3),f=new Float32Array(n*3),m=new Float32Array(n*3),h=new Array(12).fill(0);for(let M=0;M<n;++M)dt(s.positions[M*3],s.positions[M*3+1],s.positions[M*3+2],h),i.set(h.slice(0,3),M*3),a.set(h.slice(3,6),M*3),f.set(h.slice(6,9),M*3),m.set(h.slice(9,12),M*3);const r=new Ye;r.setAttribute("position",new L(s.positions,3)),r.setAttribute("normal",new L(s.normals,3)),r.setAttribute("aFieldA",new L(i,3)),r.setAttribute("aFieldB",new L(a,3)),r.setAttribute("aFieldC",new L(f,3)),r.setAttribute("aFieldD",new L(m,3)),r.setIndex(new L(s.indices,1)),r.computeBoundingSphere();const p=new Ke(mt());p.anisotropy=8,p.generateMipmaps=!0,p.minFilter=Ue;const u=te({color:A.grey,roughness:.4,clearcoat:.35,regions:!0},p),w=te({color:A.grey,roughness:.4,clearcoat:.35}),b=te({color:A.pink,roughness:.55,clearcoat:.1,grain:4e-5}),x=new ve({color:A.foot,roughness:.3,clearcoat:.3,envMapIntensity:we}),F=new $;F.name="tiger-sofa";const P=new g(r,u);return P.name="body",F.add(P,me(-1,w,b),me(1,w,b),vt(x)),F.userData={vertices:n,triangles:s.indices.length/3,buildMs:Math.round(performance.now()-t)},F},wt=Ce({name:"baby-room",data(){return{presets:ne,preset:"door",room:null,observer:null}},mounted(){const o=this.$refs.canvas,e=this.$refs.stage;this.room=Re(new et(o));const t=this.$route.query,s=t.studio==="1";s&&this.room.setStudio(!0);const n=gt();console.log("tiger-sofa",JSON.stringify(n.userData)),this.room.addModel(n,s?{}:{position:[-1.15,0,-.95],rotationY:.55});const i=t.view;if(typeof i=="string"&&ne.some(a=>a.name===i)&&this.setPreset(i),typeof t.cam=="string"){const a=t.cam.split(",").map(Number);a.length>=6&&a.every(Number.isFinite)&&this.room.setCamera([a[0],a[1],a[2]],[a[3],a[4],a[5]],a[6])}this.observer=new ResizeObserver(()=>{var a;return(a=this.room)==null?void 0:a.resize(e.clientWidth,e.clientHeight)}),this.observer.observe(e),this.room.resize(e.clientWidth,e.clientHeight),window.babyRoom=this.room},beforeUnmount(){var o,e;(o=this.observer)==null||o.disconnect(),(e=this.room)==null||e.dispose(),this.room=null,window.babyRoom&&delete window.babyRoom},methods:{setPreset(o){var e;this.preset=o,(e=this.room)==null||e.setPreset(o)}}}),Mt={class:"baby-room"},bt={class:"stage",ref:"stage"},xt={ref:"canvas"},yt={class:"toolbar"},Ft=["onClick"];function Pt(o,e,t,s,n,i){return Z(),Q("div",Mt,[V("div",bt,[V("canvas",xt,null,512)],512),V("div",yt,[(Z(!0),Q(_e,null,ke(o.presets,a=>(Z(),Q("button",{key:a.name,class:Le({active:o.preset===a.name}),onClick:f=>o.setPreset(a.name)},Oe(a.label),11,Ft))),128))]),e[0]||(e[0]=V("div",{class:"hint"},"拖动旋转 · 滚轮缩放 · 右键平移",-1))])}const _t=Te(wt,[["render",Pt],["__scopeId","data-v-94399f2d"]]);export{_t as default};
