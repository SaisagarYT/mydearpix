export type ToolMode = 'bg-remove' | 'eraser' | 'upscale' | 'compress';
export type ToolCategory = 'backgrounds' | 'cleanup' | 'forms';

export interface SampleAsset {
  id: string;
  label: string;
  actionHint: string;
  src: string;
  width: number;
  height: number;
  recommendedModel: 'modnet' | 'isnet';
  recommendedMode: ToolMode;
}

export const SAMPLE_ASSETS: Record<string, SampleAsset> = {
  portrait: {
    id: 'portrait',
    label: 'Studio Portrait',
    actionHint: 'Remove BG',
    src: '/samples/portrait.jpg',
    width: 1000,
    height: 1000,
    recommendedModel: 'isnet',
    recommendedMode: 'bg-remove',
  },
  editorialPortrait: {
    id: 'editorialPortrait',
    label: 'Editorial Portrait',
    actionHint: 'Portrait Cutout',
    src: '/samples/editorial-portrait.jpg',
    width: 1000,
    height: 1250,
    recommendedModel: 'modnet',
    recommendedMode: 'bg-remove',
  },
  sneaker: {
    id: 'sneaker',
    label: 'Product Sneaker',
    actionHint: 'Product Cutout',
    src: '/samples/product-sneaker.jpg',
    width: 1000,
    height: 1000,
    recommendedModel: 'isnet',
    recommendedMode: 'bg-remove',
  },
  ceramic: {
    id: 'ceramic',
    label: 'Ceramic Bottles',
    actionHint: 'Product Cutout',
    src: '/samples/product-ceramic.jpg',
    width: 1000,
    height: 667,
    recommendedModel: 'isnet',
    recommendedMode: 'bg-remove',
  },
  beach: {
    id: 'beach',
    label: 'Beach Crowd',
    actionHint: 'Erase Crowd',
    src: '/samples/erase-beach.jpg',
    width: 1000,
    height: 667,
    recommendedModel: 'isnet',
    recommendedMode: 'eraser',
  },
  street: {
    id: 'street',
    label: 'City Street',
    actionHint: 'Erase Objects',
    src: '/samples/erase-street.jpg',
    width: 1000,
    height: 1500,
    recommendedModel: 'isnet',
    recommendedMode: 'eraser',
  },
  camera: {
    id: 'camera',
    label: 'Analog Camera',
    actionHint: '2× Sharpen',
    src: '/samples/upscale-camera.jpg',
    width: 1000,
    height: 667,
    recommendedModel: 'isnet',
    recommendedMode: 'upscale',
  },
  signature: {
    id: 'signature',
    label: 'Paper Document',
    actionHint: 'Compress KB',
    src: '/samples/signature-paper.jpg',
    width: 1000,
    height: 667,
    recommendedModel: 'isnet',
    recommendedMode: 'compress',
  },
};

export interface ToolPresetConfig {
  slug: string;
  title: string;
  h1: string;
  subtitle: string;
  description: string;
  defaultMode: ToolMode;
  defaultModel: 'modnet' | 'isnet';
  defaultBackdrop:
    | { type: 'transparent' }
    | { type: 'solid'; color: string }
    | { type: 'blur'; radiusPx: number };
  aspectRatioLabel?: string;
  targetMaxKb?: number;
  enablePrintSheet?: boolean;
  sampleIds: (keyof typeof SAMPLE_ASSETS)[];
  specs: { label: string; value: string }[];
  steps: string[];
  faqs: { q: string; a: string }[];
}

export const TOOLS_REGISTRY: ToolPresetConfig[] = [
  {
    slug: 'background-remover',
    title: 'Background Remover — Full Resolution, Private & Free',
    h1: 'Remove backgrounds with studio precision.',
    subtitle:
      'Cut out portraits, products, and objects in seconds—processed privately on your device with full-resolution, watermark-free exports.',
    description:
      'Free on-device background remover running privately in your browser. Full-resolution transparent PNGs with zero login or watermarks.',
    defaultMode: 'bg-remove',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'transparent' },
    sampleIds: ['portrait', 'editorialPortrait', 'sneaker', 'ceramic'],
    specs: [
      { label: 'Processing', value: 'On-device (zero uploads)' },
      { label: 'Cutout modes', value: 'Portrait & Product' },
      { label: 'Output formats', value: 'PNG (transparent), JPG, WebP' },
      { label: 'Resolution', value: 'Original size, no watermark' },
    ],
    steps: [
      'Drop, paste, or select any photo from your device.',
      'Choose Portrait for people or Product for objects and crisp edges.',
      'Keep transparency, pick a solid studio color, or apply soft background blur.',
      'Download your full-resolution cutout with no watermark or sign-up.',
    ],
    faqs: [
      {
        q: 'Are my photos uploaded to a server?',
        a: 'No. All background removal happens privately on your own phone or computer. Your images never leave your device.',
      },
      {
        q: 'Why does the first edit take a few extra seconds?',
        a: 'The first time you use the tool, your browser downloads and saves the processing engine locally. After that, every edit starts right away.',
      },
      {
        q: 'Are full-resolution downloads really free and unlimited?',
        a: 'Yes. Because processing runs on your device instead of a paid cloud server, there are no credits, watermarks, subscriptions, or daily limits.',
      },
    ],
  },
  {
    slug: 'indian-passport-photo-maker',
    title: 'Indian Passport & Visa Photo Maker (35×45mm + 4×6 Print Sheet)',
    h1: 'Create 35×45mm Indian passport photos at home.',
    subtitle:
      'Remove cluttered wall backgrounds, switch to pure white or light-blue, and export a 300 DPI printable 4×6 sheet or compressed <200KB JPG.',
    description:
      'Free Indian passport, Schengen visa, and exam photo maker. Runs locally for ID privacy with 35×45mm crop, white backdrop, and printable 4×6 sheet.',
    defaultMode: 'bg-remove',
    defaultModel: 'modnet',
    defaultBackdrop: { type: 'solid', color: '#FFFFFF' },
    aspectRatioLabel: '35×45 mm (7:9)',
    targetMaxKb: 200,
    enablePrintSheet: true,
    sampleIds: ['portrait', 'editorialPortrait'],
    specs: [
      { label: 'Standard Size', value: '35 × 45 mm (Indian Passport / Schengen)' },
      { label: 'Background', value: 'Pure White (#FFFFFF) / Light Blue' },
      { label: 'Print Layout', value: '4×6 inch @ 300 DPI (6 copies)' },
      { label: 'Privacy', value: 'Zero ID Upload — 100% On-Device' },
    ],
    steps: [
      'Upload a front-facing portrait taken in even indoor lighting.',
      'MyDearPIX automatically isolates your portrait and applies a clean white studio backdrop.',
      'Download a single digital copy (under 200KB for portal uploads) or generate a 6-copy 4×6 print sheet.',
    ],
    faqs: [
      {
        q: 'Is it safe to process my passport or Aadhaar photo here?',
        a: 'Yes. Unlike cloud photo editors, MyDearPIX never transmits your ID photo across the internet. All processing finishes inside your browser tab.',
      },
      {
        q: 'What paper size should I print the sheet on?',
        a: 'Export the 6-copy sheet and print at 100% scale (borderless 4×6 inch / 10×15 cm photo paper) at any photo lab or home printer.',
      },
    ],
  },
  {
    slug: 'ecommerce-product-cutout',
    title: 'E-Commerce Product Cutout Studio (Amazon, Shopify, Meesho)',
    h1: 'Studio-clean product cutouts without a lightbox.',
    subtitle:
      'Isolate sneakers, bottles, apparel, and gadgets onto crisp #FFFFFF or transparent backgrounds—ready for Amazon, Shopify, and Meesho listings.',
    description:
      'Remove cluttered table backgrounds from product photos locally in your browser. Pure white #FFFFFF or transparent PNG exports.',
    defaultMode: 'bg-remove',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'solid', color: '#FFFFFF' },
    aspectRatioLabel: '1:1 Marketplace',
    sampleIds: ['sneaker', 'ceramic'],
    specs: [
      { label: 'Cutout mode', value: 'Product & object isolation' },
      { label: 'Backdrop', value: '#FFFFFF Pure white or transparent' },
      { label: 'Marketplaces', value: 'Amazon, Shopify, Flipkart, Meesho' },
      { label: 'Cost', value: 'Free, unlimited exports' },
    ],
    steps: [
      'Upload a product photo shot on any desk, floor, or table.',
      'MyDearPIX isolates sharp product edges while preserving logo and material detail.',
      'Export on pure white (#FFFFFF) for Amazon/Flipkart main images or transparent PNG for banners.',
    ],
    faqs: [
      {
        q: 'Does it work on shoes, electronics, and packaging?',
        a: 'Yes. Product mode is tuned for crisp object boundaries rather than just human portraits.',
      },
    ],
  },
  {
    slug: 'magic-object-eraser',
    title: 'Magic Object & Photobomber Eraser — Free & Private',
    h1: 'Paint over unwanted objects and erase them cleanly.',
    subtitle:
      'Remove photobombers, power lines, watermarks, or distracting signs locally in your browser without blurring the rest of your photo.',
    description:
      'Free browser-based magic object eraser. Remove people, text, and blemishes privately on your device with zero uploads.',
    defaultMode: 'eraser',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'transparent' },
    sampleIds: ['beach', 'street'],
    specs: [
      { label: 'Processing', value: 'On-device (zero uploads)' },
      { label: 'Resolution', value: 'Preserves original full-size pixels' },
      { label: 'Controls', value: 'Brush size, undo, mobile touch' },
    ],
    steps: [
      'Open any photo with an unwanted person, sign, or blemish.',
      'Paint over the unwanted object with a slight margin around its edges.',
      'Click Erase Selected Area to synthesize the background seamlessly.',
    ],
    faqs: [
      {
        q: 'Does erasing an object reduce the sharpness of the rest of my photo?',
        a: 'No. MyDearPIX crops only the masked region for the neural network and blends the inpainted patch back onto your full-resolution original.',
      },
    ],
  },
  {
    slug: 'image-upscaler',
    title: 'Smart AI Image Upscaler & Unblurrer (2x / 4x Tiled)',
    h1: 'Sharpen and upscale blurry photos without crashes.',
    subtitle:
      'Enhance compressed WhatsApp forwards, vintage scans, and low-res portraits using memory-safe tiled upscaling in your browser.',
    description:
      'Free tiled AI image upscaler in browser. Turn low-resolution photos into sharp 2x and 4x HD exports locally without watermarks.',
    defaultMode: 'upscale',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'transparent' },
    sampleIds: ['camera', 'portrait'],
    specs: [
      { label: 'Architecture', value: 'Tile-based progressive enhancement' },
      { label: 'Mobile Guardrail', value: '128×128 overlapping tiles (no OOM crash)' },
      { label: 'Comparison', value: 'Interactive Before/After Split Slider' },
    ],
    steps: [
      'Upload a blurry, pixelated, or compressed image.',
      'Choose 2x HD (recommended for mobile speed) or 4x Ultra.',
      'Inspect crisp edges with the split slider and download.',
    ],
    faqs: [
      {
        q: 'Why does MyDearPIX use tile-based upscaling?',
        a: 'Processing a large image in one pass crashes mobile browser tabs. Slicing into overlapping tiles keeps memory bounded and seams invisible.',
      },
    ],
  },
  {
    slug: 'blur-photo-background',
    title: 'Blur Photo Background (DSLR Bokeh Portrait Effect)',
    h1: 'Add natural DSLR background blur to any portrait.',
    subtitle:
      'Keep your subject razor-sharp while softening busy rooms or street backgrounds—processed 100% on-device.',
    description:
      'Free online DSLR background blur tool. Isolate your subject locally and control gaussian bokeh blur intensity without uploading photos.',
    defaultMode: 'bg-remove',
    defaultModel: 'modnet',
    defaultBackdrop: { type: 'blur', radiusPx: 14 },
    sampleIds: ['editorialPortrait', 'portrait'],
    specs: [
      { label: 'Mode', value: 'Portrait subject isolation' },
      { label: 'Blur range', value: '0px – 28px adjustable bokeh' },
      { label: 'Edge quality', value: 'Adjustable edge feathering' },
    ],
    steps: [
      'Upload any portrait or subject photo.',
      'Adjust the Background Blur slider to match a shallow f/1.8 lens look.',
      'Download your finished portrait in high resolution.',
    ],
    faqs: [
      {
        q: 'Can I switch from blurred background to pure white or transparent?',
        a: 'Yes. Every backdrop control stays live in the same studio bar so you can toggle between Blur, Solid Color, and Transparent anytime.',
      },
    ],
  },
  {
    slug: 'signature-background-remover',
    title: 'Signature Background Remover (Transparent PNG for Forms & PDFs)',
    h1: 'Turn a paper signature photo into a crisp transparent PNG.',
    subtitle:
      'Shoot your signature on plain paper with your phone, strip the paper background cleanly, and sign government or bank PDFs in seconds.',
    description:
      'Remove paper background from handwritten signatures locally in your browser. Export crisp transparent PNGs for SSC, UPSC, PAN, and PDF signing.',
    defaultMode: 'bg-remove',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'transparent' },
    targetMaxKb: 50,
    sampleIds: ['signature'],
    specs: [
      { label: 'Ideal Input', value: 'Black/Blue ink on white paper' },
      { label: 'Output', value: 'Transparent PNG or <50KB JPG' },
      { label: 'Use Cases', value: 'PAN, SSC, UPSC, Contracts, PDFs' },
    ],
    steps: [
      'Take a clear photo of your handwritten signature on white paper.',
      'Run background removal or high-contrast ink isolation.',
      'Download as a transparent PNG for PDFs or compressed JPG for exam portals.',
    ],
    faqs: [
      {
        q: 'Why should I never upload my handwritten signature to random servers?',
        a: 'Your signature is sensitive identity data. MyDearPIX isolates the ink completely inside your own browser without storing or transmitting it.',
      },
    ],
  },
  {
    slug: 'compress-photo-under-100kb',
    title: 'Compress Photo Under 100KB / 200KB (Exact Size Target)',
    h1: 'Hit exact KB limits for online application forms.',
    subtitle:
      'Automatically dial in JPEG/WebP compression to fit strict 50KB, 100KB, or 200KB government and university portal limits.',
    description:
      'Free exact-KB image compressor running locally in your browser. Compress passport photos and documents under 50KB, 100KB, or 200KB.',
    defaultMode: 'compress',
    defaultModel: 'modnet',
    defaultBackdrop: { type: 'solid', color: '#FFFFFF' },
    targetMaxKb: 100,
    sampleIds: ['portrait', 'signature'],
    specs: [
      { label: 'Targets', value: '20KB, 50KB, 100KB, 200KB, Custom' },
      { label: 'Method', value: 'Client-side binary quality search' },
      { label: 'Speed', value: 'Instant (<100ms, no AI weight needed)' },
    ],
    steps: [
      'Drop any large phone photo or scanned document.',
      'Pick your portal limit (e.g., 50KB or 100KB) or drag the quality slider.',
      'See the exact byte size update live before downloading.',
    ],
    faqs: [
      {
        q: 'Does compression require downloading an AI model?',
        a: 'No. Exact-KB compression uses native browser Canvas encoding and completes in under 100 milliseconds.',
      },
    ],
  },
  {
    slug: 'us-visa-passport-photo',
    title: 'US Passport & Visa Photo Maker (2×2 Inch, Pure White Backdrop)',
    h1: 'Create 2×2 inch US passport & visa photos locally.',
    subtitle:
      'Replace busy walls with a compliant pure white #FFFFFF background and export digital JPGs or a 4×6 print sheet without uploading your ID.',
    description:
      'Free 2×2 inch US passport and DS-160 visa photo maker running locally in your browser. Pure white backdrop, zero server uploads, printable 4×6 sheet.',
    defaultMode: 'bg-remove',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'solid', color: '#FFFFFF' },
    aspectRatioLabel: '2×2 in (1:1)',
    targetMaxKb: 240,
    enablePrintSheet: true,
    sampleIds: ['portrait', 'editorialPortrait'],
    specs: [
      { label: 'US Standard', value: '2 × 2 inches (600×600px minimum)' },
      { label: 'Background', value: 'Plain Pure White (#FFFFFF)' },
      { label: 'Portal Cap', value: '240 KB max JPG for DS-160' },
      { label: 'Print Sheet', value: '4×6 inch @ 300 DPI (6 copies)' },
    ],
    steps: [
      'Take a front-facing photo in even daylight with neutral expression.',
      'MyDearPIX removes background clutter and sets a pure #FFFFFF backdrop.',
      'Download a <240KB JPG for DS-160 or export the 4×6 print sheet.',
    ],
    faqs: [
      {
        q: 'Does DS-160 accept photos under 240 KB?',
        a: 'Yes. Choosing JPG export automatically optimizes the file below 240 KB while keeping crisp facial detail.',
      },
    ],
  },
  {
    slug: 'profile-picture-maker',
    title: 'Clean Profile Picture & LinkedIn Headshot Backdrop Maker',
    h1: 'Turn any casual portrait into a clean studio headshot.',
    subtitle:
      'Strip messy room or office clutter and replace it with archival studio paper, pure white, or subtle DSLR bokeh for LinkedIn and WhatsApp.',
    description:
      'Free local profile picture background editor. Replace messy backgrounds with studio paper, solid colors, or natural bokeh without watermarks.',
    defaultMode: 'bg-remove',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'solid', color: '#F6F4EF' },
    aspectRatioLabel: '1:1 Avatar',
    sampleIds: ['editorialPortrait', 'portrait'],
    specs: [
      { label: 'Recommended', value: 'LinkedIn, GitHub, X, WhatsApp' },
      { label: 'Default Backdrop', value: 'Warm Studio Paper (#F6F4EF)' },
      { label: 'Options', value: 'Solid Studio, DSLR Blur, Transparent' },
    ],
    steps: [
      'Upload any well-lit chest-up selfie or camera portrait.',
      'Pick Warm Studio Paper, Pure White, or DSLR Blur in the Backdrop Studio.',
      'Download full resolution with zero watermarks.',
    ],
    faqs: [
      {
        q: 'Can I preview a custom brand color behind my headshot?',
        a: 'Yes. Click the Custom color picker in the Backdrop Studio to match your company or portfolio accent color.',
      },
    ],
  },
  {
    slug: 'white-background-photo',
    title: 'Add Pure White Background to Photo (#FFFFFF Online Free)',
    h1: 'Put any person or product on a pure #FFFFFF background.',
    subtitle:
      'Instant one-click #FFFFFF studio backdrop for marketplace listings, passports, and catalog sheets—100% processed inside your browser.',
    description:
      'Free tool to change any photo background to pure white (#FFFFFF) locally in browser. Ideal for Amazon, Shopify, and official documents.',
    defaultMode: 'bg-remove',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'solid', color: '#FFFFFF' },
    aspectRatioLabel: '#FFFFFF Studio',
    sampleIds: ['sneaker', 'ceramic', 'portrait'],
    specs: [
      { label: 'Hex fill', value: 'Exact #FFFFFF (RGB 255, 255, 255)' },
      { label: 'Cutout modes', value: 'Product & portrait' },
      { label: 'Edge control', value: '0–6px adjustable feather' },
    ],
    steps: [
      'Upload a product, logo, or portrait photo.',
      'MyDearPIX isolates the foreground and fills pure #FFFFFF behind it.',
      'Adjust Edge Feather if needed and export crisp JPG or PNG.',
    ],
    faqs: [
      {
        q: 'Is the background true #FFFFFF (255, 255, 255)?',
        a: 'Yes. Solid White renders exact RGB(255, 255, 255) pixels so marketplace automated checks pass cleanly.',
      },
    ],
  },
  {
    slug: 'remove-text-from-image',
    title: 'Remove Text, Timestamps & Captions from Photos — Free',
    h1: 'Erase unwanted text, dates, and signs from any photo.',
    subtitle:
      'Brush over camera date stamps, street signs, or distracting overlays to rebuild the clean surface behind them privately.',
    description:
      'Free browser-based text and timestamp remover. Paint over unwanted text and download full-resolution clean images.',
    defaultMode: 'eraser',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'transparent' },
    aspectRatioLabel: 'Object Eraser',
    sampleIds: ['street', 'beach'],
    specs: [
      { label: 'Processing', value: 'On-device (zero uploads)' },
      { label: 'Sharpness', value: 'Surrounding pixels stay untouched' },
      { label: 'Undo', value: 'Step-by-step erase history' },
    ],
    steps: [
      'Load your image and adjust Brush Size to slightly cover the text height.',
      'Paint smoothly over the text or date stamp.',
      'Click Erase Painted Area to fill in the background naturally.',
    ],
    faqs: [
      {
        q: 'What if a single pass leaves a faint shadow?',
        a: 'Paint a slightly wider margin over the remaining shadow and run Erase Painted Area a second time—each pass stacks cleanly.',
      },
    ],
  },
  {
    slug: 'unblur-whatsapp-photo',
    title: 'Unblur & Sharpen WhatsApp Forward Photos (2× / 4× Local Enhancer)',
    h1: 'Restore crisp edges to compressed WhatsApp & social photos.',
    subtitle:
      'Re-sample low-resolution forwarded images in memory-safe overlapping tiles with adaptive edge sharpening—zero uploads, zero tab crashes.',
    description:
      'Free browser image enhancer for blurry WhatsApp and compressed social media photos. Upscale 2x or 4x locally with split preview.',
    defaultMode: 'upscale',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'transparent' },
    aspectRatioLabel: '2× / 4× Tiled',
    sampleIds: ['camera', 'portrait'],
    specs: [
      { label: 'Scale Options', value: '2× HD & 4× Ultra' },
      { label: 'Tile Safety', value: '128×128 mobile tiles (zero OOM)' },
      { label: 'Sharpening', value: 'Adaptive unsharp contour pass' },
    ],
    steps: [
      'Drop any compressed photo saved from WhatsApp, Instagram, or Telegram.',
      'Click Run 2× HD for fast clarity or Run 4× Ultra for prints.',
      'Drag the red comparison handle to inspect sharpness before downloading.',
    ],
    faqs: [
      {
        q: 'Why does MyDearPIX limit mobile 4× output dimensions?',
        a: 'Mobile browsers kill tabs if a canvas exceeds device RAM limits. MyDearPIX caps output safely so your phone never crashes mid-edit.',
      },
    ],
  },
  {
    slug: 'photo-to-transparent-png',
    title: 'Photo to Transparent PNG Converter (Full-HD Alpha Export)',
    h1: 'Convert any JPG or WebP photo into a transparent PNG.',
    subtitle:
      'Extract crisp RGBA alpha channels locally for Figma, Canva, slides, and design mockups—unlimited full-resolution downloads.',
    description:
      'Convert photos to transparent PNGs locally in your browser. Unlimited Full-HD RGBA exports with zero watermarks or sign-ups.',
    defaultMode: 'bg-remove',
    defaultModel: 'isnet',
    defaultBackdrop: { type: 'transparent' },
    aspectRatioLabel: 'RGBA PNG',
    sampleIds: ['sneaker', 'ceramic', 'signature'],
    specs: [
      { label: 'Output Format', value: '32-bit Lossless RGBA PNG' },
      { label: 'Alpha Control', value: 'Adjustable Edge Feathering (0–6px)' },
      { label: 'Limits', value: 'Unlimited exports, zero watermarks' },
    ],
    steps: [
      'Drop or paste any JPG, PNG, or WebP photo.',
      'Switch between Product and Portrait cutout modes if needed.',
      'Export immediately as a lossless transparent PNG.',
    ],
    faqs: [
      {
        q: 'Will my transparent PNG keep the original resolution?',
        a: 'Yes, up to your device’s safe canvas limit (up to 8192px on desktop and 4096px on mobile).',
      },
    ],
  },
];

export function getToolBySlug(slug: string): ToolPresetConfig | undefined {
  return TOOLS_REGISTRY.find((t) => t.slug === slug);
}

const FEATURED_SLUGS = new Set([
  'background-remover',
  'magic-object-eraser',
  'image-upscaler',
  'indian-passport-photo-maker',
  'ecommerce-product-cutout',
  'compress-photo-under-100kb',
]);

const FORMS_SLUGS = new Set([
  'indian-passport-photo-maker',
  'us-visa-passport-photo',
  'signature-background-remover',
  'compress-photo-under-100kb',
]);

export function getToolCategory(tool: ToolPresetConfig): ToolCategory {
  if (FORMS_SLUGS.has(tool.slug)) return 'forms';
  if (tool.defaultMode === 'eraser' || tool.defaultMode === 'upscale') {
    return 'cleanup';
  }
  return 'backgrounds';
}

export function isFeaturedTool(tool: ToolPresetConfig): boolean {
  return FEATURED_SLUGS.has(tool.slug);
}
