import { NextResponse } from 'next/server';
import { routeRequestSchema } from '@/lib/routing/validation';
import { fetchOsrmRoute, OsrmError } from '@/lib/routing/osrm';

export const runtime = 'nodejs';

// Endpoint POST /api/route untuk ambil geometri rute jalan antara dua titik dari OSRM
export async function POST(request: Request) {
  try {
    // Cek ukuran body request dulu sebelum diproses
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > 16_384) {
      return NextResponse.json(
        {
          error: {
            code: 'PAYLOAD_TOO_LARGE',
            message: 'Ukuran permintaan terlalu besar.',
          },
        },
        { status: 400 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_JSON',
            message: 'Body permintaan harus berupa JSON yang valid.',
          },
        },
        { status: 400 }
      );
    }

    const parsed = routeRequestSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: firstIssue?.message || 'Input rute tidak valid.',
          },
        },
        { status: 400 }
      );
    }

    const result = await fetchOsrmRoute(parsed.data.from, parsed.data.to);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof OsrmError) {
      return NextResponse.json(
        {
          error: {
            code: err.code,
            message: err.message,
          },
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Terjadi kesalahan internal saat mengambil geometri rute.',
        },
      },
      { status: 500 }
    );
  }
}
