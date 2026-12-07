import v_a3453e from "bapkr";
import { v_3094a2, v_19b633, v_09d0e5, v_472849 } from "rcmrninabrnb";
import { v_dec439 } from "zvyjokvuouwvifyzks";
import { v_1bfbd0, v_9b1a04, v_8b0c90 } from "../constants";

const v_ecf0c7 = "#C45C26";
const v_7f5309 = "#FFF4EE";

export interface FortuneInputCardProps {
  onPress: () => void;
  disabled?: boolean;
}

export function v_1647bf({ onPress: v_719eed, disabled: v_4a6533 }: FortuneInputCardProps) {
  return (
    <View style={v_d81136.wrap}>
      <View style={v_d81136.card}>
        <View style={v_d81136.iconWrap}>
          <Feather name="star" size={20} color={v_ecf0c7} />
        </View>
        <Text style={v_d81136.title}>신년 사주 풀이</Text>
        <Text style={v_d81136.body}>
          생년월일과 성별을 알려주시면, 올해의 흐름과 조심할 때를 편지로
          보내드릴게요.
        </Text>
        <Pressable
          style={[v_d81136.cta, v_4a6533 && v_d81136.ctaDisabled]}
          onPress={v_719eed}
          disabled={v_4a6533}
        >
          <Text style={v_d81136.ctaText}>사주 정보 입력하기</Text>
        </Pressable>
      </View>
    </View>
  );
}

const v_d81136 = v_472849.create({
  wrap: {
    paddingHorizontal: v_9b1a04.medium,
    paddingVertical: v_9b1a04.small,
  },
  card: {
    backgroundColor: v_1bfbd0.white,
    borderRadius: v_8b0c90.lg,
    borderWidth: 1,
    borderColor: "#F0D9C8",
    padding: v_9b1a04.large,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: v_7f5309,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: v_9b1a04.small,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: v_1bfbd0.zinc900,
    marginBottom: 6,
  },
  body: {
    fontSize: 13,
    color: v_1bfbd0.zinc600,
    lineHeight: 20,
    marginBottom: v_9b1a04.medium,
  },
  cta: {
    backgroundColor: v_ecf0c7,
    borderRadius: v_8b0c90.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  ctaDisabled: {
    opacity: 0.5,
  },
  ctaText: {
    color: v_1bfbd0.white,
    fontSize: 15,
    fontWeight: "600",
  },
});
