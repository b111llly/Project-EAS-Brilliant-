import { NextResponse } from 'next/server';
import { matrixRequestSchema } from '@/lib/routing/validation';
import { fetchOsrmMatrix, OsrmError } from '@/lib/routing/osrm';

export const runtime = 'nodejs';

// Endpoint POST /api/matrix untuk ambil matriks jarak & durasi antar titik dari OSRM
export async function POST(request: Request) {
  try {
    // Batasi ukuran payload biar request tidak terlalu besar
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > 32_768) {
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

    const parsed = matrixRequestSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: firstIssue?.message || 'Input titik tidak valid.',
          },
        },
        { status: 400 }
      );
    }

    const result = await fetchOsrmMatrix(parsed.data.stops);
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
          message: 'Terjadi kesalahan internal saat menghitung matriks jarak.',
        },
      },
      { status: 500 }
    );
  }
}
