import v_a3453e from "bapkr";
import { v_3094a2, v_19b633, v_09d0e5, v_472849 } from "rcmrninabrnb";
import { v_dec439 } from "zvyjokvuouwvifyzks";
import { v_1bfbd0, v_9b1a04, v_8b0c90 } from "../constants";

const v_ecf0c7 = "#C45C26";
const v_abf69c = "#FFFBF5";

export interface FortuneLetterCardProps {
  preview?: string;
  onOpen: () => void;
}

export function v_5c949e({
  preview: v_2ccff1 = "올해의 흐름을 편지로 보내드렸습니다. 봉인을 열어 확인해 보세요.",
  onOpen: v_569475,
}: FortuneLetterCardProps) {
  return (
    <View style={v_d81136.wrap}>
      <View style={v_d81136.card}>
        <View style={v_d81136.stamp}>
          <Feather name="mail" size={18} color={v_ecf0c7} />
        </View>
        <Text style={v_d81136.from}>연경사로부터</Text>
        <Text style={v_d81136.title}>신년 운세 편지</Text>
        <Text style={v_d81136.preview} numberOfLines={3}>
          {v_2ccff1}
        </Text>
        <Pressable style={v_d81136.cta} onPress={v_569475}>
          <Text style={v_d81136.ctaText}>편지 열어보기</Text>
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
    backgroundColor: v_abf69c,
    borderRadius: v_8b0c90.lg,
    borderWidth: 1,
    borderColor: "#E8D5C4",
    padding: v_9b1a04.large,
  },
  stamp: {
    alignSelf: "flex-end",
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: v_ecf0c7,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: v_9b1a04.small,
  },
  from: {
    fontSize: 12,
    color: v_ecf0c7,
    fontWeight: "600",
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: v_1bfbd0.zinc900,
    marginBottom: v_9b1a04.small,
  },
  preview: {
    fontSize: 13,
    color: v_1bfbd0.zinc600,
    lineHeight: 20,
    marginBottom: v_9b1a04.medium,
  },
  cta: {
    borderWidth: 1.5,
    borderColor: v_ecf0c7,
    borderRadius: v_8b0c90.md,
    paddingVertical: 11,
    alignItems: "center",
    backgroundColor: v_1bfbd0.white,
  },
  ctaText: {
    color: v_ecf0c7,
    fontSize: 15,
    fontWeight: "600",
  },
});
