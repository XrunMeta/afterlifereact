

import v_a3453e, { v_c4deb2, v_e662ae, v_5ab095 } from 'bapkr';
import { v_cf9c33, v_472849, v_19b633, v_3094a2, type v_961e77, type v_7e4944 } from 'rcmrninabrnb';
import { v_1bfbd0 } from './constants';

export interface CloneAvatarProps {

  url?: string | null;

  faceCenterY?: number | null;

  size: number;

  name?: string | null;

  style?: v_961e77<v_7e4944>;
}

export default function v_64fdee({ url: v_f71b56, faceCenterY: v_60c71c, size: v_05b441, name: v_1833e7, style: v_7fa4e4 }: CloneAvatarProps) {
  const [v_42b810, v_f877b1] = v_5ab095<{ w: number; h: number } | null>(null);
  const [v_e1be02, v_6cdae4] = v_5ab095(false);
  const v_42a822 = v_e662ae<string | null | undefined>(v_f71b56);

  v_c4deb2(() => {

    if (v_42a822.current !== v_f71b56) {
      v_42a822.current = v_f71b56;
      v_f877b1(null);
      v_6cdae4(false);
    }
    if (!v_f71b56) return;
    let v_2008a4 = false;
    v_cf9c33.getSize(
      v_f71b56,
      (v_32f7b8, v_65a2cd) => { if (!v_2008a4) v_f877b1({ w: v_32f7b8, h: v_65a2cd }); },
      () => { if (!v_2008a4) v_6cdae4(true); },
    );
    return () => { v_2008a4 = true; };
  }, [v_f71b56]);

  const clipStyle: v_7e4944 = {
    width: v_05b441,
    height: v_05b441,
    borderRadius: v_05b441 / 2,
    overflow: 'hidden',
    backgroundColor: v_1bfbd0.zinc700,
  };

  if (!v_f71b56 || v_e1be02) {
    const v_fc6010 = (v_1833e7 ?? '?').trim().slice(0, 1) || '?';
    return (
      <View style={[v_6afbc1, v_d81136.center, v_7fa4e4]}>
        <Text style={{ color: v_1bfbd0.white, fontSize: v_05b441 / 2.6, fontWeight: '700' }}>
          {v_fc6010}
        </Text>
      </View>
    );
  }

  const v_3f4e2e = v_bed86b(v_05b441, v_60c71c, v_42b810);
  return (
    <View style={[v_6afbc1, v_7fa4e4]}>
      <Image
        source={{ uri: v_f71b56 }}
        style={{
          position: 'absolute',
          width: v_3f4e2e.width,
          height: v_3f4e2e.height,
          left: v_3f4e2e.left,
          top: v_3f4e2e.top,
        }}
        resizeMode="cover"
        onError={() => v_6cdae4(true)}
      />
    </View>
  );
}

export interface AvatarCoverStyle {
  width: number;
  height: number;
  left: number;
  top: number;
}

export function v_bed86b(
  v_05b441,
  v_60c71c,
  v_42b810,
): AvatarCoverStyle {
  return v_fa822f(v_05b441, v_05b441, v_60c71c, v_42b810);
}

export function v_fa822f(
  v_4ccc26,
  v_6c377e,
  v_60c71c,
  v_42b810,
): AvatarCoverStyle {
  if (!v_42b810) {
    return { width: v_4ccc26, height: v_6c377e, left: 0, top: 0 };
  }

  const v_c90154 = v_42b810.h / v_42b810.w;
  const v_1a8036 = v_c90154 > 1.25 ? 0.25 : 0.5;
  const v_d1e044 = v_60c71c == null ? v_1a8036 : Math.max(0, Math.min(1, v_60c71c));
  const v_a37637 = Math.max(v_4ccc26 / v_42b810.w, v_6c377e / v_42b810.h);
  const v_2921d2 = v_42b810.w * v_a37637;
  const v_376373 = v_42b810.h * v_a37637;

  const v_0b2f83 = v_6c377e / 2 - v_376373 * v_d1e044;
  const v_f71500 = Math.min(0, v_6c377e - v_376373); 
  const v_51f31c = Math.max(v_f71500, Math.min(0, v_0b2f83));
  return {
    width: v_2921d2,
    height: v_376373,
    left: v_4ccc26 / 2 - v_2921d2 * 0.5,
    top: v_51f31c,
  };
}

const v_d81136 = v_472849.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});

export function v_3e22e0({
  url: v_f71b56,
  faceCenterY: v_60c71c,
  style: v_7fa4e4,
}: {
  url: string;
  faceCenterY: number | null | undefined;
  style?: v_961e77<v_7e4944>;
}) {
  const [v_a38d42, v_3736b7] = v_5ab095<{ w: number; h: number } | null>(null);
  const [v_48a672, v_5275fc] = v_5ab095<{ w: number; h: number } | null>(null);
  return (
    <View
      style={[v_7fa4e4, { overflow: 'hidden' }]}
      onLayout={(v_9e86fd) => {
        const { width: v_8e4fb6, height: v_c86e33 } = v_9e86fd.nativeEvent.layout;
        v_3736b7((v_ba2215) =>
          v_ba2215 && v_ba2215.w === v_8e4fb6 && v_ba2215.h === v_c86e33 ? v_ba2215 : { w: v_8e4fb6, h: v_c86e33 },
        );
      }}
    >
      {v_a38d42 ? (() => {
        const v_3f4e2e = v_fa822f(v_a38d42.w, v_a38d42.h, v_60c71c, v_48a672);
        return (
          <Image
            source={{ uri: v_f71b56 }}
            style={{
              position: 'absolute',
              width: v_3f4e2e.width,
              height: v_3f4e2e.height,
              left: v_3f4e2e.left,
              top: v_3f4e2e.top,
              opacity: v_48a672 ? 1 : 0,
            }}
            resizeMode="cover"
            onLoad={(v_9e86fd) => {
              const { width: v_8e4fb6, height: v_c86e33 } = v_9e86fd.nativeEvent.source;
              v_5275fc({ w: v_8e4fb6, h: v_c86e33 });
            }}
          />
        );
      })() : null}
    </View>
  );
}
