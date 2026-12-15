import { HttpError, HttpMethod, httpClient } from '@activepieces/pieces-common';

export const INTERNETDATA_API_URL = 'https://api.internetdata.io';

// The piece's own version, held to package.json's by a test. The User-Agent names the brand first, as every
// InternetData client does.
export const PIECE_VERSION = '0.0.3';
export const USER_AGENT = `internetdata-activepieces/${PIECE_VERSION}`;

// The most addresses POST /batch takes in one call.
export const MAX_BATCH = 1000;

// Flags a free key leaves out, each answered only on a plan that includes it. An answer missing any is partial, so
// a missing flag never reads as false. A bogon (a private or reserved address) is never partial: nothing to check.
const KEYED_FLAGS = ['is_vpn', 'is_hosting', 'is_cdn', 'is_resproxy', 'is_dcproxy', 'is_mobproxy', 'is_ispproxy', 'is_pubproxy'];

// An answer past the organization's quota carries `cap_reached: true` and the basics alone. It fails the step, so
// a flow built on the other fields never runs on without them.
export const CAPPED =
  "Your organization's quota is used up, so InternetData answered the basics alone. Lookups answer in full again " +
  'once the quota resets, or once the overage cap is raised in Billing.';

export type LookupResult = Record<string, unknown> & { ip: string };

export function withPartial(result: LookupResult): LookupResult & { partial: boolean } {
  return { ...result, partial: result['is_bogon'] !== true && KEYED_FLAGS.some((flag) => result[flag] === undefined) };
}

export function readKey(auth: { secret_text: string }): string {
  return auth.secret_text.trim();
}

async function call<T>(params: { method: HttpMethod; path: string; apiKey: string; body?: unknown }): Promise<T> {
  let answer: T;
  try {
    const response = await httpClient.sendRequest<T>({
      method: params.method,
      url: `${INTERNETDATA_API_URL}${params.path}`,
      headers: { Authorization: `Bearer ${params.apiKey}`, 'User-Agent': USER_AGENT },
      body: params.body,
    });
    answer = response.body;
  } catch (error) {
    if (error instanceof HttpError) {
      const { status, body } = error.errorMessage().response;
      const message = (body as { error?: unknown } | undefined)?.error;
      throw new Error(`InternetData answered ${status}: ${typeof message === 'string' ? message : JSON.stringify(body)}`);
    }
    throw error;
  }
  if ((answer as { cap_reached?: unknown } | undefined)?.cap_reached === true) {
    throw new Error(CAPPED);
  }
  return answer;
}

// A field mapped from an earlier step can resolve empty when the flow runs, which the builder's required check never
// sees. Sent as is, it would reach the API as GET / and fail with a 404 that says nothing about the field.
function pathPart(value: string | undefined, what: string): string {
  const trimmed = (value ?? '').trim();
  if (trimmed === '') {
    throw new Error(`${what} is empty. If it's mapped from an earlier step, that step's output didn't hold one.`);
  }
  return encodeURIComponent(trimmed);
}

export async function lookupIp(apiKey: string, ip: string): Promise<LookupResult> {
  return call<LookupResult>({ method: HttpMethod.GET, path: `/${pathPart(ip, 'The IP address')}`, apiKey });
}

export type BatchAnswer = {
  results: Record<string, LookupResult>;
  errors: Record<string, { status: number; error: string }>;
};

export async function lookupIps(apiKey: string, ips: string[]): Promise<BatchAnswer> {
  const answer = await call<BatchAnswer>({ method: HttpMethod.POST, path: '/batch', apiKey, body: { ips } });
  if (Object.values(answer.results).some((result) => result['cap_reached'] === true)) {
    throw new Error(CAPPED);
  }
  return answer;
}

// Takes AS15169 or 15169, as the API does.
export async function lookupAsn(apiKey: string, asn: string): Promise<Record<string, unknown>> {
  return call<Record<string, unknown>>({ method: HttpMethod.GET, path: `/asn/${pathPart(asn, 'The AS number')}`, apiKey });
}

export async function lookupDomain(apiKey: string, domain: string): Promise<Record<string, unknown>> {
  return call<Record<string, unknown>>({ method: HttpMethod.GET, path: `/domain/${pathPart(domain, 'The domain')}`, apiKey });
}

export function parseIps(input: unknown): string[] {
  const values = Array.isArray(input) ? input : typeof input === 'string' ? input.split(/[\s,]+/) : [];
  const ips = [...new Set(values.map((value) => String(value).trim()).filter((value) => value !== ''))];
  if (ips.length === 0) {
    throw new Error('Give at least one IP address.');
  }
  if (ips.length > MAX_BATCH) {
    throw new Error(`Lookup IPs takes at most ${MAX_BATCH} addresses in one call; ${ips.length} were given.`);
  }
  return ips;
}
