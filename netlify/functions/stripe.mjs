/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
import { aviso } from '../../servidor/avisos.mjs'; import { pecas } from '../../servidor/pecas.mjs';
export default (req, context) => aviso(pecas(req, context), req);
export const config = { path: '/api/stripe', method: 'POST' };
