import { PrismaClient, PlanType, ContentStatus, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@roamfi.id' },
    update: {},
    create: {
      email: 'admin@roamfi.id',
      name: 'RoamFi Admin',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  const plans = [
    {
      slug: 'japan-unlimited-5g-esim',
      name: 'Japan Unlimited 5G eSIM',
      type: PlanType.ESIM,
      countryCode: 'JP',
      destination: 'Japan',
      dataQuota: 'Unlimited 5G (FUP 3GB/day)',
      speedSpec: '5G / LTE via SoftBank & KDDI',
      pricePerDayIdr: 45000,
      minDays: 3,
      maxDays: 30,
      description:
        'Instant QR activation for Tokyo, Osaka, Kyoto, and Hokkaido. Zero physical SIM swap required.',
      features: [
        'Instant QR delivery after payment',
        'Tethering and hotspot enabled',
        'Dual-network auto-switching',
        '24/7 WhatsApp traveler support',
      ],
      isFeatured: true,
    },
    {
      slug: 'europe-multi-country-pocket-wifi',
      name: 'Europe 35-Country Pocket WiFi',
      type: PlanType.POCKET_WIFI,
      countryCode: 'FR',
      destination: 'Europe (35 Countries)',
      dataQuota: 'Unlimited 4G LTE',
      speedSpec: '4G LTE up to 150 Mbps',
      pricePerDayIdr: 89000,
      minDays: 5,
      maxDays: 45,
      description:
        'Share high-speed WiFi across up to 5 devices throughout France, Italy, Switzerland, Germany, and 31 other European countries.',
      features: [
        'Connects up to 5 devices simultaneously',
        '14-hour battery life + USB-C power bank',
        'Airport pickup at CGK / SUB / DPS',
        'Free courier delivery in Jabodetabek',
      ],
      isFeatured: true,
    },
    {
      slug: 'singapore-malaysia-express-esim',
      name: 'Singapore & Malaysia Express eSIM',
      type: PlanType.ESIM,
      countryCode: 'SG',
      destination: 'Singapore & Malaysia',
      dataQuota: 'Unlimited 5G',
      speedSpec: '5G via Singtel & Maxis',
      pricePerDayIdr: 32000,
      minDays: 1,
      maxDays: 15,
      description:
        'Cross-border connectivity built for weekend getaways and business trips between Singapore and Malaysia.',
      features: [
        'Zero roaming surcharges across border',
        'Instant eSIM QR code provisioning',
        'Supports iOS & Android eSIM devices',
      ],
      isFeatured: true,
    },
    {
      slug: 'usa-coast-to-coast-pocket-wifi',
      name: 'USA Coast-to-Coast Pocket WiFi',
      type: PlanType.POCKET_WIFI,
      countryCode: 'US',
      destination: 'United States',
      dataQuota: 'Unlimited 5G/4G',
      speedSpec: '5G / 4G LTE via T-Mobile & AT&T',
      pricePerDayIdr: 95000,
      minDays: 5,
      maxDays: 30,
      description:
        'Reliable pocket WiFi router with carrier aggregation for road trips, conferences, and family travel across all 50 states.',
      features: [
        'Connect up to 5 devices at once',
        'Airport counter pickup or hotel delivery',
        'Encrypted WPA3 personal hotspot',
      ],
      isFeatured: false,
    },
    {
      slug: 'south-korea-seoul-5g-esim',
      name: 'South Korea 5G Unlimited eSIM',
      type: PlanType.ESIM,
      countryCode: 'KR',
      destination: 'South Korea',
      dataQuota: 'Unlimited 5G',
      speedSpec: '5G via SK Telecom',
      pricePerDayIdr: 42000,
      minDays: 2,
      maxDays: 30,
      description:
        'Low-latency 5G eSIM ideal for Naver Map, KakaoT, and streaming across Seoul, Busan, and Jeju.',
      features: [
        'Native SK Telecom local IP routing',
        'Instant activation at Incheon Airport',
        'Hotspot sharing supported',
      ],
      isFeatured: false,
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
  }

  const existingBanners = await prisma.cmsBanner.count();
  if (existingBanners === 0) {
    await prisma.cmsBanner.create({
      data: {
        title: 'Stay connected anywhere you roam',
        subtitle:
          'Instant 5G travel eSIMs and multi-device Pocket WiFi routers with transparent daily rates and automated fulfillment.',
        ctaLabel: 'Browse Travel Plans',
        ctaHref: '#pricing',
        badgeText: 'Instant eSIM QR & Airport Pickup',
        sortOrder: 1,
        isActive: true,
      },
    });
  }

  const articles = [
    {
      slug: 'esim-vs-pocket-wifi-which-fits-your-trip',
      title: 'eSIM vs Pocket WiFi: Which One Fits Your Next Trip?',
      excerpt:
        'Compare setup speed, battery impact, and group cost before choosing between an eSIM profile and a portable router.',
      body: `Choosing between an eSIM and a Pocket WiFi comes down to group size and device compatibility.\n\nIf you travel solo or as a couple with eSIM-capable phones, an eSIM eliminates hardware pickup and starts working the moment your plane lands.\n\nIf you travel with family, laptops, and tablets, a Pocket WiFi splits one daily rate across up to five devices while keeping your phone battery cool.`,
      category: 'Buying Guide',
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date(),
    },
    {
      slug: 'how-to-install-roamfi-esim-before-boarding',
      title: 'How to Install Your Travel eSIM Before Boarding',
      excerpt:
        'A 3-minute pre-flight checklist so your data connects automatically when you touch down.',
      body: `1. Complete your RoamFi checkout and receive your LPA activation code automatically via our fulfillment workflow.\n2. Open Settings > Cellular > Add eSIM on iOS or SIM Manager on Android while still on home WiFi.\n3. Label the line "RoamFi Travel" and keep Data Roaming turned on for that line only.\n4. Switch Mobile Data to RoamFi upon arrival.`,
      category: 'Setup Guide',
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date(),
    },
  ];

  for (const article of articles) {
    await prisma.cmsArticle.upsert({
      where: { slug: article.slug },
      update: article,
      create: article,
    });
  }

  console.log('Seed completed: admin@roamfi.id / admin123, plans, banner, and CMS articles ready.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
