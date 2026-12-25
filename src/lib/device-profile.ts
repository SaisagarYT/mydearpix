export type ComputeTier = 'desktop-webgpu' | 'mobile-webgpu' | 'wasm-simd';

export interface DeviceProfile {
  tier: ComputeTier;
  hasWebGPU: boolean;
  supportsF16: boolean;
  supportsWasmSimd: boolean;
  isMobile: boolean;
  deviceMemoryGb: number | null;
  maxStorageBufferBytes: number;
  maxExportDimension: number;
  recommendedTileSize: number;
}

const DEFAULT_MAX_STORAGE_BYTES = 128 * 1024 * 1024; // 128 MiB safe WebGPU baseline

// Minimal valid WASM module containing a single v128.const SIMD instruction
const WASM_SIMD_PROBE = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8,
  0, 65, 0, 253, 15, 253, 98, 11,
]);

export function checkWasmSimdSupport(): boolean {
  try {
    return (
      typeof WebAssembly !== 'undefined' &&
      typeof WebAssembly.validate === 'function' &&
      WebAssembly.validate(WASM_SIMD_PROBE)
    );
  } catch {
    return false;
  }
}

export function detectIsMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const touchMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const narrowScreen =
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 768px)').matches;
  return touchMobile || narrowScreen;
}

/**
 * Probes WebGPU adapter limits and mobile memory constraints without requesting
 * unsupported features. Safe to call in both main thread and Web Workers.
 */
export async function probeDeviceProfile(): Promise<DeviceProfile> {
  const isMobile = detectIsMobile();
  const supportsWasmSimd = checkWasmSimdSupport();
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  const deviceMemoryGb =
    nav && 'deviceMemory' in nav
      ? Number((nav as Navigator & { deviceMemory?: number }).deviceMemory) || null
      : null;

  let hasWebGPU = false;
  let supportsF16 = false;
  let maxStorageBufferBytes = DEFAULT_MAX_STORAGE_BYTES;

  if (nav && 'gpu' in nav && nav.gpu) {
    try {
      const gpu = nav.gpu as {
        requestAdapter?: () => Promise<{
          features: { has: (name: string) => boolean };
          limits: { maxStorageBufferBindingSize?: number };
        } | null>;
      };
      const adapter = gpu.requestAdapter ? await gpu.requestAdapter() : null;
      if (adapter) {
        hasWebGPU = true;
        supportsF16 = adapter.features.has('shader-f16');
        maxStorageBufferBytes =
          adapter.limits.maxStorageBufferBindingSize || DEFAULT_MAX_STORAGE_BYTES;
      }
    } catch {
      hasWebGPU = false;
    }
  }

  let tier: ComputeTier = 'wasm-simd';
  if (hasWebGPU) {
    tier = isMobile ? 'mobile-webgpu' : 'desktop-webgpu';
  }

  const maxExportDimension =
    tier === 'desktop-webgpu' ? 8192 : tier === 'mobile-webgpu' ? 4096 : 3072;
  const recommendedTileSize = tier === 'desktop-webgpu' ? 256 : 128;

  return {
    tier,
    hasWebGPU,
    supportsF16,
    supportsWasmSimd,
    isMobile,
    deviceMemoryGb,
    maxStorageBufferBytes,
    maxExportDimension,
    recommendedTileSize,
  };
}
