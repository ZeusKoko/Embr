import type { SoftwareMeta } from '../types/embr';

/**
 * Extensible software registry.
 * Future programs (Illustrator, Premiere Pro, Figma) can be appended here
 * alongside their plans and skills without rewriting UI components.
 */
export const SOFTWARE_CATALOG: SoftwareMeta[] = [
  {
    id: 'photoshop',
    name: 'Adobe Photoshop',
    shortName: 'Photoshop',
    tagline: 'Compositing, masks, color & type',
    description:
      'Build clean layer discipline, non-destructive masking, poster typography, blending modes, and retouching fundamentals for motion assets.',
    badgeCode: 'Ps',
  },
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    shortName: 'After Effects',
    tagline: 'Keyframes, easing, shapes & rigs',
    description:
      'Master timing with the Graph Editor, shape layer animation, text animators, parenting, and essential expressions for studio-ready motion.',
    badgeCode: 'Ae',
  },
];

export function getSoftwareMeta(id: string): SoftwareMeta | undefined {
  return SOFTWARE_CATALOG.find((item) => item.id === id);
}
