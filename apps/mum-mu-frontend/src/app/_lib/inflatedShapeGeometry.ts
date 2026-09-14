import { BufferAttribute, BufferGeometry, type Shape, type Vector2 } from "three";

export interface InflateOptions {
  /** 그리드 간격(SVG 단위). 가장 작은 오목 반지름보다 충분히 작아야 홈·골 사이로 삼각형이 걸치지 않는다 */
  spacing: number;
  /** 가장자리 곡면의 폭 — 이 거리만큼 두꺼운 띠의 막 높이에서 최대 높이에 도달하고, 더 두꺼운 곳은 평평 */
  rimRadius: number;
  /** 최대 높이 */
  height: number;
  /** 윤곽 곡선 평탄화 분할 수 */
  curveDivisions: number;
  /** 푸아송 풀이 반복 횟수(SOR). 격자 한 변 길이 정도면 수렴 */
  iterations: number;
}

interface Sample {
  x: number;
  y: number;
  inside: boolean;
}

/**
 * 2D 윤곽(Shape)을 Illustrator "부풀리기(Inflate)"처럼 쿠션 형태로 세운 앞면 지오메트리.
 * 높이는 윤곽 안쪽에서 푸아송 방정식(∇²u = −1, 경계 u = 0)을 풀어 얻은 막(膜) 높이로 정한다 —
 * 거리장(SDF)은 가장 가까운 가장자리가 바뀌는 중심선에서 꺾여 능선이 생기지만, 막은 내부 어디서나 매끄럽다.
 * 돌출+베벨과 달리 홈·골이 곡면 폭을 제한하지 않고, 표면 전체에 곡률이 생겨 하이라이트가 곡면을 따라 흐른다.
 *
 * - 정점은 바운딩 박스 격자에서 만들되, 윤곽 밖의 정점은 가장 가까운 윤곽점으로 붙여 실루엣이 정확히 패스를 따른다
 * - 삼각형은 셋 중 하나라도 안쪽 정점이면 유지(전부 바깥이면 버림) — 골·홈 같은 오목 빈 공간을 가로지르지 않음
 * - SVG 좌표(y 아래로 증가)를 y-up으로 뒤집어 반환. 원점은 바운딩 박스 중심, z는 0(가장자리)~height(중앙)
 */
export const buildInflatedShapeGeometry = (
  shape: Shape,
  options: InflateOptions,
): BufferGeometry => {
  const { spacing, rimRadius, height, curveDivisions, iterations } = options;
  const outline = closedOutline(shape.extractPoints(curveDivisions).shape);
  const { minX, maxX, minY, maxY } = bounds(outline);
  const width = maxX - minX;
  const depthY = maxY - minY;
  const columns = Math.ceil(width / spacing) + 1;
  const rows = Math.ceil(depthY / spacing) + 1;
  const stepX = width / (columns - 1);
  const stepY = depthY / (rows - 1);

  const samples: Sample[] = new Array(columns * rows);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = minX + column * stepX;
      const y = minY + row * stepY;
      if (isInside(outline, x, y)) {
        samples[row * columns + column] = { x, y, inside: true };
      } else {
        const nearest = closestPointOnOutline(outline, x, y);
        samples[row * columns + column] = { x: nearest.x, y: nearest.y, inside: false };
      }
    }
  }

  const gridPosition = (index: number) => ({
    x: minX + (index % columns) * stepX,
    y: minY + Math.floor(index / columns) * stepY,
  });
  const membrane = solveMembrane(
    samples,
    columns,
    rows,
    outline,
    gridPosition,
    (stepX + stepY) / 2,
    iterations,
  );

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const positions = new Float32Array(samples.length * 3);
  samples.forEach((sample, index) => {
    positions[index * 3] = sample.x - centerX;
    // SVG y-down → y-up
    positions[index * 3 + 1] = centerY - sample.y;
    positions[index * 3 + 2] = sample.inside ? inflate(membrane[index] ?? 0, rimRadius, height) : 0;
  });

  const indices: number[] = [];
  const keep = (a: number, b: number, c: number) => {
    if (samples[a]?.inside || samples[b]?.inside || samples[c]?.inside) {
      indices.push(a, b, c);
    }
  };
  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const v00 = row * columns + column;
      const v10 = v00 + 1;
      const v01 = v00 + columns;
      const v11 = v01 + 1;
      // 격자 행은 SVG y(아래 방향)로 증가하므로, y-up 기준 반시계(앞면)가 되도록 감김을 맞춘다
      keep(v00, v11, v10);
      keep(v00, v01, v11);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

/**
 * ∇²u = −1 (안쪽), u = 0 (윤곽 위)을 SOR(과완화 가우스-자이델)로 푼다.
 * 폭 w인 띠의 중앙에서 u = w²/8 — 즉 √(8u)는 "그 지점이 속한 띠의 폭"과 같은 스케일이라 inflate()에서 그대로 쓴다.
 * 경계 조건은 격자 계단이 아니라 윤곽과 격자선의 실제 교차점에 건다(Shortley–Weller 불균등 스텐실) —
 * 계단 근사로 두면 대각선 가장자리를 따라 높이가 톱니처럼 흔들린다.
 */
const solveMembrane = (
  samples: Sample[],
  columns: number,
  rows: number,
  outline: Vector2[],
  gridPosition: (index: number) => { x: number; y: number },
  cell: number,
  iterations: number,
) => {
  const count = samples.length;
  const u = new Float32Array(count);
  // 방향별 가중치 (좌·우·상·하) — 이웃이 바깥이면 경계까지의 비율 θ(0~1)로 간격을 줄인 스텐실
  const weights = new Float32Array(count * 4);
  const weightSum = new Float32Array(count);
  const neighbourOffsets = [-1, 1, -columns, columns];
  for (let index = 0; index < count; index += 1) {
    const sample = samples[index];
    if (!sample?.inside) {
      continue;
    }
    const origin = gridPosition(index);
    const theta = neighbourOffsets.map((offset) => {
      const neighbourIndex = index + offset;
      if (samples[neighbourIndex]?.inside) {
        return 1;
      }
      const target = gridPosition(neighbourIndex);
      return Math.max(edgeCrossingFraction(outline, origin, target), 0.05);
    });
    const [left = 1, right = 1, up = 1, down = 1] = theta;
    const pairs: [number, number][] = [
      [left, right],
      [right, left],
      [up, down],
      [down, up],
    ];
    let sum = 0;
    pairs.forEach(([own, opposite], direction) => {
      const weight = 2 / (own * (own + opposite));
      weights[index * 4 + direction] = weight;
      sum += weight;
    });
    weightSum[index] = sum;
  }

  const source = cell * cell;
  const omega = 2 / (1 + Math.sin(Math.PI / Math.max(columns, rows)));
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (let row = 1; row < rows - 1; row += 1) {
      for (let column = 1; column < columns - 1; column += 1) {
        const index = row * columns + column;
        if (!samples[index]?.inside) {
          continue;
        }
        let weighted = 0;
        for (let direction = 0; direction < 4; direction += 1) {
          const offset = neighbourOffsets[direction] ?? 0;
          weighted += (weights[index * 4 + direction] ?? 0) * (u[index + offset] ?? 0);
        }
        const relaxed = (weighted + source) / (weightSum[index] || 1);
        u[index] = (1 - omega) * (u[index] ?? 0) + omega * relaxed;
      }
    }
  }
  return u;
};

/** 선분 from→to 가 윤곽과 처음 만나는 지점의 비율(0~1). 만나지 않으면 1 */
const edgeCrossingFraction = (
  outline: Vector2[],
  from: { x: number; y: number },
  to: { x: number; y: number },
) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  let nearest = 1;
  for (let index = 0; index < outline.length; index += 1) {
    const a = outline[index];
    const b = outline[(index + 1) % outline.length];
    if (!a || !b) {
      continue;
    }
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const denominator = dx * ey - dy * ex;
    if (Math.abs(denominator) < 1e-12) {
      continue;
    }
    const t = ((a.x - from.x) * ey - (a.y - from.y) * ex) / denominator;
    const s = ((a.x - from.x) * dy - (a.y - from.y) * dx) / denominator;
    if (t >= 0 && t <= 1 && s >= 0 && s <= 1) {
      nearest = Math.min(nearest, t);
    }
  }
  return nearest;
};

/**
 * 막 높이 → 표면 높이. √(8u)/rimRadius를 0~1로 잘라 타원 1/4 프로파일(가장자리 수직)에 태우되,
 * 순수 타원은 t > 0.7부터 사실상 평평해져 넓은 면이 판처럼 보이므로 완만한 경사(선형)를 1/4 섞어
 * 중앙까지 곡률이 이어지게 한다 — 그래야 키 라이트 방향으로 면 전체에 명암이 흐른다
 */
const inflate = (membrane: number, rimRadius: number, height: number) => {
  const t = Math.min(Math.sqrt(Math.max(membrane, 0) * 8) / rimRadius, 1);
  const ellipse = Math.sqrt(1 - (1 - t) * (1 - t));
  return height * (0.75 * ellipse + 0.25 * t);
};

const closedOutline = (points: Vector2[]) => {
  const [first] = points;
  const last = points[points.length - 1];
  if (points.length > 1 && first && last && first.distanceToSquared(last) < 1e-9) {
    return points.slice(0, -1);
  }
  return points;
};

const bounds = (points: Vector2[]) => {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }
  return { minX, maxX, minY, maxY };
};

const closestPointOnOutline = (outline: Vector2[], px: number, py: number) => {
  let best = { x: px, y: py, distance: Infinity };
  for (let index = 0; index < outline.length; index += 1) {
    const a = outline[index];
    const b = outline[(index + 1) % outline.length];
    if (!a || !b) {
      continue;
    }
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const lengthSquared = abx * abx + aby * aby;
    const t =
      lengthSquared === 0
        ? 0
        : Math.max(0, Math.min(1, ((px - a.x) * abx + (py - a.y) * aby) / lengthSquared));
    const x = a.x + abx * t;
    const y = a.y + aby * t;
    const distance = Math.hypot(px - x, py - y);
    if (distance < best.distance) {
      best = { x, y, distance };
    }
  }
  return best;
};

/** 짝홀 교차 판정 */
const isInside = (outline: Vector2[], px: number, py: number) => {
  let inside = false;
  for (
    let index = 0, previous = outline.length - 1;
    index < outline.length;
    previous = index, index += 1
  ) {
    const a = outline[index];
    const b = outline[previous];
    if (!a || !b) {
      continue;
    }
    const crosses = a.y > py !== b.y > py;
    if (crosses && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
};
