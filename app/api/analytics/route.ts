import { NextResponse } from 'next/server';
import { BetaAnalyticsDataClient } from '@google-analytics/data';

const analyticsDataClient = new BetaAnalyticsDataClient({
  credentials: {
    client_email: process.env.GA_CLIENT_EMAIL,
    private_key: process.env.GA_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Fix newlines
  },
});

export async function GET() {
  const propertyId = process.env.GA_PROPERTY_ID;

  try {
    const [response] = await analyticsDataClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }],
      dimensions: [{ name: 'pagePath' }],
      metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
    });

    // Format rows neatly for consumption
    const reportData = response.rows?.map(row => ({
      page: row.dimensionValues?.[0]?.value,
      views: row.metricValues?.[0]?.value,
      users: row.metricValues?.[1]?.value,
    })) || [];

    return NextResponse.json({ data: reportData });
  } catch (error) {
    console.error('GA4 Reporting Error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}