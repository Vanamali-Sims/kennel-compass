import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  // Public address used for absolute URLs (admin, webhooks). Railway terminates TLS in front of us,
  // so trust exactly one proxy hop for the client IP and the https scheme.
  url: env('PUBLIC_URL', ''),
  proxy: {
    koa: env.bool('IS_PROXIED', false),
    maxIpsCount: 1,
  },
  app: {
    keys: env.array('APP_KEYS')!,
  },
  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
});

export default config;
