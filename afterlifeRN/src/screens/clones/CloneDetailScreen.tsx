import v_a3453e, { v_c4deb2, v_5ab095 } from "bapkr";
import {
  v_3094a2,
  v_19b633,
  v_472849,
  v_4623af,
  v_cf9c33,
  v_700696,
  v_9cabcb,
  v_aa7413,
  v_09d0e5,
  v_326be8,
} from "rcmrninabrnb";
import { v_5ade23 } from "xbfwaaanosqvazmrqoah";
import { v_dec439 } from "zvyjokvuouwvifyzks";
import { v_e0068c } from "vvfgtwbmdpbnvhtfbtbgudicfmpscw";
import { v_c18c22 } from "svuoaeceudfxfjvvpmmmchnwljywbphjgb";
import { v_772971 } from "jmpfvteuuztnp";
import type { v_432191 } from "xpfgrcdafpntkgxfmgxpxnedjkvmtc";
import type { v_2d88fc } from "../../navigation/types";
import { v_194498 } from "../../stores/cloneStore";
import { v_1ed7d9 } from "../../stores/authStore";
import { v_694b7f } from "../../api/source";
import { v_1bfbd0, v_8b0c90 } from "../../components/constants";

import { v_599b97, v_561bb6, type v_83f27d } from "../../api/gifts";
import { v_1c036d, v_d030b7 } from "../../components/common/ListStateViews";
import { v_5401ae } from "../../testIDs";

import { v_003cf2 } from "../../api/clones";
import type { v_affcc0 } from "../../types/clone";
import { v_fa822f } from "../../components/CloneAvatar";

type Props = v_432191<v_2d88fc, "CloneDetail">;

const { width: v_0d9f50, height: v_28d8d8 } = v_700696.get("window");

export default function v_51ae06({ route: v_c7daf6, navigation: v_c65f5d }: Props) {
  const { t: v_8d41d7 } = v_772971();
  const { cloneId: v_6e0fd3 } = v_c7daf6.params;
  const v_6a109b = v_194498((v_fd5f43) => v_fd5f43.getCloneById(v_6e0fd3));
  const v_7a98d1 = v_194498((v_fd5f43) => v_fd5f43.upsertClones);
  const v_2ca7e0 = v_1ed7d9((v_fd5f43) => v_fd5f43.accessToken);
  const v_625c74 = v_1ed7d9((v_fd5f43) => v_fd5f43.user);

  const [v_7b301e, v_62e455] = v_5ab095(false);
  const [v_3b9363, v_e1198a] = v_5ab095(false);
  v_c4deb2(() => {
    if (v_6a109b || v_7b301e || v_3b9363) return;
    v_62e455(true);
    v_003cf2(v_6e0fd3, v_2ca7e0 ?? undefined)
      .then((v_8f00b9) => {
        const v_3f4e2e = v_8f00b9.clone;

        const adapted: v_affcc0 = {
          id: v_3f4e2e.id,
          cloneType: v_3f4e2e.cloneType as v_affcc0["cloneType"],
          ownerId: v_3f4e2e.ownerId,
          displayName: v_3f4e2e.name,
          username: v_3f4e2e.username ?? undefined,
          description: v_3f4e2e.description ?? "",
          interests: v_3f4e2e.interests ?? [],
          imageUrl: v_3f4e2e.avatarUrl ?? undefined,
          faceCenterY: v_3f4e2e.faceCenterY ?? null,
          visibility: v_3f4e2e.visibility as v_affcc0["visibility"],
          status: (v_3f4e2e.trainingStatus as v_affcc0["status"]) ?? "active",
          createdAt: v_3f4e2e.createdAt,
          isFortune: v_3f4e2e.isFortune,
        };
        v_7a98d1([v_a15a8b]);
      })
      .catch((v_49263d) => {
        console.warn("[CloneDetail] fetch failed:", v_49263d);
        v_e1198a(true);
      })
      .finally(() => v_62e455(false));
  }, [v_6e0fd3, v_6a109b, v_2ca7e0, v_7a98d1, v_7b301e, v_3b9363]);

  const v_eb25ce = v_6a109b;

  const [v_bb13e9, v_7d426c] = v_5ab095<{ w: number; h: number } | null>(null);
  const v_033e14 = v_e0068c();

  const v_f9771e = v_c18c22(0);
  const v_ad9bbd = v_326be8.OS === "android" ? 56 : 0;
  const v_2b650d = Math.max(v_033e14.bottom, v_f9771e, v_ad9bbd);
  const [v_a7e879, v_88d896] = v_5ab095(false);
  const [v_8282fa, v_15c939] = v_5ab095<string | null>(null);

  const [v_68bb66, v_3bae81] = v_5ab095<v_83f27d[] | null>(null);
  const [v_262a19, v_bf3102] = v_5ab095(false);
  const [v_d0ce6e, v_e89494] = v_5ab095(0);
  v_c4deb2(() => {
    let v_2008a4 = false;
    v_bf3102(false);
    v_599b97({ throwOnError: true })
      .then((v_4622b9) => {
        if (!v_2008a4) v_3bae81(v_4622b9);
      })
      .catch((v_49263d) => {
        console.warn("[CloneDetail] gift catalog failed:", v_49263d);
        if (!v_2008a4) v_bf3102(true);
      });
    return () => {
      v_2008a4 = true;
    };
  }, [v_d0ce6e]);

  v_c4deb2(() => {
    if (!v_8282fa) return;
    const v_cb36b1 = setTimeout(() => v_15c939(null), 2000);
    return () => clearTimeout(v_cb36b1);
  }, [v_8282fa]);
  const v_368174 = () => {
    v_88d896(false);
    v_15c939(v_8d41d7("detail.paymentPending", { defaultValue: "결제 준비 중이에요" }));
  };

  const approvedCoowners: NonNullable<ReturnType<typeof v_694b7f.users>[number]>[] = [];

  if (!v_eb25ce) {

    if (v_7b301e || (!v_3b9363 && !v_6a109b)) {
      return <View style={v_fd5f43.notFound} />;
    }

    return (
      <View style={v_fd5f43.notFound}>
        <Text style={v_fd5f43.notFoundText}>{v_8d41d7("detail.notFound")}</Text>
        <TouchableOpacity
          style={v_fd5f43.notFoundBackBtn}
          onPress={() => v_c65f5d.navigate("Dashboard")}
          activeOpacity={0.8}
        >
          <Text style={v_fd5f43.notFoundBackText}>
            {v_8d41d7("detail.backToDashboard", { defaultValue: "마이페이지로" })}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const v_87bb7d =
    v_625c74?.id != null &&
    (v_625c74.id === v_eb25ce.ownerId || v_625c74.id === v_eb25ce.primaryEditorUserId);

  const v_992a8f = ({ item: v_8c0b26 }: { item: v_83f27d }) => (
    <TouchableOpacity style={v_fd5f43.giftItem} activeOpacity={0.7} onPress={v_368174}>
      <View style={v_fd5f43.giftEmojiWrap}>
        {v_8c0b26.imageUrl ? (
          <Image source={{ uri: v_8c0b26.imageUrl }} style={v_fd5f43.giftImage} />
        ) : (
          <Text style={v_fd5f43.giftEmoji}>{v_8c0b26.emoji}</Text>
        )}
      </View>
      <Text style={v_fd5f43.giftName}>{v_561bb6(v_8c0b26.name, v_8c0b26.id)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={v_fd5f43.container}>
      {
}
      {v_eb25ce.imageUrl ? (() => {
        const v_3f4e2e = v_fa822f(v_0d9f50, v_28d8d8, v_eb25ce.faceCenterY, v_bb13e9);
        return (
          <Image
            source={{ uri: v_eb25ce.imageUrl }}
            style={{
              position: "absolute",
              width: v_3f4e2e.width,
              height: v_3f4e2e.height,
              left: v_3f4e2e.left,
              top: v_3f4e2e.top,
              opacity: v_bb13e9 ? 1 : 0,
            }}
            resizeMode="cover"
            onLoad={(v_9e86fd) => {
              const { width: v_8e4fb6, height: v_c86e33 } = v_9e86fd.nativeEvent.source;
              v_7d426c({ w: v_8e4fb6, h: v_c86e33 });
            }}
          />
        );
      })() : null}

      {}
      <LinearGradient
        colors={["rgba(9,9,11,0.7)", "transparent"]}
        style={[v_fd5f43.topGradient, { paddingTop: v_033e14.top }]}
      >
        <View style={v_fd5f43.headerRow}>
          <TouchableOpacity
            style={v_fd5f43.backBtn}
            onPress={() => v_c65f5d.goBack()}
          >
            <Feather name="arrow-left" size={22} color={v_1bfbd0.white} />
          </TouchableOpacity>

          {v_87bb7d && (
            <TouchableOpacity
              accessibilityLabel="clone-edit-entry"
              style={v_fd5f43.backBtn}
              onPress={() => v_c65f5d.navigate('CloneEdit', { cloneId: v_eb25ce.id })}
            >
              <Feather name="edit-2" size={20} color={v_1bfbd0.white} />
            </TouchableOpacity>
          )}

          {v_625c74?.avatarUrl && (
            <Image
              source={{ uri: v_625c74.avatarUrl }}
              style={v_fd5f43.userAvatar}
            />
          )}
        </View>
      </LinearGradient>

      {}
      <LinearGradient
        colors={["transparent", "rgba(9,9,11,0.7)"]}
        style={v_fd5f43.bottomGradient}
      >
        {v_c279e3.length > 0 && (
          <TouchableOpacity
            style={v_fd5f43.coownerBlock}
            testID="coowner-section"
            onPress={() => v_c65f5d.navigate("CloneInvite", { cloneId: v_eb25ce.id })}
            activeOpacity={0.85}
          >
            <Text style={v_fd5f43.coownerTitle}>
              {v_8d41d7("dashboard.coownerCount", { n: v_c279e3.length })}
            </Text>
            <View style={v_fd5f43.coownerList}>
              {v_c279e3.slice(0, 5).map((v_ceb55a) => (
                <View key={v_ceb55a.id} style={v_fd5f43.coownerChip}>
                  <Text style={v_fd5f43.coownerName}>{v_ceb55a.displayName}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        )}
        {}
        {v_c279e3.length === 0 && v_87bb7d && (
          <TouchableOpacity
            style={v_fd5f43.coownerInviteBtn}
            onPress={() => v_c65f5d.navigate("CloneInvite", { cloneId: v_eb25ce.id })}
            activeOpacity={0.85}
          >
            <Feather name="user-plus" size={14} color={v_1bfbd0.white} />
            <Text style={v_fd5f43.coownerInviteText}>{v_8d41d7("detail.coownerInvite")}</Text>
          </TouchableOpacity>
        )}

        {}
        <TouchableOpacity
          style={v_fd5f43.giftBtn}
          testID={v_5401ae.giftPicker.open}
          onPress={() => v_88d896(true)}
          activeOpacity={0.8}
        >
          <Feather name="gift" size={26} color={v_1bfbd0.white} />
        </TouchableOpacity>
      </LinearGradient>

      {}
      <Modal
        visible={v_a7e879}
        transparent
        animationType="slide"
        onRequestClose={() => v_88d896(false)}
      >
        <Pressable style={v_fd5f43.giftOverlay} onPress={() => v_88d896(false)}>
          <Pressable
            style={[v_fd5f43.giftSheet, { paddingBottom: 32 + v_2b650d }]}
            onPress={(v_9e86fd) => v_9e86fd.stopPropagation()}
          >
            {}
            <View style={v_fd5f43.sheetHandle} />

            <Text style={v_fd5f43.giftSheetTitle}>{v_8d41d7("detail.giftTitle")}</Text>
            <Text style={v_fd5f43.giftSheetDesc}>
              {v_8d41d7("detail.giftDesc")}
            </Text>

            {}

            {}
            {v_262a19 && v_68bb66 === null ? (
              <ListErrorView
                dark
                testID={v_5401ae.giftPicker.error}
                retryTestID={v_5401ae.giftPicker.retry}
                title={v_8d41d7("detail.giftLoadFailed", { defaultValue: "선물 목록을 불러오지 못했어요" })}
                onRetry={() => v_e89494((v_f4e98d) => v_f4e98d + 1)}
              />
            ) : v_68bb66 === null ? (
              <ListLoadingView testID={v_5401ae.giftPicker.loading} />
            ) : v_68bb66.length === 0 ? (
              <View testID={v_5401ae.giftPicker.empty} style={v_fd5f43.giftEmpty}>
                <Text style={v_fd5f43.giftEmptyText}>
                  {v_8d41d7("detail.giftEmpty", { defaultValue: "지금 보낼 수 있는 선물이 없어요" })}
                </Text>
              </View>
            ) : (
              <FlatList
                data={v_68bb66}
                keyExtractor={(v_8c0b26) => v_8c0b26.id}
                renderItem={v_992a8f}
                numColumns={2}
                columnWrapperStyle={v_fd5f43.giftRow}
                contentContainerStyle={v_fd5f43.giftGrid}
                scrollEnabled={false}
              />
            )}

            {}
            <TouchableOpacity style={v_fd5f43.sendGiftBtn} activeOpacity={0.8} onPress={v_368174}>
              <Text style={v_fd5f43.sendGiftText}>{v_8d41d7("detail.send")}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {}
      {v_8282fa && (
        <View style={v_fd5f43.toast}>
          <Text style={v_fd5f43.toastText}>{v_8282fa}</Text>
        </View>
      )}
    </View>
  );
}

const v_fd5f43 = v_472849.create({
  giftEmpty: { alignItems: "center", paddingVertical: 32 },
  giftEmptyText: { fontSize: 14, color: v_1bfbd0.zinc500, textAlign: "center" },
  container: {
    flex: 1,
    backgroundColor: v_1bfbd0.zinc950,
  },
  bgImage: {
    ...v_472849.absoluteFillObject,
    width: v_0d9f50,
    height: v_28d8d8,
  },
  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 20,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(24,24,27,0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: v_1bfbd0.white,
  },
  bottomGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
    alignItems: "flex-end",
    zIndex: 10,
  },
  coownerBlock: {
    alignSelf: "stretch",
    marginBottom: 16,
  },
  coownerTitle: {
    fontSize: 12,
    color: v_1bfbd0.white,
    fontWeight: "600",
    marginBottom: 8,
    opacity: 0.85,
  },
  coownerList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  coownerChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: v_8b0c90.full,
  },
  coownerName: {
    fontSize: 12,
    color: v_1bfbd0.white,
    fontWeight: "500",
  },
  coownerInviteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
    marginBottom: 12,
  },
  coownerInviteText: { fontSize: 12, color: v_1bfbd0.white, fontWeight: "600" },
  giftBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: v_1bfbd0.primary,
    elevation: 8,
    shadowColor: v_1bfbd0.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },

  giftOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  giftSheet: {
    backgroundColor: v_1bfbd0.zinc900,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,

    height: v_28d8d8 * 0.8,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: v_1bfbd0.zinc700,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 20,
  },
  giftSheetTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: v_1bfbd0.white,
    marginBottom: 6,
  },
  giftSheetDesc: {
    fontSize: 13,
    color: v_1bfbd0.zinc400,
    marginBottom: 20,
  },
  giftGrid: { gap: 12 },
  giftRow: { gap: 12 },
  giftItem: {
    flex: 1,
    backgroundColor: v_1bfbd0.zinc800,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  giftEmojiWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: v_1bfbd0.zinc900,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  giftEmoji: { fontSize: 28 },
  giftImage: { width: 44, height: 44, borderRadius: 8 },
  giftName: { fontSize: 14, fontWeight: "600", color: v_1bfbd0.white, marginBottom: 4 },
  sendGiftBtn: {
    height: 48,
    borderRadius: v_8b0c90.lg,
    backgroundColor: v_1bfbd0.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  sendGiftText: { fontSize: 16, fontWeight: "700", color: v_1bfbd0.white },

  toast: {
    position: "absolute",
    bottom: 140,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "rgba(0,0,0,0.8)",
    borderRadius: v_8b0c90.full,
    zIndex: 50,
  },
  toastText: { fontSize: 14, color: v_1bfbd0.white },

  notFound: {
    flex: 1,
    backgroundColor: v_1bfbd0.white,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 16,
  },
  notFoundText: { fontSize: 14, color: v_1bfbd0.zinc500 },
  notFoundBackBtn: {
    marginTop: 4,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: v_8b0c90.lg,
    backgroundColor: v_1bfbd0.zinc900,
  },
  notFoundBackText: { fontSize: 14, fontWeight: "600", color: v_1bfbd0.white },
});
