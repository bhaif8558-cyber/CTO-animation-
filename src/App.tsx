import { Sparkles } from 'lucide-react'

function App() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="glass-morphism rounded-2xl p-12 max-w-2xl mx-4 text-center z-10">
        <div className="flex items-center justify-center mb-6">
          <Sparkles className="w-16 h-16 text-purple-400" />
        </div>
        <h1 className="text-5xl font-display mb-4 text-glow">
          CTO Animation
        </h1>
        <p className="text-lg text-gray-300 mb-8">
          An immersive animation experience with hand tracking and 3D effects
        </p>
        <div className="flex flex-wrap gap-3 justify-center text-sm text-gray-400">
          <span className="px-4 py-2 bg-cinematic-medium rounded-lg">React 18</span>
          <span className="px-4 py-2 bg-cinematic-medium rounded-lg">TypeScript</span>
          <span className="px-4 py-2 bg-cinematic-medium rounded-lg">Three.js</span>
          <span className="px-4 py-2 bg-cinematic-medium rounded-lg">React Three Fiber</span>
          <span className="px-4 py-2 bg-cinematic-medium rounded-lg">MediaPipe</span>
          <span className="px-4 py-2 bg-cinematic-medium rounded-lg">Tailwind CSS</span>
        </div>
        <div className="mt-8 text-sm text-gray-500">
          Bootstrap complete - Ready for development
        </div>
      </div>
    </div>
  )
}

export default App
