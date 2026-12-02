import { getCloudflareContext } from '@opennextjs/cloudflare';

export async function GET(request: Request) {
  const { env } = getCloudflareContext();
  const url = new URL(request.url);
  try {
    const albums = await (env.ADMIN_SERVICE as any).getLandingPageAlbums({
      href: url.searchParams.get('href') ?? undefined,
    });
    return Response.json(albums);
  } catch {
    return Response.json([]);
  }
}
