// admin.signalor.ai/robots.txt: keep crawlers off the staff console entirely.
export function GET(): Response {
  return new Response('User-agent: *\nDisallow: /\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
