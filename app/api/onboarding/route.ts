import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk, slugify } from '@/lib/utils';

const schema = z.object({
  step1: z.object({
    businessName:   z.string().min(2).max(100),
    category:       z.string(),
    phone:          z.string().min(10),
    whatsappNumber: z.string().optional(),
    city:           z.string().min(2),
    state:          z.string().min(2),
  }),
  step2: z.object({
    description:    z.string().min(10),
    tagline:        z.string().optional(),
    targetAudience: z.string().min(10),
    usp:            z.string().optional(),
    primaryColor:   z.string().optional(),
    secondaryColor: z.string().optional(),
  }),
  step3: z.object({
    products: z.array(z.object({
      name:        z.string(),
      description: z.string().optional(),
      price:       z.string().optional(),
    })),
  }),
  step4: z.object({
    marketingGoals:  z.string().min(1),
    monthlyAdBudget: z.string().optional(),
    competitors:     z.string().optional(),
  }),
});

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const body = await req.json();
    const data = schema.parse(body);

    // Build a unique slug from business name
    const baseSlug = slugify(data.step1.businessName);
    let slug = baseSlug;
    let n = 1;
    while (true) {
      const ex = await db.client.findUnique({ where: { businessSlug: slug } });
      if (!ex || ex.id === client.id) break;
      slug = `${baseSlug}-${n++}`;
    }

    await db.$transaction(async (tx) => {
      // Update client profile
      await tx.client.update({
        where: { id: client.id },
        data: {
          businessName:   data.step1.businessName,
          businessSlug:   slug,
          category:       data.step1.category as any,
          phone:          data.step1.phone,
          whatsappNumber: data.step1.whatsappNumber,
          city:           data.step1.city,
          state:          data.step1.state,
          description:    data.step2.description,
          tagline:        data.step2.tagline,
          targetAudience: data.step2.targetAudience,
          usp:            data.step2.usp,
          marketingGoals: data.step4.marketingGoals,
          competitors:    data.step4.competitors,
          brandColors: {
            primary:   data.step2.primaryColor   ?? '#0EA5E9',
            secondary: data.step2.secondaryColor ?? '#F59E0B',
          },
          onboardingDone: true,
          onboardingStep: 5,
        },
      });

      // Create website record
      const existingWeb = await tx.clientWebsite.findUnique({ where: { clientId: client.id } });
      if (!existingWeb) {
        await tx.clientWebsite.create({
          data: {
            clientId:        client.id,
            subdomain:       slug,
            status:          'DRAFT',
            metaTitle:       `${data.step1.businessName} — ${data.step1.city}`,
            metaDescription: data.step2.description.length > 155
              ? data.step2.description.slice(0, 152) + '…'
              : data.step2.description,
            content: {
              hero: {
                headline:    `Welcome to ${data.step1.businessName}`,
                subheadline: data.step2.tagline ?? data.step2.description.substring(0, 80),
              },
              about: { text: data.step2.description },
              usp:   { text: data.step2.usp ?? '' },
            },
          },
        });
      }

      // Add products
      const validProducts = data.step3.products.filter(p => p.name.trim());
      if (validProducts.length > 0) {
        await tx.product.deleteMany({ where: { clientId: client.id } });
        await tx.product.createMany({
          data: validProducts.map((p, i) => ({
            clientId:    client.id,
            name:        p.name.trim(),
            description: p.description,
            price:       p.price ? parseFloat(p.price) as any : null,
            sortOrder:   i,
          })),
        });
      }
    });

    return apiOk({ message: 'Onboarding complete', slug });
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid data', 400);
    console.error('[onboarding]', err);
    return apiError('Setup failed. Please try again.', 500);
  }
}
