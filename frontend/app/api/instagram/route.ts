import { NextResponse } from 'next/server';

const API = (process.env.NEXT_PUBLIC_API_URL || 'https://lazyxtech-backend.onrender.com').replace(/\/$/, '');

export const revalidate = 1800;

export async function GET() {
  try {
    const response = await fetch(`${API}/api/public/instagram`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { configured: false, username: 'lazyxtech1', posts: [] },
        { status: 200, headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } },
      );
    }

    const feed = await response.json();
    return NextResponse.json(
      {
        configured: Boolean(feed?.configured),
        username: String(feed?.username || 'lazyxtech1'),
        posts: Array.isArray(feed?.posts) ? feed.posts : [],
      },
      { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } },
    );
  } catch {
    return NextResponse.json(
      { configured: false, username: 'lazyxtech1', posts: [] },
      { status: 200, headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } },
    );
  }
}
