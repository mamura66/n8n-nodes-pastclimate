/**
 * Credentials descriptor for PastClimate REST API (n8n community node).
 * Uses X-API-Key authentication plus X-PC-Connector: n8n telemetry header.
 */
export class PastClimateApi {
  name = 'pastClimateApi';
  displayName = 'PastClimate API';
  documentationUrl = 'https://developer.pastclimate.com/api/connectors/';
  properties = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Personal API key from pastclimate.com/account/api/ (starts with pc_live_).',
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://api.pastclimate.com/v1',
      required: true,
    },
  ];

  authenticate = {
    type: 'generic',
    properties: {
      headers: {
        'X-API-Key': '={{$credentials.apiKey}}',
        'X-PC-Connector': 'n8n',
      },
    },
  };

  test = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/me',
      method: 'GET',
    },
  };
}
