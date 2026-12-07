import v_a3453e, { v_de06a3, v_c4deb2, v_df9f57, v_5ab095 } from "bapkr";
import {
  v_aa7413,
  v_3094a2,
  v_19b633,
  v_09d0e5,
  v_472849,
  v_122070,
  v_79c4f2,
  v_326be8,
  v_e767d1,
} from "rcmrninabrnb";
import { v_e0068c } from "vvfgtwbmdpbnvhtfbtbgudicfmpscw";
import { v_dec439 } from "zvyjokvuouwvifyzks";
import { v_1bfbd0, v_8b0c90 } from "../constants";
import type {
  v_aebe79,
  v_b0801e,
  v_8ea462,
} from "../../types/fortune";
import type { v_d05daf } from "../../fortune/birthPlaces";
import {
  v_aa5cbc,
  v_a85254,
  v_a9d4de,
  v_678935,
  v_b96ae1,
} from "../../fortune/birthPlaces";

const v_ecf0c7 = "#C45C26";
const v_7f5309 = "#FFF4EE";
const v_12ace9 = 1930;
const v_22e5b9 = new Date().getFullYear();

export interface FortuneBirthSheetProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: v_aebe79) => void;
}

function v_43142a(v_0eaaff, v_033a94) {
  return new Date(v_0eaaff, v_033a94, 0).getDate();
}

function v_92ff0d(v_479f05): string {
  const v_d5dda0 = v_479f05.replace(/\D/g, "").slice(0, 8);
  if (v_d5dda0.length <= 4) return v_d5dda0;
  if (v_d5dda0.length <= 6) return `${v_d5dda0.slice(0, 4)}.${v_d5dda0.slice(4)}`;
  return `${v_d5dda0.slice(0, 4)}.${v_d5dda0.slice(4, 6)}.${v_d5dda0.slice(6)}`;
}

function v_97d5c8(v_479f05): string {
  const v_d5dda0 = v_479f05.replace(/\D/g, "").slice(0, 4);
  if (v_d5dda0.length <= 2) return v_d5dda0;
  return `${v_d5dda0.slice(0, 2)}:${v_d5dda0.slice(2)}`;
}

function v_44832d(v_864a3e): {
  year: number;
  month: number;
  day: number;
} | null {
  const v_35f85c = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(v_864a3e.trim());
  if (!v_35f85c) return null;
  const v_0eaaff = Number(v_35f85c[1]);
  const v_033a94 = Number(v_35f85c[2]);
  const v_087ffc = Number(v_35f85c[3]);
  if (v_0eaaff < v_12ace9 || v_0eaaff > v_22e5b9) return null;
  if (v_033a94 < 1 || v_033a94 > 12) return null;
  if (v_087ffc < 1 || v_087ffc > v_43142a(v_0eaaff, v_033a94)) return null;
  return { year: v_0eaaff, month: v_033a94, day: v_087ffc };
}

function v_d13c29(v_864a3e): { hour: number; minute: number } | null {
  const v_35f85c = /^(\d{1,2}):(\d{2})$/.exec(v_864a3e.trim());
  if (!v_35f85c) return null;
  const v_a7745c = Number(v_35f85c[1]);
  const v_9b6147 = Number(v_35f85c[2]);
  if (v_a7745c < 0 || v_a7745c > 23 || v_9b6147 < 0 || v_9b6147 > 59) return null;
  return { hour: v_a7745c, minute: v_9b6147 };
}

export function v_5183c2({
  visible: v_cf55be,
  onClose: v_0890f8,
  onSubmit: v_3bfe4c,
}: FortuneBirthSheetProps) {
  const v_033e14 = v_e0068c();
  const [v_24b42a, v_79537d] = v_5ab095("1990.01.01");
  const [v_d594d2, v_7c1658] = v_5ab095(false);
  const [v_32d497, v_83a800] = v_5ab095(false);
  const [v_c3eac4, v_bdc43c] = v_5ab095<v_8ea462>("male");
  const [v_375a17, v_27003c] = v_5ab095("12:00");
  const [v_108a43, v_0834bc] = v_5ab095(false);
  const [v_f17108, v_694875] = v_5ab095<v_d05daf>("korea");
  const [v_cdf991, v_b40eba] = v_5ab095(true);
  const [v_b9bbbd, v_b7066f] = v_5ab095(v_a85254[0] ?? "미국");
  const [v_b8c26d, v_6f03b8] = v_5ab095(
    () => v_a9d4de(v_a85254[0] ?? "미국")[0]?.id ?? "",
  );
  const [v_b32108, v_c9c5bf] = v_5ab095(false);
  const [v_74e200, v_4aad62] = v_5ab095(false);
  const [v_5e9bfe, v_3a7d09] = v_5ab095<string | null>(null);

  const v_a9bc58 = v_df9f57(() => v_a9d4de(v_b9bbbd), [v_b9bbbd]);
  const v_7903b5 = v_df9f57(
    () => v_a9bc58.find((v_3f4e2e) => v_3f4e2e.id === v_b8c26d) ?? v_a9bc58[0],
    [v_b8c26d, v_a9bc58],
  );

  v_c4deb2(() => {
    if (!v_cf55be) return;
    v_3a7d09(null);
  }, [v_cf55be]);

  v_c4deb2(() => {
    if (!v_d594d2) v_83a800(false);
  }, [v_d594d2]);

  v_c4deb2(() => {
    const v_ea719c = v_a9d4de(v_b9bbbd)[0];
    if (v_ea719c) {
      v_6f03b8(v_ea719c.id);
      v_c9c5bf(v_ea719c.dstOffsetHours > 0 ? false : false);
    }
  }, [v_b9bbbd]);

  const calendar: v_b0801e = v_df9f57(() => {
    if (!v_d594d2) return "solar";
    return v_32d497 ? "lunar_leap" : "lunar";
  }, [v_d594d2, v_32d497]);

  const v_ec8023 = v_44832d(v_24b42a);

  const v_f3879b = v_df9f57(() => {
    if (v_f17108 !== "overseas" || !v_7903b5) return null;
    const v_a8a114 = v_678935(v_7903b5, v_b32108);
    const v_421949 = v_b96ae1(v_7903b5, v_b32108);
    return { kst: v_a8a114, solar: v_421949, city: v_7903b5 };
  }, [v_b32108, v_f17108, v_7903b5]);

  const v_585b02 = v_de06a3(() => {
    if (!v_74e200) {
      v_3a7d09("개인정보 수집·이용에 동의해 주세요.");
      return;
    }
    const v_8decf8 = v_44832d(v_24b42a);
    if (!v_8decf8) {
      v_3a7d09(`생년월일을 ${v_12ace9}.01.01 형식으로 입력해 주세요.`);
      return;
    }
    let v_a7745c;
    let v_9b6147;
    if (!v_108a43) {
      const v_8d41d7 = v_d13c29(v_375a17);
      if (!v_8d41d7) {
        v_3a7d09("출생 시간을 13:00 형식으로 입력하거나 ‘모름’을 체크해 주세요.");
        return;
      }
      v_a7745c = v_8d41d7.hour;
      v_9b6147 = v_8d41d7.minute;
    }
    if (v_f17108 === "overseas" && !v_7903b5) {
      v_3a7d09("출생 국가와 도시를 선택해 주세요.");
      return;
    }

    const input: v_aebe79 = {
      year: v_8decf8.year,
      month: v_8decf8.month,
      day: v_8decf8.day,
      calendar: v_d0af29,
      gender: v_c3eac4,
      hour: v_a7745c,
      minute: v_9b6147,
      timeUnknown: v_108a43,
      origin: v_f17108,
      birthCountry:
        v_f17108 === "korea" ? "대한민국" : v_7903b5?.country ?? v_b9bbbd,
      birthCity: v_f17108 === "overseas" ? v_7903b5?.city : undefined,
      birthCityId: v_f17108 === "overseas" ? v_7903b5?.id : undefined,
      useTrueSolarTime: v_108a43 ? false : v_cdf991,
      applyDst:
        v_f17108 === "overseas" && !v_108a43 ? v_b32108 : undefined,
      kstOffsetMinutes:
        v_f17108 === "overseas" && v_7903b5 && !v_108a43
          ? v_678935(v_7903b5, v_b32108)
          : 0,
      solarOffsetMinutes: v_108a43
        ? 0
        : v_f17108 === "korea"
          ? v_cdf991
            ? v_aa5cbc
            : 0
          : v_cdf991 && v_7903b5
            ? v_b96ae1(v_7903b5, v_b32108)
            : 0,
      consent: v_74e200,
    };
    v_3a7d09(null);
    v_3bfe4c(v_bbda62);
  }, [
    v_b32108,
    v_d0af29,
    v_74e200,
    v_b9bbbd,
    v_24b42a,
    v_c3eac4,
    v_3bfe4c,
    v_f17108,
    v_7903b5,
    v_375a17,
    v_108a43,
    v_cdf991,
  ]);

  return (
    <Modal
      visible={v_cf55be}
      animationType="slide"
      transparent
      onRequestClose={v_0890f8}
    >
      <KeyboardAvoidingView
        style={v_d81136.backdrop}
        behavior={v_326be8.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={v_d81136.backdropTap} onPress={v_0890f8} />
        <View
          style={[
            v_d81136.sheet,
            { paddingBottom: Math.max(v_033e14.bottom, 12) },
          ]}
        >
          <View style={v_d81136.handle} />
          <View style={v_d81136.header}>
            <View style={{ flex: 1 }}>
              <Text style={v_d81136.title}>사주 정보 입력</Text>
              <Text style={v_d81136.subtitle}>
                한국 출생은 간단히, 해외 출생은 도시·시차로 보정합니다.
              </Text>
            </View>
            <Pressable
              onPress={v_0890f8}
              hitSlop={12}
              accessibilityLabel="닫기"
              style={v_d81136.closeBtn}
            >
              <Feather name="x" size={22} color={v_1bfbd0.zinc600} />
            </Pressable>
          </View>

          <ScrollView
            style={v_d81136.scroll}
            contentContainerStyle={v_d81136.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={v_d81136.label}>생년월일</Text>
            <TextInput
              value={v_24b42a}
              onChangeText={(v_8d41d7) => v_79537d(v_92ff0d(v_8d41d7))}
              placeholder="1994.11.24"
              placeholderTextColor={v_1bfbd0.zinc400}
              keyboardType="number-pad"
              maxLength={10}
              style={v_d81136.fieldInput}
            />
            <Text style={v_d81136.fieldHint}>
              {v_ec8023
                ? `${v_ec8023.year}년 ${v_ec8023.month}월 ${v_ec8023.day}일`
                : `${v_12ace9}~${v_22e5b9} · 숫자만 입력해도 됩니다`}
            </Text>

            <Text style={v_d81136.label}>양력 / 음력</Text>
            <View style={v_d81136.segment}>
              <Pressable
                style={[v_d81136.segmentItem, !v_d594d2 && v_d81136.segmentOn]}
                onPress={() => v_7c1658(false)}
              >
                <Text
                  style={[v_d81136.segmentText, !v_d594d2 && v_d81136.segmentTextOn]}
                >
                  양력
                </Text>
              </Pressable>
              <Pressable
                style={[v_d81136.segmentItem, v_d594d2 && v_d81136.segmentOn]}
                onPress={() => v_7c1658(true)}
              >
                <Text
                  style={[v_d81136.segmentText, v_d594d2 && v_d81136.segmentTextOn]}
                >
                  음력
                </Text>
              </Pressable>
            </View>
            {v_d594d2 ? (
              <Pressable
                onPress={() => v_83a800((v_81e2ef) => !v_81e2ef)}
                style={v_d81136.checkRowPad}
              >
                <View
                  style={[v_d81136.checkbox, v_32d497 && v_d81136.checkboxOn]}
                >
                  {v_32d497 ? (
                    <Text style={v_d81136.checkMark}>✓</Text>
                  ) : null}
                </View>
                <Text style={v_d81136.checkLabel}>윤달</Text>
              </Pressable>
            ) : null}

            <Text style={v_d81136.label}>성별</Text>
            <View style={v_d81136.segment}>
              <Pressable
                style={[
                  v_d81136.segmentItem,
                  v_c3eac4 === "male" && v_d81136.segmentOn,
                ]}
                onPress={() => v_bdc43c("male")}
              >
                <Text
                  style={[
                    v_d81136.segmentText,
                    v_c3eac4 === "male" && v_d81136.segmentTextOn,
                  ]}
                >
                  남자
                </Text>
              </Pressable>
              <Pressable
                style={[
                  v_d81136.segmentItem,
                  v_c3eac4 === "female" && v_d81136.segmentOn,
                ]}
                onPress={() => v_bdc43c("female")}
              >
                <Text
                  style={[
                    v_d81136.segmentText,
                    v_c3eac4 === "female" && v_d81136.segmentTextOn,
                  ]}
                >
                  여자
                </Text>
              </Pressable>
            </View>

            <View style={v_d81136.timeHeader}>
              <Text style={v_d81136.labelInline}>태어난 시간</Text>
              <Pressable
                onPress={() => v_0834bc((v_81e2ef) => !v_81e2ef)}
                style={v_d81136.checkRow}
              >
                <View
                  style={[v_d81136.checkbox, v_108a43 && v_d81136.checkboxOn]}
                >
                  {v_108a43 ? (
                    <Text style={v_d81136.checkMark}>✓</Text>
                  ) : null}
                </View>
                <Text style={v_d81136.checkLabel}>모름</Text>
              </Pressable>
            </View>
            {!v_108a43 ? (
              <>
                <TextInput
                  value={v_375a17}
                  onChangeText={(v_8d41d7) => v_27003c(v_97d5c8(v_8d41d7))}
                  placeholder="13:00"
                  placeholderTextColor={v_1bfbd0.zinc400}
                  keyboardType="number-pad"
                  maxLength={5}
                  style={v_d81136.fieldInput}
                />
                <Text style={v_d81136.fieldHint}>
                  24시간제 · 현지 출생 시각 기준
                </Text>
              </>
            ) : (
              <Text style={v_d81136.fieldHint}>
                시간을 모르면 년·월·일(삼주) 위주로 풀이합니다.
              </Text>
            )}

            <Text style={v_d81136.label}>출생지</Text>
            <View style={v_d81136.segment}>
              <Pressable
                style={[
                  v_d81136.segmentItem,
                  v_f17108 === "korea" && v_d81136.segmentOn,
                ]}
                onPress={() => v_694875("korea")}
              >
                <Text
                  style={[
                    v_d81136.segmentText,
                    v_f17108 === "korea" && v_d81136.segmentTextOn,
                  ]}
                >
                  한국
                </Text>
              </Pressable>
              <Pressable
                style={[
                  v_d81136.segmentItem,
                  v_f17108 === "overseas" && v_d81136.segmentOn,
                ]}
                onPress={() => v_694875("overseas")}
              >
                <Text
                  style={[
                    v_d81136.segmentText,
                    v_f17108 === "overseas" && v_d81136.segmentTextOn,
                  ]}
                >
                  해외
                </Text>
              </Pressable>
            </View>

            {v_f17108 === "korea" && !v_108a43 ? (
              <Pressable
                onPress={() => v_b40eba((v_81e2ef) => !v_81e2ef)}
                style={v_d81136.solarCard}
              >
                <View
                  style={[
                    v_d81136.checkbox,
                    v_cdf991 && v_d81136.checkboxOn,
                  ]}
                >
                  {v_cdf991 ? (
                    <Text style={v_d81136.checkMark}>✓</Text>
                  ) : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={v_d81136.solarTitle}>
                    한국 표준시 진태양시 보정 (−30분)
                  </Text>
                  <Text style={v_d81136.solarBody}>
                    서울 경도 기준으로 시각을 보정해 시주를 더 정확히 잡습니다.
                  </Text>
                </View>
              </Pressable>
            ) : null}

            {v_f17108 === "overseas" ? (
              <View style={v_d81136.overseasBlock}>
                <Text style={v_d81136.subLabel}>국가</Text>
                <View style={v_d81136.chipRow}>
                  {v_a85254.map((v_3f4e2e) => (
                    <Pressable
                      key={v_3f4e2e}
                      onPress={() => v_b7066f(v_3f4e2e)}
                      style={[v_d81136.chip, v_b9bbbd === v_3f4e2e && v_d81136.chipOn]}
                    >
                      <Text
                        style={[
                          v_d81136.chipText,
                          v_b9bbbd === v_3f4e2e && v_d81136.chipTextOn,
                        ]}
                      >
                        {v_3f4e2e}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={v_d81136.subLabel}>주요 도시</Text>
                <View style={v_d81136.chipRow}>
                  {v_a9bc58.map((v_3f4e2e) => (
                    <Pressable
                      key={v_3f4e2e.id}
                      onPress={() => v_6f03b8(v_3f4e2e.id)}
                      style={[v_d81136.chip, v_b8c26d === v_3f4e2e.id && v_d81136.chipOn]}
                    >
                      <Text
                        style={[
                          v_d81136.chipText,
                          v_b8c26d === v_3f4e2e.id && v_d81136.chipTextOn,
                        ]}
                      >
                        {v_3f4e2e.city}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {v_7903b5 && !v_108a43 ? (
                  <>
                    {v_7903b5.dstOffsetHours > 0 ? (
                      <Pressable
                        onPress={() => v_c9c5bf((v_81e2ef) => !v_81e2ef)}
                        style={v_d81136.checkRowPad}
                      >
                        <View
                          style={[
                            v_d81136.checkbox,
                            v_b32108 && v_d81136.checkboxOn,
                          ]}
                        >
                          {v_b32108 ? (
                            <Text style={v_d81136.checkMark}>✓</Text>
                          ) : null}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={v_d81136.checkLabel}>서머타임 적용</Text>
                          <Text style={v_d81136.fieldHint}>
                            {v_7903b5.dstNote}
                          </Text>
                        </View>
                      </Pressable>
                    ) : (
                      <Text style={v_d81136.fieldHint}>{v_7903b5.dstNote}</Text>
                    )}

                    <Pressable
                      onPress={() => v_b40eba((v_81e2ef) => !v_81e2ef)}
                      style={v_d81136.checkRowPad}
                    >
                      <View
                        style={[
                          v_d81136.checkbox,
                          v_cdf991 && v_d81136.checkboxOn,
                        ]}
                      >
                        {v_cdf991 ? (
                          <Text style={v_d81136.checkMark}>✓</Text>
                        ) : null}
                      </View>
                      <Text style={v_d81136.checkLabel}>진태양시(경도) 보정</Text>
                    </Pressable>

                    {v_f3879b ? (
                      <View style={v_d81136.metaBox}>
                        <Text style={v_d81136.metaTitle}>KST 환산 미리보기</Text>
                        <Text style={v_d81136.metaLine}>
                          ① UTC 시차 → KST{" "}
                          {v_f3879b.kst >= 0 ? "+" : ""}
                          {v_f3879b.kst}분
                        </Text>
                        <Text style={v_d81136.metaLine}>
                          ② 경도 오프셋{" "}
                          {v_f3879b.solar >= 0 ? "+" : ""}
                          {v_f3879b.solar}분
                          {v_cdf991 ? " (적용)" : " (미적용)"}
                        </Text>
                        <Text style={v_d81136.metaLine}>
                          ③ 서머타임{" "}
                          {v_b32108
                            ? `+${v_7903b5.dstOffsetHours}시간`
                            : "미적용"}
                        </Text>
                        <Text style={v_d81136.metaHint}>
                          제출 시 위 값으로 한국 시간(KST) 환산 후 ssaju에
                          넘깁니다.
                        </Text>
                      </View>
                    ) : null}
                  </>
                ) : null}
              </View>
            ) : null}

            <Pressable
              onPress={() => v_4aad62((v_81e2ef) => !v_81e2ef)}
              style={v_d81136.consentRow}
            >
              <View style={[v_d81136.checkbox, v_74e200 && v_d81136.checkboxOn]}>
                {v_74e200 ? <Text style={v_d81136.checkMark}>✓</Text> : null}
              </View>
              <Text style={v_d81136.consentText}>
                사주 해석을 위해 생년월일·성별 정보를 수집·이용하는 데
                동의합니다.
              </Text>
            </Pressable>

            {v_5e9bfe ? <Text style={v_d81136.error}>{v_5e9bfe}</Text> : null}
          </ScrollView>

          <Pressable
            style={[v_d81136.submit, !v_74e200 && v_d81136.submitDisabled]}
            onPress={v_585b02}
          >
            <Text style={v_d81136.submitText}>운세 보기</Text>
            <Text style={v_d81136.submitSub}>
              {v_ec8023
                ? `${v_ec8023.year}.${String(v_ec8023.month).padStart(2, "0")}.${String(v_ec8023.day).padStart(2, "0")}`
                : v_24b42a}{" "}
              · {v_d594d2 ? (v_32d497 ? "음력(윤)" : "음력") : "양력"} ·{" "}
              {v_c3eac4 === "male" ? "남" : "여"} ·{" "}
              {v_f17108 === "korea"
                ? "한국"
                : `${v_7903b5?.country ?? ""} ${v_7903b5?.city ?? ""}`.trim()}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const v_d81136 = v_472849.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  backdropTap: { flex: 1 },
  sheet: {
    backgroundColor: v_1bfbd0.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: "90%",
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: v_1bfbd0.zinc300,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
    gap: 8,
  },
  closeBtn: { padding: 4, marginTop: 2 },
  title: { fontSize: 20, fontWeight: "700", color: v_1bfbd0.zinc900 },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: v_1bfbd0.zinc500,
    lineHeight: 18,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: v_1bfbd0.zinc800,
    marginTop: 18,
    marginBottom: 8,
  },
  subLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: v_1bfbd0.zinc600,
    marginTop: 14,
    marginBottom: 8,
  },
  labelInline: {
    fontSize: 14,
    fontWeight: "700",
    color: v_1bfbd0.zinc800,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: v_1bfbd0.border,
    borderRadius: v_8b0c90.lg,
    backgroundColor: v_1bfbd0.zinc50,
    paddingHorizontal: 14,
    paddingVertical: v_326be8.OS === "ios" ? 14 : 12,
    fontSize: 18,
    fontWeight: "600",
    color: v_1bfbd0.zinc900,
    letterSpacing: 0.5,
  },
  fieldHint: {
    marginTop: 6,
    fontSize: 12,
    color: v_1bfbd0.zinc500,
    lineHeight: 17,
  },
  segment: {
    flexDirection: "row",
    backgroundColor: v_1bfbd0.zinc100,
    borderRadius: v_8b0c90.lg,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: v_8b0c90.md,
    alignItems: "center",
  },
  segmentOn: {
    backgroundColor: v_1bfbd0.white,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: { fontSize: 15, fontWeight: "600", color: v_1bfbd0.zinc500 },
  segmentTextOn: { color: v_ecf0c7 },
  timeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    marginBottom: 8,
  },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  checkRowPad: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: v_1bfbd0.zinc400,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkboxOn: { backgroundColor: v_ecf0c7, borderColor: v_ecf0c7 },
  checkMark: { color: v_1bfbd0.white, fontSize: 13, fontWeight: "700" },
  checkLabel: { fontSize: 14, color: v_1bfbd0.zinc700, fontWeight: "600" },
  solarCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 16,
    padding: 14,
    borderRadius: v_8b0c90.lg,
    borderWidth: 1,
    borderColor: "#F0D9C8",
    backgroundColor: v_7f5309,
  },
  solarTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: v_1bfbd0.zinc900,
    marginBottom: 4,
  },
  solarBody: { fontSize: 12, color: v_1bfbd0.zinc600, lineHeight: 18 },
  overseasBlock: { marginTop: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: v_1bfbd0.border,
    backgroundColor: v_1bfbd0.white,
  },
  chipOn: { borderColor: v_ecf0c7, backgroundColor: v_7f5309 },
  chipText: { fontSize: 13, color: v_1bfbd0.zinc600, fontWeight: "600" },
  chipTextOn: { color: v_ecf0c7 },
  metaBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: v_8b0c90.md,
    backgroundColor: v_1bfbd0.zinc50,
    borderWidth: 1,
    borderColor: v_1bfbd0.border,
    gap: 4,
  },
  metaTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: v_1bfbd0.zinc800,
    marginBottom: 4,
  },
  metaLine: { fontSize: 12, color: v_1bfbd0.zinc700, lineHeight: 18 },
  metaHint: { marginTop: 6, fontSize: 11, color: v_1bfbd0.zinc500, lineHeight: 16 },
  consentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 20,
  },
  consentText: { flex: 1, fontSize: 13, color: v_1bfbd0.zinc600, lineHeight: 20 },
  error: { marginTop: 12, fontSize: 13, color: "#DC2626" },
  submit: {
    marginTop: 8,
    backgroundColor: v_ecf0c7,
    borderRadius: v_8b0c90.lg,
    paddingVertical: 15,
    alignItems: "center",
  },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: v_1bfbd0.white, fontSize: 16, fontWeight: "700" },
  submitSub: {
    marginTop: 3,
    color: "rgba(255,255,255,0.88)",
    fontSize: 12,
  },
});
