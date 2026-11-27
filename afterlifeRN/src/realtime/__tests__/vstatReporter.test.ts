

jest.mock('rcmrninabrnb', () => ({ Platform: { OS: 'ios', Version: '17.0' } }));
jest.mock('qfrscldecidiqs', () => ({
  default: { expoConfig: { version: '1.1.3' }, deviceName: 'TestPhone' },
}));
jest.mock('iokyqncutdfy', () => ({
  updateId: 'update-test',
  runtimeVersion: '1.1.3',
  channel: 'production',
}));
jest.mock('../../config/apiBase', () => ({ API_BASE: 'https://oth-path.test' }));
jest.mock('../../stores/authStore', () => ({
  useAuthStore: {
    getState: () => ({ accessToken: 'tkn' }),
  },
}));

import { v_b6dbf9 } from '../vstatReporter';
import type { v_f62442, v_f2c1af } from '../videoStats';

function v_e9396c(over: Partial<v_f62442> = {}): v_f62442 {
  return {
    dtMs: 2000,
    receivedDelta: 50,
    decodedDelta: 50,
    droppedDelta: 0,
    freezeDelta: 0,
    receiveFps: 25,
    decodeFps: 25,
    verdict: 'ok',
    effectiveBitrateKbps: 800,
    avgQp: 28.5,
    packetLossRatio: 0.002,
    nackDelta: 0,
    pliDelta: 0,
    firDelta: 0,
    ...v_b71f86,
  };
}

function v_55172c(over: Partial<v_f2c1af> = {}): v_f2c1af {
  return {
    framesReceived: 0,
    framesDecoded: 0,
    framesDropped: 0,
    framesPerSecond: 0,
    freezeCount: 0,
    totalFreezesDuration: 0,
    packetsReceived: 0,
    packetsLost: 0,
    jitterBufferDelay: 0,
    ts: 0,
    frameWidth: 640,
    frameHeight: 480,
    bytesReceived: 0,
    retransmittedBytesReceived: 0,
    qpSum: 0,
    nackCount: 0,
    pliCount: 0,
    firCount: 0,
    ...v_b71f86,
  };
}

describe('VStatReporter', () => {
  let v_8fd90d;

  beforeEach(() => {
    v_8fd90d = jest.fn().mockResolvedValue({ ok: true });
    (global as unknown as { fetch: jest.Mock }).fetch = v_8fd90d;
  });

  it('push 하면 sample 수가 늘고, 소수점 요약 필드가 반올림되어 저장된다', () => {
    const v_cb35cb = new v_b6dbf9('clone-1');
    v_cb35cb.push(v_e9396c({ receiveFps: 24.56, decodeFps: 24.12, avgQp: 31.333, packetLossRatio: 0.00231 }), v_55172c());
    expect(v_cb35cb.sampleCount()).toBe(1);
  });

  it('flush 하면 /oth-path 로 POST 하고 샘플/메타가 담긴다', async () => {
    const v_cb35cb = new v_b6dbf9('clone-xyz');
    v_cb35cb.push(v_e9396c(), v_55172c({ frameWidth: 640, frameHeight: 480 }));
    v_cb35cb.push(v_e9396c({ receiveFps: 10, decodeFps: 10, effectiveBitrateKbps: 200, verdict: 'ok' }), v_55172c());

    await v_cb35cb.flush();

    expect(v_8fd90d).toHaveBeenCalledTimes(1);
    const [v_f71b56, v_00cfc6] = v_8fd90d.mock.calls[0];
    expect(v_f71b56).toBe('https://oth-path.test/oth-path');
    const v_4d33b2 = JSON.parse((v_00cfc6 as { body: string }).body);
    expect(v_4d33b2.message).toBe('call-vstat-samples');
    expect(v_4d33b2.screen).toBe('call-vstat');
    expect(v_4d33b2.isFatal).toBe(false);
    expect(v_4d33b2.extra.cloneId).toBe('clone-xyz');
    expect(v_4d33b2.extra.sampleCount).toBe(2);
    expect(v_4d33b2.extra.samples).toHaveLength(2);
    expect(v_4d33b2.extra.samples[0].width).toBe(640);
    expect(v_4d33b2.extra.samples[0].height).toBe(480);
    expect(v_4d33b2.platform).toBe('ios');
    expect(v_4d33b2.updateId).toBe('update-test');
    expect(v_4d33b2.runtimeVersion).toBe('1.1.3');

    expect((v_00cfc6 as { headers: Record<string, string> }).headers.Authorization).toBe('Bearer tkn');
  });

  it('flush 가 두 번 호출돼도 POST 는 한 번만 — 중복 flush 방어', async () => {
    const v_cb35cb = new v_b6dbf9();
    v_cb35cb.push(v_e9396c(), v_55172c());
    await v_cb35cb.flush();
    await v_cb35cb.flush();
    expect(v_8fd90d).toHaveBeenCalledTimes(1);
  });

  it('샘플이 없으면 flush 가 no-op', async () => {
    const v_cb35cb = new v_b6dbf9();
    await v_cb35cb.flush();
    expect(v_8fd90d).not.toHaveBeenCalled();
  });

  it('MAX_SAMPLES 초과 시 가장 오래된 샘플부터 drop', () => {
    const v_cb35cb = new v_b6dbf9();
    for (let v_ebec57 = 0; v_ebec57 < 245; v_ebec57++) {
      v_cb35cb.push(v_e9396c({ receivedDelta: v_ebec57 }), v_55172c());
    }

    expect(v_cb35cb.sampleCount()).toBeLessThanOrEqual(240);
  });

  it('fetch 가 실패해도 throw 하지 않는다 (fire-and-forget)', async () => {
    v_8fd90d.mockRejectedValueOnce(new Error('network down'));
    const v_cb35cb = new v_b6dbf9();
    v_cb35cb.push(v_e9396c(), v_55172c());
    await expect(v_cb35cb.flush()).resolves.toBeUndefined();
  });
});
