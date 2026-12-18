import { timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { CONTENT_TAG } from '@/lib/data';

/**
 * Called by a Strapi webhook on publish/unpublish. Expects the shared secret in the
 * x-revalidate-secret header. Refreshes every page built from CMS content.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = req.headers.get('x-revalidate-secret') ?? '';
  if (!secret || given.length !== secret.length || !timingSafeEqual(Buffer.from(given), Buffer.from(secret))) {
    return NextResponse.json({ ok: false, error: 'Invalid or missing secret' }, { status: 401 });
  }

  let model: string | undefined;
  try {
    const body = (await req.json()) as { model?: string; event?: string };
    model = body.model;
  } catch {
    // Body is optional; revalidate everything.
  }

  revalidateTag(CONTENT_TAG);
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, revalidated: CONTENT_TAG, model: model ?? null });
}

export function GET() {
  return NextResponse.json({ ok: false, error: 'Use POST' }, { status: 405 });
}
