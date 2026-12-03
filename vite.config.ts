import { defineConfig, loadEnv, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import type { IncomingMessage, ServerResponse } from 'node:http';

const VOICES = new Set(['ash', 'onyx', 'fable', 'echo', 'sage', 'ballad', 'coral', 'alloy', 'nova', 'shimmer', 'verse']);
const TONE = 'Speak as a calm, dry-witted British butler AI: precise, understated, warm and concise. Natural pace, a touch of irony, never theatrical.';
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Dev-only proxy to OpenAI for the Wisha Coach. The API key is read from .env.local
 * and never reaches the browser. `apply: 'serve'` means the production build has no endpoint.
 */
function coachProxy(env: Record<string, string>): Plugin {
  const key = env.OPENAI_API_KEY;
  const chatModel = env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
  const ttsModel = env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts';
  const defaultVoice = VOICES.has(env.OPENAI_TTS_VOICE) ? env.OPENAI_TTS_VOICE : 'ash';

  const json = (res: ServerResponse, status: number, body: unknown) => {
    res.statusCode = status;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(body));
  };

  const readBody = (req: IncomingMessage) =>
    new Promise<string>((resolve, reject) => {
      const chunks: Buffer[] = [];
      let size = 0;
      req.on('data', (c: Buffer) => {
        size += c.length;
        if (size > 65536) { reject(new Error('Request too large')); req.destroy(); return; }
        chunks.push(c);
      });
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      req.on('error', reject);
    });

  // Only same-machine pages that send our custom header (forces a CORS preflight for other origins).
  const isLocalCaller = (req: IncomingMessage) => {
    try {
      if (!LOCAL_HOSTS.has(new URL(`http://${req.headers.host ?? ''}`).hostname)) return false;
      if (req.headers.origin && !LOCAL_HOSTS.has(new URL(req.headers.origin).hostname)) return false;
    } catch { return false; }
    return req.headers['x-wisha-coach'] === '1';
  };

  const openai = (path: string, body: unknown) =>
    fetch(`https://api.openai.com/v1/${path}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });

  return {
    name: 'wisha-coach-proxy',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/coach', async (req, res) => {
        try {
          if (!isLocalCaller(req)) return json(res, 403, { error: { message: 'Forbidden' } });
          const route = (req.url ?? '').split('?')[0];

          if (req.method === 'GET' && route === '/status') {
            return json(res, 200, { chat: !!key, tts: !!key, chatModel, ttsModel });
          }
          if (req.method !== 'POST') return json(res, 405, { error: { message: 'Method not allowed' } });
          if (!key) return json(res, 503, { error: { message: 'OPENAI_API_KEY is missing in .env.local' } });
          const body = JSON.parse((await readBody(req)) || '{}');

          if (route === '/chat') {
            const msgs = Array.isArray(body.messages) ? body.messages : [];
            const valid = msgs.length > 0 && msgs.length <= 6 &&
              msgs.every((m: any) => ['system', 'user', 'assistant'].includes(m?.role) && typeof m?.content === 'string');
            const chars = msgs.reduce((n: number, m: any) => n + (m.content?.length ?? 0), 0);
            if (!valid || chars > 16000) return json(res, 400, { error: { message: 'Invalid messages' } });
            const r = await openai('chat/completions', {
              model: chatModel,
              messages: msgs.map((m: any) => ({ role: m.role, content: m.content })),
              response_format: { type: 'json_object' },
              max_completion_tokens: 500,
            });
            return json(res, r.status, await r.json());
          }

          if (route === '/tts') {
            const text = typeof body.text === 'string' ? body.text.trim() : '';
            if (!text || text.length > 600) return json(res, 400, { error: { message: 'Invalid text' } });
            const voice = VOICES.has(body.voice) ? body.voice : defaultVoice;
            const r = await openai('audio/speech', { model: ttsModel, voice, input: text, instructions: TONE, response_format: 'mp3' });
            if (!r.ok) return json(res, r.status, await r.json());
            res.statusCode = 200;
            res.setHeader('content-type', 'audio/mpeg');
            return res.end(Buffer.from(await r.arrayBuffer()));
          }

          json(res, 404, { error: { message: 'Not found' } });
        } catch (e) {
          json(res, 500, { error: { message: e instanceof Error ? e.message : 'Proxy error' } });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ''); // includes non-VITE_ vars from .env.local; used server-side only
  return {
    plugins: [
      preact(),
      tailwindcss(),
      coachProxy(env),
      VitePWA({
        registerType: 'autoUpdate',
        workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
        manifest: {
          name: 'Wisha',
          short_name: 'Wisha',
          description: 'Cuaderno cognitivo: Pareto, puentes humanos y evocación activa.',
          theme_color: '#000000',
          background_color: '#000000',
          display: 'standalone',
          start_url: '/',
          icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
        },
      }),
    ],
  };
});
