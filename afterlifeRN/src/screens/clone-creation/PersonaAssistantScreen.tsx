

import { v_889fad } from '../../stores/dialogStore';
import { v_5401ae } from '../../testIDs';
import v_a3453e, {
  v_de06a3,
  v_c4deb2,
  v_df9f57,
  v_e662ae,
  v_5ab095,
} from 'bapkr';
import {
  v_3094a2,
  v_19b633,
  v_472849,
  v_79c4f2,
  v_4623af,
  v_326be8,
  v_e767d1,
  v_0e1f26,
  v_122070,
  v_39a996,
  v_cf9c33,
} from 'rcmrninabrnb';
import { v_dec439 } from 'zvyjokvuouwvifyzks';
import { v_e0068c } from 'vvfgtwbmdpbnvhtfbtbgudicfmpscw';
import { v_772971 } from 'jmpfvteuuztnp';
import type { v_390fcc } from 'xpfgrcdafpntkgxfmgxpxnedjkvmtc';
import type { v_2b51a5 } from '../../navigation/types';

import { v_1bfbd0, v_9b1a04, v_e3d001, v_8f28b1 } from '../../components/constants';
import { v_194498 } from '../../stores/cloneStore';
import { v_1ed7d9 } from '../../stores/authStore';
import {
  v_6c3f29,
  v_b55477,
  v_61a853,
  v_4bf019,
  v_be66ca,
} from '../../api/clones';

import type { v_c8af29 } from '../../types/clone';

import { v_c28b95, v_41534e } from '../../lib/questionI18n';

type Props = {
  navigation: v_390fcc<v_2b51a5, 'PersonaAssistant'>;
};

const v_90ef75 = require('../../../assets/images/symbol.png');

function v_a7e583(q: v_c8af29, v_00da68): boolean {
  if (!v_ab6401.showWhen) return true;
  return Object.entries(v_ab6401.showWhen).every(
    ([v_3c1d34, v_441249]) => (v_00da68[v_3c1d34] ?? '').includes(v_441249),
  );
}

type SystemPhase = 'name' | 'username';

interface ChatMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;

  quickReplies?: string[];

  replied?: boolean;
}

let v_964ae2 = 1;
function v_ceee18(): string {
  return `m${v_964ae2++}_${Date.now()}`;
}

const v_aabc29 = new Set([
  'ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP',
  'ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ',
]);

export default function v_8e5b58({ navigation: v_c65f5d }: Props) {
  const { t: v_8d41d7 } = v_772971();
  const v_033e14 = v_e0068c();
  const v_5795de = v_194498((v_fd5f43) => v_fd5f43.setCreationDraft);
  const v_2ca7e0 = v_1ed7d9((v_fd5f43) => v_fd5f43.accessToken);

  const v_291e91 = v_8d41d7('create.assistant.aiName', { defaultValue: '클론 생성 도우미' });
  const v_d09784 = {
    name: v_8d41d7('create.assistant.promptName', {
      defaultValue:
        '안녕하세요! 클론 생성 도우미입니다.\n\n지금 생성하는 클론의 이름이 뭔가요?\n평소에 부르던 이름이나 별명도 좋아요.',
    }),
    username: v_8d41d7('create.assistant.promptUsername', {
      defaultValue:
        '@아이디는 어떻게 할까요?\n영문 소문자, 숫자, _ 만 가능해요. 비워두시면 자동으로 만들어드릴게요!',
    }),
  };
  const v_3aa5d1 = {
    name: v_8d41d7('create.assistant.placeholderName', { defaultValue: '예: 별이, 할머니, 모리' }),
    username: v_8d41d7('create.assistant.placeholderUsername', {
      defaultValue: '예: starry_kim (비워두면 자동 생성)',
    }),
  };
  const v_0ac987 = {
    name: v_8d41d7('create.assistant.ackName', { defaultValue: '좋아요, 잘 기억해뒀어요!' }),
    username: v_8d41d7('create.assistant.ackUsername', { defaultValue: '확인했어요! 다음 질문이에요.' }),
  };
  const v_035037 = v_8d41d7('create.assistant.ackDynamic', { defaultValue: '좋아요!' });
  const v_737a3f = v_8d41d7('create.assistant.btnCustom', { defaultValue: '직접 입력' });
  const v_743f76 = v_8d41d7('create.assistant.btnSkip', { defaultValue: '건너뛰기' });

  const [v_fa56e0, v_41d55d] = v_5ab095<ChatMessage[]>([]);
  const [v_6bae32, v_a0f9c4] = v_5ab095(false);
  const [v_bbda62, v_c31db7] = v_5ab095('');

  const [v_7e4acc, v_de86c2] = v_5ab095(0);
  v_c4deb2(() => {
    const v_399925 = v_326be8.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const v_206f77 = v_326be8.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const v_53f5d7 = v_0e1f26.addListener(v_399925, (v_9e86fd) => {
      v_de86c2(v_9e86fd?.endCoordinates?.height ?? 0);
      setTimeout(() => v_5ca6b8.current?.scrollToEnd({ animated: true }), 50);
    });
    const v_52528b = v_0e1f26.addListener(v_206f77, () => v_de86c2(0));
    return () => { v_53f5d7.remove(); v_52528b.remove(); };
  }, []);
  const v_5ca6b8 = v_e662ae<v_122070>(null);

  const [v_ab4803, v_ae4844] = v_5ab095<string>('init');
  const [v_c3519b, v_54a43f] = v_5ab095<v_c8af29[]>([]);
  const [v_6f7c85, v_0a8beb] = v_5ab095<Record<string, string[]>>({});
  const v_03f138 = v_e662ae<{
    name: string;
    username: string;
    relation: string;
    schemaAnswers: Record<string, string>;
  }>({ name: '', username: '', relation: '', schemaAnswers: {} });
  const [v_dff7ca, v_08d488] = v_5ab095(false);

  const v_19911c = v_e662ae(false);

  const v_d00943 = v_e662ae(false);

  const v_91af42 = v_de06a3(() => {
    requestAnimationFrame(() => {
      v_5ca6b8.current?.scrollToEnd({ animated: true });
    });
  }, []);
  v_c4deb2(() => {
    v_91af42();
  }, [v_fa56e0, v_6bae32, v_91af42]);

  const v_f76640 = v_de06a3(
    async (v_9b6134, v_530e77, v_76e791 = 600) => {
      v_a0f9c4(true);
      await new Promise<void>((v_cb35cb) => setTimeout(v_cb35cb, v_76e791));
      v_a0f9c4(false);
      const v_badeaf = { id: v_ceee18(), role: 'ai', text: v_9b6134 };
      if (v_530e77 && v_530e77.length > 0) v_badeaf.quickReplies = v_530e77;
      v_41d55d((v_ba2215) => [...v_ba2215, v_badeaf]);
    },
    [],
  );

  const v_13cb29 = v_de06a3((v_9b6134) => {
    v_41d55d((v_ba2215) => [...v_ba2215, { id: v_ceee18(), role: 'user', text: v_9b6134 }]);
  }, []);

  const v_add3fa = v_de06a3((v_878e48) => {
    v_41d55d((v_ba2215) =>
      v_ba2215.map((v_35f85c) => (v_35f85c.id === v_878e48 ? { ...v_35f85c, replied: true } : v_35f85c)),
    );
  }, []);

  const v_089434 = (() => {
    if (!v_ab4803.startsWith('schema:')) return null;
    return parseInt(v_ab4803.slice('schema:'.length), 10);
  })();

  const v_7b2d16 = v_df9f57(() => {
    return v_c3519b.filter((v_ab6401) =>
      v_a7e583(v_ab6401, v_03f138.current.schemaAnswers),
    );
  }, [v_c3519b]);

  const v_d776c4 = (() => {
    if (v_089434 === null) return null;
    return v_089434;
  })();

  const v_cd9adb = 0.05;      
  const v_29bce9 = 0.15;   
  const v_c0a2da = 4;      
  const v_d53712 = 1;    

  const v_ba35ae = v_df9f57(() => {

    if (v_ab4803 === 'init' || v_ab4803 === 'sys:name') return 0;
    if (v_ab4803 === 'sys:username') return v_cd9adb;                          
    if (v_ab4803 === 'done') return 1;

    if (v_ab4803.startsWith('schema:') && v_d776c4 !== null) {
      const v_cf55be = v_7b2d16;
      const v_02d66b = (q: v_c8af29) =>
        v_ab6401.type === 'text' ? v_c0a2da : v_d53712;
      const v_78d11f = v_cf55be.reduce((v_dce0a8, v_ab6401) => v_dce0a8 + v_02d66b(v_ab6401), 0);
      if (v_78d11f <= 0) return v_29bce9;

      const v_09394e = v_cf55be
        .slice(0, v_d776c4)
        .reduce((v_dce0a8, v_ab6401) => v_dce0a8 + v_02d66b(v_ab6401), 0);
      return Math.min(1, v_29bce9 + (1 - v_29bce9) * (v_09394e / v_78d11f));
    }

    return v_29bce9; 
  }, [v_ab4803, v_d776c4, v_7b2d16]);

  const [v_9339ad, v_9a6920] = v_5ab095(0);
  v_c4deb2(() => {
    v_9a6920((v_ba2215) => Math.max(v_ba2215, v_ba35ae));
  }, [v_ba35ae]);

  const v_dc2799 = Math.round(v_9339ad * 100);

  const v_fdd1bf = v_de06a3(async () => {
    if (v_19911c.current || !v_2ca7e0) return;
    v_19911c.current = true;
    try {
      const v_779914 = v_03f138.current;
      const v_727031 = {
        name: v_779914.name,
        relation: v_779914.relation,
        age: v_779914.schemaAnswers['age'],
        gender: v_779914.schemaAnswers['gender'],
        mbti: v_779914.schemaAnswers['mbti'],
      };
      const v_43c42e = await v_4bf019(v_2ca7e0, v_727031);
      v_0a8beb(v_43c42e);
    } catch {

    }
  }, [v_2ca7e0]);

  const v_45c941 = v_de06a3(async (): Promise<v_c8af29[] | null> => {
    if (!v_2ca7e0) return null;
    if (v_d00943.current) return v_c3519b;
    v_d00943.current = true;
    try {
      const v_212049 = await v_61a853(v_2ca7e0);
      v_54a43f(v_212049);
      return v_212049;
    } catch (v_9e86fd) {
      console.warn('[PersonaAssistant] persona-questions failed:', v_9e86fd);
      v_d00943.current = false;
      return null;
    }
  }, [v_2ca7e0, v_c3519b]);

  const v_cdd940 = v_de06a3(
    async (v_e86ad8, qs: v_c8af29[]) => {

      const v_cf55be = v_212049.filter((v_ab6401) =>
        v_a7e583(v_ab6401, v_03f138.current.schemaAnswers),
      );
      if (v_e86ad8 >= v_cf55be.length) {

        v_ae4844('done');
        await v_f76640(
          v_8d41d7('create.assistant.allDone', { defaultValue: '다 들었어요! 이제 다음 단계로 갈게요.' }),
          undefined,
          500,
        );
        setTimeout(() => {
          const v_00da68 = v_03f138.current;
          v_5795de({
            name: v_00da68.name,
            username: v_00da68.username,
            relation: v_00da68.relation as never,
            personaAnswers: v_00da68.schemaAnswers,
          });

          if (v_2ca7e0) {
            console.log('[introSuggest] START', {
              name: v_00da68.name,
              relation: v_00da68.relation,
              answersCount: Object.keys(v_00da68.schemaAnswers ?? {}).length,
            });
            v_be66ca(v_2ca7e0, {
              name: v_00da68.name,
              relation: v_00da68.relation,
              personaAnswers: v_00da68.schemaAnswers,
            })
              .then((v_456484) => {
                console.log('[introSuggest] DONE len=', (v_456484 ?? '').length, 'preview=', (v_456484 ?? '').slice(0, 60));
                if (v_456484) v_5795de({ description: v_456484 });
              })
              .catch((v_49263d) => {
                console.warn('[introSuggest] ERROR', v_49263d);
              });
          } else {
            console.warn('[introSuggest] SKIP — no accessToken');
          }

          v_c65f5d.navigate('Step5');
        }, 800);
        return;
      }

      const v_ab6401 = v_cf55be[v_e86ad8]!;

      if (v_ab6401.key === 'personality_core' && !v_19911c.current) {
        await v_fdd1bf();
      }

      let v_3d694a = [];
      if (v_ab6401.type === 'fixed_choice') {
        v_3d694a = v_ab6401.options ?? [];
      } else if (v_ab6401.type === 'gemma_choice') {
        const v_cc1380 = v_6f7c85[v_ab6401.key] ?? [];

        const v_9bfd73 = v_ab6401.options_include ?? [];
        const v_2b7a6d = [...new Set([...v_9bfd73, ...v_cc1380])].slice(0, 5);
        v_3d694a = v_2b7a6d.length > 0 ? [...v_2b7a6d, v_737a3f] : [v_737a3f];
      }
      if (v_ab6401.type === 'fixed_choice' && (v_ab6401.optional !== false)) {
        v_3d694a = [...v_3d694a, v_743f76];
      }

      v_ae4844(`schema:${v_e86ad8}`);

      await v_f76640(v_c28b95(v_ab6401.label), v_3d694a.length > 0 ? v_3d694a : undefined);
    },
    [v_6f7c85, v_fdd1bf, v_c65f5d, v_f76640, v_5795de],
  );

  const v_e823d6 = v_de06a3(
    async (v_556427, v_e9723c) => {
      v_08d488(true);
      const v_212049 = await v_45c941();
      v_08d488(false);
      if (v_212049 === null) {
        v_889fad(
          v_8d41d7('create.assistant.questionsLoadFailedTitle', { defaultValue: '질문을 불러오지 못했어요' }),
          v_8d41d7('create.assistant.questionsLoadFailedMsg', {
            defaultValue: '네트워크를 확인하고 다시 보내 주세요.',
          }),
        );
        return;
      }
      v_13cb29(v_e9723c);
      v_03f138.current.username = v_556427;
      v_5795de({ username: v_556427 });
      v_c31db7('');
      await v_f76640(v_0ac987.username, undefined, 400);

      v_54a43f(v_212049);
      await v_cdd940(0, v_212049);
    },
    [v_45c941, v_13cb29, v_f76640, v_5795de, v_8d41d7, v_cdd940],
  );

  v_c4deb2(() => {
    let v_2008a4 = false;
    (async () => {
      if (v_2008a4) return;
      v_ae4844('sys:name');
      await v_f76640(v_d09784.name, undefined, 400);
    })();
    return () => {
      v_2008a4 = true;
    };

  }, []);

  const v_a369bd = v_de06a3(
    async (v_878e48, q: v_c8af29, v_3b402b) => {
      if (v_d776c4 === null) return;
      v_add3fa(v_878e48);

      if (v_3b402b === v_743f76) {

        v_13cb29(v_8d41d7('create.assistant.userSkip', { defaultValue: '(건너뛰기)' }));

        const v_a448ad = { ...v_03f138.current.schemaAnswers };
        delete v_a448ad[v_ab6401.key];

        for (const v_4936c6 of v_c3519b) {
          if (v_4936c6.showWhen && !v_a7e583(v_4936c6, v_a448ad) && v_a448ad[v_4936c6.key] !== undefined) {
            delete v_a448ad[v_4936c6.key];
          }
        }
        v_03f138.current.schemaAnswers = v_a448ad;
        await v_f76640(v_035037, undefined, 300);
        await v_cdd940(v_d776c4 + 1, v_c3519b);
        return;
      }

      if (v_3b402b === v_737a3f) {

        v_add3fa(v_878e48);
        await v_f76640(
          v_8d41d7('create.assistant.askCustomInput', { defaultValue: '직접 입력해 주세요!' }),
          undefined,
          300,
        );

        return;
      }

      v_13cb29(v_41534e(v_3b402b));
      const v_ba2215 = { ...v_03f138.current.schemaAnswers, [v_ab6401.key]: v_3b402b };

      for (const v_4936c6 of v_c3519b) {
        if (v_4936c6.showWhen && !v_a7e583(v_4936c6, v_ba2215) && v_ba2215[v_4936c6.key] !== undefined) {
          delete v_ba2215[v_4936c6.key];
        }
      }
      v_03f138.current.schemaAnswers = v_ba2215;

      await v_f76640(v_035037, undefined, 300);
      await v_cdd940(v_d776c4 + 1, v_c3519b);
    },
    [v_d776c4, v_add3fa, v_13cb29, v_f76640, v_c3519b, v_cdd940],
  );

  const v_fbb22a = v_de06a3(async () => {
    const v_9b6134 = v_bbda62.trim();

    if (v_ab4803 === 'sys:name') {
      if (!v_9b6134) return;
      v_13cb29(v_9b6134);
      v_03f138.current.name = v_9b6134;
      v_c31db7('');
      await v_f76640(v_0ac987.name, undefined, 400);
      v_ae4844('sys:username');
      await v_f76640(v_d09784.username, undefined, 500);
      return;
    }

    if (v_ab4803 === 'sys:username') {
      if (v_dff7ca) return;
      if (v_9b6134.length === 0) {

        const v_1833e7 = v_03f138.current.name;
        let v_bff627 = v_b55477(v_1833e7);
        v_08d488(true);
        try {
          for (let v_ebec57 = 0; v_ebec57 < 5; v_ebec57++) {
            const v_cb35cb = await v_6c3f29(v_bff627);
            if (v_cb35cb.available) break;
            v_bff627 = v_b55477(v_1833e7);
          }
        } catch {

        } finally {
          v_08d488(false);
        }
        await v_e823d6(
          v_bff627,
          v_8d41d7('create.assistant.usernameAutoDerived', {
            defaultValue: '(빈 칸 — 이름으로 아이디 자동 생성)',
          }),
        );
        return;
      }
      const v_479f05 = v_9b6134.toLowerCase();
      if (!/^[a-z0-9_]+$/.test(v_479f05)) {
        v_889fad(
          v_8d41d7('create.assistant.usernameFormatTitle', { defaultValue: '아이디 형식 오류' }),
          v_8d41d7('create.assistant.usernameFormatMsg', { defaultValue: '영문 소문자, 숫자, _ 만 사용 가능해요.' }),
        );
        return;
      }
      if (v_479f05.length < 3) {
        v_889fad(
          v_8d41d7('create.assistant.usernameLengthTitle', { defaultValue: '아이디 길이' }),
          v_8d41d7('create.assistant.usernameTooShortMsg', { defaultValue: '아이디는 3자 이상이어야 해요.' }),
        );
        return;
      }
      if (v_479f05.length > 30) {
        v_889fad(
          v_8d41d7('create.assistant.usernameLengthTitle', { defaultValue: '아이디 길이' }),
          v_8d41d7('create.assistant.usernameTooLongMsg', { defaultValue: '아이디는 30자 이하여야 해요.' }),
        );
        return;
      }
      v_08d488(true);
      try {
        const v_cb35cb = await v_6c3f29(v_479f05);
        if (!v_cb35cb.available) {
          let v_badeaf = v_8d41d7('create.assistant.usernameInUse', {
            defaultValue: '이미 사용중인 아이디예요. 다른 걸 입력해주세요.',
          });
          if (v_cb35cb.reason === 'reserved')
            v_badeaf = v_8d41d7('create.assistant.usernameReserved', {
              defaultValue: '예약된 아이디입니다. 다른 아이디를 입력해주세요.',
            });
          else if (v_cb35cb.reason === 'invalid')
            v_badeaf = v_8d41d7('create.assistant.usernameInvalid', {
              defaultValue: '아이디 형식이 올바르지 않아요.',
            });
          v_889fad(
            v_8d41d7('create.assistant.usernameUnavailableTitle', { defaultValue: '사용할 수 없는 아이디' }),
            v_badeaf,
          );
          return;
        }
      } catch {

      } finally {
        v_08d488(false);
      }
      await v_e823d6(v_479f05, `@${v_479f05}`);
      return;
    }

    if (v_ab4803.startsWith('schema:') && v_d776c4 !== null) {
      if (!v_9b6134) return;
      const v_cf55be = v_c3519b.filter((v_ab6401) =>
        v_a7e583(v_ab6401, v_03f138.current.schemaAnswers),
      );
      const v_ab6401 = v_cf55be[v_d776c4];
      if (!v_ab6401) return;
      v_13cb29(v_9b6134);
      v_c31db7('');

      const v_ba2215 = { ...v_03f138.current.schemaAnswers, [v_ab6401.key]: v_9b6134 };

      for (const v_4936c6 of v_c3519b) {
        if (v_4936c6.showWhen && !v_a7e583(v_4936c6, v_ba2215) && v_ba2215[v_4936c6.key] !== undefined) {
          delete v_ba2215[v_4936c6.key];
        }
      }
      v_03f138.current.schemaAnswers = v_ba2215;

      await v_f76640(v_035037, undefined, 300);
      await v_cdd940(v_d776c4 + 1, v_c3519b);
    }
  }, [
    v_ab4803,
    v_bbda62,
    v_dff7ca,
    v_d776c4,
    v_c3519b,
    v_13cb29,
    v_f76640,
    v_5795de,
    v_8d41d7,
    v_cdd940,
    v_e823d6,
  ]);

  const v_bc9d5f = (() => {
    if (v_ab4803 === 'sys:name') return true;
    if (v_ab4803 === 'sys:username') return true;
    if (!v_ab4803.startsWith('schema:') || v_d776c4 === null) return false;
    const v_cf55be = v_c3519b.filter((v_ab6401) =>
      v_a7e583(v_ab6401, v_03f138.current.schemaAnswers),
    );
    const v_ab6401 = v_cf55be[v_d776c4];
    if (!v_ab6401) return false;

    return v_ab6401.type === 'text' || v_ab6401.type === 'gemma_choice';
  })();

  const v_064334 = (() => {
    if (v_ab4803 === 'sys:name') return v_3aa5d1.name;
    if (v_ab4803 === 'sys:username') return v_3aa5d1.username;
    if (v_ab4803.startsWith('schema:') && v_d776c4 !== null) {
      const v_cf55be = v_c3519b.filter((v_ab6401) =>
        v_a7e583(v_ab6401, v_03f138.current.schemaAnswers),
      );
      const v_ab6401 = v_cf55be[v_d776c4];
      if (v_ab6401?.type === 'text')
        return v_8d41d7('create.assistant.placeholderText', { defaultValue: '자유롭게 입력해 주세요...' });
      if (v_ab6401?.type === 'gemma_choice')
        return v_8d41d7('create.assistant.placeholderCustom', { defaultValue: '직접 입력...' });
    }
    return v_8d41d7('create.assistant.placeholderDefault', { defaultValue: '답변을 입력하세요...' });
  })();

  const v_f05841 = (() => {
    if (v_ab4803.startsWith('schema:') && v_d776c4 !== null) {
      const v_cf55be = v_c3519b.filter((v_ab6401) =>
        v_a7e583(v_ab6401, v_03f138.current.schemaAnswers),
      );
      const v_ab6401 = v_cf55be[v_d776c4];
      return v_ab6401?.type === 'text';
    }
    return false;
  })();

  const v_9399bb = (() => {
    if (v_ab4803 === 'sys:username') return !v_dff7ca; 
    if (v_ab4803 === 'sys:name') return v_bbda62.trim().length > 0;
    if (v_ab4803.startsWith('schema:')) {

      return v_bbda62.trim().length > 0;
    }
    return false;
  })();

  const v_199303 = v_ab4803 === 'done';

  const v_c7ac57 = () => {
    v_0e1f26.dismiss();
    v_c65f5d.goBack();
  };

  const v_130b3e = v_7e4acc > 0 ? v_7e4acc : v_033e14.bottom;

  return (
    <View style={[v_fd5f43.shell, { paddingBottom: v_130b3e }]}>
      {}
      <View style={[v_fd5f43.header, { paddingTop: v_033e14.top + 6 }]}>
        <TouchableOpacity onPress={v_c7ac57} hitSlop={12} style={v_fd5f43.backBtn} testID={v_5401ae.create.personaBack}>
          <Feather name="arrow-left" size={22} color={v_1bfbd0.zinc900} />
        </TouchableOpacity>
        <View style={v_fd5f43.headerCenter}>
          <View style={v_fd5f43.headerAvatar}>
            <Image source={v_90ef75} style={v_fd5f43.headerAvatarImg} resizeMode="contain" />
          </View>
          <Text style={v_fd5f43.headerName}>{v_291e91}</Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      {}
      <View style={v_fd5f43.progressCard}>
        <View style={v_fd5f43.progressTopRow}>
          <View style={v_fd5f43.progressLabelRow}>
            <Feather name="zap" size={15} color="#f97316" />
            <Text style={v_fd5f43.progressLabel}>{v_8d41d7('chat.trainingLabel')}</Text>
          </View>
          <Text style={v_fd5f43.progressPct}>{v_dc2799}%</Text>
        </View>
        <View style={v_fd5f43.progressTrack}>
          <View style={[v_fd5f43.progressFill, { width: `${v_dc2799}%` }]} />
        </View>
        <Text style={v_fd5f43.progressHint}>{v_8d41d7('chat.trainingHint')}</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}

        behavior={v_326be8.OS === 'android' ? 'height' : undefined}
        enabled={v_326be8.OS === 'android' && v_7e4acc > 0}
      >
        {}
        <ScrollView
          ref={v_5ca6b8}
          style={v_fd5f43.chatScroll}
          contentContainerStyle={v_fd5f43.chatContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {v_fa56e0.map((v_35f85c, v_ebec57) => {
            const v_0bd65d = v_35f85c.role === 'ai';
            const v_ba2215 = v_fa56e0[v_ebec57 - 1];
            const v_80139d = v_ba2215 && v_ba2215.role === v_35f85c.role;
            return (
              <View key={v_35f85c.id}>
                <View style={[v_fd5f43.row, v_0bd65d ? v_fd5f43.rowAi : v_fd5f43.rowUser]}>
                  {v_0bd65d && (
                    <View style={[v_fd5f43.avatar, v_80139d && { opacity: 0 }]}>
                      <Image
                        source={v_90ef75}
                        style={v_fd5f43.avatarImg}
                        resizeMode="contain"
                      />
                    </View>
                  )}
                  <View
                    style={[
                      v_fd5f43.bubble,
                      v_0bd65d ? v_fd5f43.bubbleAi : v_fd5f43.bubbleUser,
                      v_0bd65d && v_80139d && { marginLeft: 0 },
                    ]}
                  >
                    <Text style={v_0bd65d ? v_fd5f43.bubbleTextAi : v_fd5f43.bubbleTextUser}>{v_35f85c.text}</Text>
                  </View>
                </View>
                {}
                {v_0bd65d && v_35f85c.quickReplies && !v_35f85c.replied && (
                  <View style={v_fd5f43.quickReplyRow}>
                    {v_35f85c.quickReplies.map((v_44aa64, v_e9ce73) => (
                      <TouchableOpacity
                        key={v_44aa64}
                        style={v_fd5f43.quickReplyBtn}
                        testID={`${v_5401ae.create.personaQuickReply}-${v_e9ce73}`}
                        onPress={async () => {

                          if (v_ab4803.startsWith('schema:') && v_d776c4 !== null) {
                            const v_cf55be = v_c3519b.filter((v_ab6401) =>
                              v_a7e583(v_ab6401, v_03f138.current.schemaAnswers),
                            );
                            const v_ab6401 = v_cf55be[v_d776c4];
                            if (v_ab6401) await v_a369bd(v_35f85c.id, v_ab6401, v_44aa64);
                          }
                        }}
                        activeOpacity={0.8}
                      >
                        {}
                        <Text style={v_fd5f43.quickReplyText}>{v_41534e(v_44aa64)}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
          {}
          {v_6bae32 && (
            <View style={[v_fd5f43.row, v_fd5f43.rowAi]}>
              <View style={v_fd5f43.avatar}>
                <Image source={v_90ef75} style={v_fd5f43.avatarImg} resizeMode="contain" />
              </View>
              <View style={[v_fd5f43.bubble, v_fd5f43.bubbleAi, v_fd5f43.typingBubble]}>
                <ActivityIndicator size="small" color={v_1bfbd0.zinc500} />
              </View>
            </View>
          )}
        </ScrollView>

        {}
        {v_bc9d5f && (
          <View style={v_fd5f43.inputWrap}>
            <View style={v_fd5f43.inputPill}>
              <TextInput
                style={[v_fd5f43.input, v_f05841 ? v_fd5f43.inputMultiline : v_fd5f43.inputSingle]}
                value={v_bbda62}
                onChangeText={(v_81e2ef) => {
                  if (v_ab4803 === 'sys:username') {
                    v_c31db7(v_81e2ef.toLowerCase().replace(/[^a-z0-9_]/g, ''));
                  } else {
                    v_c31db7(v_81e2ef);
                  }
                }}
                placeholder={v_064334}
                placeholderTextColor={v_1bfbd0.zinc400}
                multiline={v_f05841}
                textAlignVertical="center"
                maxLength={v_f05841 ? 500 : 40}

                autoCapitalize={v_ab4803 === 'sys:username' ? 'none' : 'sentences'}
                autoCorrect={v_ab4803 !== 'sys:username'}
                autoComplete={v_ab4803 === 'sys:username' ? 'off' : undefined}
                keyboardType={v_ab4803 === 'sys:username' ? 'visible-password' : 'default'}
                textContentType={v_ab4803 === 'sys:username' ? 'none' : undefined}
                editable={!v_199303 && !v_dff7ca}
                returnKeyType={v_f05841 ? 'default' : 'send'}
                onSubmitEditing={v_f05841 ? undefined : v_fbb22a}
                blurOnSubmit={!v_f05841}
                testID={v_5401ae.create.personaInput}
              />
              <TouchableOpacity
                style={[v_fd5f43.sendBtn, !v_9399bb && v_fd5f43.sendBtnDisabled]}
                onPress={v_fbb22a}
                disabled={!v_9399bb}
                activeOpacity={0.85}
                testID={v_5401ae.create.personaSend}
              >
                {v_dff7ca ? (
                  <ActivityIndicator size="small" color={v_1bfbd0.white} />
                ) : (
                  <Feather name="send" size={16} color={v_9399bb ? v_1bfbd0.white : v_1bfbd0.zinc500} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const v_fd5f43 = v_472849.create({
  shell: { flex: 1, backgroundColor: v_1bfbd0.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: v_1bfbd0.zinc100,
    backgroundColor: v_1bfbd0.white,
  },
  backBtn: { padding: 8, width: 38 },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  headerAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: v_1bfbd0.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerAvatarImg: { width: 22, height: 22 },
  headerName: { fontSize: 15, fontWeight: '700', color: v_1bfbd0.zinc900 },

  chatScroll: { flex: 1, backgroundColor: v_1bfbd0.white },
  chatContent: { paddingVertical: 16, paddingHorizontal: 12, gap: 8 },

  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, maxWidth: '100%' },
  rowAi: { justifyContent: 'flex-start' },
  rowUser: { justifyContent: 'flex-end' },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: v_1bfbd0.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    overflow: 'hidden',
  },
  avatarImg: { width: 24, height: 24 },

  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 16,
    maxWidth: '75%',
  },
  bubbleAi: {
    backgroundColor: v_1bfbd0.white,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: v_1bfbd0.zinc200,
  },

  bubbleUser: {
    backgroundColor: v_1bfbd0.primary,
    borderTopRightRadius: 4,
    marginLeft: 8,
  },
  bubbleTextAi: { fontSize: 14, color: v_1bfbd0.zinc900, lineHeight: 20 },
  bubbleTextUser: { fontSize: 14, color: v_1bfbd0.white, lineHeight: 20 },
  typingBubble: { paddingVertical: 14, paddingHorizontal: 16 },

  quickReplyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingLeft: 44, 
    paddingTop: 6,
    paddingBottom: 4,
  },
  quickReplyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: v_8f28b1.borderRadius,
    borderWidth: 1.5,
    ...v_e3d001.outlineTint,
  },
  quickReplyText: { fontSize: 13, fontWeight: '600', ...v_e3d001.accentText },

  inputWrap: {
    backgroundColor: v_1bfbd0.zinc100,
    borderTopWidth: v_472849.hairlineWidth,
    borderTopColor: v_1bfbd0.zinc200,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
  },
  inputPill: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    minHeight: 48,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 4,
    backgroundColor: v_1bfbd0.white,
    borderRadius: 999,
    borderWidth: v_472849.hairlineWidth,
    borderColor: v_1bfbd0.zinc200,
  },
  input: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 6,
    margin: 0,
    borderWidth: 0,
    color: v_1bfbd0.zinc900,
    backgroundColor: 'transparent',
    fontSize: 15,
    lineHeight: 20,
  },
  inputSingle: {
    paddingTop: v_326be8.OS === 'ios' ? 10 : 8,
    paddingBottom: v_326be8.OS === 'ios' ? 10 : 8,
  },
  inputMultiline: {
    maxHeight: 120,
    paddingTop: v_326be8.OS === 'ios' ? 10 : 8,
    paddingBottom: v_326be8.OS === 'ios' ? 10 : 8,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginBottom: 2,
    backgroundColor: v_1bfbd0.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: v_1bfbd0.zinc200 },

  progressCard: {
    marginHorizontal: 12,
    marginTop: 10,
    marginBottom: 4,
    padding: 14,
    borderRadius: 14,
    backgroundColor: v_1bfbd0.zinc50,
    borderWidth: 1,
    borderColor: v_1bfbd0.zinc100,
  },
  progressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progressLabel: { fontSize: 14, fontWeight: '700', color: v_1bfbd0.zinc900 },
  progressPct: { fontSize: 14, fontWeight: '700', color: v_1bfbd0.zinc900 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: v_1bfbd0.zinc200,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#f97316',
  },
  progressHint: { fontSize: 12, color: v_1bfbd0.zinc500, marginTop: 8 },
});

void v_9b1a04;
