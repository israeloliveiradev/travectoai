import { CachedFetcher, USER_AGENT } from './cached-fetch.js';

export interface PlaceImageData {
  readonly url: string;
  readonly pageTitle: string;
  readonly pageUrl: string;
}

interface PageImagesResponse {
  query?: {
    pages?: Array<{ title: string; missing?: boolean; pageimage?: string; thumbnail?: { source: string } }>;
  };
}

const NON_PHOTO_IMAGE = /\.svg$|logo|flag|map|coat[_ ]of[_ ]arms|seal/i;

export async function findPlaceImage(fetcher: CachedFetcher, articleReference: string): Promise<PlaceImageData | null> {
  const [language, ...titleParts] = articleReference.split(':');
  const title = titleParts.join(':');
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    redirects: '1',
    prop: 'pageimages',
    piprop: 'thumbnail|name',
    pithumbsize: '960',
    titles: title,
  });
  const url = `https://${language}.wikipedia.org/w/api.php?${params}`;

  try {
    const json = await fetcher.json<PageImagesResponse>(`wikipedia-page:${url}`, () =>
      fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(20000) })
    );
    const page = json.query?.pages?.[0];
    if (!page || page.missing || !page.thumbnail || NON_PHOTO_IMAGE.test(page.pageimage ?? '')) return null;
    return {
      url: page.thumbnail.source,
      pageTitle: page.title,
      pageUrl: `https://${language}.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
    };
  } catch (error) {
    console.log(`  foto indisponível para "${articleReference}": ${String(error).slice(0, 80)}`);
    return null;
  }
}
