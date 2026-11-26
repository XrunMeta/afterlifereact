

import { v_c4deb2, v_e662ae, v_5ab095 } from 'bapkr';
import {
  v_0e643a,
  v_9b9e9c,
  type v_f2c1af,
  type v_bc34af,
} from './videoStats';

const v_fbb4dd = 2000; 

export function v_94ee5b(v_328259) {
  const [v_ec73fb, v_f46c9a] = v_5ab095(false);
  const v_b8908d = v_e662ae(v_328259.getStatsReport);
  v_c4deb2(() => {
    v_b8908d.current = v_328259.getStatsReport;
  });

  const v_7d36b1 = v_328259.pollMs ?? v_fbb4dd;
  const v_81ed6d = v_328259.stallTicks ?? 2;
  const v_e19f14 = v_328259.recoverTicks ?? 2;
  const v_d20c84 = v_328259.enabled;

  v_c4deb2(() => {
    if (!v_d20c84) {
      v_f46c9a(false);
      return;
    }
    let v_f8b770 = true;
    let prev: v_f2c1af | null = null;
    let v_273264 = 0;
    let v_5170a9 = 0;
    let v_a146ee = false;

    const v_cb36b1 = setInterval(() => {
      void (async () => {
        try {
          const v_e2a85c = v_b8908d.current();
          const v_2888b4 = v_e2a85c ? await v_e2a85c : null;
          if (!v_f8b770) return;
          const v_c3bc75 = v_0e643a(v_2888b4);
          if (!v_c3bc75) return;
          if (!v_ba2215) {
            v_ba2215 = v_c3bc75;
            return;
          }
          const v_d5dda0 = v_9b9e9c(v_ba2215, v_c3bc75);
          v_ba2215 = v_c3bc75;
          if (!v_d5dda0) return;

          const v_d98ae0 = v_d5dda0.verdict !== 'ok';
          if (v_d98ae0) {
            v_273264++;
            v_5170a9 = 0;
          } else {
            v_5170a9++;
            v_273264 = 0;
          }

          if (!v_a146ee && v_273264 >= v_81ed6d) {
            v_a146ee = true;
            v_f46c9a(true);
          } else if (v_a146ee && v_5170a9 >= v_e19f14) {
            v_a146ee = false;
            v_f46c9a(false);
          }
        } catch {

        }
      })();
    }, v_7d36b1);

    return () => {
      v_f8b770 = false;
      clearInterval(v_cb36b1);
    };
  }, [v_d20c84, v_7d36b1, v_81ed6d, v_e19f14]);

  return v_ec73fb;
}

export type { v_bc34af };
