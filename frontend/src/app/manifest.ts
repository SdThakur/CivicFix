import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CivicFix — Maryland Public Infrastructure',
    short_name: 'CivicFix',
    description: 'Report potholes, dark streetlights and road hazards anywhere in Maryland, and follow them to repair.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fbf9f3',
    theme_color: '#ffc72c',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
