import type { Destination } from '../types';

export const destinations: Destination[] = [
  {
    id: 'tokyo',
    name: 'Tokyo',
    nameJa: '東京',
    region: 'Kanto',
    description:
      'A dazzling metropolis where ancient shrines stand beside neon-lit skyscrapers. Tokyo offers world-class cuisine, fashion-forward neighborhoods, and seamless transportation that makes every corner of the city accessible.',
    highlights: ['Shibuya Crossing', 'Senso-ji Temple', 'Tsukiji Market', 'Shinjuku Gyoen', 'Akihabara'],
    lat: 35.6762,
    lon: 139.6503,
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    nameJa: '京都',
    region: 'Kansai',
    description:
      'Japan\'s cultural heart, with over 1,600 Buddhist temples, 400 Shinto shrines, and 17 UNESCO World Heritage Sites. Geisha traditions, bamboo groves, and matcha tea culture thrive in this timeless city.',
    highlights: ['Fushimi Inari', 'Arashiyama Bamboo', 'Kinkaku-ji', 'Gion District', 'Philosopher\'s Path'],
    lat: 35.0116,
    lon: 135.7681,
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80',
  },
  {
    id: 'osaka',
    name: 'Osaka',
    nameJa: '大阪',
    region: 'Kansai',
    description:
      'Japan\'s kitchen and comedy capital. Osaka\'s street food scene is legendary—takoyaki, okonomiyaki, kushikatsu—and its people are famously warm and direct. A city that eats, laughs, and lives with gusto.',
    highlights: ['Dotonbori', 'Osaka Castle', 'Kuromon Market', 'Shinsekai', 'Universal Studios Japan'],
    lat: 34.6937,
    lon: 135.5023,
    imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?w=800&q=80',
  },
  {
    id: 'haru-no-shijuso',
    name: 'Haru no Shijuso',
    nameJa: '春の四重奏',
    region: 'Chubu (Toyama)',
    description:
      'Hidden in the Toyama highlands, this secret valley blooms with four flowers simultaneously in spring—cherry blossoms, yellow rapeseed, white tulips, and red poppies—creating a breathtaking natural tapestry.',
    highlights: ['Spring Four Seasons', 'Tulip Festival', 'Toyama Bay Seafood', 'Rural Villages', 'Mountain Views'],
    lat: 36.9402357,
    lon: 137.5380884,
    imageUrl: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=800&q=80',
  },
  {
    id: 'fujikawaguchiko',
    name: 'Fujikawaguchiko',
    nameJa: '富士河口湖',
    region: 'Chubu',
    description:
      'Nestled at the foot of Mt. Fuji along the Fuji Five Lakes, this resort town offers the most iconic views of Japan\'s sacred peak reflected in crystal-clear lake waters, surrounded by cherry blossoms in spring.',
    highlights: ['Mt. Fuji Views', 'Lake Kawaguchi', 'Chureito Pagoda', 'Fuji Safari Park', 'Hot Springs'],
    lat: 35.4986,
    lon: 138.7655,
    imageUrl: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=800&q=80',
  },
];
