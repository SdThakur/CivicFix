import { ImageResponse } from 'next/og';
import { MARYLAND_PATH } from '@/components/maryland/Symbols';

export const alt = 'CivicFix: report and track infrastructure repairs across Maryland';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Simplified flag band: Calvert gold/black and Crossland red/white blocks.
const BAND = ['#ffc72c', '#0b0b0c', '#b61825', '#ffffff'];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: '#fbf9f3',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', height: 18, width: '100%' }}>
          {Array.from({ length: 80 }).map((_, i) => (
            <div key={i} style={{ flex: 1, background: BAND[i % 4] }} />
          ))}
        </div>

        <div style={{ display: 'flex', flex: 1, position: 'relative', padding: '72px 80px' }}>
          <svg
            width="760"
            height="406"
            viewBox="-4 -4 356 190"
            style={{ position: 'absolute', right: -40, bottom: 20, opacity: 0.16 }}
          >
            <path d={MARYLAND_PATH} fill="#e6eef6" stroke="#1f4e79" strokeWidth="2" />
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 780 }}>
            <div
              style={{
                display: 'flex',
                alignSelf: 'flex-start',
                padding: '8px 20px',
                borderRadius: 999,
                background: '#ffc72c',
                color: '#0b0b0c',
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              Built for Maryland communities
            </div>
            <div style={{ display: 'flex', marginTop: 28, fontSize: 92, fontWeight: 900, color: '#0b0b0c', letterSpacing: -2 }}>
              CivicFix
            </div>
            <div style={{ display: 'flex', marginTop: 8, fontSize: 40, fontWeight: 700, color: '#0b0b0c', lineHeight: 1.2 }}>
              Turn street hazards into verified repairs.
            </div>
            <div style={{ display: 'flex', marginTop: 24, fontSize: 28, color: '#1f4e79', fontWeight: 600 }}>
              From Garrett to Worcester — all 24 jurisdictions
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
