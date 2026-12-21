import { useEffect, useState } from 'react';

export type DeviceCapability = 'capable' | 'lite';

let cachedCapability: DeviceCapability | null = null;

/**
 * Probes whether the current device can smoothly run the 3D fiber-stitching
 * product showcase without hurting responsiveness on low-resource hardware.
 */
export function detectDeviceCapability(): DeviceCapability {
  if (cachedCapability) return cachedCapability;
  if (typeof window === 'undefined') return 'lite';

  // Respect user's reduced-motion preference
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    cachedCapability = 'lite';
    return cachedCapability;
  }

  // Respect Data Saver mode
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) {
    cachedCapability = 'lite';
    return cachedCapability;
  }

  // Low CPU core count or low RAM -> keep the lightweight 2D experience
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) {
    cachedCapability = 'lite';
    return cachedCapability;
  }
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) {
    cachedCapability = 'lite';
    return cachedCapability;
  }

  // Verify hardware-accelerated WebGL availability
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) as
        | WebGL2RenderingContext
        | null) ||
      (canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) as
        | WebGLRenderingContext
        | null);

    if (!gl) {
      cachedCapability = 'lite';
      return cachedCapability;
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      const renderer = String(
        gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || ''
      ).toLowerCase();
      if (
        renderer.includes('swiftshader') ||
        renderer.includes('llvmpipe') ||
        renderer.includes('softpipe') ||
        renderer.includes('microsoft basic render driver')
      ) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        cachedCapability = 'lite';
        return cachedCapability;
      }
    }

    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedCapability = 'capable';
    return cachedCapability;
  } catch {
    cachedCapability = 'lite';
    return cachedCapability;
  }
}

export function useDeviceCapability(): DeviceCapability {
  const [capability, setCapability] = useState<DeviceCapability>(() =>
    detectDeviceCapability()
  );

  useEffect(() => {
    setCapability(detectDeviceCapability());
  }, []);

  return capability;
}

