import { Globe, Shield, Wifi } from 'lucide-react';

export const CURRENCIES = ['IDR', 'USD', 'EUR', 'JPY', 'SGD'] as const;

export const SERVICES = [
  {
    icon: Wifi,
    title: 'Instant 5G eSIM QR',
    description:
      'Receive your activation code right after payment. Scan once before boarding and get online the moment you land.',
  },
  {
    icon: Globe,
    title: 'Pocket WiFi for Groups',
    description:
      'Traveling with family or laptops? Share unlimited high-speed WiFi across up to 5 devices on a single daily rate.',
  },
  {
    icon: Shield,
    title: 'Transparent Daily Rates',
    description:
      'Pay in your preferred currency with zero roaming bill shock, no SIM tray swapping, and 24/7 WhatsApp support.',
  },
];

export const FEATURES = [
  'Activate your eSIM in 2 minutes',
  'Keep your primary WhatsApp number',
  'Connect up to 5 devices on Pocket WiFi',
  '24/7 traveler support on WhatsApp',
  'No hidden roaming fees or contracts',
  'Airport counter pickup or instant QR',
];

export const TESTIMONIALS_ROW_1 = [
  {
    name: 'Nadia Pratama',
    role: 'Tokyo & Kyoto Trip',
    content: 'Scanned the eSIM QR before boarding at CGK. Connected to SoftBank 5G the second we landed at Haneda.',
    avatar: '/images/destination-japan.webp',
  },
  {
    name: 'Reza Mahendra',
    role: 'Europe 14-Day Rail Tour',
    content: 'One Pocket WiFi router kept two laptops and three phones online across France, Switzerland, and Italy.',
    avatar: '/images/destination-europe.webp',
  },
  {
    name: 'Clara Wijaya',
    role: 'Singapore Business Sprint',
    content: 'Transparent daily pricing in IDR and SGD with instant QR delivery right after checkout.',
    avatar: '/images/destination-singapore.webp',
  },
];

export const TESTIMONIALS_ROW_2 = [
  {
    name: 'Dimas Santoso',
    role: 'Seoul Autumn Holiday',
    content: 'Low-latency 5G made Naver Map and KakaoT effortless from Incheon to Busan.',
    avatar: '/images/destination-korea.webp',
  },
  {
    name: 'Ayu Lestari',
    role: 'US West Coast Roadtrip',
    content: 'The Pocket WiFi battery lasted all day on Highway 1 and switched carriers automatically.',
    avatar: '/images/destination-usa.webp',
  },
  {
    name: 'Hendra Kusuma',
    role: 'Frequent Flyer',
    content: 'No physical SIM swap and zero roaming bill shock. My activation code was ready in seconds.',
    avatar: '/images/destination-thailand.webp',
  },
];

export const FAQS = [
  {
    question: 'Should I choose a Travel eSIM or a Pocket WiFi router?',
    answer:
      'Choose an eSIM if you travel solo or as a couple with an eSIM-compatible phone and want instant digital setup with zero hardware to carry. Choose a Pocket WiFi router if you travel with family, multiple phones, tablets, or laptops and want to split one daily rate across up to 5 devices.',
  },
  {
    question: 'When and how do I install my Travel eSIM?',
    answer:
      'Right after you complete payment, your eSIM activation code is generated automatically on your order confirmation page. Install it on your phone while connected to home or airport WiFi before departure, then turn on Data Roaming for the RoamFi line when you land.',
  },
  {
    question: 'Will my primary WhatsApp number still work abroad?',
    answer:
      'Yes. Your WhatsApp, iMessage, and banking apps stay linked to your original phone number while your phone uses RoamFi for high-speed mobile data.',
  },
  {
    question: 'How do I pick up and return the Pocket WiFi router?',
    answer:
      'Upon payment confirmation, you receive a pickup reservation code for our airport counter (Soekarno-Hatta Terminal 3, Juanda, or Ngurah Rai) or same-day courier delivery. Return the pouch at the arrival counter when you fly home.',
  },
  {
    question: 'Can I use hotspot and tethering with RoamFi eSIM plans?',
    answer:
      'Yes, personal hotspot and tethering are enabled on all RoamFi eSIM and Pocket WiFi plans at no extra charge.',
  },
];
