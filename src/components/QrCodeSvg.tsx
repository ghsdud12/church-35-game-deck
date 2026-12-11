import { useMemo } from 'react';
import { encodeQrMatrix } from '../utils/qr';

export default function QrCodeSvg({
  value,
  size = 220,
}: {
  value: string;
  size?: number;
}) {
  const matrix = useMemo(() => {
    try {
      return encodeQrMatrix(value || 'http://127.0.0.1:8799/play');
    } catch {
      return [];
    }
  }, [value]);

  if (matrix.length === 0) return null;

  const quiet = 3;
  const dim = matrix.length + quiet * 2;
  const rects: string[] = [];
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) {
        rects.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${dim} ${dim}`}
      role="img"
      aria-label={`입장 QR 코드: ${value}`}
      shapeRendering="crispEdges"
      style={{
        display: 'block',
        width: '100%',
        height: 'auto',
        maxWidth: size,
        borderRadius: 14,
        background: '#FFFFFF',
      }}
    >
      <rect width={dim} height={dim} fill="#FFFFFF" />
      <path d={rects.join('')} fill="#1A1816" />
    </svg>
  );
}
