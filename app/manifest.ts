import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Almirah — personal wardrobe',
    short_name: 'Almirah',
    description: 'A private, local-first wardrobe and weekly outfit planner.',
    start_url: '/wardrobe',
    display: 'standalone',
    background_color: '#efe6d7',
    theme_color: '#efe6d7',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
