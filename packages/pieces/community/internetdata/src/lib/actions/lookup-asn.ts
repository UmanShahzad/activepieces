import { createAction, Property } from '@activepieces/pieces-framework';
import { internetdataAuth } from '../auth';
import { lookupAsn, readKey } from '../common';
import { lookupAsnOutput } from '../output';

export const lookupAsnAction = createAction({
  auth: internetdataAuth,
  name: 'lookup_asn',
  displayName: 'Lookup ASN',
  description: 'Looks up an autonomous system by its number: its name, country, registry, allocation date and domain.',
  classification: 'READ',
  audience: 'both',
  aiMetadata: {
    description:
      'Look up an autonomous system in InternetData by its number, given as AS15169 or 15169. Every key answers its name, country, registry, allocation date and domain; ' +
      'a plan that includes them adds its type, size, prefixes, RPKI counts and its upstreams, peers and downstreams. Read-only and safe to repeat.',
    idempotent: true,
  },
  props: {
    asn: Property.ShortText({
      displayName: 'AS Number',
      description: 'The AS number, as AS15169 or 15169.',
      required: true,
    }),
  },
  outputSchema: lookupAsnOutput,
  async run(context) {
    return lookupAsn(readKey(context.auth), context.propsValue.asn);
  },
});
