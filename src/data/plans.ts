import type { PracticeBlock, WeeklyProject } from '../types/embr';

export const PRACTICE_BLOCKS: PracticeBlock[] = [
  // ================= PHOTOSHOP: 6 THREE-DAY BLOCKS =================
  {
    id: 'ps-block-1',
    softwareId: 'photoshop',
    order: 1,
    level: 'Beginner',
    theme: 'Layers & Clean Cutouts',
    summary: 'Build studio-ready PSD organization and isolate subjects without touching the Eraser tool.',
    tasks: [
      {
        id: 'ps-1-1',
        blockId: 'ps-block-1',
        softwareId: 'photoshop',
        title: 'Prep a 6-Layer Animation Asset PSD',
        instruction:
          'Open a 1080×1080 canvas in Photoshop, import 3 separate elements (background, subject, accent graphic), convert the subject to a Smart Object, and organize everything into color-coded, named layer groups ready for After Effects.',
        estimatedMinutes: 25,
        skillIds: ['ps-layers'],
        resourceIds: ['ps-vid-layers', 'ps-art-layers'],
      },
      {
        id: 'ps-1-2',
        blockId: 'ps-block-1',
        softwareId: 'photoshop',
        title: 'Clean Subject Cutout with Select & Mask',
        instruction:
          'Pick a photo with hair or fur against a busy backdrop. Run Object Selection, open Select & Mask, use the Refine Edge brush around soft edges, and output to a Layer Mask on a solid contrasting backdrop.',
        estimatedMinutes: 30,
        skillIds: ['ps-selections', 'ps-masks'],
        resourceIds: ['ps-vid-selections', 'ps-art-selections'],
      },
      {
        id: 'ps-1-3',
        blockId: 'ps-block-1',
        softwareId: 'photoshop',
        title: 'Recreate a Minimal Poster Using Only Layer Masks',
        instruction:
          'Combine two photos and a bold geometric shape into a 4:5 poster using zero eraser strokes—use soft black/white brushes and linear gradients on layer masks to blend the transition cleanly.',
        estimatedMinutes: 35,
        skillIds: ['ps-layers', 'ps-masks'],
        resourceIds: ['ps-vid-masks', 'ps-art-masks'],
      },
    ],
  },
  {
    id: 'ps-block-2',
    softwareId: 'photoshop',
    order: 2,
    level: 'Beginner',
    theme: 'Masks & Composite Edges',
    summary: 'Master clipping masks, hard/soft mask edges, and clean silhouette framing.',
    tasks: [
      {
        id: 'ps-2-1',
        blockId: 'ps-block-2',
        softwareId: 'photoshop',
        title: 'Double-Exposure Silhouette Study',
        instruction:
          'Cut out a side-profile portrait with the Pen or Quick Selection tool, then clip a landscape texture inside the silhouette and paint subtle reveal strokes on a secondary mask.',
        estimatedMinutes: 35,
        skillIds: ['ps-selections', 'ps-masks'],
        resourceIds: ['ps-vid-masks', 'ps-art-masks'],
      },
      {
        id: 'ps-2-2',
        blockId: 'ps-block-2',
        softwareId: 'photoshop',
        title: 'Split-Frame Motion Card for Instagram',
        instruction:
          'Create a 1080×1350 layout with three clipped image panels separated by crisp gutters. Practice Alt/Option-clicking between layers to swap images non-destructively.',
        estimatedMinutes: 25,
        skillIds: ['ps-layers', 'ps-masks'],
        resourceIds: ['ps-vid-layers', 'ps-art-masks'],
      },
    ],
  },
  {
    id: 'ps-block-3',
    softwareId: 'photoshop',
    order: 3,
    level: 'Beginner',
    theme: 'Adjustment Layers & Color Match',
    summary: 'Unify mismatched photos using clipped Curves, Hue/Saturation, and Gradient Maps.',
    tasks: [
      {
        id: 'ps-3-1',
        blockId: 'ps-block-3',
        softwareId: 'photoshop',
        title: 'Match a Cutout Subject to a Sunset Scene',
        instruction:
          'Place a daylight cutout onto a warm dusk background. Clip a Curves layer and a Color Balance layer strictly to the subject so shadows and highlights match the environment.',
        estimatedMinutes: 30,
        skillIds: ['ps-adjustments', 'ps-masks'],
        resourceIds: ['ps-vid-adjustments', 'ps-art-adjustments'],
      },
      {
        id: 'ps-3-2',
        blockId: 'ps-block-3',
        softwareId: 'photoshop',
        title: 'Duotone Gradient Map Exploration',
        instruction:
          'Take a monochrome or low-contrast photo, add a Black & White adjustment followed by a Gradient Map using deep shadow and bright highlight stops, and save two distinct colorways.',
        estimatedMinutes: 25,
        skillIds: ['ps-adjustments'],
        resourceIds: ['ps-vid-adjustments', 'ps-art-adjustments'],
      },
      {
        id: 'ps-3-3',
        blockId: 'ps-block-3',
        softwareId: 'photoshop',
        title: 'Selective Color Spotlight with Mask Invert',
        instruction:
          'Add a Hue/Saturation layer reducing saturation to -85, invert the mask (Cmd/Ctrl+I), and paint back saturation only over your focal product or character.',
        estimatedMinutes: 20,
        skillIds: ['ps-adjustments', 'ps-masks'],
        resourceIds: ['ps-art-adjustments', 'ps-vid-masks'],
      },
    ],
  },
  {
    id: 'ps-block-4',
    softwareId: 'photoshop',
    order: 4,
    level: 'Intermediate',
    theme: 'Editorial Typography & Depth',
    summary: 'Design legible headline lockups that weave naturally around photographic subjects.',
    tasks: [
      {
        id: 'ps-4-1',
        blockId: 'ps-block-4',
        softwareId: 'photoshop',
        title: 'Type Behind Subject Magazine Cover',
        instruction:
          'Set an oversized display headline across a portrait, duplicate the subject mask, and mask portions of the letters behind the shoulder or head while keeping the title readable.',
        estimatedMinutes: 35,
        skillIds: ['ps-typography', 'ps-masks'],
        resourceIds: ['ps-art-typography', 'ps-vid-masks'],
      },
      {
        id: 'ps-4-2',
        blockId: 'ps-block-4',
        softwareId: 'photoshop',
        title: 'Kinetic Style Frame Grid (16:9)',
        instruction:
          'Design a 1920×1080 title card with a clear 3-level type hierarchy (kicker, hero title, metadata line), tight tracking on display type, and generous negative space.',
        estimatedMinutes: 30,
        skillIds: ['ps-typography', 'ps-layers'],
        resourceIds: ['ps-art-typography', 'ps-art-layers'],
      },
    ],
  },
  {
    id: 'ps-block-5',
    softwareId: 'photoshop',
    order: 5,
    level: 'Intermediate',
    theme: 'Blending Modes & Atmosphere',
    summary: 'Use Multiply, Screen, and Overlay textures to give flat graphics tactile depth.',
    tasks: [
      {
        id: 'ps-5-1',
        blockId: 'ps-block-5',
        softwareId: 'photoshop',
        title: 'Paper & Risograph Texture Composite',
        instruction:
          'Drop a scanned paper or grain texture above a vector graphic, set it to Multiply or Overlay, and tweak Blend-If sliders so texture lives in the midtones without muddying highlights.',
        estimatedMinutes: 30,
        skillIds: ['ps-blending', 'ps-layers'],
        resourceIds: ['ps-vid-blending', 'ps-art-blending'],
      },
      {
        id: 'ps-5-2',
        blockId: 'ps-block-5',
        softwareId: 'photoshop',
        title: 'Screen-Mode Rim Light & Glow Pass',
        instruction:
          'Paint a soft warm brush stroke behind a dark product shot and test Screen vs. Linear Dodge (Add) at 30–50% Fill to build realistic studio backlighting.',
        estimatedMinutes: 25,
        skillIds: ['ps-blending', 'ps-adjustments'],
        resourceIds: ['ps-vid-blending-2', 'ps-art-blending'],
      },
      {
        id: 'ps-5-3',
        blockId: 'ps-block-5',
        softwareId: 'photoshop',
        title: 'Cast Shadow & Grounding Study',
        instruction:
          'Place a floating object onto a tabletop photo. Build a two-layer contact and cast shadow using Multiply, Gaussian Blur, and a gradual mask fade.',
        estimatedMinutes: 30,
        skillIds: ['ps-blending', 'ps-masks'],
        resourceIds: ['ps-vid-blending', 'ps-art-blending'],
      },
    ],
  },
  {
    id: 'ps-block-6',
    softwareId: 'photoshop',
    order: 6,
    level: 'Intermediate',
    theme: 'Retouching & Internship Prep',
    summary: 'Clean product photography and prep multi-layer files for studio handoff.',
    tasks: [
      {
        id: 'ps-6-1',
        blockId: 'ps-block-6',
        softwareId: 'photoshop',
        title: 'Non-Destructive Product Cleanup',
        instruction:
          'Create a blank layer named "Cleanup" above a product or desk photo, set Spot Healing / Healing Brush to Sample: All Layers, and remove dust, cords, and surface scuffs cleanly.',
        estimatedMinutes: 30,
        skillIds: ['ps-retouching', 'ps-layers'],
        resourceIds: ['ps-art-retouching', 'ps-vid-layers'],
      },
      {
        id: 'ps-6-2',
        blockId: 'ps-block-6',
        softwareId: 'photoshop',
        title: 'Dodge & Burn Volume Sculpting',
        instruction:
          'Add two Curves layers (one +1 stop, one -1 stop) with black masks, then paint with a 10% flow soft white brush to gently accentuate highlights and shadows without flattening texture.',
        estimatedMinutes: 35,
        skillIds: ['ps-retouching', 'ps-adjustments'],
        resourceIds: ['ps-vid-adjustments', 'ps-art-retouching'],
      },
      {
        id: 'ps-6-3',
        blockId: 'ps-block-6',
        softwareId: 'photoshop',
        title: 'Export a Multi-State Style Frame Pack',
        instruction:
          'Combine masking, type, color grading, and grain into one polished 1920×1080 hero asset with separated foreground/midground/background groups ready to import into After Effects.',
        estimatedMinutes: 40,
        skillIds: ['ps-layers', 'ps-blending', 'ps-typography'],
        resourceIds: ['ps-art-layers', 'ps-vid-blending'],
      },
    ],
  },

  // ================= AFTER EFFECTS: 6 THREE-DAY BLOCKS =================
  {
    id: 'ae-block-1',
    softwareId: 'after-effects',
    order: 1,
    level: 'Beginner',
    theme: 'Keyframes & Easing',
    summary: 'Move past stiff linear keyframes with intentional anchor points and Easy Ease.',
    tasks: [
      {
        id: 'ae-1-1',
        blockId: 'ae-block-1',
        softwareId: 'after-effects',
        title: 'Animate a Logo Reveal with Position & Scale',
        instruction:
          'Create a 1080×1080 30fps comp. Center the anchor point of a simple logo mark, animate Position and Scale over 18 frames, apply Easy Ease (F9), and render a preview.',
        estimatedMinutes: 25,
        skillIds: ['ae-keyframes', 'ae-easing'],
        resourceIds: ['ae-vid-primer', 'ae-art-keyframes'],
      },
      {
        id: 'ae-1-2',
        blockId: 'ae-block-1',
        softwareId: 'after-effects',
        title: 'Speed Graph Snap vs. Float Comparison',
        instruction:
          'Duplicate a sliding card layer twice: keep one linear, one standard Easy Ease, and sculpt the third in the Speed Graph with steep ease-in/out handles so you can see the pacing difference.',
        estimatedMinutes: 30,
        skillIds: ['ae-easing'],
        resourceIds: ['ae-vid-easing', 'ae-art-keyframes'],
      },
      {
        id: 'ae-1-3',
        blockId: 'ae-block-1',
        softwareId: 'after-effects',
        title: 'Squash, Stretch & Overshoot Ball Bounce',
        instruction:
          'Animate a circle dropping and settling in 2 seconds. Unlink Scale X/Y at impact for subtle squash and stretch, and add a tiny 3-frame overshoot before resting.',
        estimatedMinutes: 35,
        skillIds: ['ae-keyframes', 'ae-easing'],
        resourceIds: ['ae-vid-easing', 'ae-vid-primer'],
      },
    ],
  },
  {
    id: 'ae-block-2',
    softwareId: 'after-effects',
    order: 2,
    level: 'Beginner',
    theme: 'Shape Layers & Trim Paths',
    summary: 'Build crisp vector strokes, UI icons, and rhythmic line animations natively in AE.',
    tasks: [
      {
        id: 'ae-2-1',
        blockId: 'ae-block-2',
        softwareId: 'after-effects',
        title: 'Animated Icon Badge with Trim Paths',
        instruction:
          'Draw a circular emblem and inner checkmark on Shape Layers. Add a Trim Paths animator, animate End from 0% to 100%, and offset the Start value for a sleek stroke-draw transition.',
        estimatedMinutes: 25,
        skillIds: ['ae-shapes', 'ae-easing'],
        resourceIds: ['ae-art-shapes', 'ae-vid-primer'],
      },
      {
        id: 'ae-2-2',
        blockId: 'ae-block-2',
        softwareId: 'after-effects',
        title: 'Radial Burst with Shape Repeater',
        instruction:
          'Create one small pill stroke, add a Repeater set to 10 copies rotated 36° each, and animate Position + Trim Paths outward into a 1-second celebratory accent burst.',
        estimatedMinutes: 30,
        skillIds: ['ae-shapes', 'ae-keyframes'],
        resourceIds: ['ae-art-shapes', 'ae-vid-easing'],
      },
    ],
  },
  {
    id: 'ae-block-3',
    softwareId: 'after-effects',
    order: 3,
    level: 'Beginner',
    theme: 'Kinetic Text Animation',
    summary: 'Animate crisp lower thirds and rhythmic headline reveals with Text Animators.',
    tasks: [
      {
        id: 'ae-3-1',
        blockId: 'ae-block-3',
        softwareId: 'after-effects',
        title: 'Staggered Word Entrance with Range Selector',
        instruction:
          'Add a Position + Opacity Text Animator to a 2-line title. Set Range Selector units to Words, animate Offset from -100% to 100%, and set Ramp Up shape with Ease High/Low.',
        estimatedMinutes: 30,
        skillIds: ['ae-text', 'ae-easing'],
        resourceIds: ['ae-vid-text', 'ae-art-text'],
      },
      {
        id: 'ae-3-2',
        blockId: 'ae-block-3',
        softwareId: 'after-effects',
        title: 'Clean Studio Lower-Third Graphic',
        instruction:
          'Pair an expanding shape bar with two lines of text (name + role) that stagger cleanly in 0.8s, hold for 2s, and reverse out smoothly.',
        estimatedMinutes: 35,
        skillIds: ['ae-text', 'ae-shapes'],
        resourceIds: ['ae-vid-text', 'ae-art-text'],
      },
      {
        id: 'ae-3-3',
        blockId: 'ae-block-3',
        softwareId: 'after-effects',
        title: 'Tracking & Opacity Title Whisper',
        instruction:
          'Build a minimal end-card tagline where letter Tracking eases from 25 down to 4 while Opacity fades in across characters.',
        estimatedMinutes: 20,
        skillIds: ['ae-text'],
        resourceIds: ['ae-art-text', 'ae-vid-text'],
      },
    ],
  },
  {
    id: 'ae-block-4',
    softwareId: 'after-effects',
    order: 4,
    level: 'Intermediate',
    theme: 'Masks & Track Mattes',
    summary: 'Create seamless wipe transitions and masked typography reveals without clutter.',
    tasks: [
      {
        id: 'ae-4-1',
        blockId: 'ae-block-4',
        softwareId: 'after-effects',
        title: 'Masked Baseline Headline Slide',
        instruction:
          'Use an Alpha Track Matte shape layer over a bold title so letters rise cleanly out of an invisible horizontal floor line without overlapping adjacent elements.',
        estimatedMinutes: 25,
        skillIds: ['ae-masks', 'ae-text'],
        resourceIds: ['ae-art-masks', 'ae-vid-text'],
      },
      {
        id: 'ae-4-2',
        blockId: 'ae-block-4',
        softwareId: 'after-effects',
        title: 'Geometric Transition Wipe Between 2 Scenes',
        instruction:
          'Animate a multi-shape diagonal wipe or expanding circle mask path over 16 frames to bridge Scene A and Scene B cleanly.',
        estimatedMinutes: 35,
        skillIds: ['ae-masks', 'ae-shapes', 'ae-easing'],
        resourceIds: ['ae-art-masks', 'ae-vid-easing'],
      },
    ],
  },
  {
    id: 'ae-block-5',
    softwareId: 'after-effects',
    order: 5,
    level: 'Intermediate',
    theme: 'Parenting & Null Rigs',
    summary: 'Control multi-layer assets from clean parent chains and master Null controllers.',
    tasks: [
      {
        id: 'ae-5-1',
        blockId: 'ae-block-5',
        softwareId: 'after-effects',
        title: 'Rig & Animate a 4-Part UI Card with a Null',
        instruction:
          'Import or build a card with icon, title, chart bar, and shadow. Parent them to a Master Null so the whole card tilts and scales together while inner elements animate independently.',
        estimatedMinutes: 35,
        skillIds: ['ae-parenting', 'ae-keyframes'],
        resourceIds: ['ae-vid-parenting', 'ae-art-parenting'],
      },
      {
        id: 'ae-5-2',
        blockId: 'ae-block-5',
        softwareId: 'after-effects',
        title: 'Hinged Arm or Pendulum Follow-Through',
        instruction:
          'Chain 3 shape segments (Upper -> Lower -> Tip) via parenting. Keyframe rotation on the root, then offset child rotation keyframes by 3 frames for natural follow-through.',
        estimatedMinutes: 35,
        skillIds: ['ae-parenting', 'ae-easing'],
        resourceIds: ['ae-vid-parenting', 'ae-art-parenting'],
      },
    ],
  },
  {
    id: 'ae-block-6',
    softwareId: 'after-effects',
    order: 6,
    level: 'Intermediate',
    theme: 'Expressions & Seamless Loops',
    summary: 'Automate organic drift and perfect loops with core studio expressions.',
    tasks: [
      {
        id: 'ae-6-1',
        blockId: 'ae-block-6',
        softwareId: 'after-effects',
        title: 'Seamless 4-Second Loop with loopOut()',
        instruction:
          'Animate a pulsing badge or rotating graphic over 1 second, apply loopOut("pingpong") or loopOut("cycle"), and verify there is zero jump on the loop seam.',
        estimatedMinutes: 25,
        skillIds: ['ae-expressions', 'ae-keyframes'],
        resourceIds: ['ae-vid-expressions', 'ae-art-expressions'],
      },
      {
        id: 'ae-6-2',
        blockId: 'ae-block-6',
        softwareId: 'after-effects',
        title: 'Organic Floating Elements with wiggle()',
        instruction:
          'Add subtle ambient hover to 3 background particles using wiggle(0.8, 14) on Position and tie rotation to a Slider Control so intensity can be dialed in at once.',
        estimatedMinutes: 30,
        skillIds: ['ae-expressions', 'ae-parenting'],
        resourceIds: ['ae-vid-expressions', 'ae-art-expressions'],
      },
      {
        id: 'ae-6-3',
        blockId: 'ae-block-6',
        softwareId: 'after-effects',
        title: '6-Second Motion Asset Pack Render',
        instruction:
          'Combine a rigged icon, masked kinetic title, and looping ambient expression into one 1080×1080 studio showcase piece and export an H.264 MP4 + screenshot frame.',
        estimatedMinutes: 45,
        skillIds: ['ae-parenting', 'ae-expressions', 'ae-text'],
        resourceIds: ['ae-vid-expressions', 'ae-vid-text'],
      },
    ],
  },
];

export const WEEKLY_PROJECTS: WeeklyProject[] = [
  {
    id: 'week-project-1',
    weekNumber: 1,
    softwareId: 'after-effects',
    title: '3-Second Looping Logo Ember',
    brief:
      'Design or import a simple brand mark and animate a seamless 3-second loop using Position, Scale, Easy Ease, and one Trim Paths accent stroke. Export a crisp still frame or GIF/screenshot of your comp.',
    deliverables: [
      '1080×1080 composition at 30fps',
      'Smooth Speed Graph easing with zero harsh stops',
      'Seamless loop from frame 0 to frame 90',
    ],
    bonusPoints: 120,
    badgeId: 'badge-loop-smith',
    badgeTitle: 'Loop Smith',
  },
  {
    id: 'week-project-2',
    weekNumber: 2,
    softwareId: 'photoshop',
    title: 'Event Motion Poster Key Art',
    brief:
      'Compose a high-contrast 4:5 promotional poster for a fictional film festival or synth show. Use non-destructive layer masks, one color-graded subject cutout, and bold type weaving behind the focal element.',
    deliverables: [
      'Cleanly grouped PSD with zero destructive erasures',
      'Matched color mood via clipped Curves/Color Balance',
      'Legible 3-tier typography hierarchy',
    ],
    bonusPoints: 120,
    badgeId: 'badge-poster-architect',
    badgeTitle: 'Poster Architect',
  },
];
