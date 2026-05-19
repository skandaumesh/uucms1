import { NextResponse } from 'next/server';
import { initiateLogin } from '@/services/uucms/login';

export const maxDuration = 30; // Vercel serverless timeout (seconds)

export async function GET() {
  try {
    const data = await initiateLogin();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Initiate login error:', error?.message || error);
    
    const message = error?.message || 'Failed to initiate login';
    const isTimeout = message.includes('timeout') || error?.code === 'ECONNABORTED';
    const isNetwork = error?.code === 'ECONNREFUSED' || error?.code === 'ENOTFOUND' || error?.code === 'ECONNRESET';
    
    if (isTimeout) {
      return NextResponse.json(
        { error: 'UUCMS portal is slow or unreachable. Please try again.' },
        { status: 504 }
      );
    }
    
    if (isNetwork) {
      return NextResponse.json(
        { error: 'Cannot reach UUCMS portal. The government server may be down.' },
        { status: 502 }
      );
    }
    
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
