export type ModelId = 'modnet' | 'isnet' | 'birefnet-lite' | 'lama';

export interface ModelSpec {
  id: ModelId;
  label: string;
  license: string;
  hfRepoId: string;
  approxMb: number;
  r2RelativePath?: string;
}

export const MODEL_REGISTRY: Record<ModelId, ModelSpec> = {
  modnet: {
    id: 'modnet',
    label: 'Portrait & Passport (MODNet)',
    license: 'Apache-2.0',
    hfRepoId: 'Xenova/modnet',
    approxMb: 13,
    r2RelativePath: 'models/modnet/onnx/model_fp16.onnx',
  },
  isnet: {
    id: 'isnet',
    label: 'General & Product (ISNet)',
    license: 'Apache-2.0',
    hfRepoId: 'onnx-community/ISNet-ONNX',
    approxMb: 44,
    r2RelativePath: 'models/isnet/onnx/model_quantized.onnx',
  },
  'birefnet-lite': {
    id: 'birefnet-lite',
    label: 'Ultra Edge (BiRefNet Lite)',
    license: 'MIT',
    hfRepoId: 'onnx-community/BiRefNet_lite-ONNX',
    approxMb: 98,
    r2RelativePath: 'models/birefnet-lite/onnx/model_fp16.onnx',
  },
  lama: {
    id: 'lama',
    label: 'Magic Eraser (LaMa)',
    license: 'Apache-2.0',
    hfRepoId: 'g-ronimo/lama',
    approxMb: 62,
    r2RelativePath: 'models/lama/lama_512_int8.onnx',
  },
};

export interface ModelDownloadProgress {
  modelId: string;
  file: string;
  loaded: number;
  total: number;
  percent: number;
  fromCache: boolean;
}

const CACHE_NAME = 'clearcut-weights-v1';

/**
 * Resolves the primary R2 CDN URL when NEXT_PUBLIC_MODEL_CDN_URL is configured,
 * otherwise returns the Hugging Face fallback URL.
 */
export function resolveWeightUrl(
  r2Path: string,
  fallbackUrl: string
): { primary: string; fallback: string } {
  const cdnBase = process.env.NEXT_PUBLIC_MODEL_CDN_URL?.replace(/\/+$/, '');
  if (!cdnBase) {
    return { primary: fallbackUrl, fallback: fallbackUrl };
  }
  return {
    primary: `${cdnBase}/${r2Path.replace(/^\/+/, '')}`,
    fallback: fallbackUrl,
  };
}

/**
 * Checks whether a model URL is already persisted in the browser Cache API.
 */
export async function isModelUrlCached(url: string): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(CACHE_NAME);
    const match = await cache.match(url);
    return Boolean(match);
  } catch {
    return false;
  }
}

/**
 * Downloads a binary ONNX file with streaming 0-100% progress and caches it
 * in the browser Cache API so subsequent edits require zero network traffic.
 */
export async function fetchAndCacheWeight(
  modelId: string,
  primaryUrl: string,
  fallbackUrl: string,
  onProgress?: (progress: ModelDownloadProgress) => void
): Promise<ArrayBuffer> {
  const cache =
    typeof caches !== 'undefined' ? await caches.open(CACHE_NAME) : null;

  if (cache) {
    const cached =
      (await cache.match(primaryUrl)) || (await cache.match(fallbackUrl));
    if (cached) {
      const buffer = await cached.arrayBuffer();
      onProgress?.({
        modelId,
        file: primaryUrl.split('/').pop() || modelId,
        loaded: buffer.byteLength,
        total: buffer.byteLength,
        percent: 100,
        fromCache: true,
      });
      return buffer;
    }
  }

  let response: Response;
  let activeUrl = primaryUrl;
  try {
    response = await fetch(primaryUrl, { mode: 'cors' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch {
    if (fallbackUrl === primaryUrl) {
      throw new Error(`Failed to fetch model weights from ${primaryUrl}`);
    }
    activeUrl = fallbackUrl;
    response = await fetch(fallbackUrl, { mode: 'cors' });
    if (!response.ok) {
      throw new Error(`Failed to fetch model weights (${response.status})`);
    }
  }

  const contentLength = Number(response.headers.get('content-length') || 0);
  const fileName = activeUrl.split('/').pop() || modelId;

  if (!response.body) {
    const buffer = await response.arrayBuffer();
    if (cache) {
      await cache.put(
        activeUrl,
        new Response(buffer, {
          headers: { 'Content-Type': 'application/octet-stream' },
        })
      );
    }
    onProgress?.({
      modelId,
      file: fileName,
      loaded: buffer.byteLength,
      total: buffer.byteLength,
      percent: 100,
      fromCache: false,
    });
    return buffer;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loaded += value.byteLength;
      const total = contentLength || loaded;
      const percent = contentLength
        ? Math.min(99, Math.round((loaded / contentLength) * 100))
        : 50;
      onProgress?.({
        modelId,
        file: fileName,
        loaded,
        total,
        percent,
        fromCache: false,
      });
    }
  }

  const combined = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  if (cache) {
    try {
      await cache.put(
        activeUrl,
        new Response(combined.buffer, {
          headers: { 'Content-Type': 'application/octet-stream' },
        })
      );
    } catch {
      // Ignore quota errors on restricted private browsing sessions
    }
  }

  onProgress?.({
    modelId,
    file: fileName,
    loaded,
    total: loaded,
    percent: 100,
    fromCache: false,
  });

  return combined.buffer;
}
