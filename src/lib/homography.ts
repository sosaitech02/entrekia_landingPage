export interface Point2D {
  x: number;
  y: number;
}

/**
 * Calcula la transformación CSS matrix3d(...) exacta que mapea un rectángulo
 * (0,0)-(srcW,srcH) hacia 4 esquinas destino [TL, TR, BR, BL] en píxeles.
 * Usar con `position: absolute; top: 0; left: 0; transform-origin: 0 0;`
 * y SIN `perspective` en el contenedor padre.
 */
export function computeCssMatrix3d(
  srcW: number,
  srcH: number,
  dst: [Point2D, Point2D, Point2D, Point2D]
): string {
  const src: Point2D[] = [
    { x: 0, y: 0 },
    { x: srcW, y: 0 },
    { x: srcW, y: srcH },
    { x: 0, y: srcH },
  ];

  // Sistema lineal 8x8 para homografía proyectiva H (con h8 = 1)
  const M: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    M.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }

  // Eliminación Gauss-Jordan con pivoteo parcial
  const n = 8;
  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
    }
    [M[col], M[maxRow]] = [M[maxRow], M[col]];

    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-12) return "none";

    for (let j = col; j <= n; j++) M[col][j] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }

  const h = M.map((row) => row[n]);
  // Orden column-major exigido por CSS matrix3d()
  const css = [
    h[0], h[3], 0, h[6],
    h[1], h[4], 0, h[7],
    0, 0, 1, 0,
    h[2], h[5], 0, 1,
  ];
  return `matrix3d(${css.map((v) => Number(v.toFixed(8))).join(",")})`;
}
