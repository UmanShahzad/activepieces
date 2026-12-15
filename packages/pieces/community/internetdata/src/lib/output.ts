import { OutputSchema } from '@activepieces/pieces-framework';

const answerFields: OutputSchema['fields'] = [
  { key: 'ip', label: 'IP Address' },
  {
    key: 'location',
    label: 'Location',
    children: [
      { key: 'country', label: 'Country Code' },
      { key: 'country_name', label: 'Country' },
      { key: 'region', label: 'Region' },
      { key: 'city', label: 'City' },
      { key: 'latitude', label: 'Latitude', format: 'number' },
      { key: 'longitude', label: 'Longitude', format: 'number' },
      { key: 'timezone', label: 'Time Zone' },
    ],
  },
  {
    key: 'asn',
    label: 'ASN',
    children: [
      { key: 'asn', label: 'Number', format: 'number' },
      { key: 'name', label: 'Name' },
      { key: 'domain', label: 'Domain' },
      { key: 'prefix', label: 'Prefix' },
    ],
  },
  { key: 'hostname', label: 'Hostname' },
  {
    key: 'company',
    label: 'Company',
    children: [
      { key: 'name', label: 'Name' },
      { key: 'domain', label: 'Domain' },
      { key: 'type', label: 'Type' },
    ],
  },
  {
    key: 'abuse',
    label: 'Abuse Contact',
    children: [
      { key: 'email', label: 'Email' },
      { key: 'name', label: 'Name' },
      { key: 'phone', label: 'Phone' },
    ],
  },
  { key: 'is_vpn', label: 'VPN', format: 'boolean' },
  { key: 'is_tor', label: 'Tor', format: 'boolean' },
  { key: 'is_relay', label: 'Relay', format: 'boolean' },
  { key: 'is_resproxy', label: 'Residential Proxy', format: 'boolean' },
  { key: 'is_dcproxy', label: 'Datacenter Proxy', format: 'boolean' },
  { key: 'is_mobproxy', label: 'Mobile Proxy', format: 'boolean' },
  { key: 'is_ispproxy', label: 'ISP Proxy', format: 'boolean' },
  { key: 'is_pubproxy', label: 'Public Proxy', format: 'boolean' },
  { key: 'is_hosting', label: 'Hosting', format: 'boolean' },
  { key: 'is_cdn', label: 'CDN', format: 'boolean' },
  { key: 'is_anycast', label: 'Anycast', format: 'boolean' },
  { key: 'is_bogon', label: 'Bogon', format: 'boolean' },
  { key: 'partial', label: 'Partial Answer', format: 'boolean' },
];

export const lookupIpOutput: OutputSchema = { fields: answerFields };

export const lookupIpsOutput: OutputSchema = {
  fields: [
    { key: 'results', label: 'Results', listItems: [{ key: 'input', label: 'Input' }, ...answerFields] },
    {
      key: 'errors',
      label: 'Errors',
      listItems: [
        { key: 'input', label: 'Input' },
        { key: 'status', label: 'Status', format: 'number' },
        { key: 'error', label: 'Error' },
      ],
    },
  ],
};

export const lookupAsnOutput: OutputSchema = {
  fields: [
    { key: 'asn', label: 'Number', format: 'number' },
    { key: 'name', label: 'Name' },
    { key: 'country', label: 'Country Code' },
    { key: 'registry', label: 'Registry' },
    { key: 'allocated', label: 'Allocated' },
    { key: 'domain', label: 'Domain' },
    { key: 'type', label: 'Type' },
    { key: 'num_ips', label: 'IP Addresses', format: 'number' },
  ],
};

export const lookupDomainOutput: OutputSchema = {
  fields: [
    { key: 'domain', label: 'Domain' },
    { key: 'is_registered', label: 'Registered', format: 'boolean' },
    { key: 'is_disposable', label: 'Disposable', format: 'boolean' },
    { key: 'has_a', label: 'Has A', format: 'boolean' },
    { key: 'has_aaaa', label: 'Has AAAA', format: 'boolean' },
    { key: 'has_mx', label: 'Has MX', format: 'boolean' },
    { key: 'has_ns', label: 'Has NS', format: 'boolean' },
    { key: 'has_cname', label: 'Has CNAME', format: 'boolean' },
  ],
};
