import { PrismaClient, UserRole, BusinessCategory, PlanType, SubStatus, CreativeStatus, CreativeType, LeadSource, LeadStatus, WebsiteStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user — use env vars in production, fallback for local dev
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@growthmark.in';
  const adminPass  = process.env.ADMIN_PASSWORD ?? 'GrowthMark@2024!';
  const adminPassword = await bcrypt.hash(adminPass, 12);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'GrowthMark Admin',
      password: adminPassword,
      role: UserRole.SUPER_ADMIN,
      emailVerified: new Date(),
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Demo client
  const clientPassword = await bcrypt.hash('demo123', 12);
  const clientUser = await prisma.user.upsert({
    where: { email: 'ravi@example.com' },
    update: {},
    create: {
      email: 'ravi@example.com',
      name: 'Ravi Kumar',
      phone: '9876543210',
      password: clientPassword,
      role: UserRole.CLIENT,
      emailVerified: new Date(),
    },
  });

  const client = await prisma.client.upsert({
    where: { userId: clientUser.id },
    update: {},
    create: {
      userId: clientUser.id,
      businessName: "Ravi's Clothing Store",
      businessSlug: 'ravis-clothing',
      category: BusinessCategory.CLOTHING,
      phone: '9876543210',
      whatsappNumber: '919876543210',
      city: 'Nashik',
      state: 'Maharashtra',
      description: 'Premium ethnic and western wear for men, women and kids. Established 2010.',
      targetAudience: 'Families in Nashik aged 25-55 who value quality clothing at fair prices',
      usp: 'Widest range of ethnic wear in Nashik, same-day alteration service',
      onboardingDone: true,
      onboardingStep: 5,
      brandColors: { primary: '#7C3AED', secondary: '#F59E0B', accent: '#10B981' },
    },
  });

  // Website
  await prisma.clientWebsite.upsert({
    where: { clientId: client.id },
    update: {},
    create: {
      clientId: client.id,
      subdomain: 'ravis-clothing',
      status: WebsiteStatus.PUBLISHED,
      publishedAt: new Date(),
      content: {
        hero: { headline: "Nashik's Finest Clothing Store", subheadline: "Ethnic & Western Wear for the Whole Family" },
        about: { text: "Serving Nashik families since 2010 with quality clothing and excellent service." },
      },
    },
  });

  // Subscription
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
  await prisma.subscription.upsert({
    where: { clientId: client.id },
    update: {},
    create: {
      clientId: client.id,
      plan: PlanType.GROWTH,
      status: SubStatus.ACTIVE,
      currentPeriodStart: now,
      currentPeriodEnd: nextMonth,
      creativesPerMonth: 15,
      videosPerMonth: 2,
      hasMetaAds: true,
      hasLeadDashboard: true,
    },
  });

  // Sample products
  const products = [
    { name: 'Banarasi Silk Saree', description: 'Premium handwoven Banarasi silk sarees', price: 4500, category: 'Sarees' },
    { name: 'Cotton Kurti Set', description: 'Comfortable daily-wear kurti with palazzo', price: 850, category: 'Kurtis' },
    { name: "Men's Kurta Pajama", description: 'Traditional kurta pajama set for festivals', price: 1200, category: "Men's Ethnic" },
    { name: 'Kids Party Wear', description: 'Beautiful party dresses for girls aged 3-12', price: 650, category: "Kids" },
  ];
  for (const p of products) {
    await prisma.product.create({
      data: { clientId: client.id, ...p, price: p.price as unknown as any },
    });
  }

  // Sample creatives
  const creativeTypes: CreativeType[] = [
    CreativeType.POST, CreativeType.STORY, CreativeType.FESTIVAL_GREETING,
    CreativeType.PRODUCT_SHOWCASE, CreativeType.OFFER,
  ];
  const creativeStatuses = [
    CreativeStatus.PENDING_APPROVAL, CreativeStatus.APPROVED, CreativeStatus.APPROVED,
    CreativeStatus.PUBLISHED, CreativeStatus.PUBLISHED,
  ];
  const cm = now.getMonth() + 1;
  const cy = now.getFullYear();
  for (let i = 0; i < 5; i++) {
    await prisma.creative.create({
      data: {
        clientId: client.id,
        title: `${creativeTypes[i].replace(/_/g, ' ')} — Week ${i + 1}`,
        type: creativeTypes[i],
        status: creativeStatuses[i],
        platform: ['instagram', 'facebook'],
        month: cm,
        year: cy,
        isAiGenerated: true,
      },
    });
  }

  // Sample leads
  const leadNames = ['Priya Sharma', 'Amit Patel', 'Sunita Mehra', 'Rahul Joshi', 'Neha Desai'];
  const leadStatuses: LeadStatus[] = [LeadStatus.NEW, LeadStatus.CONTACTED, LeadStatus.QUALIFIED, LeadStatus.CONVERTED, LeadStatus.NEW];
  for (let i = 0; i < 5; i++) {
    await prisma.lead.create({
      data: {
        clientId: client.id,
        name: leadNames[i],
        phone: `98765${43200 + i}`,
        message: 'Interested in ethnic wear collection',
        source: i % 2 === 0 ? LeadSource.WEBSITE : LeadSource.META_ADS,
        status: leadStatuses[i],
        createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      },
    });
  }

  console.log('✅ Seed complete!');
  console.log('');
  console.log('Demo login credentials:');
  console.log('  Admin  → $ADMIN_EMAIL / $ADMIN_PASSWORD');
  console.log('  Client → ravi@example.com / demo123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
