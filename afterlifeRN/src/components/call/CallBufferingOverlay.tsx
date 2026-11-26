

import v_a3453e from 'bapkr';
import { v_3094a2, v_19b633, v_39a996, v_472849 } from 'rcmrninabrnb';
import { v_772971 } from 'jmpfvteuuztnp';

export interface CallBufferingOverlayProps {
  visible: boolean;
}

export default function v_47cfcc({ visible: v_cf55be }: CallBufferingOverlayProps) {
  const { t: v_8d41d7 } = v_772971();
  if (!v_cf55be) return null;
  return (
    <View pointerEvents="none" style={v_d81136.container}>
      <View style={v_d81136.pill}>
        <ActivityIndicator size="small" color="#ffffff" />
        <Text style={v_d81136.text}>
          {v_8d41d7('call.buffering', { defaultValue: '연결 상태가 불안정해요' })}
        </Text>
      </View>
    </View>
  );
}

const v_d81136 = v_472849.create({
  container: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 25,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  text: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
});
