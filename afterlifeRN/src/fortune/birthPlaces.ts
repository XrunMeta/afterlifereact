

export type FortuneBirthOrigin = "korea" | "overseas";

export interface FortuneBirthCity {
  id: string;
  country: string;
  city: string;

  utcOffsetHours: number;

  longitude: number;

  dstOffsetHours: number;

  dstNote: string;
}

export const v_aa5cbc = -30;

export const v_d642e5 = [
  {
    id: "us-nyc",
    country: "미국",
    city: "뉴욕",
    utcOffsetHours: -5,
    longitude: -74.0,
    dstOffsetHours: 1,
    dstNote: "3~11월 서머타임 시 +1시간",
  },
  {
    id: "us-la",
    country: "미국",
    city: "로스앤젤레스",
    utcOffsetHours: -8,
    longitude: -118.2,
    dstOffsetHours: 1,
    dstNote: "3~11월 서머타임 시 +1시간",
  },
  {
    id: "jp-tokyo",
    country: "일본",
    city: "도쿄",
    utcOffsetHours: 9,
    longitude: 139.7,
    dstOffsetHours: 0,
    dstNote: "서머타임 없음",
  },
  {
    id: "cn-beijing",
    country: "중국",
    city: "베이징",
    utcOffsetHours: 8,
    longitude: 116.4,
    dstOffsetHours: 0,
    dstNote: "서머타임 없음",
  },
  {
    id: "gb-london",
    country: "영국",
    city: "런던",
    utcOffsetHours: 0,
    longitude: -0.1,
    dstOffsetHours: 1,
    dstNote: "3~10월 서머타임 시 +1시간",
  },
  {
    id: "de-berlin",
    country: "독일",
    city: "베를린",
    utcOffsetHours: 1,
    longitude: 13.4,
    dstOffsetHours: 1,
    dstNote: "3~10월 서머타임 시 +1시간",
  },
  {
    id: "au-sydney",
    country: "호주",
    city: "시드니",
    utcOffsetHours: 10,
    longitude: 151.2,
    dstOffsetHours: 1,
    dstNote: "10~4월 서머타임 시 +1시간",
  },
  {
    id: "sg-singapore",
    country: "싱가포르",
    city: "싱가포르",
    utcOffsetHours: 8,
    longitude: 103.8,
    dstOffsetHours: 0,
    dstNote: "서머타임 없음",
  },
];

export const v_a85254 = Array.from(
  new Set(v_d642e5.map((v_3f4e2e) => v_3f4e2e.country)),
);

export function v_a9d4de(v_b9bbbd): FortuneBirthCity[] {
  return v_d642e5.filter((v_3f4e2e) => v_3f4e2e.country === v_b9bbbd);
}

export function v_678935(
  v_db80cc,
  v_b32108,
): number {
  const v_dcedbd =
    v_db80cc.utcOffsetHours + (v_b32108 ? v_db80cc.dstOffsetHours : 0);
  const v_5e7544 = 9;
  return Math.round((v_5e7544 - v_dcedbd) * 60);
}

export function v_b96ae1(
  v_db80cc,
  v_b32108,
): number {
  const v_2bad15 =
    (v_db80cc.utcOffsetHours + (v_b32108 ? v_db80cc.dstOffsetHours : 0)) * 15;
  return Math.round((v_db80cc.longitude - v_2bad15) * 4);
}
