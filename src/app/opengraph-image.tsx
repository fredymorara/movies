import { ImageResponse } from 'next/og';
import { APP_NAME } from '@/lib/seo';

export const alt = `${APP_NAME} — Stream Movies & TV Shows`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#030305',
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(225, 29, 72, 0.28) 0%, rgba(136, 19, 55, 0.1) 35%, rgba(3, 3, 5, 1) 72%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
          padding: '64px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '28px',
            marginBottom: '28px',
          }}
        >
          <div
            style={{
              width: '104px',
              height: '104px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #E11D48 0%, #881337 100%)',
              border: '3px solid rgba(255, 255, 255, 0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 48px rgba(225, 29, 72, 0.45)',
            }}
          >
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
              <path
                d="M7 3H18C18.5523 3 19 3.44772 19 4V7C19 7.55228 18.5523 8 18 8H12V11H16.5C17.0523 11 17.5 11.4477 17.5 12V15C17.5 15.5523 17.0523 16 16.5 16H12V20C12 20.5523 11.5523 21 11 21H8C7.44772 21 7 20.5523 7 20V3Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '76px',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 1,
            }}
          >
            <span style={{ color: '#FFFFFF' }}>Flic</span>
            <span style={{ color: '#E11D48', marginLeft: '16px' }}>Movies</span>
          </div>
        </div>

        <div
          style={{
            fontSize: '28px',
            fontWeight: 500,
            color: '#D4D4D8',
            letterSpacing: '-0.01em',
            textAlign: 'center',
          }}
        >
          Movies &amp; TV Shows in HD • Fast, Lightweight, Ad-Free
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
