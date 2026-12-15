import { createPiece, PieceCategory } from '@activepieces/pieces-framework';
import { internetdataAuth } from './lib/auth';
import { lookupAsnAction } from './lib/actions/lookup-asn';
import { lookupDomainAction } from './lib/actions/lookup-domain';
import { lookupIpAction } from './lib/actions/lookup-ip';
import { lookupIpsAction } from './lib/actions/lookup-ips';

export const internetdata = createPiece({
  displayName: 'InternetData',
  description: "Look up an IP address's location, network and ASN, company, abuse contact and VPN, proxy, Tor and hosting flags, and look up an AS or a domain.",
  auth: internetdataAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://cdn.activepieces.com/pieces/internetdata.png',
  categories: [PieceCategory.DEVELOPER_TOOLS],
  authors: ['UmanShahzad'],
  actions: [lookupIpAction, lookupIpsAction, lookupAsnAction, lookupDomainAction],
  triggers: [],
});
