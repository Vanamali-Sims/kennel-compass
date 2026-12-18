import { expect, test } from '@playwright/test';

test('revalidate rejects requests without the secret', async ({ request }) => {
  expect((await request.post('/api/revalidate')).status()).toBe(401);
  expect((await request.post('/api/revalidate', { headers: { 'x-revalidate-secret': 'wrong' } })).status()).toBe(401);
});

test('revalidate accepts the right secret', async ({ request }) => {
  const res = await request.post('/api/revalidate', {
    headers: { 'x-revalidate-secret': 'test-secret-for-e2e-only' },
    data: { model: 'breed', event: 'entry.publish' },
  });
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ ok: true, model: 'breed' });
});

test('sitemap lists every breed page', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml.match(/\/breeds\/[a-z-]+</g)?.length).toBe(28);
});
