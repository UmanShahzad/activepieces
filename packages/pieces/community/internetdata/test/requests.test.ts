import { afterEach, describe, expect, test, vi } from 'vitest';
import { CAPPED, lookupAsn, lookupDomain, lookupIp, lookupIps, parseIps, USER_AGENT, withPartial } from '../src/lib/common';
import { API_KEY, stubFetch } from './helpers';

afterEach(() => vi.unstubAllGlobals());

const BASICS = { ip: '185.220.101.1', is_bogon: false, is_tor: true, is_relay: false, is_anycast: false, cap_reached: false };
const FULL = {
  ...BASICS,
  is_vpn: false,
  is_hosting: true,
  is_cdn: false,
  is_resproxy: false,
  is_dcproxy: false,
  is_mobproxy: false,
  is_ispproxy: false,
  is_pubproxy: false,
};

describe('lookup ip', () => {
  test('sends the key as a Bearer header and the brand first in the User-Agent to GET /{ip}', async () => {
    const seen = stubFetch(() => ({ body: FULL }));
    const answer = await lookupIp(API_KEY, ' 185.220.101.1 ');
    expect(seen.map((r) => `${r.method} ${r.url}`)).toEqual(['GET https://api.internetdata.io/185.220.101.1']);
    expect(seen[0].headers.get('authorization')).toBe(`Bearer ${API_KEY}`);
    expect(seen[0].headers.get('user-agent')).toMatch(/^internetdata-activepieces\/\d+\.\d+\.\d+$/);
    expect(seen[0].headers.get('user-agent')).toBe(USER_AGENT);
    expect(withPartial(answer).partial).toBe(false);
  });

  test('an answer missing a keyed flag is partial, a bogon never', () => {
    expect(withPartial(BASICS).partial).toBe(true);
    expect(withPartial({ ...FULL, is_ispproxy: undefined }).partial).toBe(true);
    expect(withPartial({ ...BASICS, ip: '192.168.1.1', is_bogon: true, is_tor: false }).partial).toBe(false);
  });

  test('an IPv6 address is sent escaped', async () => {
    const seen = stubFetch(() => ({ body: FULL }));
    await lookupIp(API_KEY, '2606:4700:4700::1111');
    expect(seen[0].url).toBe('https://api.internetdata.io/2606%3A4700%3A4700%3A%3A1111');
  });

  test("an error carries the API's message", async () => {
    stubFetch(() => ({ status: 400, body: { error: 'not a valid IP address, AS number or domain' } }));
    await expect(lookupIp(API_KEY, 'nope')).rejects.toThrow('InternetData answered 400: not a valid IP address, AS number or domain');
  });

  test('an empty value fails the step before any request, naming what is missing', async () => {
    const seen = stubFetch(() => ({ body: FULL }));
    await expect(lookupIp(API_KEY, ' ')).rejects.toThrow('The IP address is empty.');
    await expect(lookupAsn(API_KEY, '')).rejects.toThrow('The AS number is empty.');
    await expect(lookupDomain(API_KEY, '')).rejects.toThrow('The domain is empty.');
    expect(seen).toEqual([]);
  });

  test('an answer past the quota fails the step rather than passing on the basics', async () => {
    stubFetch(() => ({ body: { ...BASICS, cap_reached: true } }));
    await expect(lookupIp(API_KEY, '185.220.101.1')).rejects.toThrow(CAPPED);
  });
});

describe('lookup ips', () => {
  test('posts the distinct addresses to /batch', async () => {
    const seen = stubFetch(() => ({ body: { results: { '1.1.1.1': FULL }, errors: { nope: { status: 400, error: 'not a valid IP address' } } } }));
    const answer = await lookupIps(API_KEY, parseIps(['1.1.1.1', ' 1.1.1.1', 'nope']));
    expect(seen[0].method).toBe('POST');
    expect(seen[0].path).toBe('/batch');
    expect(seen[0].body).toEqual({ ips: ['1.1.1.1', 'nope'] });
    expect(answer.errors['nope'].status).toBe(400);
  });

  test('a capped result fails the step', async () => {
    stubFetch(() => ({ body: { results: { '1.1.1.1': { ...BASICS, cap_reached: true } }, errors: {} } }));
    await expect(lookupIps(API_KEY, ['1.1.1.1'])).rejects.toThrow(CAPPED);
  });

  test('takes a comma or newline separated string too, and refuses none or too many', () => {
    expect(parseIps('1.1.1.1, 8.8.8.8\n9.9.9.9')).toEqual(['1.1.1.1', '8.8.8.8', '9.9.9.9']);
    expect(() => parseIps([])).toThrow('at least one');
    expect(() => parseIps(Array.from({ length: 1001 }, (_, i) => `10.0.${i >> 8}.${i & 255}`))).toThrow('at most 1000');
  });
});

describe('lookup asn and domain', () => {
  test('GET /asn/{asn} and /domain/{domain}, trimmed', async () => {
    const seen = stubFetch((r) => ({ body: r.path.startsWith('/asn/') ? { asn: 15169, name: 'Google LLC' } : { domain: 'example.com', is_registered: true } }));
    expect((await lookupAsn(API_KEY, ' AS15169 '))['asn']).toBe(15169);
    expect((await lookupDomain(API_KEY, ' example.com '))['is_registered']).toBe(true);
    expect(seen.map((r) => `${r.method} ${r.url}`)).toEqual([
      'GET https://api.internetdata.io/asn/AS15169',
      'GET https://api.internetdata.io/domain/example.com',
    ]);
    expect(seen.every((r) => r.headers.get('user-agent') === USER_AGENT)).toBe(true);
  });

  test('a capped AS answer fails the step', async () => {
    stubFetch(() => ({ body: { asn: 15169, cap_reached: true } }));
    await expect(lookupAsn(API_KEY, '15169')).rejects.toThrow(CAPPED);
  });
});
