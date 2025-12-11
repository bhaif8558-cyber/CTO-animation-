# CTO-animation-

Animation website with hand tracking capabilities

## HandTracker Component

The `HandTracker` component provides real-time hand tracking using MediaPipe's HandLandmarker with GPU acceleration.

### Features

- **Real-time Hand Tracking**: Uses MediaPipe HandLandmarker with GPU delegate for optimal performance
- **Webcam Integration**: Automatically requests and handles webcam access
- **Tension Calculation**: Calculates hand tension based on finger tip distances vs palm span (0-1 scale)
- **Clap Detection**: Detects rapid tension changes (from <0.35 to >0.8) to identify clap gestures
- **Glassy UI**: Modern glassmorphic preview panel with visual tension indicator
- **Error Handling**: Comprehensive error handling with retry functionality for camera denial or runtime errors
- **Resource Cleanup**: Proper cleanup of video stream and MediaPipe resources on unmount

### Props

```typescript
interface HandTrackerProps {
  onTensionChange?: (tension: number) => void;
  onClap?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onErrorChange?: (error: string | null) => void;
}
```

- `onTensionChange`: Callback fired when hand tension changes (0-1 value)
- `onClap`: Callback fired when a clap gesture is detected
- `onLoadingChange`: Callback fired when loading state changes
- `onErrorChange`: Callback fired when error state changes

### Usage

```tsx
import HandTracker from './components/HandTracker';

function App() {
  return (
    <HandTracker
      onTensionChange={(tension) => console.log('Tension:', tension)}
      onClap={() => console.log('Clap detected!')}
      onLoadingChange={(loading) => console.log('Loading:', loading)}
      onErrorChange={(error) => console.log('Error:', error)}
    />
  );
}
```

### How It Works

1. **Initialization**: On mount, the component initializes MediaPipe HandLandmarker with GPU delegate and requests webcam access
2. **Hand Detection**: Continuously processes video frames to detect hand landmarks
3. **Tension Calculation**: Calculates tension based on the ratio of average finger tip distances to palm span
4. **Visual Feedback**: Displays inverted tension as a progress bar (visual tension = 1 - calculated tension)
5. **Clap Detection**: Tracks tension history over 500ms window and detects rapid transitions from low (<0.35) to high (>0.8) tension
6. **Error Recovery**: If camera access is denied or errors occur, displays an error overlay with retry button

### Technical Details

- Uses `requestAnimationFrame` for smooth frame processing
- GPU delegation for optimal performance
- Debounced clap detection (300ms cooldown)
- 500ms sliding window for tension history
- Automatic cleanup of all resources on unmount
