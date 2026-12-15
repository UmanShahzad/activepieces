import { HttpMethod, httpClient } from '@activepieces/pieces-common';
import { PieceAuth } from '@activepieces/pieces-framework';
import { INTERNETDATA_API_URL, USER_AGENT } from './common';

export const internetdataAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: `Create an account at https://app.internetdata.io and copy an API key from it. A free key, with no card, answers an address's country, network and ASN, Tor, relays and anycast.

A paid plan, at the volume you need, adds VPNs, proxies, hosting, the company and the abuse contact: https://internetdata.io/pricing`,
  required: true,
  validate: async ({ auth }) => {
    try {
      await httpClient.sendRequest({
        method: HttpMethod.GET,
        url: `${INTERNETDATA_API_URL}/api/v1/entitlement`,
        headers: { Authorization: `Bearer ${auth}`, 'User-Agent': USER_AGENT },
      });
      return { valid: true };
    } catch {
      return { valid: false, error: 'InternetData did not accept this API key.' };
    }
  },
});
