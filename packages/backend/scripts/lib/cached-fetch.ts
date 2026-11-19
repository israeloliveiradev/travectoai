import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const USER_AGENT =
  'TravectoDataBuild/1.0 (academic travel planner; offline one-time precompute; https://github.com/israeloliveiradev/travectoai)';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class CachedFetcher {
  private lastRequestAt = 0;

  constructor(
    private readonly cacheDirectory: string,
    private readonly minIntervalMs: number
  ) {
    mkdirSync(cacheDirectory, { recursive: true });
  }

  async json<T>(key: string, request: () => Promise<Response>, attempts = 6): Promise<T> {
    const file = join(this.cacheDirectory, `${createHash('sha1').update(key).digest('hex')}.json`);
    if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8')) as T;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      const wait = this.lastRequestAt + this.minIntervalMs - Date.now();
      if (wait > 0) await sleep(wait);
      this.lastRequestAt = Date.now();
      try {
        const response = await request();
        const text = await response.text();
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 160).replace(/\s+/g, ' ')}`);
        writeFileSync(file, text);
        return JSON.parse(text) as T;
      } catch (error) {
        if (attempt === attempts || error instanceof NonRetryableError) throw error;
        console.log(`  nova tentativa ${attempt}/${attempts}: ${String(error).slice(0, 100).replace(/\s+/g, ' ')}`);
        await sleep(2000 * attempt);
      }
    }
    throw new Error('unreachable');
  }
}

export class NonRetryableError extends Error {}
