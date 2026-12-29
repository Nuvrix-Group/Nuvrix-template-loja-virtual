/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
import { responde } from '../../servidor/porta.mjs'; import { pecas } from '../../servidor/pecas.mjs';
export default (req, context) => responde(pecas(req, context), req);
export const config = { path: '/api/*', excludedPath: '/api/stripe', method: ['GET', 'POST'], rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
