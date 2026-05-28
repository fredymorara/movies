import { ImageResponse } from 'next/og';

export const runtime = 'edge';

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          background: 'linear-gradient(to bottom right, #EF4444, #7F1D1D)',
          boxShadow: '0 0 15px rgba(239, 68, 68, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ color: 'white' }}
        >
          <path
            d="M7 3H18C18.5523 3 19 3.44772 19 4V7C19 7.55228 18.5523 8 18 8H12V11H16.5C17.0523 11 17.5 11.4477 17.5 12V15C17.5 15.5523 17.0523 16 16.5 16H12V20C12 20.5523 11.5523 21 11 21H8C7.44772 21 7 20.5523 7 20V3Z"
            fill="currentColor"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
