// Hậu kỳ: bloom + grain + sắc sai + méo theo mức tỉnh táo. Có fallback nếu addons không tải được.
import * as THREE from 'three';

const FXShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, aberr: { value: .0015 }, grain: { value: .07 }, vig: { value: .75 }, warp: { value: 0 }, flash: { value: 0 }, dark: { value: 0 }, desat: { value: 0 }, tint: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time,aberr,grain,vig,warp,flash,dark,desat,tint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 uv=vUv, c=uv-.5; float r=dot(c,c);
      uv+=c*r*warp*.5;
      uv.x+=sin(uv.y*18.+time*2.)*warp*.004; uv.y+=sin(uv.x*14.+time*1.7)*warp*.003;
      vec2 off=c*(aberr+warp*.01)*(.4+r*2.);
      vec3 col; col.r=texture2D(tDiffuse,uv+off).r; col.g=texture2D(tDiffuse,uv).g; col.b=texture2D(tDiffuse,uv-off).b;
      float l=dot(col,vec3(.299,.587,.114)); col=mix(col,vec3(l),desat);
      col=mix(col,col*vec3(1.15,.85,.8)+vec3(.05,0.,0.),tint);
      col+=(hash(vUv*vec2(1920.,1080.)+fract(time)*60.)-.5)*grain;
      col*=1.-smoothstep(.2,.9,r*2.3)*vig;
      col=mix(col,vec3(0.),dark); col=mix(col,vec3(1.),flash);
      gl_FragColor=vec4(col,1.);
    }`
};

export async function createFX(renderer, scene, camera, { msaa = true, bloom = .55 } = {}) {
  try {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { ShaderPass }, { OutputPass }] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/ShaderPass.js'),
      import('three/addons/postprocessing/OutputPass.js')
    ]);
    const pr = renderer.getPixelRatio(), w = innerWidth, h = innerHeight;
    const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: msaa ? 4 : 0 });
    const composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(pr); composer.setSize(w, h);
    const rp = new RenderPass(scene, camera); composer.addPass(rp);
    const bp = new UnrealBloomPass(new THREE.Vector2(w, h), bloom, .6, .8); composer.addPass(bp);
    composer.addPass(new OutputPass());
    const fx = new ShaderPass(FXShader); composer.addPass(fx);
    return {
      ok: true, u: fx.uniforms, bloom: bp, renderPass: rp,
      render: () => composer.render(),
      resize: (w2, h2) => { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w2, h2); }
    };
  } catch (e) {
    console.warn('Hậu kỳ không khả dụng, dùng render thường:', e);
    return { ok: false, u: { time: {}, aberr: {}, grain: {}, vig: {}, warp: {}, flash: {}, dark: {}, desat: {}, tint: {} }, render: () => renderer.render(scene, camera), resize: () => {} };
  }
}
