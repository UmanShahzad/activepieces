import { createAction, Property } from '@activepieces/pieces-framework';
import { internetdataAuth } from '../auth';
import { lookupIp, readKey, withPartial } from '../common';
import { lookupIpOutput } from '../output';

export const lookupIpAction = createAction({
  auth: internetdataAuth,
  name: 'lookup_ip',
  displayName: 'Lookup IP',
  description: "Looks up an IP address: where it is, its network and ASN, the company behind it, its abuse contact, and whether it's a VPN, proxy, Tor or hosting address.",
  classification: 'READ',
  audience: 'both',
  aiMetadata: {
    description:
      'Look up one IPv4 or IPv6 address in InternetData. Every key answers the location (country), the ASN and prefix, the hostname, is_tor, is_relay and is_anycast. ' +
      "A plan that includes them adds the region and city, the company, the abuse contact, is_vpn, is_hosting, is_cdn and the five proxy flags (residential, datacenter, mobile, ISP, public), each with its provider and confidence. " +
      'A flag missing from the answer was not checked on this plan, and `partial` is true then: never read a missing flag as false. ' +
      'A private or reserved address answers is_bogon true. Read-only and safe to repeat. Use Lookup IPs for many addresses at once.',
    idempotent: true,
  },
  props: {
    ip: Property.ShortText({
      displayName: 'IP Address',
      description: 'The IPv4 or IPv6 address to look up.',
      required: true,
    }),
  },
  outputSchema: lookupIpOutput,
  async run(context) {
    const answer = await lookupIp(readKey(context.auth), context.propsValue.ip);
    return withPartial(answer);
  },
});
