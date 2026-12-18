import * as T from 'three'

// Short screen-printed strokes in world space. Only the time uniform changes.
export function weather(scene) {
  const drops = []
  for (let i = 0; i < 880; i++) {
    const x = ((i * 17.07) % 42) - 21,
      y = (i * 1.744) % 16,
      z = ((i * 7.543) % 22) - 8
    drops.push(x, y, z, x - 0.025, y - 0.19, z)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(drops, 3))
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tick: { value: 0 } },
    vertexShader: `
      uniform float tick;
      void main(){
        vec3 p=position;
        float offset=mod(tick*(7.0+sin(p.z)),16.);
        float head=p.y+mod(float(gl_VertexID),2.)*.19;
        p.y+=mod(head-offset,16.)-head;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `void main(){ gl_FragColor=vec4(.98,.94,.81,.29); }`,
  })
  const rain = new T.LineSegments(geo, mat)
  rain.frustumCulled = false
  scene.add(rain)
  const rings = new T.InstancedMesh(
    new T.RingGeometry(0.91, 1, 22),
    new T.MeshBasicMaterial({
      color: 0xa9c4ac,
      transparent: true,
      opacity: 0.45,
    }),
    44,
  )
  rings.frustumCulled = false
  scene.add(rings)
  const o = new T.Object3D()
  o.rotation.x = -Math.PI / 2
  return (t) => {
    mat.uniforms.tick.value = t
    for (let j = 0; j < rings.count; j++) {
      const u = (t * 1.3 + j * 0.371) % 1
      o.position.set(((j * 9.189) % 34) - 17, 0.033, ((j * 3.178) % 12) + 3.7)
      o.scale.setScalar(0.04 + u * 0.34)
      o.updateMatrix()
      rings.setMatrixAt(j, o.matrix)
    }
    rings.instanceMatrix.needsUpdate = true
  }
}
