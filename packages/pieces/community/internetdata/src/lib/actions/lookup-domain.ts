import { createAction, Property } from '@activepieces/pieces-framework';
import { internetdataAuth } from '../auth';
import { lookupDomain, readKey } from '../common';
import { lookupDomainOutput } from '../output';

export const lookupDomainAction = createAction({
  auth: internetdataAuth,
  name: 'lookup_domain',
  displayName: 'Lookup Domain',
  description: 'Looks up a domain: whether it is registered and which DNS records it has.',
  classification: 'READ',
  audience: 'both',
  aiMetadata: {
    description:
      'Look up a domain in InternetData. Every key answers is_registered and whether it has A, AAAA, MX, NS and CNAME records; ' +
      'a plan that includes them adds whether it is disposable, its DNS records, where it is hosted, the company behind it and its web details. Read-only and safe to repeat.',
    idempotent: true,
  },
  props: {
    domain: Property.ShortText({
      displayName: 'Domain',
      description: 'The domain to look up, such as example.com.',
      required: true,
    }),
  },
  outputSchema: lookupDomainOutput,
  async run(context) {
    return lookupDomain(readKey(context.auth), context.propsValue.domain);
  },
});
