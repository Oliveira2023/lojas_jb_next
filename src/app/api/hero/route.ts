// src/app/api/hero/route.ts
import pool from '@/app/api/db';

export async function GET() {
  // const { searchParams } = new URL(request.url);
  try {
    const result = await pool.query(
      `
      SELECT * FROM hero_banners hb
        ORDER BY hb.title ASC
      `,
      []
    );
    return Response.json(result.rows);

  } catch (error) {
    console.error('Error fetching hero banners:', error);
    return Response.json({ error: 'Failed to fetch hero banners' }, { status: 500 });
  }
}
