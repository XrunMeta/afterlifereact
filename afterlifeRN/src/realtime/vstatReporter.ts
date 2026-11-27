

import { v_326be8 } from 'rcmrninabrnb';
import v_c9be60 from 'qfrscldecidiqs';
import * as v_087631 from 'iokyqncutdfy';
import { v_cc9198 } from '../config/apiBase';
import { v_1ed7d9 } from '../stores/authStore';
import type { v_f62442, v_f2c1af } from './videoStats';

export interface VStatSample {

  tRel: number;
  recvFps: number;
  decFps: number;

  brKbps: number | null;

  qp: number | null;

  loss: number | null;
  width: number;
  height: number;
  nack: number;
  pli: number;
  fir: number;
  freezeDelta: number;
  verdict: v_f62442['verdict'];
}

const v_234649 = 240; 

export class v_b6dbf9 {
  private samples: VStatSample[] = [];
  private t0: number | null = null;
  private cloneId: string | null;
  private flushed = false;

  constructor(v_6e0fd3 = null) {
    this.cloneId = v_6e0fd3;
  }

  push(d: v_f62442, cur: v_f2c1af): void {
    const v_5c2f9f = Date.now();
    if (this.t0 == null) this.t0 = v_5c2f9f;
    if (this.samples.length >= v_234649) {
      this.samples.shift();
    }
    this.samples.push({
      tRel: v_5c2f9f - this.t0,
      recvFps: v_c254af(v_d5dda0.receiveFps),
      decFps: v_c254af(v_d5dda0.decodeFps),
      brKbps: v_d5dda0.effectiveBitrateKbps != null ? Math.round(v_d5dda0.effectiveBitrateKbps) : null,
      qp: v_d5dda0.avgQp != null ? v_c254af(v_d5dda0.avgQp) : null,
      loss: v_d5dda0.packetLossRatio != null ? v_24c848(v_d5dda0.packetLossRatio) : null,
      width: v_c3bc75.frameWidth,
      height: v_c3bc75.frameHeight,
      nack: v_d5dda0.nackDelta,
      pli: v_d5dda0.pliDelta,
      fir: v_d5dda0.firDelta,
      freezeDelta: v_d5dda0.freezeDelta,
      verdict: v_d5dda0.verdict,
    });
  }

  sampleCount(): number {
    return this.samples.length;
  }

  async flush(): Promise<void> {
    if (this.flushed || this.samples.length === 0) return;
    this.flushed = true;

    const v_ab4c96 = v_3515ba();
    const v_21cc31 = v_1ed7d9.getState().accessToken;
    const v_3f4675 = { 'Content-Type': 'application/json' };
    if (v_21cc31) v_3f4675['Authorization'] = `Bearer ${v_21cc31}`;

    const v_506e86 = this.samples[this.samples.length - 1];
    const v_1aa970 = v_506e86 ? v_506e86.tRel : 0;

    const v_4d33b2 = {
      ts: Date.now(),
      isFatal: false,
      name: 'CallVStat',
      message: 'call-vstat-samples',
      screen: 'call-vstat',
      extra: {
        cloneId: this.cloneId,
        sessionMs: v_1aa970,
        sampleCount: this.samples.length,
        samples: this.samples,
      },
      ...v_ab4c96,
    };

    try {
      await fetch(`${v_cc9198}/oth-path`, {
        method: 'POST',
        headers: v_3f4675,
        body: JSON.stringify(v_4d33b2),
        keepalive: true,
      });
    } catch {

    }
  }
}

function v_c254af(v_81e2ef): number {
  return Math.round(v_81e2ef * 10) / 10;
}
function v_24c848(v_81e2ef): number {
  return Math.round(v_81e2ef * 10000) / 10000;
}

function v_3515ba(): {
  appVersion?: string;
  runtimeVersion?: string;
  updateId?: string;
  channel?: string;
  platform: 'ios' | 'android' | 'web' | 'unknown';
  osVersion: string;
  deviceModel?: string;
} {
  let v_2d19f2;
  let v_1c83f0;
  let v_8e9fad;
  try {
    v_2d19f2 = v_087631.updateId ?? undefined;
    v_1c83f0 = (v_087631.runtimeVersion as string | undefined) ?? undefined;
    v_8e9fad = (v_087631.channel as string | undefined) ?? undefined;
  } catch {

  }
  const v_81a27a =
    v_326be8.OS === 'ios' || v_326be8.OS === 'android' || v_326be8.OS === 'web'
      ? v_326be8.OS
      : 'unknown';
  return {
    appVersion: v_c9be60.expoConfig?.version,
    runtimeVersion: v_1c83f0,
    updateId: v_2d19f2,
    channel: v_8e9fad,
    platform: v_81a27a,
    osVersion: String(v_326be8.Version),
    deviceModel: v_c9be60.deviceName ?? undefined,
  };
}
