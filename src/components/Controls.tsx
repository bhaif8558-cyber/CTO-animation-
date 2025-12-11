import { ChangeEvent } from 'react';
import { ShapeType } from '../utils/geometryFactory';
import '../styles/controls.css';

interface ControlsProps {
  shape: ShapeType;
  onShapeChange: (shape: ShapeType) => void;
  color: string;
  onColorChange: (color: string) => void;
  tension: number;
  manualTension: number;
  onManualTensionChange: (value: number) => void;
  noiseStrength: number;
  onNoiseStrengthChange: (value: number) => void;
  trailPersistence: number;
  onTrailPersistenceChange: (value: number) => void;
  onClap: () => void;
}

const shapes: { id: ShapeType; label: string }[] = [
  { id: 'sphere', label: 'Pulse' },
  { id: 'ring', label: 'Halo' },
  { id: 'burst', label: 'Nova' }
];

const parseRange = (event: ChangeEvent<HTMLInputElement>) => Number(event.target.value);

export const Controls = ({
  shape,
  onShapeChange,
  color,
  onColorChange,
  tension,
  manualTension,
  onManualTensionChange,
  noiseStrength,
  onNoiseStrengthChange,
  trailPersistence,
  onTrailPersistenceChange,
  onClap
}: ControlsProps) => (
  <aside className="controls-panel">
    <div className="control-group">
      <h2>Shape</h2>
      <div className="shape-buttons">
        {shapes.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={`shape-button ${shape === id ? 'active' : ''}`}
            onClick={() => onShapeChange(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

    <div className="control-group">
      <h2>Palette</h2>
      <div className="picker-row">
        <span>Primary Glow</span>
        <input
          type="color"
          value={color}
          onChange={(event) => onColorChange(event.target.value)}
          aria-label="Pick particle color"
        />
      </div>
    </div>

    <div className="control-group">
      <h2>Tension</h2>
      <div className="tension-bar" aria-hidden="true">
        <div className="tension-bar-fill" style={{ width: `${Math.round(tension * 100)}%` }} />
      </div>
      <input
        className="slider"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={manualTension}
        onChange={(event) => onManualTensionChange(parseRange(event))}
        aria-label="Manual tension bias"
      />
    </div>

    <div className="control-group">
      <h2>Manual sliders</h2>
      <div className="manual-sliders">
        <div className="slider-field">
          <label htmlFor="noise-strength">Turbulence</label>
          <input
            id="noise-strength"
            className="slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={noiseStrength}
            onChange={(event) => onNoiseStrengthChange(parseRange(event))}
          />
        </div>
        <div className="slider-field">
          <label htmlFor="trail-persistence">Trail Fade</label>
          <input
            id="trail-persistence"
            className="slider"
            type="range"
            min={0.5}
            max={3}
            step={0.01}
            value={trailPersistence}
            onChange={(event) => onTrailPersistenceChange(parseRange(event))}
          />
        </div>
      </div>
    </div>

    <div className="trigger-row">
      <button type="button" onClick={onClap}>
        Clap
      </button>
      <button type="button" onClick={() => onManualTensionChange(Math.random())}>
        Shuffle
      </button>
    </div>
  </aside>
);

export default Controls;
