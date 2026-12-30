import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk, slugify, getSubdomainUrl } from '@/lib/utils';
import bcrypt from 'bcryptjs';

const schema = z.object({
  businessName:  z.string().min(2).max(100),
  category:      z.string(),
  ownerEmail:    z.string().email(),
  ownerName:     z.string().min(2),
  phone:         z.string().min(10),
  city:          z.string().min(2),
  state:         z.string().min(2),
  description:   z.string().min(10),
  tagline:       z.string().optional(),
  usp:           z.string().optional(),
  primaryColor:  z.string().optional(),
  products: z.array(z.object({
    name:        z.string(),
    description: z.string().optional(),
    price:       z.string().optional(),
  })).optional(),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const data = schema.parse(body);

    // Check if user with this email already exists
    const existing = await db.user.findUnique({ where: { email: data.ownerEmail } });
    if (existing) {
      return apiError('A user with this email already exists. Find them in Clients.', 409);
    }

    // Unique slug
    const baseSlug = slugify(data.businessName);
    let slug = baseSlug;
    let n = 1;
    while (true) {
      const ex = await db.client.findUnique({ where: { businessSlug: slug } });
      if (!ex) break;
      slug = `${baseSlug}-${n++}`;
    }

    // Random temp password (they'll reset it via email)
    const tempPassword = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6).toUpperCase();
    const hashed = await bcrypt.hash(tempPassword, 10);

    const result = await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email:    data.ownerEmail,
          name:     data.ownerName,
          password: hashed,
          role:     'CLIENT',
        },
      });

      const client = await tx.client.create({
        data: {
          userId:       user.id,
          businessName: data.businessName,
          businessSlug: slug,
          category:     data.category as any,
          phone:        data.phone,
          city:         data.city,
          state:        data.state,
          description:  data.description,
          tagline:      data.tagline,
          usp:          data.usp,
          onboardingDone: true,
          brandColors: {
            primary:   data.primaryColor ?? '#0EA5E9',
            secondary: '#F59E0B',
          },
        },
      });

      const website = await tx.clientWebsite.create({
        data: {
          clientId:        client.id,
          subdomain:       slug,
          status:          'DRAFT',
          metaTitle:       `${data.businessName} — ${data.city}`,
          metaDescription: data.description.length > 155 ? data.description.slice(0, 152) + '…' : data.description,
          content: {
            hero:  { headline: `Welcome to ${data.businessName}`, subheadline: data.tagline ?? data.description.slice(0, 80) },
            about: { text: data.description },
            usp:   { text: data.usp ?? '' },
          },
        },
      });

      // Add products
      const validProducts = (data.products ?? []).filter(p => p.name.trim());
      if (validProducts.length > 0) {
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

      return { user, client, website };
    });

    // Send invite email (fire-and-forget)
    const { sendClientInviteEmail } = await import('@/lib/email');
    sendClientInviteEmail(
      data.ownerEmail,
      data.ownerName,
      data.businessName,
      getSubdomainUrl(slug),
      tempPassword,
    ).catch(console.error);

    return apiOk({
      message: 'Website created successfully',
      slug,
      clientId: result.client.id,
      websiteId: result.website.id,
      siteUrl: getSubdomainUrl(slug),
    });
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid data', 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    if (err.code === 'P2002') return apiError('Slug conflict — try a different business name', 409);
    console.error('[admin/websites/create]', err);
    return apiError('Failed to create website', 500);
  }
}
