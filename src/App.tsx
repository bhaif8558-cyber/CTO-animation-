import { useCallback, useMemo, useState } from 'react';
import { ParticleSystem } from './components/ParticleSystem';
import { Controls } from './components/Controls';
import { HandTracker } from './components/HandTracker';
import { ShapeType } from './utils/geometryFactory';

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const App = () => {
  const [shape, setShape] = useState<ShapeType>('sphere');
  const [color, setColor] = useState('#78c4ff');
  const [trackedTension, setTrackedTension] = useState(0.45);
  const [manualTension, setManualTension] = useState(0.35);
  const [clapVersion, setClapVersion] = useState(0);
  const [noiseStrength, setNoiseStrength] = useState(0.7);
  const [trailPersistence, setTrailPersistence] = useState(1.25);

  const tension = useMemo(() => {
    const inverted = 1 - trackedTension;
    return clamp(inverted * 0.7 + manualTension * 0.3);
  }, [trackedTension, manualTension]);

  const handleTrackingTension = useCallback((value: number) => {
    setTrackedTension(value);
  }, []);

  const handleClap = useCallback(() => {
    setClapVersion((value) => value + 1);
  }, []);

  const handleManualTension = useCallback((value: number) => {
    setManualTension(value);
  }, []);

  return (
    <main className="app-shell">
      <div className="canvas-wrapper">
        <ParticleSystem
          shape={shape}
          color={color}
          tension={tension}
          clapVersion={clapVersion}
          noiseStrength={noiseStrength}
          trailPersistence={trailPersistence}
        />

        <div className="overlay-ui">
          <Controls
            shape={shape}
            onShapeChange={setShape}
            color={color}
            onColorChange={setColor}
            tension={tension}
            manualTension={manualTension}
            onManualTensionChange={handleManualTension}
            noiseStrength={noiseStrength}
            onNoiseStrengthChange={setNoiseStrength}
            trailPersistence={trailPersistence}
            onTrailPersistenceChange={setTrailPersistence}
            onClap={handleClap}
          />
        </div>

        <HandTracker onTensionChange={handleTrackingTension} onClap={handleClap} />
      </div>
    </main>
  );
};

export default App;
