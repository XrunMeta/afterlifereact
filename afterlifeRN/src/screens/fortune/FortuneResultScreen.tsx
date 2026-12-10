import v_a3453e, { v_c4deb2, v_e662ae, v_5ab095 } from "bapkr";
import {
  v_3094a2,
  v_19b633,
  v_472849,
  v_122070,
  v_09d0e5,
  v_39a996,
} from "rcmrninabrnb";
import { v_e0068c } from "vvfgtwbmdpbnvhtfbtbgudicfmpscw";
import { v_dec439 } from "zvyjokvuouwvifyzks";
import type { v_432191 } from "xpfgrcdafpntkgxfmgxpxnedjkvmtc";
import type { v_8ad91b } from "../../navigation/types";
import { v_1bfbd0, v_8b0c90 } from "../../components/constants";

const v_ecf0c7 = "#C45C26";
const v_abf69c = "#FFFBF5";
const v_3def1e = "#C45C26";
const v_54f551 = 2;

type Props = v_432191<v_8ad91b, "FortuneResult">;

const v_34e4bb = [
  { label: "시", gan: "—", zhi: "—" },
  { label: "일", gan: "—", zhi: "—" },
  { label: "월", gan: "—", zhi: "—" },
  { label: "년", gan: "—", zhi: "—" },
];

function v_4a8f36(v_fd5f43): { gan: string; zhi: string } {
  if (!v_fd5f43 || v_fd5f43.length < 2) return { gan: "—", zhi: "—" };
  return { gan: v_fd5f43[0]!, zhi: v_fd5f43[1]! };
}

const v_428c80 = [
  { name: "木", count: 4, color: "#22C55E" },
  { name: "火", count: 1, color: "#EF4444" },
  { name: "土", count: 1, color: "#CA8A04" },
  { name: "金", count: 1, color: "#A1A1AA" },
  { name: "水", count: 1, color: "#3B82F6" },
];

const v_a8c9f9 = [
  {
    key: "money",
    title: "금전운",
    stars: 4,
    body: "하반기에 수입이 늘어나는 흐름. 큰 투자보다 쌓아 둔 것을 정리할 때입니다.",
  },
  {
    key: "career",
    title: "커리어운",
    stars: 5,
    body: "새 프로젝트나 이직·역할 변화가 열리기 쉽습니다. 준비한 만큼 기회가 옵니다.",
  },
  {
    key: "love",
    title: "연애운",
    stars: 3,
    body: "익숙한 얼굴이 새롭게 보일 수 있어요. 솔직한 한마디가 관계를 바꿉니다.",
  },
  {
    key: "health",
    title: "건강운",
    stars: 3,
    body: "수면·식사 리듬만 지켜도 큰 파도는 없습니다. 과로는 피하세요.",
  },
];

const v_05d42d = [
  { m: 1, h: 0.45, good: false, rest: false },
  { m: 2, h: 0.5, good: false, rest: false },
  { m: 3, h: 0.92, good: true, rest: false },
  { m: 4, h: 0.55, good: false, rest: false },
  { m: 5, h: 0.28, good: false, rest: true },
  { m: 6, h: 0.48, good: false, rest: false },
  { m: 7, h: 0.88, good: true, rest: false },
  { m: 8, h: 0.52, good: false, rest: false },
  { m: 9, h: 0.58, good: false, rest: false },
  { m: 10, h: 0.9, good: true, rest: false },
  { m: 11, h: 0.5, good: false, rest: false },
  { m: 12, h: 0.6, good: false, rest: false },
];

function v_1e28d5({ n: v_f4e98d }: { n: number }) {
  return (
    <View style={v_d81136.starsRow}>
      {[1, 2, 3, 4, 5].map((v_ebec57) => (
        <Feather
          key={v_ebec57}
          name="star"
          size={14}
          color={v_ebec57 <= v_f4e98d ? v_ecf0c7 : v_1bfbd0.zinc300}
          style={{ marginRight: 2 }}
        />
      ))}
    </View>
  );
}

export default function v_811278({ route: v_c7daf6, navigation: v_c65f5d }: Props) {
  const v_033e14 = v_e0068c();
  const { summary: v_b9f2b7, showAd: v_d4d83b = true, pillars: v_809a6d, dayMaster: v_67113d } = v_c7daf6.params;

  const v_8cb1cd = v_809a6d
    ? [
        { label: "시", ...v_4a8f36(v_809a6d.hour) },
        { label: "일", ...v_4a8f36(v_809a6d.day) },
        { label: "월", ...v_4a8f36(v_809a6d.month) },
        { label: "년", ...v_4a8f36(v_809a6d.year) },
      ]
    : v_34e4bb;
  const [v_938ce9, v_114ce9] = v_5ab095(v_d4d83b ? v_54f551 : 0);
  const [v_e3a0b2, v_0c6188] = v_5ab095(!v_d4d83b);
  const v_105598 = v_e662ae(false);

  const v_5f4285 = () => {
    if (v_105598.current) return;
    v_105598.current = true;
    v_0c6188(true);
    v_114ce9(0);
  };

  v_c4deb2(() => {
    if (!v_d4d83b || v_e3a0b2) return;
    const v_389afb = setInterval(() => {
      v_114ce9((v_f4e98d) => {
        if (v_f4e98d <= 1) {
          clearInterval(v_389afb);
          return 0;
        }
        return v_f4e98d - 1;
      });
    }, 1000);
    return () => clearInterval(v_389afb);
  }, [v_e3a0b2, v_d4d83b]);

  v_c4deb2(() => {
    if (v_d4d83b && !v_e3a0b2 && v_938ce9 === 0) v_5f4285();

  }, [v_938ce9, v_e3a0b2, v_d4d83b]);

  const v_f213f1 = () => {
    if (v_c65f5d.canGoBack()) {
      v_c65f5d.goBack();
      return;
    }
    v_c65f5d.navigate("Main");
  };

  if (!v_e3a0b2) {
    return (
      <View
        style={[
          v_d81136.adRoot,
          {
            paddingTop: v_033e14.top + 24,
            paddingBottom: v_033e14.bottom + 24,
          },
        ]}
      >
        <Text style={v_d81136.adKicker}>잠시만요</Text>
        <Text style={v_d81136.adTitle}>편지를 여는 중</Text>
        <Text style={v_d81136.adBody}>
          짧은 안내 뒤 신년 운세 편지를 보여드립니다.
        </Text>
        <View style={v_d81136.adBox}>
          <ActivityIndicator color={v_ecf0c7} size="large" />
          <Text style={v_d81136.adLabel}>광고 · 준비 중 (목업)</Text>
        </View>
        <Pressable
          style={[v_d81136.adCta, v_938ce9 > 0 && v_d81136.adCtaDisabled]}
          onPress={v_5f4285}
          disabled={v_938ce9 > 0}
        >
          <Text style={v_d81136.adCtaText}>
            {v_938ce9 > 0 ? `${v_938ce9}초 후 편지 열기` : "편지 열기"}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[v_d81136.root, { paddingTop: v_033e14.top }]}>
      <View style={v_d81136.topBar}>
        <Text style={v_d81136.topTitle}>신년운세 편지</Text>
        <Pressable onPress={v_f213f1} hitSlop={12}>
          <Text style={v_d81136.topClose}>닫기</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: v_033e14.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={v_d81136.banner}>
          <View style={{ flex: 1 }}>
            <Text style={v_d81136.bannerYear}>2027 丁未年 · 붉은 양의 해</Text>
            <Text style={v_d81136.bannerTo}>To. 당신</Text>
            {v_b9f2b7 ? (
              <Text style={v_d81136.bannerSummary} numberOfLines={2}>
                {v_b9f2b7}
              </Text>
            ) : null}
          </View>
          <View style={v_d81136.sheepBadge}>
            <Text style={v_d81136.sheepEmoji}>🐑</Text>
          </View>
        </View>

        <View style={v_d81136.card}>
          {v_809a6d && v_67113d ? (
            <>
              <Text style={v_d81136.dayPillar}>일주 {v_809a6d.day}</Text>
              <Text style={v_d81136.dayTag}>일간 {v_67113d}</Text>
              <Text style={v_d81136.dayBody}>
                풀이는 추후 업데이트됩니다. (Phase 2 LLM 풀이 작업 중)
              </Text>
            </>
          ) : (
            <>
              <Text style={v_d81136.dayPillar}>일주 정보 없음</Text>
              <Text style={v_d81136.dayTag}>—</Text>
              <Text style={v_d81136.dayBody}>
                사주 계산을 불러오지 못했습니다. 네트워크 확인 후 다시 시도해 주세요.
              </Text>
            </>
          )}
        </View>

        <View style={v_d81136.card}>
          <Text style={v_d81136.sectionTitle}>사주 여덟 글자</Text>
          <View style={v_d81136.pillarRow}>
            {v_8cb1cd.map((v_e2a85c) => (
              <View key={v_e2a85c.label} style={v_d81136.pillarCol}>
                <Text style={v_d81136.pillarLabel}>{v_e2a85c.label}</Text>
                <Text style={v_d81136.pillarGan}>{v_e2a85c.gan}</Text>
                <Text style={v_d81136.pillarZhi}>{v_e2a85c.zhi}</Text>
              </View>
            ))}
          </View>
          <View style={v_d81136.elementRow}>
            {v_428c80.map((v_9e86fd) => (
              <View key={v_9e86fd.name} style={v_d81136.elementItem}>
                <Text style={[v_d81136.elementName, { color: v_9e86fd.color }]}>
                  {v_9e86fd.name}
                </Text>
                <Text style={v_d81136.elementCount}>{v_9e86fd.count}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={v_d81136.card}>
          <View style={v_d81136.sectionHead}>
            <Text style={v_d81136.sectionTitle}>2027년 총운</Text>
            <Stars n={4} />
          </View>
          <Text style={v_d81136.headline}>쌓아 둔 것이 피어나는 해</Text>
          <Text style={v_d81136.body}>
            상반기는 정리와 준비, 하반기에 성과가 보이는 흐름입니다. 서두르기보다
            한 걸음씩 내디딜 때 운이 깊어집니다. (목업)
          </Text>
        </View>

        {v_a8c9f9.map((v_779914) => (
          <View key={v_779914.key} style={v_d81136.areaCard}>
            <View style={v_d81136.sectionHead}>
              <Text style={v_d81136.areaTitle}>{v_779914.title}</Text>
              <Stars n={v_779914.stars} />
            </View>
            <Text style={v_d81136.areaBody}>{v_779914.body}</Text>
          </View>
        ))}

        <View style={v_d81136.card}>
          <Text style={v_d81136.sectionTitle}>월별 흐름</Text>
          <View style={v_d81136.monthChart}>
            {v_05d42d.map((v_35f85c) => (
              <View key={v_35f85c.m} style={v_d81136.monthCol}>
                <View style={v_d81136.monthBarWrap}>
                  <View
                    style={[
                      v_d81136.monthBar,
                      {
                        height: Math.max(6, Math.round(v_35f85c.h * 72)),
                        backgroundColor: v_35f85c.good
                          ? v_ecf0c7
                          : v_35f85c.rest
                            ? v_1bfbd0.zinc400
                            : "#E8D5C4",
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    v_d81136.monthLabel,
                    v_35f85c.good && { color: v_ecf0c7, fontWeight: "700" },
                  ]}
                >
                  {v_35f85c.m}
                </Text>
              </View>
            ))}
          </View>
          <Text style={v_d81136.monthHint}>
            빨간 달(3·7·10)은 좋은 달, 회색(5)은 쉬어 갈 달 (목업)
          </Text>
        </View>

        <View style={v_d81136.card}>
          <Text style={v_d81136.sectionTitle}>행운 키워드</Text>
          <View style={v_d81136.luckRow}>
            {[
              ["색", "빨강"],
              ["숫자", "3"],
              ["방향", "남"],
              ["아이템", "복주머니"],
            ].map(([v_0eb677, v_81e2ef]) => (
              <View key={v_0eb677} style={v_d81136.luckItem}>
                <Text style={v_d81136.luckKey}>{v_0eb677}</Text>
                <Text style={v_d81136.luckVal}>{v_81e2ef}</Text>
              </View>
            ))}
          </View>
        </View>

        <Pressable style={v_d81136.primaryBtn} onPress={v_f213f1}>
          <Text style={v_d81136.primaryBtnText}>
            연경사와 영상통화로 더 물어보기
          </Text>
        </Pressable>
        <Pressable style={v_d81136.secondaryBtn} onPress={v_f213f1}>
          <Text style={v_d81136.secondaryBtnText}>내 운세 카드 공유</Text>
        </Pressable>

        <View style={v_d81136.consultCard}>
          <Text style={v_d81136.consultTitle}>연경사 선생님 상담</Text>
          <Text style={v_d81136.consultBody}>
            더 깊은 이야기가 필요하다면 제휴 전화 상담으로 연결할 수 있어요.
            (목업 · 실번호 미연결)
          </Text>
          <Pressable style={v_d81136.consultBtn}>
            <Text style={v_d81136.consultBtnText}>전화 상담 연결</Text>
          </Pressable>
        </View>

        <Text style={v_d81136.disclaimer}>
          재미로 보는 콘텐츠입니다. 중요한 결정은 전문가·본인 판단에 따라 주세요.
        </Text>
      </ScrollView>
    </View>
  );
}

const v_d81136 = v_472849.create({
  adRoot: {
    flex: 1,
    backgroundColor: "#1A120E",
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  adKicker: {
    fontSize: 13,
    color: "#E8B896",
    fontWeight: "600",
    marginBottom: 6,
  },
  adTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: v_1bfbd0.white,
    marginBottom: 8,
  },
  adBody: {
    fontSize: 15,
    color: "rgba(255,255,255,0.72)",
    lineHeight: 22,
    marginBottom: 28,
  },
  adBox: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: v_8b0c90.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    paddingVertical: 40,
    alignItems: "center",
    marginBottom: 28,
    gap: 12,
  },
  adLabel: { color: v_1bfbd0.white, fontSize: 15, fontWeight: "600" },
  adCta: {
    backgroundColor: v_ecf0c7,
    borderRadius: v_8b0c90.lg,
    paddingVertical: 14,
    alignItems: "center",
  },
  adCtaDisabled: { opacity: 0.55 },
  adCtaText: { color: v_1bfbd0.white, fontSize: 15, fontWeight: "700" },

  root: { flex: 1, backgroundColor: "#F3E8DE" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  topTitle: { fontSize: 15, fontWeight: "600", color: v_1bfbd0.zinc800 },
  topClose: { fontSize: 15, color: v_ecf0c7, fontWeight: "600" },

  banner: {
    marginHorizontal: 16,
    backgroundColor: v_3def1e,
    borderRadius: 16,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  bannerYear: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  bannerTo: {
    color: v_1bfbd0.white,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  bannerSummary: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    lineHeight: 17,
  },
  sheepBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  sheepEmoji: { fontSize: 28 },

  card: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: v_abf69c,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E8D5C4",
    padding: 16,
  },
  dayPillar: {
    fontSize: 18,
    fontWeight: "700",
    color: v_1bfbd0.zinc900,
    marginBottom: 4,
  },
  dayTag: { fontSize: 13, color: v_ecf0c7, fontWeight: "600", marginBottom: 8 },
  dayBody: { fontSize: 14, color: v_1bfbd0.zinc700, lineHeight: 22 },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: v_1bfbd0.zinc900,
    marginBottom: 10,
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  starsRow: { flexDirection: "row", alignItems: "center" },
  headline: {
    fontSize: 17,
    fontWeight: "700",
    color: v_1bfbd0.zinc900,
    marginBottom: 8,
  },
  body: { fontSize: 14, color: v_1bfbd0.zinc700, lineHeight: 22 },

  pillarRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  pillarCol: {
    flex: 1,
    alignItems: "center",
    backgroundColor: v_1bfbd0.white,
    borderRadius: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E8D5C4",
  },
  pillarLabel: { fontSize: 11, color: v_1bfbd0.zinc500, marginBottom: 4 },
  pillarGan: { fontSize: 20, fontWeight: "700", color: v_1bfbd0.zinc900 },
  pillarZhi: { fontSize: 20, fontWeight: "700", color: v_ecf0c7 },

  elementRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  elementItem: { alignItems: "center", flex: 1 },
  elementName: { fontSize: 16, fontWeight: "700" },
  elementCount: { fontSize: 12, color: v_1bfbd0.zinc600, marginTop: 2 },

  areaCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: v_1bfbd0.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8D5C4",
    padding: 14,
  },
  areaTitle: { fontSize: 14, fontWeight: "700", color: v_1bfbd0.zinc900 },
  areaBody: { fontSize: 13, color: v_1bfbd0.zinc600, lineHeight: 20 },

  monthChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 100,
    gap: 4,
  },
  monthCol: { flex: 1, alignItems: "center", height: "100%" },
  monthBarWrap: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
    marginBottom: 4,
  },
  monthBar: { width: "100%", borderRadius: 3, minHeight: 4 },
  monthLabel: { fontSize: 10, color: v_1bfbd0.zinc500 },
  monthHint: { marginTop: 8, fontSize: 11, color: v_1bfbd0.zinc500 },

  luckRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  luckItem: {
    width: "47%",
    backgroundColor: v_1bfbd0.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E8D5C4",
  },
  luckKey: { fontSize: 11, color: v_1bfbd0.zinc500, marginBottom: 4 },
  luckVal: { fontSize: 15, fontWeight: "700", color: v_1bfbd0.zinc900 },

  primaryBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: v_1bfbd0.zinc900,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryBtnText: { color: v_1bfbd0.white, fontSize: 15, fontWeight: "700" },
  secondaryBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: v_1bfbd0.white,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8D5C4",
  },
  secondaryBtnText: { color: v_1bfbd0.zinc800, fontSize: 14, fontWeight: "600" },

  consultCard: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: v_abf69c,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E8D5C4",
    padding: 16,
  },
  consultTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: v_1bfbd0.zinc900,
    marginBottom: 6,
  },
  consultBody: {
    fontSize: 13,
    color: v_1bfbd0.zinc600,
    lineHeight: 20,
    marginBottom: 12,
  },
  consultBtn: {
    backgroundColor: v_ecf0c7,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  consultBtnText: { color: v_1bfbd0.white, fontSize: 14, fontWeight: "700" },
  disclaimer: {
    marginTop: 16,
    marginHorizontal: 24,
    textAlign: "center",
    fontSize: 11,
    color: v_1bfbd0.zinc500,
    lineHeight: 16,
  },
});
