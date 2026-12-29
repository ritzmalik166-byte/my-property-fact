import { NextResponse } from 'next/server';
import { filterHiddenBuilders } from '@/app/_global_components/hiddenBuilderUtils';
import { slimBuilderListForNav } from '@/lib/slimSiteCatalog';

export const revalidate = 300;

export async function GET() {
  const apiBase = String(process.env.NEXT_PUBLIC_API_URL || '').trim();
  if (!apiBase) {
    return NextResponse.json({ builders: [] }, { status: 200 });
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(`${apiBase}builder/get-all`, {
        next: { revalidate: 300 },
      });
      if (!res.ok) continue;
      const data = await res.json();
      const raw = Array.isArray(data?.builders)
        ? data.builders
        : Array.isArray(data)
          ? data
          : [];
      const builders = slimBuilderListForNav(filterHiddenBuilders(raw)).filter(
        (b) => b?.builderName && b?.slugUrl
      );
      return NextResponse.json(
        { builders },
        {
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
          },
        }
      );
    } catch {
      // Retry once on transient network error
    }
  }

  return NextResponse.json({ builders: [] }, { status: 200 });
}
