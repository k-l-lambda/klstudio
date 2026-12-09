var Re=Object.defineProperty;var Te=(o,e,t)=>e in o?Re(o,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):o[e]=t;var R=(o,e,t)=>Te(o,typeof e!="symbol"?e+"":e,t);import{G as _e,z as ke,_ as Le,c as Z,o as Q,a as V,F as Oe,g as Ee,h as Ie,C as De}from"./router-BDtFe9_1.js";import{l as ve,B as ae,g as O,aF as Ne,au as ge,M as g,c as Be,k as He,s as $,j as ze,ac as Ge,aG as $e,aH as je,a as ne,aI as qe,X as Ve,D as We,P as z,aJ as le,aK as Xe,aL as Ye,b as Ke,aM as Ue,m as Je,o as Ze,N as L,d as Qe,a3 as et,av as we,aN as W}from"./three.module-B5S2WAxC.js";import{O as tt}from"./OrbitControls-I8u_TUiJ.js";import{G as st}from"./GLTFLoader-DsJcuJXa.js";function ot(){const o=new ve,e=new ae;e.deleteAttribute("uv");const t=new O({side:Ne}),s=new O,n=new ge(16777215,5,28,2);n.position.set(.418,16.199,.3),o.add(n);const i=new g(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),o.add(i);const a=new g(e,s);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),o.add(a);const m=new g(e,s);m.position.set(-5.607,-.754,-.758),m.rotation.set(0,.994,0),m.scale.set(1.97,1.534,3.955),o.add(m);const f=new g(e,s);f.position.set(6.167,.857,7.803),f.rotation.set(0,.561,0),f.scale.set(3.927,6.285,3.687),o.add(f);const h=new g(e,s);h.position.set(-2.017,.018,6.124),h.rotation.set(0,.333,0),h.scale.set(2.002,4.566,2.064),o.add(h);const r=new g(e,s);r.position.set(2.291,-.756,-2.621),r.rotation.set(0,-.286,0),r.scale.set(1.546,1.552,1.496),o.add(r);const p=new g(e,s);p.position.set(-2.193,-.369,-5.547),p.rotation.set(0,.516,0),p.scale.set(3.875,3.487,2.986),o.add(p);const u=new g(e,b(50));u.position.set(-16.116,14.37,8.208),u.scale.set(.1,2.428,2.739),o.add(u);const w=new g(e,b(50));w.position.set(-16.109,18.021,-8.207),w.scale.set(.1,2.425,2.751),o.add(w);const M=new g(e,b(17));M.position.set(14.904,12.198,-1.832),M.scale.set(.15,4.265,6.331),o.add(M);const x=new g(e,b(43));x.position.set(-.462,8.89,14.52),x.scale.set(4.38,5.441,.088),o.add(x);const P=new g(e,b(20));P.position.set(3.235,11.486,-12.541),P.scale.set(2.5,2,.1),o.add(P);const F=new g(e,b(100));F.position.set(0,20,0),F.scale.set(1,.1,1),o.add(F);function b(q){const D=new Be;return D.color.setScalar(q),D}return o}const fe={width:4,depth:3.5,height:2.7},ie=[{name:"door",label:"门口",position:[1.6,1.6,3.2],target:[0,.8,0]},{name:"corner",label:"墙角",position:[-1.7,2.3,1.5],target:[.3,.6,-.4]},{name:"top",label:"俯视",position:[0,6.5,.01],target:[0,0,0]},{name:"sofa",label:"沙发",position:[-.55,.75,.1],target:[-1.15,.27,-.95]}],ee=o=>{o.traverse(e=>{const t=e;t.geometry&&t.geometry.dispose(),(Array.isArray(t.material)?t.material:t.material?[t.material]:[]).forEach(n=>{Object.values(n).forEach(i=>{i instanceof Je&&i.dispose()}),n.dispose()})})};class at{constructor(e){R(this,"renderer");R(this,"scene",new ve);R(this,"camera",new He(50,1,.05,50));R(this,"controls");R(this,"shell",new $);R(this,"models",new $);R(this,"studioFloor",null);R(this,"renderPending",!1);R(this,"disposed",!1);R(this,"loader",new st);this.renderer=new ze({canvas:e,antialias:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputEncoding=Ge,this.renderer.toneMapping=$e,this.renderer.toneMappingExposure=1,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=je,this.scene.background=new ne(15986407);const t=new qe(this.renderer);this.scene.environment=t.fromScene(new ot,.04).texture,t.dispose(),this.controls=new tt(this.camera,e),this.controls.enableDamping=!1,this.controls.minDistance=.5,this.controls.maxDistance=10,this.controls.maxPolarAngle=Math.PI*.495,this.controls.addEventListener("change",()=>this.requestRender()),this.shell.name="shell",this.models.name="models",this.scene.add(this.shell,this.models),this.buildLights(),this.buildShell(),this.shell.traverse(s=>{const n=s.material;n&&n.isMeshStandardMaterial&&(n.envMapIntensity=.25)}),this.setPreset("door")}buildLights(){this.scene.add(new Ve(16775406,12101006,.3));const e=new We(16773852,1.4);e.position.set(-4*.5-2,3.2,.4),e.target.position.set(.4,0,0),e.castShadow=!0,e.shadow.mapSize.set(2048,2048),e.shadow.bias=-5e-4;const t=e.shadow.camera;t.left=-4.5,t.right=4.5,t.top=4.5,t.bottom=-4.5,t.near=.5,t.far=14,this.scene.add(e,e.target);const s=new ge(16767400,.45,8,2);s.position.set(0,fe.height-.25,0),this.scene.add(s)}buildShell(){const{width:e,depth:t,height:s}=fe,n=new O({color:14268559,roughness:.75}),i=new O({color:16248804,roughness:.95}),a=new O({color:13624298,roughness:.95}),m=new O({color:16777215,roughness:.6}),f=new g(new z(e,t),n);f.name="floor",f.rotation.x=-Math.PI/2,f.receiveShadow=!0,this.shell.add(f);const h=new g(new z(e,s),a);h.name="wall-back",h.position.set(0,s/2,-t/2),h.receiveShadow=!0,this.shell.add(h);const r=new g(new z(t,s),i);r.name="wall-right",r.position.set(e/2,s/2,0),r.rotation.y=-Math.PI/2,r.receiveShadow=!0,this.shell.add(r),this.shell.add(this.windowWall(t,s,i,m));const p=new g(new z(e,t),new O({color:16777215,roughness:1}));p.name="ceiling",p.position.y=s,p.rotation.x=Math.PI/2,p.castShadow=!0,this.shell.add(p);const u=(w,M,x,P)=>{const F=new g(new ae(w,.08,.015),m);F.position.set(M,.04,x),F.rotation.y=P,this.shell.add(F)};u(e,0,-t/2+.008,0),u(t,e/2-.008,0,Math.PI/2),u(t,-e/2+.008,0,Math.PI/2)}windowWall(e,t,s,n){const i=new $;i.name="wall-left";const a={z:.2,y:1.45,w:1.3,h:1.2},m=new le;m.moveTo(-e/2,0),m.lineTo(e/2,0),m.lineTo(e/2,t),m.lineTo(-e/2,t),m.closePath();const f=new Xe;f.moveTo(a.z-a.w/2,a.y-a.h/2),f.lineTo(a.z+a.w/2,a.y-a.h/2),f.lineTo(a.z+a.w/2,a.y+a.h/2),f.lineTo(a.z-a.w/2,a.y+a.h/2),f.closePath(),m.holes.push(f);const h=new g(new Ye(m),s);h.castShadow=!0,h.receiveShadow=!0,i.add(h);const r=(p,u,w,M)=>{const x=new g(new ae(p,u,.06),n);x.position.set(w,M,0),x.castShadow=!0,i.add(x)};return r(a.w+.08,.05,a.z,a.y-a.h/2),r(a.w+.08,.05,a.z,a.y+a.h/2),r(.05,a.h,a.z-a.w/2,a.y),r(.05,a.h,a.z+a.w/2,a.y),r(.035,a.h,a.z,a.y),i.position.set(-4/2,0,0),i.rotation.y=Math.PI/2,i}addModel(e,t={}){const{position:s=[0,0,0],rotationY:n=0,scale:i=1,shadows:a=!0}=t;return e.position.set(...s),e.rotation.y=n,e.scale.setScalar(i),a&&e.traverse(m=>{m.isMesh&&(m.castShadow=!0,m.receiveShadow=!0)}),this.models.add(e),this.requestRender(),e}async loadModel(e,t={}){const s=await this.loader.loadAsync(e);if(this.disposed)throw ee(s.scene),new Error("scene disposed while loading");return this.addModel(s.scene,t)}removeModel(e){this.models.remove(e),ee(e),this.requestRender()}clearModels(){[...this.models.children].forEach(e=>this.removeModel(e))}setPreset(e){const t=ie.find(s=>s.name===e);t&&(this.camera.position.set(...t.position),this.controls.target.set(...t.target),this.controls.update(),this.requestRender())}setCamera(e,t,s,n=0){s&&(this.camera.fov=s,this.camera.updateProjectionMatrix()),this.camera.position.set(...e),this.camera.lookAt(new Ke(...t)),this.camera.rotateZ(n*Math.PI/180),this.controls.target.set(...t),this.requestRender()}setStudio(e){this.shell.visible=!e,this.renderer.toneMappingExposure=e?.85:1,this.scene.background=new ne(e?16052975:15986407),e&&!this.studioFloor&&(this.studioFloor=new g(new z(8,8),new Ue({opacity:.22})),this.studioFloor.rotation.x=-Math.PI/2,this.studioFloor.receiveShadow=!0,this.scene.add(this.studioFloor)),this.studioFloor&&(this.studioFloor.visible=e),this.requestRender()}resize(e,t){this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(Math.max(1,e),Math.max(1,t),!1),this.camera.aspect=Math.max(1,e)/Math.max(1,t),this.camera.updateProjectionMatrix(),this.requestRender()}requestRender(){this.renderPending||this.disposed||(this.renderPending=!0,requestAnimationFrame(()=>{this.renderPending=!1,this.disposed||this.renderer.render(this.scene,this.camera)}))}dispose(){this.disposed=!0,this.controls.dispose(),this.scene.environment&&this.scene.environment.dispose(),ee(this.scene),this.renderer.dispose()}}const I=.53,T=.5275,re=.489,E=.361,be=.191,nt=.145,it=.195,j=.013,rt=.19,Y=.1675,ct=.104,lt=.13,ce=.198,K=I/2-nt,U=-T/2+it,X=-.14,ht=.01,S={x0:-.23,x1:.23,y0:.25,y1:.53},Me=.35,A={grey:"#aca7ad",cream:"#f3d8bb",white:"#e9e7e2",gold:"#c6a05a",thread:"#a9a3a8",pink:"#e2a6ad",brown:"#5e3527",nose:"#cdbfa8",foot:"#ecebe8"},xe=(o,e,t)=>{const s=Math.max(t-Math.abs(o-e),0)/t;return Math.min(o,e)-s*s*t*.25},ye=(o,e,t)=>-xe(-o,-e,t),he=(o,e,t,s,n)=>{const i=Math.abs(o)-t+n,a=Math.abs(e)-s+n;return Math.hypot(Math.max(i,0),Math.max(a,0))+Math.min(Math.max(i,a),0)-n},de=(o,e,t)=>{const s=o+t,n=e+t;return Math.hypot(Math.max(s,0),Math.max(n,0))+Math.min(Math.max(s,n),0)-t},me=(o,e)=>e+Math.max(0,o-be)*rt,Pe=o=>.012*Math.max(0,1-(o/ce)**2),dt=(o,e)=>{const t=Math.min(1,Math.abs(o)/K),s=Math.min(1,Math.max(0,(e-U)/.06));return .014*(1-t*t)*s},Fe=(o,e,t)=>{const s=me(e,t),n=U-.09,i=T/2+.25,a=he(o,s-(n+i)/2,K,(i-n)/2,.09),m=be+dt(o,t);return de(a,Math.max(m-e,e-2),.1)},mt=(o,e,t)=>{const s=j-.06,n=he(o,t,I/2,T/2,Y);return de(n,Math.abs(e-(s+E)/2)-(E-s)/2,ct)},Se=(o,e)=>{const t=j-.06,s=Math.min(1,Math.max(0,(E+.03-e)/.4)),n=ce+(I/2-.012-ce)*s*s*(3-2*s);return he(o,e-(t+re)/2,n,(re-t)/2,lt)},Ae=(o,e,t)=>{const s=Math.max(-T/2-t,me(e,t)-(U-Pe(o)));return de(Se(o,e),s,.08)},Ce=(o,e,t)=>ye(mt(o,e,t),-Fe(o,e,t),.05),ft=(o,e,t)=>{const s=xe(Ce(o,e,t),Ae(o,e,t),.05);return ye(s,j-e,.012)},te=o=>.325-.04*Math.min(1,(o/K)**2),ut=.017,pt=(o,e,t,s)=>{const n=Math.max(Fe(o,e,t),e-E-.02),i=Se(o,e),a=me(e,t),m=Math.max(i+.036,te(o)-e,E+.005-e,X-t),f=Math.max(a-(U-Pe(o)+.02),Math.abs(o)-K,-(t-X)),h=e-te(o),r=Math.max(e-(te(o)-ut),f),p=Math.abs(o)-(I/2-Y),u=t-(T/2-Y),w=Ae(o,e,t)-Ce(o,e,t);s[0]=n,s[1]=m,s[2]=r,s[3]=i,s[4]=Math.min(e-E,t-X),s[5]=(p-u)/Math.SQRT2,s[6]=Math.min(p-.04,u-.04,E-.04-e),s[7]=h,s[8]=w,s[9]=f,s[10]=0,s[11]=0},vt=(o,e,t,s)=>{const n=Math.ceil((t[0]-e[0])/s)+1,i=Math.ceil((t[1]-e[1])/s)+1,a=Math.ceil((t[2]-e[2])/s)+1,m=(c,d,l)=>c+n*(d+i*l),f=new Float32Array(n*i*a);for(let c=0;c<a;++c)for(let d=0;d<i;++d)for(let l=0;l<n;++l)f[m(l,d,c)]=o(e[0]+l*s,e[1]+d*s,e[2]+c*s);const h=new Int32Array((n-1)*(i-1)*(a-1)).fill(-1),r=(c,d,l)=>c+(n-1)*(d+(i-1)*l),p=[],u=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],w=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],M=new Float32Array(8);for(let c=0;c<a-1;++c)for(let d=0;d<i-1;++d)for(let l=0;l<n-1;++l){let y=0;for(let v=0;v<8;++v)M[v]=f[m(l+u[v][0],d+u[v][1],c+u[v][2])],y+=M[v]<0?1:0;if(y===0||y===8)continue;let C=0,N=0,H=0,B=0;for(const[v,_]of w){if(M[v]<0==M[_]<0)continue;const k=M[v]/(M[v]-M[_]);C+=u[v][0]+k*(u[_][0]-u[v][0]),N+=u[v][1]+k*(u[_][1]-u[v][1]),H+=u[v][2]+k*(u[_][2]-u[v][2]),++B}h[r(l,d,c)]=p.length/3,p.push(e[0]+(l+C/B)*s,e[1]+(d+N/B)*s,e[2]+(c+H/B)*s)}const x=s*.25,P=(c,d,l)=>[(o(c+x,d,l)-o(c-x,d,l))/(2*x),(o(c,d+x,l)-o(c,d-x,l))/(2*x),(o(c,d,l+x)-o(c,d,l-x))/(2*x)],F=p.length/3,b=new Float32Array(p),q=new Float32Array(F*3);for(let c=0;c<F;++c){let d=b[c*3],l=b[c*3+1],y=b[c*3+2];for(let H=0;H<2;++H){const B=o(d,l,y),v=P(d,l,y),_=v[0]*v[0]+v[1]*v[1]+v[2]*v[2]||1,k=Math.max(-s,Math.min(s,B/_));d-=v[0]*k,l-=v[1]*k,y-=v[2]*k}b.set([d,l,y],c*3);const C=P(d,l,y),N=Math.hypot(C[0],C[1],C[2])||1;q.set([C[0]/N,C[1]/N,C[2]/N],c*3)}const D=[],J=(c,d,l,y,C)=>{c<0||d<0||l<0||y<0||(C?D.push(c,l,d,c,y,l):D.push(c,d,l,c,l,y))};for(let c=1;c<a-1;++c)for(let d=1;d<i-1;++d)for(let l=1;l<n-1;++l){const y=f[m(l,d,c)]<0;y!==f[m(l+1,d,c)]<0&&l<n-1&&J(h[r(l,d-1,c-1)],h[r(l,d,c-1)],h[r(l,d,c)],h[r(l,d-1,c)],!y),y!==f[m(l,d+1,c)]<0&&J(h[r(l-1,d,c-1)],h[r(l-1,d,c)],h[r(l,d,c)],h[r(l,d,c-1)],!y),y!==f[m(l,d,c+1)]<0&&J(h[r(l-1,d-1,c)],h[r(l,d-1,c)],h[r(l,d,c)],h[r(l-1,d,c)],!y)}return{positions:b,normals:q,indices:new Uint32Array(D)}},ue=.372,gt=()=>{const o=4096/(S.x1-S.x0),e=document.createElement("canvas");e.width=4096,e.height=Math.round((S.y1-S.y0)*o);const t=e.getContext("2d");t.setTransform(o,0,0,-o,.23*o,S.y1*o);const s=(m,f,h,r,p)=>{t.save(),t.translate(m,f),t.rotate(p),t.beginPath();const u=r/2;t.moveTo(-h/2+u,-u),t.lineTo(h/2-u,-u),t.arc(h/2-u,0,u,-Math.PI/2,Math.PI/2),t.lineTo(-h/2+u,u),t.arc(-h/2+u,0,u,Math.PI/2,Math.PI*1.5),t.closePath(),t.fillStyle=A.brown,t.fill(),t.clip(),t.strokeStyle="rgba(255, 220, 200, 0.16)",t.lineWidth=35e-5;for(let w=-h/2-r;w<h/2+r;w+=.0011)t.beginPath(),t.moveTo(w,-u),t.lineTo(w+r*.6,u),t.stroke();t.restore()},n=0,i=.428;s(n,i+.022,.058,.0085,.03),s(n,i,.044,.0085,.03),s(n,i-.023,.062,.0085,.03),s(n,i,.05,.0085,Math.PI/2+.03);for(const m of[-1,1])[[.093,.436],[.124,.408],[.153,.38]].forEach(([f,h])=>s(m*f,h,.038,.0095,m*-.22));const a=()=>{t.beginPath();const m=96;for(let f=0;f<=m;++f){const h=f/m*Math.PI*2,r=Math.cos(h),p=Math.sin(h),u=1-.38*Math.exp(-(r*r/.12)),w=.05*r,M=ue+.02*p*u;f===0?t.moveTo(w,M):t.lineTo(w,M)}t.closePath()};a(),t.fillStyle=A.nose,t.fill(),t.save(),t.clip(),t.fillStyle=A.brown;for(const m of[-1,1])for(let f=0;f<12;++f){const h=f*2.4,r=.0135*Math.sqrt((f+.5)/12);t.beginPath(),t.arc(m*.03+r*Math.cos(h),ue+r*Math.sin(h)*.95,.0016,0,Math.PI*2),t.fill()}return t.restore(),a(),t.setLineDash([.0022,.0014]),t.strokeStyle="rgba(120, 100, 80, 0.7)",t.lineWidth=6e-4,t.stroke(),t.setLineDash([]),t.save(),t.setTransform(1,0,0,1,0,0),t.font=`600 ${Math.round(.017*o)}px 'Nunito', 'Varela Round', 'Arial Rounded MT Bold', 'Helvetica Neue', Arial, sans-serif`,t.textAlign="center",t.textBaseline="alphabetic",t.fillStyle=A.gold,t.fillText("mloong",(0-S.x0)*o,(S.y1-.272)*o),t.restore(),e},G=o=>new ne(o).convertSRGBToLinear(),wt=`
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
`,se=(o,e)=>{const t=new we({color:o.regions?16777215:o.color,roughness:o.roughness,clearcoat:o.clearcoat,clearcoatRoughness:.25,envMapIntensity:Me}),s=o.grain??6e-5,n=!!o.regions;return t.onBeforeCompile=i=>{i.uniforms.uDecal={value:e||null},i.uniforms.uGrey={value:G(A.grey)},i.uniforms.uCream={value:G(A.cream)},i.uniforms.uWhite={value:G(A.white)},i.uniforms.uGold={value:G(A.gold)},i.uniforms.uThread={value:G(A.thread)},i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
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
				${wt}`).replace("#include <color_fragment>",`#include <color_fragment>
				float sRough = roughness;
				float sCoat = 1.0;
				float sHeight = sofaGrain(vObjPos) * ${s.toFixed(7)};
				${n?bt:""}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
				roughnessFactor = sRough + (sofaNoise(vObjPos * 40.0) - 0.5) * 0.08;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
				normal = sofaBump(-vViewPosition, normal, sHeight, faceDirection);`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
				#ifdef CLEARCOAT
					material.clearcoat *= sCoat;
				#endif`)},t.customProgramCacheKey=()=>`tiger-sofa-${n}-${s}`,t},bt=`
	float cav = vFA.x, panel = vFA.y, chin = vFA.z;
	float outline = vFB.x, corner = vFB.z, arc = vFC.y;
	float crease = vFC.z, wall = vFD.x;
	float outlineOn = 1.0 - sofaMask(vFB.y);
	float cornerOn = 1.0 - sofaMask(vFC.x);
	float arcOn = sofaMask(wall - 0.01);
	const float T_CAV = ${ht.toFixed(4)};

	float cream = max(sofaMask(cav - T_CAV), sofaMask(panel));
	float white = sofaMask(chin);
	vec3 col = mix(uGrey, uCream, cream);
	col = mix(col, uWhite, white);
	float chinOn = sofaMask(wall - 0.012) * white;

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
		+ sofaLine(chin, 0.0016, 0.0005) * chinOn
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
	if (vObjNormal.z > 0.3 && vObjPos.z > ${X.toFixed(3)} && duv.x > 0.0 && duv.x < 1.0 && duv.y > 0.0 && duv.y < 1.0) {
		vec4 d = texture2D(uDecal, duv);
		d.rgb = pow(d.rgb, vec3(2.2));
		col = mix(col, d.rgb, d.a);
		sHeight += d.a * 0.0007;
		sRough = mix(sRough, 0.8, d.a);
		sCoat *= 1.0 - d.a;
	}

	diffuseColor.rgb = col;
`,oe=o=>{const e=new le,t=-.28;return e.absarc(0,0,o,t,Math.PI-t,!1),e.closePath(),e},pe=(o,e,t)=>{const s=new $;s.name=o<0?"ear-left":"ear-right";const n=.0765,i=.0022,a=new g(new W(oe(n),{depth:i,bevelEnabled:!0,bevelThickness:.0016,bevelSize:.0016,bevelSegments:2,curveSegments:72}),e);a.position.z=-i/2;const m=new g(new W(oe(n),{depth:i,bevelEnabled:!0,bevelThickness:.0016,bevelSize:.0016,bevelSegments:2,curveSegments:72}),e);m.position.z=i/2-.0035,s.add(a,m);const f=new g(new W(oe(n*.74),{depth:.001,bevelEnabled:!0,bevelThickness:8e-4,bevelSize:.001,bevelSegments:2,curveSegments:56}),t);return f.position.set(0,-.004,i/2+.0012),s.add(f),s.position.set(o*.12,.4385,-.207),s.rotation.set(-.03,o*.04,-o*.08),s},Mt=o=>{const e=I/2-.008,t=T/2-.008,s=Y-.008,n=new le;n.moveTo(-e+s,-t),n.lineTo(e-s,-t),n.absarc(e-s,-t+s,s,-Math.PI/2,0,!1),n.lineTo(e,t-s),n.absarc(e-s,t-s,s,0,Math.PI/2,!1),n.lineTo(-e+s,t),n.absarc(-e+s,t-s,s,Math.PI/2,Math.PI,!1),n.lineTo(-e,-t+s),n.absarc(-e+s,-t+s,s,Math.PI,Math.PI*1.5,!1);const i=new W(n,{depth:j-.004,bevelEnabled:!0,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:16});i.rotateX(-Math.PI/2),i.translate(0,.002,0);const a=new g(i,o);return a.name="foot",a},xt=(o={})=>{const e=o.cell??.0035,t=performance.now(),s=vt(ft,[-I/2-.01,j-.01,-T/2-.01],[I/2+.01,re+.01,T/2+.01],e),n=s.positions.length/3,i=new Float32Array(n*3),a=new Float32Array(n*3),m=new Float32Array(n*3),f=new Float32Array(n*3),h=new Array(12).fill(0);for(let b=0;b<n;++b)pt(s.positions[b*3],s.positions[b*3+1],s.positions[b*3+2],h),i.set(h.slice(0,3),b*3),a.set(h.slice(3,6),b*3),m.set(h.slice(6,9),b*3),f.set(h.slice(9,12),b*3);const r=new Ze;r.setAttribute("position",new L(s.positions,3)),r.setAttribute("normal",new L(s.normals,3)),r.setAttribute("aFieldA",new L(i,3)),r.setAttribute("aFieldB",new L(a,3)),r.setAttribute("aFieldC",new L(m,3)),r.setAttribute("aFieldD",new L(f,3)),r.setIndex(new L(s.indices,1)),r.computeBoundingSphere();const p=new Qe(gt());p.anisotropy=8,p.generateMipmaps=!0,p.minFilter=et;const u=se({color:A.grey,roughness:.4,clearcoat:.35,regions:!0},p),w=se({color:A.grey,roughness:.4,clearcoat:.35}),M=se({color:A.pink,roughness:.55,clearcoat:.1,grain:4e-5}),x=new we({color:A.foot,roughness:.3,clearcoat:.3,envMapIntensity:Me}),P=new $;P.name="tiger-sofa";const F=new g(r,u);return F.name="body",P.add(F,pe(-1,w,M),pe(1,w,M),Mt(x)),P.userData={vertices:n,triangles:s.indices.length/3,buildMs:Math.round(performance.now()-t)},P},yt=_e({name:"baby-room",data(){return{presets:ie,preset:"door",room:null,observer:null}},mounted(){const o=this.$refs.canvas,e=this.$refs.stage;this.room=ke(new at(o));const t=this.$route.query,s=t.studio==="1";s&&this.room.setStudio(!0);const n=xt();console.log("tiger-sofa",JSON.stringify(n.userData)),this.room.addModel(n,s?{}:{position:[-1.15,0,-.95],rotationY:.55});const i=t.view;if(typeof i=="string"&&ie.some(a=>a.name===i)&&this.setPreset(i),typeof t.cam=="string"){const a=t.cam.split(",").map(Number);a.length>=6&&a.every(Number.isFinite)&&this.room.setCamera([a[0],a[1],a[2]],[a[3],a[4],a[5]],a[6],a.length>7?a[7]:0)}this.observer=new ResizeObserver(()=>{var a;return(a=this.room)==null?void 0:a.resize(e.clientWidth,e.clientHeight)}),this.observer.observe(e),this.room.resize(e.clientWidth,e.clientHeight),window.babyRoom=this.room},beforeUnmount(){var o,e;(o=this.observer)==null||o.disconnect(),(e=this.room)==null||e.dispose(),this.room=null,window.babyRoom&&delete window.babyRoom},methods:{setPreset(o){var e;this.preset=o,(e=this.room)==null||e.setPreset(o)}}}),Pt={class:"baby-room"},Ft={class:"stage",ref:"stage"},St={ref:"canvas"},At={class:"toolbar"},Ct=["onClick"];function Rt(o,e,t,s,n,i){return Q(),Z("div",Pt,[V("div",Ft,[V("canvas",St,null,512)],512),V("div",At,[(Q(!0),Z(Oe,null,Ee(o.presets,a=>(Q(),Z("button",{key:a.name,class:Ie({active:o.preset===a.name}),onClick:m=>o.setPreset(a.name)},De(a.label),11,Ct))),128))]),e[0]||(e[0]=V("div",{class:"hint"},"拖动旋转 · 滚轮缩放 · 右键平移",-1))])}const Et=Le(yt,[["render",Rt],["__scopeId","data-v-e08e5ada"]]);export{Et as default};
