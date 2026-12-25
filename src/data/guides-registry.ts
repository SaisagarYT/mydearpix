export interface GuideArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  coverImage: string;
  relatedToolSlug: string;
  relatedToolLabel: string;
  sections: { heading: string; body: string[] }[];
}

export const GUIDES_REGISTRY: GuideArticle[] = [
  {
    slug: "indian-passport-photo-size-and-print-guide",
    title: "How to Make a 35×45mm Indian Passport Photo at Home (2026 Rules)",
    category: "ID & Passports",
    readTime: "4 min read",
    excerpt:
      "Exact dimensions, plain white background rules, lighting setup, and how to print 6 passport photos on a single ₹10 4×6 photo sheet.",
    coverImage: "/samples/portrait.jpg",
    relatedToolSlug: "indian-passport-photo-maker",
    relatedToolLabel: "Open Indian Passport Photo Maker",
    sections: [
      {
        heading: "1. Official Dimension & Backdrop Requirements",
        body: [
          "Standard Indian passport and Schengen visa applications require a 35mm × 45mm (roughly 7:9 aspect ratio) vertical photograph with your head centered and occupying 70%–80% of the frame.",
          "The background must be plain white or very light off-white with zero wall shadows, patterns, or harsh flash reflections behind your shoulders.",
        ],
      },
      {
        heading: "2. Lighting & Privacy Setup at Home",
        body: [
          "Stand about 1 meter away from a window during daylight (facing the window so light hits both cheeks evenly). Keep your shoulders straight, mouth closed, and avoid heavy glasses glare.",
          "Because passport photos are sensitive identity documents, MyDearPIX runs MODNet portrait segmentation directly inside your browser tab—zero images ever leave your phone.",
        ],
      },
      {
        heading: "3. Exporting Digital (<200KB) vs. 4×6 Print Sheet",
        body: [
          "If you are uploading to Passport Seva or an exam portal, choose JPG export to keep the file crisp and below portal KB limits. If you need physical prints, click the 4×6 Print Sheet button to tile 6 exact copies onto a single 300 DPI canvas.",
        ],
      },
    ],
  },
  {
    slug: "remove-photobombers-without-losing-resolution",
    title: "How to Erase Photobombers & Tourist Crowds Without Blurring Your Photo",
    category: "Photo Cleanup",
    readTime: "3 min read",
    excerpt:
      "Why standard 512px inpainting models soften whole images—and how crop-and-stitch preserves 100% of your original camera pixels.",
    coverImage: "/samples/erase-beach.jpg",
    relatedToolSlug: "magic-object-eraser",
    relatedToolLabel: "Open Magic Object Eraser",
    sections: [
      {
        heading: "1. Paint Slightly Outside the Object Edge",
        body: [
          "When using LaMa inpainting, always paint a small 5–10% halo around the unwanted person, shadow, or signpost. If you leave a 2-pixel rim of the object's shadow unmasked, the neural network tries to extend that shadow into the reconstructed background.",
        ],
      },
      {
        heading: "2. Why Crop-and-Stitch Keeps Full Sharpness",
        body: [
          "Passing a 12-megapixel photo straight into a 512×512 model would shrink your entire photo down to 0.25 megapixels. Instead, MyDearPIX isolates a tight context box around your brush strokes, runs LaMa locally, and blends only the repaired patch back onto your full-resolution original.",
        ],
      },
    ],
  },
  {
    slug: "ecommerce-white-background-product-photos",
    title: "Amazon, Shopify & Meesho Product Cutouts: White Background Checklist",
    category: "E-Commerce",
    readTime: "4 min read",
    excerpt:
      "How small sellers shoot products on a bedroom table and deliver pure #FFFFFF catalog photos without studio lighting.",
    coverImage: "/samples/product-sneaker.jpg",
    relatedToolSlug: "ecommerce-product-cutout",
    relatedToolLabel: "Open Product Cutout Studio",
    sections: [
      {
        heading: "1. Pure #FFFFFF vs. Light Gray Backgrounds",
        body: [
          "Most marketplaces reject main listing images shot against beige walls or wooden tables. Setting the backdrop to pure #FFFFFF ensures your product blends seamlessly into marketplace search grids.",
        ],
      },
      {
        heading: "2. Using ISNet for Crisp Product Edges",
        body: [
          "Unlike portrait-only models that soften clothing or shoe soles, ISNet is trained for general salient object segmentation—preserving sharp sneaker stitching, metallic edges, and bottle caps.",
        ],
      },
    ],
  },
  {
    slug: "signature-transparent-png-for-govt-forms",
    title: "How to Turn a Paper Signature into a Transparent PNG & Under 50KB JPG",
    category: "Forms & PDFs",
    readTime: "3 min read",
    excerpt:
      "Cleanly extract black or blue pen ink from paper photos for PAN, SSC, UPSC, and digital PDF signing without uploading your signature online.",
    coverImage: "/samples/signature-paper.jpg",
    relatedToolSlug: "signature-background-remover",
    relatedToolLabel: "Open Signature Extractor",
    sections: [
      {
        heading: "1. Shoot on Unruled White Paper",
        body: [
          "Sign with a dark gel or ballpoint pen on blank unruled A4 paper. Shoot straight down in bright shade so your phone itself doesn't cast a shadow across the ink.",
        ],
      },
      {
        heading: "2. Transparent PNG for PDFs vs. <50KB JPG for Portals",
        body: [
          "Use Transparent PNG when pasting your signature onto contracts or PDFs, and switch to Compress KB (<50KB or <20KB) for Indian exam and government upload portals.",
        ],
      },
    ],
  },
  {
    slug: "us-passport-2x2-inch-photo-guide",
    title: "US Passport & DS-160 Visa Photo Rules (2×2 Inch, 240KB & Print Guide)",
    category: "ID & Passports",
    readTime: "4 min read",
    excerpt:
      "Exact US State Department head-size framing, off-white vs pure white rules, and keeping digital DS-160 uploads under 240KB.",
    coverImage: "/samples/editorial-portrait.jpg",
    relatedToolSlug: "us-visa-passport-photo",
    relatedToolLabel: "Open US Passport Photo Maker",
    sections: [
      {
        heading: "1. Official 2×2 Inch & Pixel Dimensions",
        body: [
          "US passport and DS-160 visa applications require a strict square 1:1 photo (2×2 inches / 51×51 mm), at least 600×600 pixels digitally, with a plain white or off-white background free of shadows.",
        ],
      },
      {
        heading: "2. Hitting the 240 KB Digital Upload Cap",
        body: [
          "Modern phone cameras output 3 MB–6 MB files that online visa portals reject. Exporting as JPG in MyDearPIX's US Passport preset keeps your file crisp and comfortably under 240 KB.",
        ],
      },
    ],
  },
  {
    slug: "unblur-whatsapp-and-old-photos-without-ai-artifacts",
    title: "How to Unblur WhatsApp & Social Photos Without Fake Face Hallucinations",
    category: "Image Enhancement",
    readTime: "3 min read",
    excerpt:
      "Why generative AI upscalers invent weird eyes—and how tiled bicubic + adaptive sharpening restores clarity while staying true to the original.",
    coverImage: "/samples/upscale-camera.jpg",
    relatedToolSlug: "unblur-whatsapp-photo",
    relatedToolLabel: "Open WhatsApp Photo Unblurrer",
    sections: [
      {
        heading: "1. Understanding Messaging Compression Damage",
        body: [
          "Messaging apps shrink dimensions and apply aggressive JPEG quantization, softening fine text, hair, and product labels.",
        ],
      },
      {
        heading: "2. Memory-Safe Overlapping Tile Upscaling",
        body: [
          "Processing a high-resolution upscale in 128×128 overlapping tiles lets MyDearPIX sharpen contours cleanly inside your mobile browser without exhausting tab memory.",
        ],
      },
    ],
  },
  {
    slug: "why-client-side-webgpu-protects-id-photos",
    title: "How On-Device Photo Editing Protects Your Privacy",
    category: "Privacy & Tech",
    readTime: "4 min read",
    excerpt:
      "Understand what happens when you upload photos to cloud editors—and how modern browsers process images privately without sending files to a server.",
    coverImage: "/samples/upscale-camera.jpg",
    relatedToolSlug: "background-remover",
    relatedToolLabel: "Try Local Background Remover",
    sections: [
      {
        heading: "1. What Happens on Traditional Photo Sites",
        body: [
          "Most free-looking background removers POST your personal photos, IDs, or client products to remote GPU servers—requiring bandwidth, server storage, and paid credits to cover cloud costs.",
        ],
      },
      {
        heading: "2. How WebGPU Runs AI Inside Your Own Tab",
        body: [
          "MyDearPIX downloads open-source Apache-2.0 / MIT ONNX weights once into your browser cache, then executes inference inside an isolated Web Worker on your own GPU or WASM SIMD CPU. Zero image bytes touch the network.",
        ],
      },
    ],
  },
  {
    slug: "dslr-bokeh-blur-portrait-without-expensive-lens",
    title: "How to Add Natural DSLR Bokeh Background Blur to Any Phone Portrait",
    category: "Portraits",
    readTime: "3 min read",
    excerpt:
      "Separate your subject cleanly from messy rooms or crowded streets using adjustable gaussian bokeh and subtle edge feathering.",
    coverImage: "/samples/editorial-portrait.jpg",
    relatedToolSlug: "blur-photo-background",
    relatedToolLabel: "Open Background Blur Studio",
    sections: [
      {
        heading: "1. Why Synthetic Phone Portrait Modes Often Miss Hair",
        body: [
          "Single-camera portrait modes guess depth coarsely. Running dedicated foreground segmentation lets you dial in exact bokeh radius (2px to 28px) after the shot is taken.",
        ],
      },
      {
        heading: "2. Pairing 1px Edge Feather with Subtle Bokeh",
        body: [
          "Setting Edge Feather to 1px–1.5px blends hairline strands smoothly into a 10px–16px blurred backdrop so the edit looks optical rather than pasted.",
        ],
      },
    ],
  },
  {
    slug: "compress-images-for-ssc-upsc-pan-portals",
    title: "SSC, UPSC, GATE & PAN Card Photo Compression Guide (20KB, 50KB, 100KB)",
    category: "Forms & PDFs",
    readTime: "4 min read",
    excerpt:
      "Stop guessing JPEG percentages—use binary quality search to land right under strict 20KB, 50KB, and 100KB portal limits with maximum sharpness.",
    coverImage: "/samples/signature-paper.jpg",
    relatedToolSlug: "compress-photo-under-100kb",
    relatedToolLabel: "Open Exact-KB Compressor",
    sections: [
      {
        heading: "1. Common Indian Exam & Govt Portal Size Limits",
        body: [
          "Most Indian application portals enforce strict byte caps: typically 20KB–50KB for passport photos and 10KB–20KB for handwritten signatures, rejecting any file even 1KB over.",
        ],
      },
      {
        heading: "2. How Binary Quality Search Maximizes Sharpness",
        body: [
          "Instead of cranking quality blindly down to 30%, MyDearPIX runs an 8-step binary search across Canvas JPEG encoding to pick the highest possible quality that still fits under your chosen KB cap.",
        ],
      },
    ],
  },
  {
    slug: "remove-text-and-timestamps-from-photos",
    title: "How to Remove Date Stamps, Signs & Captions Cleanly",
    category: "Photo Cleanup",
    readTime: "3 min read",
    excerpt:
      "Practical brush sizing and multi-pass tips for erasing camera timestamps, overhead wires, and street signs cleanly.",
    coverImage: "/samples/erase-street.jpg",
    relatedToolSlug: "remove-text-from-image",
    relatedToolLabel: "Open Text & Object Eraser",
    sections: [
      {
        heading: "1. Match Brush Width to Text Height",
        body: [
          "Use a brush slightly thicker than the lettering so anti-aliased edges around characters are included in the mask.",
        ],
      },
      {
        heading: "2. Two Small Passes Beat One Giant Mask",
        body: [
          "For long captions or diagonal wires, erase in clean smaller segments so LaMa can borrow crisp nearby texture inside each 512×512 context crop.",
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES_REGISTRY.find((g) => g.slug === slug);
}
