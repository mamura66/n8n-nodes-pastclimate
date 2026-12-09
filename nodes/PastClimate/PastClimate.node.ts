import { buildPastClimateRequest, type PastClimateOperation } from './requestConfig';

/**
 * n8n Community Node wrapping the PastClimate historical climate & industry API.
 */
export class PastClimate {
  description = {
    displayName: 'PastClimate',
    name: 'pastClimate',
    icon: 'file:pastclimate.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Query historical weather, 30-year climate normals, spray windows, solar, wind, insurance & logistics risk.',
    defaults: { name: 'PastClimate' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'pastClimateApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        default: 'daily',
        options: [
          { name: 'Search Locations (0 credits)', value: 'locationSearch' },
          { name: 'Nearest Location (0 credits)', value: 'locationNearest' },
          { name: 'Daily Weather History', value: 'daily' },
          { name: 'Climate Normals', value: 'normals' },
          { name: 'Climate Thresholds & Percentiles', value: 'thresholds' },
          { name: 'Degree Days (HDD / CDD / GDD)', value: 'degreeDays' },
          { name: 'Agriculture Spray Windows', value: 'sprayWindows' },
          { name: 'Solar Variability (P10-P90)', value: 'solarVariability' },
          { name: 'Wind Rose & Hub Height', value: 'windRose' },
          { name: 'Insurance Return Periods', value: 'insuranceExceedance' },
          { name: 'Logistics Cold-Chain Lane', value: 'logisticsLane' },
        ],
      },
      {
        displayName: 'Search Query',
        name: 'query',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['locationSearch'] } },
      },
      {
        displayName: 'Latitude',
        name: 'lat',
        type: 'number',
        default: 0,
        displayOptions: { show: { operation: ['locationNearest'] } },
      },
      {
        displayName: 'Longitude',
        name: 'lon',
        type: 'number',
        default: 0,
        displayOptions: { show: { operation: ['locationNearest'] } },
      },
      {
        displayName: 'Location (country/slug or lat,lon)',
        name: 'location',
        type: 'string',
        default: 'us/austin-tx',
        displayOptions: { hide: { operation: ['locationSearch', 'locationNearest'] } },
      },
      {
        displayName: 'Start Date (YYYY-MM-DD)',
        name: 'start',
        type: 'string',
        default: '2025-05-01',
        displayOptions: { show: { operation: ['daily', 'thresholds', 'degreeDays'] } },
      },
      {
        displayName: 'End Date (YYYY-MM-DD)',
        name: 'end',
        type: 'string',
        default: '2025-05-07',
        displayOptions: { show: { operation: ['daily', 'thresholds', 'degreeDays'] } },
      },
      {
        displayName: 'Date (YYYY-MM-DD)',
        name: 'date',
        type: 'string',
        default: '2025-05-01',
        displayOptions: { show: { operation: ['sprayWindows'] } },
      },
      {
        displayName: 'Days',
        name: 'days',
        type: 'number',
        default: 1,
        displayOptions: { show: { operation: ['sprayWindows'] } },
      },
      {
        displayName: 'Month (1-12, optional)',
        name: 'month',
        type: 'number',
        default: 0,
        displayOptions: { show: { operation: ['normals'] } },
      },
      {
        displayName: 'Years',
        name: 'years',
        type: 'number',
        default: 10,
        displayOptions: { show: { operation: ['solarVariability', 'windRose'] } },
      },
      {
        displayName: 'Hub Height (m)',
        name: 'hub',
        type: 'number',
        default: 100,
        displayOptions: { show: { operation: ['windRose'] } },
      },
      {
        displayName: 'Variable',
        name: 'variable',
        type: 'options',
        default: 'rain',
        options: [
          { name: 'Rain', value: 'rain' },
          { name: 'Heat', value: 'heat' },
          { name: 'Cold', value: 'cold' },
          { name: 'Wind', value: 'wind' },
        ],
        displayOptions: { show: { operation: ['insuranceExceedance'] } },
      },
      {
        displayName: 'Trigger Threshold (optional)',
        name: 'threshold',
        type: 'number',
        default: 50,
        displayOptions: { show: { operation: ['insuranceExceedance'] } },
      },
      {
        displayName: 'Units',
        name: 'units',
        type: 'options',
        default: 'metric',
        options: [
          { name: 'Metric (C, mm, m/s)', value: 'metric' },
          { name: 'Imperial (F, in, mph)', value: 'imperial' },
        ],
        displayOptions: { show: { operation: ['daily', 'normals', 'thresholds', 'degreeDays', 'sprayWindows'] } },
      },
    ],
  };

  async execute(this: any): Promise<any[][]> {
    const items = this.getInputData();
    const creds = await this.getCredentials('pastClimateApi');
    const out: any[] = [];

    for (let i = 0; i < items.length; i++) {
      const operation = this.getNodeParameter('operation', i) as PastClimateOperation;
      const monthRaw = operation === 'normals' ? (this.getNodeParameter('month', i, 0) as number) : 0;
      const req = buildPastClimateRequest({
        baseUrl: creds.baseUrl,
        operation,
        query: operation === 'locationSearch' ? this.getNodeParameter('query', i) : undefined,
        lat: operation === 'locationNearest' ? this.getNodeParameter('lat', i) : undefined,
        lon: operation === 'locationNearest' ? this.getNodeParameter('lon', i) : undefined,
        location: !['locationSearch', 'locationNearest'].includes(operation) ? this.getNodeParameter('location', i) : undefined,
        start: ['daily', 'thresholds', 'degreeDays'].includes(operation) ? this.getNodeParameter('start', i) : undefined,
        end: ['daily', 'thresholds', 'degreeDays'].includes(operation) ? this.getNodeParameter('end', i) : undefined,
        date: operation === 'sprayWindows' ? this.getNodeParameter('date', i) : undefined,
        days: operation === 'sprayWindows' ? this.getNodeParameter('days', i, 1) : undefined,
        month: monthRaw > 0 ? monthRaw : undefined,
        years: ['solarVariability', 'windRose'].includes(operation) ? this.getNodeParameter('years', i, 10) : undefined,
        hub: operation === 'windRose' ? this.getNodeParameter('hub', i, 100) : undefined,
        variable: operation === 'insuranceExceedance' ? this.getNodeParameter('variable', i, 'rain') : undefined,
        threshold: operation === 'insuranceExceedance' ? this.getNodeParameter('threshold', i, undefined) : undefined,
        units: ['daily', 'normals', 'thresholds', 'degreeDays', 'sprayWindows'].includes(operation)
          ? this.getNodeParameter('units', i, 'metric')
          : 'metric',
      });

      const body = await this.helpers.httpRequest({
        method: req.method,
        url: req.url,
        headers: {
          'X-API-Key': creds.apiKey,
          'X-PC-Connector': 'n8n',
        },
        json: true,
      });
      out.push({ json: body?.data ?? body, pairedItem: { item: i } });
    }
    return [out];
  }
}
