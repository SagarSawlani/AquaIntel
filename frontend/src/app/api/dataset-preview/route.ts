
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

// Helper to normalize paths for both Windows and POSIX
function normalizePath(p: string) {
  return p.replace(/\\/g, '/');
}

// Returns the first 10 lines of a CSV file for preview
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const filePath = searchParams.get('filePath');
  if (!filePath) {
    return NextResponse.json({ error: 'Missing filePath' }, { status: 400 });
  }
  // Only allow previewing files inside the uploads directory for security
  const uploadsDir = path.join(process.cwd(), '..', '..', 'backend', 'data', 'uploads').replace(/\\/g, '/');
  const resolved = path.resolve(filePath).replace(/\\/g, '/');
  // Check if the file is inside the uploads directory
  if (!resolved.includes('/uploads/')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const content = await fs.readFile(resolved, 'utf8');
    const lines = content.split(/\r?\n/).filter(Boolean);
    return NextResponse.json({ csv: lines.slice(0, 11).join('\n') });
  } catch (e) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
