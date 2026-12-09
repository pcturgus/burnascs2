// React Three Fiber — rising embers + floating crosshair rings
import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

const COUNT = 1400

function Embers() {
  const ref = useRef<THREE.Points>(null)
  const { positions, speeds, seeds } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3)
    const speeds = new Float32Array(COUNT)
    const seeds = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2
      speeds[i] = 0.25 + Math.random() * 0.9
      seeds[i] = Math.random() * 100
    }
    return { positions, speeds, seeds }
  }, [])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPx: { value: Math.min(devicePixelRatio, 2) } },
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime; uniform float uPx;
          varying float vHeat;
          void main(){
            vec4 mv = modelViewMatrix * vec4(position,1.0);
            float flick = 0.6 + 0.4*sin(uTime*3.0 + aSeed*7.0);
            vHeat = clamp((position.y + 7.0)/14.0, 0.0, 1.0);
            gl_PointSize = (2.0 + fract(aSeed)*5.0) * flick * uPx * (9.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying float vHeat;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            vec3 hot = vec3(1.0, 0.78, 0.45);
            vec3 cool = vec3(0.95, 0.18, 0.05);
            gl_FragColor = vec4(mix(hot, cool, vHeat), a * (1.0 - vHeat*0.75));
          }`,
      }),
    [],
  )
  useFrame((state, dt) => {
    const p = ref.current!.geometry.attributes.position as THREE.BufferAttribute
    const arr = p.array as Float32Array
    const t = state.clock.elapsedTime
    for (let i = 0; i < COUNT; i++) {
      arr[i * 3 + 1] += speeds[i] * dt
      arr[i * 3] += Math.sin(t * 0.6 + seeds[i]) * dt * 0.25
      if (arr[i * 3 + 1] > 7) { arr[i * 3 + 1] = -7; arr[i * 3] = (Math.random() - 0.5) * 22 }
    }
    p.needsUpdate = true
    mat.uniforms.uTime.value = t
  })
  return (
    <points ref={ref} material={mat}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
    </points>
  )
}

function Crosshair() {
  const g = useRef<THREE.Group>(null)
  const { pointer } = useThree()
  useFrame((_, dt) => {
    if (!g.current) return
    g.current.rotation.z += dt * 0.15
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, pointer.y * 0.35, 0.05)
    g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, pointer.x * 0.5, 0.05)
  })
  const line = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ff5a24', transparent: true, opacity: 0.55 }), [])
  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.8}>
      <group ref={g} position={[3.6, 0.2, -1]}>
        <mesh material={line}><torusGeometry args={[2.2, 0.012, 8, 160]} /></mesh>
        <mesh><torusGeometry args={[1.55, 0.008, 8, 160]} /><meshBasicMaterial color="#ffb38a" transparent opacity={0.3} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.8, 0.006, 8, 200]} /><meshBasicMaterial color="#ff4d1f" transparent opacity={0.18} /></mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} material={line} rotation={[0, 0, (i * Math.PI) / 2]} position={[Math.cos((i * Math.PI) / 2) * 0.95, Math.sin((i * Math.PI) / 2) * 0.95, 0]}>
            <boxGeometry args={[0.7, 0.035, 0.035]} />
          </mesh>
        ))}
        <mesh><sphereGeometry args={[0.05, 16, 16]} /><meshBasicMaterial color="#00ffd4" /></mesh>
      </group>
    </Float>
  )
}

export default function EmberScene() {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 55 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <Embers />
      <Crosshair />
    </Canvas>
  )
}
