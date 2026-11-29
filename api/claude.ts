// Vercel function: proxy hacia la API de Claude. La clave vive en la variable ANTHROPIC_API_KEY de Vercel.
// Pendiente: prompts de resumen de voz, micro-escenarios y evaluación. Por ahora reenvía mensajes.
export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const { system, messages, model = 'claude-haiku-5-5', max_tokens = 512 } = await req.json();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY ?? '',
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ model, max_tokens, system, messages }),
  });
  return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json' } });
}
