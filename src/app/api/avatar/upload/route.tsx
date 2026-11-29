import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';

export async function POST(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get('filename');
  const folder = searchParams.get('folder');
  console.log('filename', filename);
  console.log('folder', folder);

  if (folder && folder !== 'banners') {
    return NextResponse.json({ error: 'Invalid folder' }, { status: 400 });
  }

  if (!filename) {
    return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
  }

  const safeFilename = filename.split(/[\\/]/).pop();
  if (!safeFilename || safeFilename === '.' || safeFilename === '..') {
    return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
  }

  const pathname = folder === 'banners'
  ? `banners/${safeFilename}`
  : safeFilename;
  
  if (!request.body) {
    return NextResponse.json({ error: 'Request body is required' }, { status: 400 });
  }
  
  try {
    const blob = await put(pathname, request.body, {
      access: 'private',
    });
    return NextResponse.json(blob);
  } catch (error) {
    console.error('Error uploading file to Vercel Blob na api:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to upload file na api' }, 
      { status: 500 });
  }


  
}
