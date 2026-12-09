import { Component } from 'react';

let supported = null;
/** True if this browser can create a WebGL context. */
export function hasWebGL() {
  if (supported === null) {
    try {
      const c = document.createElement('canvas');
      supported = Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      supported = false;
    }
  }
  return supported;
}

function Fallback() {
  return (
    <div className="no-webgl" role="note">
      3D VIEW UNAVAILABLE
      <span>WebGL is turned off in this browser</span>
    </div>
  );
}

/**
 * Keeps a WebGL failure inside its own box: the rest of the site keeps working
 * and shows a short note instead of the 3D view.
 */
export default class WebGLBoundary extends Component {
  state = { failed: !hasWebGL() };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    console.warn('[portfolio] 3D view disabled:', err?.message || err);
  }
  render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}
