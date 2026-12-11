

import v_a3453e, { v_c4deb2, v_e662ae, v_5ab095 } from "bapkr";
import {
  v_3094a2,
  v_19b633,
  v_472849,
  v_4623af,
  v_700696,
  v_5f4661,
  v_aa7413,
  v_09d0e5,
  v_122070,
  v_79c4f2,
  v_cf9c33,
  v_0e1f26,
  v_326be8,
} from "rcmrninabrnb";
import { v_dec439, v_25515d } from "zvyjokvuouwvifyzks";
import { v_e0068c } from "vvfgtwbmdpbnvhtfbtbgudicfmpscw";
import { v_c18c22 } from "svuoaeceudfxfjvvpmmmchnwljywbphjgb";
import { v_772971 } from "jmpfvteuuztnp";
import type { v_432191 } from "xpfgrcdafpntkgxfmgxpxnedjkvmtc";
import { v_650cfa } from "ixigazcpvfldbecwtbvavtbi";
import type { v_8ad91b } from "../../navigation/types";
import { v_38f9da } from "../../lib/callActivity";
import { v_650589 } from "../../lib/penaltyNotice";
import { v_ca540f } from "../../fortune/fortuneClone";
import { v_13fa42 } from "../../fortune/fortuneStorage";
import v_9706a6 from "../../components/ui/FeedCard";
import v_8e7ad4 from "../../components/ui/SwipeDownSheet";
import v_06b8c0 from "../../components/clone/IntimacyEventsSheet";
import v_03e207 from "../../components/clone/GiftReceiptsSheet";
import type { v_19b433 } from "../../types/feed";
import { v_1ed7d9 } from "../../stores/authStore";
import { v_b4902e } from "../../stores/followStore";
import { v_37977a } from "../../stores/feedStore";
import { v_889fad } from "../../stores/dialogStore";
import {

  v_4208e7,
  v_776874,
  v_3f8bc7,
  v_6f689a,
  v_0df337,
  v_003cf2,
  v_9deb40,
  v_fca2f4,
  v_97c75d,
  v_f5a9ea,
  v_f1ff2a,
  v_99e260,
  v_ba8b3a,
  type v_52af9d,
} from "../../api/clones";

import type { v_d79d7f, v_b0b271 } from "../../api/clones";
import v_4d58d7 from "../../components/common/ReportReasonModal";
import v_5778ce from "../../components/common/HashtagText";
import { v_bfd883 } from "../../lib/relativeTime";
import { v_1bfbd0, v_7c5e29 } from "../../components/constants";

type Props = v_432191<v_8ad91b, "CloneFeed">;

export default function v_9887a2(v_b1927c) {
  const { t: v_8d41d7 } = v_772971();
  const v_066950 = v_b1927c.route.params?.feed;
  const v_03ebf6 = v_b1927c.route.params?.cloneId;
  const v_2ca7e0 = v_1ed7d9((v_fd5f43) => v_fd5f43.accessToken);
  const [v_137df0, v_9520f7] = v_a3453e.useState<import("../../api/clones").DiscoverFeedItem | null>(null);
  const [v_da980a, v_98be7a] = v_a3453e.useState<string | null>(null);

  v_a3453e.useEffect(() => {
    if (v_066950 || v_137df0 || v_da980a) return;
    if (!v_03ebf6) return;
    v_003cf2(v_03ebf6, v_2ca7e0 ?? undefined)
      .then((v_8f00b9) => {
        const v_3f4e2e = v_8f00b9.clone;
        v_9520f7({
          id: -1 * Date.now(), 
          cloneId: v_3f4e2e.id,
          content: v_3f4e2e.description ?? null,
          mediaUrl: v_3f4e2e.avatarUrl ?? null,
          mediaType: null,
          likesCount: v_3f4e2e.stats?.likes ?? 0,
          likedByMe: v_3f4e2e.likedByMe ?? false,
          commentsCount: v_3f4e2e.stats?.comments ?? 0,
          createdAt: v_3f4e2e.createdAt,

          clone: {
            id: v_3f4e2e.id,
            ownerId: v_3f4e2e.ownerId,
            name: v_3f4e2e.name,
            username: v_3f4e2e.username ?? "",
            avatarUrl: v_3f4e2e.avatarUrl,
            cloneType: v_3f4e2e.cloneType as v_d79d7f,
            visibility: v_3f4e2e.visibility as v_b0b271,
            ownerName: v_3f4e2e.ownerName ?? null,
            ownerAvatarUrl: v_3f4e2e.ownerAvatarUrl ?? null,
          },
          interests: v_3f4e2e.interests ?? [],
        });
      })
      .catch((v_49263d) => v_98be7a((v_49263d as Error).message));
  }, [v_03ebf6, v_066950, v_137df0, v_da980a, v_2ca7e0]);

  const v_2db2a5 = v_066950 ?? v_137df0;
  if (!v_2db2a5) {
    return (
      <View style={{ flex: 1, backgroundColor: v_1bfbd0.zinc950, alignItems: 'center', justifyContent: 'center' }}>
        {v_da980a && <Text style={{ color: v_1bfbd0.zinc400, fontSize: 14 }}>{v_8d41d7("feed.cloneLoadFailed", { defaultValue: "클론을 불러올 수 없어요." })}</Text>}
      </View>
    );
  }
  return <CloneFeedInner {...v_b1927c} feed={v_2db2a5} />;
}

type InnerProps = Props & { feed: import("../../api/clones").DiscoverFeedItem };
function v_75c31a({ route: v_c7daf6, navigation: v_c65f5d, feed: v_2db2a5 }: InnerProps) {
  const { t: v_8d41d7 } = v_772971();
  const v_033e14 = v_e0068c();
  const v_f9771e = v_c18c22(0);

  const v_ad9bbd = v_326be8.OS === "android" ? 56 : 0;
  const v_2b650d = Math.max(v_033e14.bottom, v_f9771e, v_ad9bbd);

  const { height: v_28d8d8 } = v_700696.get("window");
  const v_53dd92 = v_f9771e > 0 ? v_f9771e : v_033e14.bottom;
  const v_3d6201 = v_28d8d8 - v_53dd92;

  const v_f5f393 = v_1ed7d9((v_fd5f43) => v_fd5f43.apiUser?.id ?? v_fd5f43.user?.id ?? null);
  const v_2ca7e0 = v_1ed7d9((v_fd5f43) => v_fd5f43.accessToken);

  const v_1e752a = v_b4902e((v_fd5f43) => v_fd5f43.follows);
  const v_b30b81 = v_b4902e((v_fd5f43) => v_fd5f43.isFollowing);
  const v_3094d4 = v_b4902e((v_fd5f43) => v_fd5f43.toggleFollow);
  const v_632420 = v_37977a((v_fd5f43) => v_fd5f43.likedIds);
  const v_a96ced = v_37977a((v_fd5f43) => v_fd5f43.toggleLike);
  void v_1e752a; 

  let v_6856a9 = v_2db2a5.content ?? "";

  const v_167615 = /#[a-zA-Z0-9_가-힣ᄀ-ᇿㄱ-ㆎ]+/.test(v_6856a9);
  if (v_2db2a5.interests.length > 0 && !v_167615) {
    const v_cf5673 = v_2db2a5.interests.map((v_ebec57) => `#${v_ebec57}`).join(" ");
    v_6856a9 = v_6856a9.trim().length > 0 ? `${v_6856a9} ${v_cf5673}` : v_cf5673;
  }

  const [v_58313d, v_abdcca] = v_5ab095<number>(v_2db2a5.likesCount);
  const [v_7c0a2d, v_d9b4b4] = v_5ab095<number>(v_2db2a5.commentsCount ?? 0);

  const [v_6bbace, v_a97d6f] = v_5ab095<number>(v_2db2a5.id);

  const [v_046395, v_060091] = v_5ab095<{ name: string | null; avatarUrl: string | null } | null>(null);
  v_c4deb2(() => {
    if (v_2db2a5.clone.ownerName || v_2db2a5.clone.ownerAvatarUrl) return; 
    if (v_046395) return;
    let v_2008a4 = false;
    v_003cf2(v_2db2a5.cloneId, v_2ca7e0 ?? undefined)
      .then((v_8f00b9) => {
        if (v_2008a4) return;
        v_060091({
          name: v_8f00b9.clone.ownerName ?? null,
          avatarUrl: v_8f00b9.clone.ownerAvatarUrl ?? null,
        });
      })
      .catch((v_49263d) => console.warn("[CloneFeed] owner hydrate 실패:", v_49263d));
    return () => { v_2008a4 = true; };

  }, [v_2db2a5.cloneId]);

  const item: v_19b433 = {
    id: v_6bbace,
    cloneId: v_2db2a5.cloneId,
    cloneOwnerId: v_2db2a5.clone.ownerId,
    cloneVisibility: v_2db2a5.clone.visibility,
    author: v_2db2a5.clone.name,
    username: `@${v_2db2a5.clone.username}`,
    authorAvatar: v_2db2a5.clone.avatarUrl ?? "",
    image: v_2db2a5.mediaUrl ?? v_2db2a5.clone.avatarUrl ?? "",
    title: v_2db2a5.clone.name,
    description: v_6856a9,
    type: v_2db2a5.clone.cloneType,
    cloneType: v_2db2a5.clone.cloneType,
    mainCategory: "",
    interests: v_2db2a5.interests,
    likes: String(v_58313d),
    comments: v_7c0a2d,

    ownerName: v_2db2a5.clone.ownerName ?? v_046395?.name ?? null,
    ownerAvatarUrl: v_2db2a5.clone.ownerAvatarUrl ?? v_046395?.avatarUrl ?? null,
  };

  const [v_b84498, v_e24028] = v_5ab095<boolean>(v_2db2a5.likedByMe ?? v_632420.includes(v_6bbace));
  const v_799eb5 = v_f5f393 != null && v_8c0b26.cloneOwnerId === v_f5f393;

  v_c4deb2(() => {
    if (!v_2ca7e0) {
      console.warn(`[CloneFeed] learn-event SKIP — no accessToken (cloneId=${v_2db2a5.cloneId})`);
      return;
    }
    console.log(`[CloneFeed] POST /oth-path${v_2db2a5.cloneId}/learn-event`);
    v_ba8b3a(v_2ca7e0, v_2db2a5.cloneId)
      .then((v_8f00b9) =>
        console.log(`[CloneFeed] learn-event ← ok bumped=${v_8f00b9.bumped} scoreApplied=${(v_8f00b9 as { scoreApplied?: number }).scoreApplied ?? 0}°C (10분 쿨다운 적용)`),
      )
      .catch((v_49263d) => console.warn("[CloneFeed] learn event failed:", v_49263d));

  }, [v_2db2a5.cloneId]);

  v_c4deb2(() => {
    let v_2008a4 = false;
    (async () => {
      try {
        const v_8f00b9 = await v_003cf2(v_2db2a5.cloneId, v_2ca7e0 ?? undefined);
        if (v_2008a4) return;
        v_abdcca(v_8f00b9.clone.stats.likes ?? 0);
        v_d9b4b4(v_8f00b9.clone.stats.comments ?? 0);
        v_e24028(v_8f00b9.clone.likedByMe);
      } catch (v_49263d) {
        console.warn("[CloneFeed] hydrate detail failed:", v_49263d);
      }
    })();
    return () => {
      v_2008a4 = true;
    };
  }, [v_2db2a5.cloneId, v_2ca7e0]);

  const [v_3e9618, v_eda097] = v_5ab095(false);

  const [v_d3a183, v_598141] = v_5ab095<{ cloneId: number; cloneName: string } | null>(null);

  const [v_5e9fb7, v_cc306d] = v_5ab095<{ cloneId: number; cloneName: string } | null>(null);
  const [v_f18195, v_fdd7c1] = v_5ab095<{
    cloneId: number;
    author: string;
  } | null>(null);
  const [v_8282fa, v_15c939] = v_5ab095<string | null>(null);
  v_c4deb2(() => {
    if (v_8282fa) {
      const v_389afb = setTimeout(() => v_15c939(null), 2000);
      return () => clearTimeout(v_389afb);
    }
  }, [v_8282fa]);

  const v_d3af9c = async () => {
    const v_a448ad = !v_b84498;
    v_e24028(v_a448ad);

    v_a96ced(v_8c0b26.id);

    v_abdcca((v_ba2215) => Math.max(0, v_ba2215 + (v_a448ad ? 1 : -1)));
  };

  const v_f8043e = async () => {

    if (
      v_ca540f({
        isFortune: (v_8c0b26 as { isFortune?: boolean }).isFortune,
        cloneId: v_8c0b26.cloneId,
        username: (v_8c0b26 as { username?: string | null }).username,
        displayName: v_8c0b26.author,
      })
    ) {
      const v_f4fb5e = v_1ed7d9.getState().apiUser?.email ?? null;
      const v_3ed4c3 = await v_13fa42(v_f4fb5e);
      if (!v_3ed4c3) {
        v_c65f5d.navigate("Chat", {
          cloneId: v_8c0b26.cloneId,
          name: v_8c0b26.author,
          image: v_8c0b26.image,
          fortunePromptAt: Date.now(),
        });
        return;
      }
    }
    v_38f9da({ cloneId: v_8c0b26.cloneId, name: v_8c0b26.author, source: "clone-feed" });
    v_c65f5d.navigate("Call", {
      cloneId: v_8c0b26.cloneId,
      name: v_8c0b26.author,
      image: v_8c0b26.image,
    });
  };

  const v_22cd2d = async () => {
    try {

      const v_8f7097 = encodeURIComponent(v_8c0b26.author);
      const v_f71b56 = `https://www.xrun.run/clone?id=${v_8c0b26.cloneId}&name=${v_8f7097}`;
      await v_5f4661.share({
        message: v_8d41d7("home.shareMessage", { name: v_8c0b26.author, url: v_f71b56 }),
        title: v_8c0b26.author,
      });
    } catch (v_49263d) {
      console.warn("[CloneFeed] share failed:", v_49263d);
    }
  };

  const [v_1126f9, v_0c9768] = v_5ab095(v_c7daf6.params.openComments ?? false);

  const [v_16a078, v_905ec3] = v_5ab095<boolean>(false);

  const [v_415d29, v_d2b23a] = v_5ab095<{ followers: number; createdAt: string } | null>(null);
  v_c4deb2(() => {
    if (!v_1126f9 || !v_16a078) {
      v_d2b23a(null);
      return;
    }
    let v_2008a4 = false;
    v_003cf2(v_2db2a5.cloneId, v_2ca7e0 ?? undefined)
      .then((v_8f00b9) => {
        if (v_2008a4) return;
        v_d2b23a({
          followers: v_8f00b9.clone.stats?.followers ?? 0,
          createdAt: v_8f00b9.clone.createdAt ?? "",
        });
      })
      .catch((v_49263d) => console.warn("[CloneFeed] detailCloneStats fetch failed:", v_49263d));
    return () => {
      v_2008a4 = true;
    };
  }, [v_1126f9, v_16a078, v_2db2a5.cloneId, v_2ca7e0]);
  const [v_ecfc0f, v_04f2fc] = v_5ab095<v_52af9d[]>([]);
  const [v_465030, v_856daf] = v_5ab095(false);
  const [v_48e7fe, v_856f84] = v_5ab095("");
  const v_4c2809 = v_e662ae(false);
  const [v_b0af20, v_52390e] = v_5ab095(false);

  const [v_90b93a, v_f1ad38] = v_5ab095<{ commentId: number; userName: string } | null>(null);

  const v_69b97a = v_e662ae<v_79c4f2>(null);
  v_c4deb2(() => {
    if (v_90b93a) {
      const v_389afb = setTimeout(() => v_69b97a.current?.focus(), 60);
      return () => clearTimeout(v_389afb);
    }
  }, [v_90b93a]);
  const [v_2ced3d, v_74a05a] = v_5ab095<Record<number, v_52af9d[]>>({});

  const [v_7e4acc, v_de86c2] = v_5ab095(0);
  v_c4deb2(() => {
    const v_53f5d7 = v_0e1f26.addListener(
      v_326be8.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (v_9e86fd) => v_de86c2(v_9e86fd.endCoordinates.height),
    );
    const v_52528b = v_0e1f26.addListener(
      v_326be8.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => v_de86c2(0),
    );
    return () => {
      v_53f5d7.remove();
      v_52528b.remove();
    };
  }, []);

  v_c4deb2(() => {
    if (!v_1126f9) {
      v_04f2fc([]);

      v_74a05a({});
      v_f1ad38(null);
      return;
    }
    let v_2008a4 = false;
    v_856daf(true);
    v_04f2fc([]);

    v_74a05a({});
    const v_19e91c = v_6bbace < 0
      ? v_776874(v_2db2a5.cloneId, { limit: 100, accessToken: v_2ca7e0 })
      : v_4208e7(v_6bbace, { limit: 100, accessToken: v_2ca7e0 });
    v_19e91c
      .then((v_8f00b9) => {
        if (v_2008a4) return;
        v_04f2fc(v_8f00b9.items);
      })
      .catch((v_49263d) => {
        console.warn("[CloneFeed] list comments failed:", v_49263d);
        if (!v_2008a4) v_04f2fc([]);
      })
      .finally(() => {
        if (!v_2008a4) v_856daf(false);
      });
    return () => {
      v_2008a4 = true;
    };
  }, [v_1126f9, v_6bbace, v_2db2a5.cloneId]);

  const v_8e4668 = async () => {
    if (v_4c2809.current) return;
    const v_b43b74 = v_48e7fe.trim();
    if (!v_b43b74 || !v_2ca7e0) return;

    v_0e1f26.dismiss();
    v_4c2809.current = true;
    v_52390e(true);
    try {
      let v_bb71b6;
      if (v_90b93a) {

        const v_4eab4b = v_ecfc0f.find((v_3f4e2e) => v_3f4e2e.id === v_90b93a.commentId);
        const v_8e2335 = v_4eab4b?.feedId ?? (v_6bbace > 0 ? v_6bbace : 0);
        if (!v_8e2335) {
          v_4c2809.current = false;
          v_52390e(false);
          return;
        }
        await v_3f8bc7(v_2ca7e0, v_8e2335, v_b43b74, {
          parentCommentId: v_90b93a.commentId,
        });
        v_bb71b6 = v_8e2335;
      } else if (v_6bbace < 0) {

        const v_8f00b9 = await v_6f689a(v_2ca7e0, v_2db2a5.cloneId, v_b43b74);
        v_bb71b6 = v_8f00b9.comment.feedId;
        v_a97d6f(v_bb71b6);
      } else {
        await v_3f8bc7(v_2ca7e0, v_6bbace, v_b43b74);
        v_bb71b6 = v_6bbace;
      }
      v_856f84("");
      if (v_90b93a) {
        try {
          const v_f10744 = await v_f5a9ea(v_bb71b6, v_90b93a.commentId, { limit: 100, accessToken: v_2ca7e0 });
          v_74a05a((v_e2a85c) => ({ ...v_e2a85c, [v_90b93a.commentId]: v_f10744.items }));
          v_04f2fc((v_ba2215) =>
            v_ba2215.map((v_3f4e2e) =>
              v_3f4e2e.id === v_90b93a.commentId ? { ...v_3f4e2e, repliesCount: v_f10744.items.length } : v_3f4e2e,
            ),
          );
          v_d9b4b4((v_f4e98d) => v_f4e98d + 1);
        } catch (v_49263d) {
          console.warn("[CloneFeed] refresh replies failed:", v_49263d);
        }
        v_f1ad38(null);
      } else {
        const v_cb35cb = await v_4208e7(v_bb71b6, { limit: 100, accessToken: v_2ca7e0 });
        v_04f2fc(v_cb35cb.items);
        v_d9b4b4(v_cb35cb.items.length);
      }
    } catch (v_49263d) {
      console.warn("[CloneFeed] postFeedComment failed:", v_49263d);
      v_650589(v_49263d); 
    } finally {
      v_4c2809.current = false;
      v_52390e(false);
    }
  };

  const v_b72645 = (v_d91518) => {
    if (v_6bbace < 0 || !v_2ca7e0) return;
    void (async () => {
      try {
        await v_0df337(v_2ca7e0, v_6bbace, v_d91518);
        v_04f2fc((v_ba2215) => {
          const v_a448ad = v_ba2215.filter((v_3f4e2e) => v_3f4e2e.id !== v_d91518);
          v_d9b4b4(v_a448ad.length);
          return v_a448ad;
        });
      } catch (v_49263d) {
        console.warn("[CloneFeed] deleteFeedComment failed:", v_49263d);
      }
    })();
  };

  const v_b6e98b = (v_d91518, v_ed660d) => {
    const v_8e2335 = v_6bbace > 0 ? v_6bbace : v_ed660d ?? 0;
    if (!v_8e2335 || !v_2ca7e0) return;
    v_889fad(
      v_8d41d7("feed.reportCommentTitle", { defaultValue: "댓글 신고" }),
      v_8d41d7("feed.reportCommentDesc", { defaultValue: "이 댓글을 신고할까요?" }),
      [
        { text: v_8d41d7("common.cancel"), style: "cancel" },
        {
          text: v_8d41d7("feed.reportAction", { defaultValue: "신고" }),
          style: "destructive",
          onPress: async () => {
            try {
              await v_fca2f4(v_2ca7e0, v_8e2335, v_d91518);
              v_15c939(v_8d41d7("home.toasts.commentReported"));
            } catch (v_49263d) {
              console.warn("[CloneFeed] reportFeedComment failed:", v_49263d);
              v_15c939(v_8d41d7("home.toasts.reportFailed"));
            }
          },
        },
      ],
    );
  };

  const v_ed5343 = (v_c7bc83, v_1e970f) => {
    const v_8e2335 = v_6bbace > 0 ? v_6bbace : 0;
    if (!v_8e2335 || !v_2ca7e0) return;
    void (async () => {
      try {
        await v_0df337(v_2ca7e0, v_8e2335, v_1e970f);
        v_74a05a((v_e2a85c) => {
          const v_ef8ab1 = v_e2a85c[v_c7bc83];
          if (!v_ef8ab1) return v_e2a85c;
          return { ...v_e2a85c, [v_c7bc83]: v_ef8ab1.filter((v_cb35cb) => v_cb35cb.id !== v_1e970f) };
        });
        v_04f2fc((v_ba2215) =>
          v_ba2215.map((v_a252ed) =>
            v_a252ed.id === v_c7bc83
              ? { ...v_a252ed, repliesCount: Math.max(0, (v_a252ed.repliesCount ?? 1) - 1) }
              : v_a252ed,
          ),
        );
      } catch (v_49263d) {
        console.warn("[CloneFeed] deleteReply failed:", v_49263d);
      }
    })();
  };

  const v_71affe = (
    comment: v_52af9d,
    v_fdf350,
  ) => {
    if (!v_2ca7e0) return;

    const v_8e2335 = v_61b01a.feedId ?? (v_6bbace > 0 ? v_6bbace : 0);
    if (!v_8e2335) return;
    const v_d50832 = !!v_61b01a.likedByMe;
    const v_43f08c = v_61b01a.likesCount ?? 0;
    const v_86472f = !v_d50832;
    const v_c97dd8 = Math.max(0, v_43f08c + (v_86472f ? 1 : -1));

    const v_00b8d8 = (c: v_52af9d): v_52af9d =>
      v_3f4e2e.id === v_61b01a.id ? { ...v_3f4e2e, likedByMe: v_86472f, likesCount: v_c97dd8 } : v_3f4e2e;
    if (v_fdf350) {
      v_74a05a((v_e2a85c) => {
        const v_ef8ab1 = v_e2a85c[v_fdf350];
        if (!v_ef8ab1) return v_e2a85c;
        return { ...v_e2a85c, [v_fdf350]: v_ef8ab1.map(v_00b8d8) };
      });
    } else {
      v_04f2fc((v_ba2215) => v_ba2215.map(v_00b8d8));
    }
    void (async () => {
      try {
        if (v_86472f) await v_f1ff2a(v_2ca7e0, v_8e2335, v_61b01a.id);
        else await v_99e260(v_2ca7e0, v_8e2335, v_61b01a.id);
      } catch (v_49263d) {
        console.warn("[CloneFeed] toggleCommentLike failed:", v_49263d);
        v_650589(v_49263d); 

        const v_86fa3e = (c: v_52af9d): v_52af9d =>
          v_3f4e2e.id === v_61b01a.id ? { ...v_3f4e2e, likedByMe: v_d50832, likesCount: v_43f08c } : v_3f4e2e;
        if (v_fdf350) {
          v_74a05a((v_e2a85c) => {
            const v_ef8ab1 = v_e2a85c[v_fdf350];
            if (!v_ef8ab1) return v_e2a85c;
            return { ...v_e2a85c, [v_fdf350]: v_ef8ab1.map(v_86fa3e) };
          });
        } else {
          v_04f2fc((v_ba2215) => v_ba2215.map(v_86fa3e));
        }
      }
    })();
  };

  return (
    <View style={v_d81136.root}>
      <FeedCard
        item={v_8c0b26}
        isActive
        isLiked={v_b84498}
        isFollowed={v_b30b81(v_8c0b26.cloneId)}
        isOwn={v_799eb5}
        cardHeight={v_3d6201}
        onToggleLike={v_d3af9c}
        onToggleFollow={() => void v_3094d4(v_8c0b26.cloneId)}
        onCallPress={v_f8043e}
        onCommentPress={() => { v_905ec3(false); v_0c9768(true); }}

        onMorePress={v_799eb5 ? undefined : () => v_eda097(true)}
        onSharePress={v_22cd2d}
        contentTopInset={v_033e14.top + 8}
        hideHashtagsChip
        onIntimacyPress={() => v_598141({ cloneId: v_8c0b26.cloneId, cloneName: v_8c0b26.author })}

        onGiftPress={() => v_cc306d({ cloneId: v_8c0b26.cloneId, cloneName: v_8c0b26.author })}
        onOwnerPress={() => {
          if (v_8c0b26.cloneOwnerId != null) {
            v_c65f5d.navigate("UserProfile", { userId: v_8c0b26.cloneOwnerId });
          }
        }}

        onDescriptionPress={() => { v_905ec3(true); v_0c9768(true); }}
      />

      {}
      <TouchableOpacity
        onPress={() => {
          if (v_c65f5d.canGoBack()) v_c65f5d.goBack();
          else v_c65f5d.reset({ index: 0, routes: [{ name: 'Main' }] });
        }}
        style={[v_d81136.backBtn, { top: v_033e14.top + 8 }]}
        hitSlop={12}
      >
        <Feather name="arrow-left" size={26} color={v_1bfbd0.white} />
      </TouchableOpacity>

      {}
      <Modal
        visible={v_1126f9}
        transparent
        animationType="slide"
        onRequestClose={() => {
          v_0e1f26.dismiss();
          v_0c9768(false);
          v_905ec3(false);
        }}
      >
        <View style={v_d81136.commentOverlay}>
          <Pressable
            style={v_472849.absoluteFillObject}
            onPress={() => {
              v_0e1f26.dismiss();
              v_0c9768(false);
              v_905ec3(false);
            }}
          />
          <SwipeDownSheet
            onClose={() => {
              v_0e1f26.dismiss();
              v_0c9768(false);
              v_905ec3(false);
            }}
            keyboardOffset={v_7e4acc}
            style={[
              v_d81136.commentSheet,
              {

                paddingBottom: 8 + v_2b650d,
                height: Math.max(v_28d8d8 * 0.7 - v_7e4acc, 200),
              },
            ]}
          >
            <View style={v_d81136.sheetHandle} />
            {}
            {v_16a078 ? (
              <View style={v_d81136.detailHeader}>
                <View style={v_d81136.detailProfileRow}>
                  {v_8c0b26.authorAvatar ? (
                    <Image
                      source={typeof v_8c0b26.authorAvatar === "number" ? v_8c0b26.authorAvatar : { uri: v_8c0b26.authorAvatar as string }}
                      style={v_d81136.detailAvatar}
                    />
                  ) : (
                    <View style={[v_d81136.detailAvatar, { backgroundColor: v_1bfbd0.zinc100 }]} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={v_d81136.detailAuthor} numberOfLines={1}>{v_8c0b26.author}</Text>
                    <Text style={v_d81136.detailUsername} numberOfLines={1}>@{(v_8c0b26.username ?? "").replace(/^@+/, "")}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => { v_0e1f26.dismiss(); v_0c9768(false); v_905ec3(false); }}
                    hitSlop={8}
                  >
                    <Feather name="x" size={22} color={v_1bfbd0.zinc600} />
                  </TouchableOpacity>
                </View>
                {v_8c0b26.description ? (
                  <HashtagText
                    style={v_d81136.detailDescription}
                    tagStyle={{ color: v_1bfbd0.violet600, fontWeight: "600" }}
                  >
                    {v_8c0b26.description}
                  </HashtagText>
                ) : null}
                <View style={v_d81136.detailStatsRow}>
                  <View style={v_d81136.detailStatCard}>
                    <Text style={v_d81136.detailStatValue}>{v_415d29?.followers ?? 0}</Text>
                    <Text style={v_d81136.detailStatLabel}>{v_8d41d7("feed.followers", { defaultValue: "구독자" })}</Text>
                  </View>
                  <View style={v_d81136.detailStatCard}>
                    <Text style={v_d81136.detailStatValue}>{v_8c0b26.likes || "0"}</Text>
                    <Text style={v_d81136.detailStatLabel}>{v_8d41d7("feed.likes", { defaultValue: "좋아요" })}</Text>
                  </View>
                  <View style={v_d81136.detailStatCard}>
                    <Text style={v_d81136.detailStatValue}>{(() => {
                      const v_38d084 = v_415d29?.createdAt ?? v_2db2a5.createdAt;
                      if (!v_38d084) return "-";
                      const v_d5dda0 = new Date(v_38d084);
                      if (isNaN(v_d5dda0.getTime())) return "-";
                      const v_64877a = v_d5dda0.getFullYear();
                      const v_35f85c = String(v_d5dda0.getMonth() + 1).padStart(2, "0");
                      const v_087ffc = String(v_d5dda0.getDate()).padStart(2, "0");
                      return `${v_64877a}.${v_35f85c}.${v_087ffc}`;
                    })()}</Text>
                    <Text style={v_d81136.detailStatLabel}>{v_8d41d7("feed.createdAt", { defaultValue: "생성일" })}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={v_d81136.commentHeaderRow}>
                <Text style={v_d81136.commentTitle}>
                  {v_8d41d7("feed.commentCount", { n: v_ecfc0f.length })}
                </Text>
              </View>
            )}
            <ScrollView style={v_d81136.commentScroll} showsVerticalScrollIndicator={false}>
              {v_465030 ? (
                <View style={v_d81136.emptyComment}>
                  <Feather name="loader" size={28} color={v_1bfbd0.zinc400} />
                </View>
              ) : v_ecfc0f.length > 0 ? (
                v_ecfc0f.map((v_3f4e2e) => {
                  const v_271e2a = v_2ced3d[v_3f4e2e.id];
                  const v_f72477 = v_271e2a !== undefined;
                  return (

                  <View key={v_3f4e2e.id} style={v_d81136.commentBlock}>
                  <View style={v_d81136.commentRow}>
                    {v_3f4e2e.user.avatarUrl ? (
                      <Image source={{ uri: v_3f4e2e.user.avatarUrl }} style={v_d81136.commentAvatar} />
                    ) : (
                      <View
                        style={[
                          v_d81136.commentAvatar,
                          { backgroundColor: v_1bfbd0.zinc100 },
                        ]}
                      />
                    )}
                    <View style={v_d81136.commentInfo}>
                      <View style={v_d81136.commentMeta}>
                        <Text style={v_d81136.commentAuthor}>
                          {v_3f4e2e.user.name ?? v_3f4e2e.user.email}
                        </Text>
                        <Text style={v_d81136.commentTime}>{v_bfd883(v_3f4e2e.createdAt)}</Text>
                        {v_3f4e2e.userId === v_f5f393 ? (
                          <TouchableOpacity
                            onPress={() => v_b72645(v_3f4e2e.id)}
                            style={{ marginLeft: 8 }}
                            hitSlop={6}
                          >
                            <Feather name="trash-2" size={14} color={v_1bfbd0.zinc400} />
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity
                            onPress={() => v_b6e98b(v_3f4e2e.id, v_3f4e2e.feedId)}
                            style={{ marginLeft: 8 }}
                            hitSlop={6}
                          >
                            <Feather name="flag" size={13} color={v_1bfbd0.zinc400} />
                          </TouchableOpacity>
                        )}
                      </View>
                      <Text style={v_d81136.commentContent}>{v_3f4e2e.content}</Text>
                      <View style={v_d81136.replyActions}>
                        <TouchableOpacity
                          onPress={() =>
                            v_f1ad38({
                              commentId: v_3f4e2e.id,
                              userName: v_3f4e2e.user.name ?? v_3f4e2e.user.email ?? "",
                            })
                          }
                        >
                          <Text style={v_d81136.replyActionText}>{v_8d41d7("home.replyAction")}</Text>
                        </TouchableOpacity>
                        {(v_3f4e2e.repliesCount ?? 0) > 0 && (
                          <TouchableOpacity
                            onPress={async () => {

                              const v_8e2335 = v_6bbace > 0 ? v_6bbace : (v_3f4e2e.feedId ?? 0);
                              if (!v_8e2335) return;
                              if (v_f72477) {
                                v_74a05a((v_e2a85c) => {
                                  const v_f4e98d = { ...v_e2a85c };
                                  delete v_f4e98d[v_3f4e2e.id];
                                  return v_f4e98d;
                                });
                              } else {
                                try {
                                  const v_cb35cb = await v_f5a9ea(v_8e2335, v_3f4e2e.id, { limit: 100, accessToken: v_2ca7e0 });
                                  v_74a05a((v_e2a85c) => ({ ...v_e2a85c, [v_3f4e2e.id]: v_cb35cb.items }));
                                } catch (v_49263d) {
                                  console.warn("[CloneFeed] listReplies failed:", v_49263d);
                                }
                              }
                            }}
                          >
                            <Text style={v_d81136.replyToggleText}>
                              {v_f72477
                                ? v_8d41d7("home.repliesHide")
                                : v_8d41d7("home.repliesMore", { n: v_3f4e2e.repliesCount })}
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                    {}
                    <TouchableOpacity
                      style={v_d81136.commentHeart}
                      onPress={() => v_71affe(v_3f4e2e)}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="heart"
                        size={18}
                        color={v_3f4e2e.likedByMe ? "#ef4444" : v_1bfbd0.zinc400}
                      />
                      <Text
                        style={[
                          v_d81136.commentHeartCount,
                          v_3f4e2e.likedByMe ? { color: "#ef4444" } : null,
                        ]}
                      >
                        {v_3f4e2e.likesCount ?? 0}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {

}
                  {v_f72477 && v_271e2a && v_271e2a.map((v_5cfb2c) => (
                    <View key={v_5cfb2c.id} style={v_d81136.replyRow}>
                      <View style={v_d81136.replyIndent} />
                      {v_5cfb2c.user.avatarUrl ? (
                        <Image source={{ uri: v_5cfb2c.user.avatarUrl }} style={v_d81136.replyAvatar} />
                      ) : (
                        <View style={[v_d81136.replyAvatar, { backgroundColor: v_1bfbd0.zinc100 }]} />
                      )}
                      <View style={{ flex: 1 }}>
                        <View style={v_d81136.commentMeta}>
                          <Text style={v_d81136.commentAuthor}>{v_5cfb2c.user.name ?? v_5cfb2c.user.email}</Text>
                          <Text style={v_d81136.commentTime}>{v_bfd883(v_5cfb2c.createdAt)}</Text>
                          {v_5cfb2c.userId === v_f5f393 ? (
                            <TouchableOpacity
                              onPress={() => v_ed5343(v_3f4e2e.id, v_5cfb2c.id)}
                              style={{ marginLeft: 8 }}
                              hitSlop={6}
                            >
                              <Feather name="trash-2" size={13} color={v_1bfbd0.zinc400} />
                            </TouchableOpacity>
                          ) : (
                            <TouchableOpacity
                              onPress={() => v_b6e98b(v_5cfb2c.id, v_5cfb2c.feedId)}
                              style={{ marginLeft: 8 }}
                              hitSlop={6}
                            >
                              <Feather name="flag" size={12} color={v_1bfbd0.zinc400} />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={v_d81136.commentContent}>{v_5cfb2c.content}</Text>
                      </View>
                      {}
                      <TouchableOpacity
                        style={v_d81136.commentHeart}
                        onPress={() => v_71affe(v_5cfb2c, v_3f4e2e.id)}
                        hitSlop={8}
                      >
                        <Ionicons
                          name="heart"
                          size={16}
                          color={v_5cfb2c.likedByMe ? "#ef4444" : v_1bfbd0.zinc400}
                        />
                        <Text
                          style={[
                            v_d81136.commentHeartCount,
                            v_5cfb2c.likedByMe ? { color: "#ef4444" } : null,
                          ]}
                        >
                          {v_5cfb2c.likesCount ?? 0}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  </View>
                );
                })
              ) : (
                <View style={v_d81136.emptyComment}>
                  <Feather name="message-circle" size={40} color={v_1bfbd0.zinc300} />
                  <Text style={v_d81136.emptyText}>{v_8d41d7("feed.commentsEmpty")}</Text>
                </View>
              )}
            </ScrollView>
            {v_90b93a && (
              <View style={v_d81136.replyingBanner}>
                <Text style={v_d81136.replyingText}>{v_8d41d7("home.replyTo", { user: v_90b93a.userName })}</Text>
                <TouchableOpacity onPress={() => v_f1ad38(null)}>
                  <Feather name="x" size={14} color={v_1bfbd0.zinc500} />
                </TouchableOpacity>
              </View>
            )}
            <View style={v_d81136.commentInputRow}>
              <TextInput
                ref={v_69b97a}
                style={v_d81136.commentInput}
                value={v_48e7fe}
                onChangeText={v_856f84}
                placeholder={v_90b93a ? v_8d41d7("home.replyPlaceholder") : v_8d41d7("feed.commentPlaceholder")}
                placeholderTextColor={v_1bfbd0.zinc400}
              />
              <TouchableOpacity
                disabled={!v_48e7fe.trim() || !v_2ca7e0 || v_b0af20}
                onPress={v_8e4668}
              >
                <Feather
                  name="send"
                  size={18}
                  color={
                    v_48e7fe.trim() && v_2ca7e0 && !v_b0af20
                      ? v_1bfbd0.violet600
                      : v_1bfbd0.zinc400
                  }
                />
              </TouchableOpacity>
            </View>
          </SwipeDownSheet>
        </View>
      </Modal>

      {}
      <Modal
        visible={v_3e9618}
        transparent
        animationType="fade"
        onRequestClose={() => v_eda097(false)}
      >
        <View style={v_d81136.moreOverlay}>
          <Pressable
            style={v_472849.absoluteFillObject}
            onPress={() => v_eda097(false)}
          />
          <SwipeDownSheet
            onClose={() => v_eda097(false)}
            style={[v_d81136.moreSheet, { paddingBottom: 24 + v_2b650d }]}
            fitContent
          >
            <View style={v_d81136.moreSheetHandle} />
            {!v_799eb5 && (
              <>
                {v_8c0b26.cloneOwnerId != null && (
                <TouchableOpacity
                  style={v_d81136.moreItem}
                  onPress={() => {
                    v_eda097(false);
                    if (v_8c0b26.cloneOwnerId == null) return;
                    v_c65f5d.navigate("UserProfile", {
                      userId: v_8c0b26.cloneOwnerId,
                    });
                  }}
                >
                  <Feather name="user" size={20} color="#0f172a" />
                  <Text style={v_d81136.moreItemText}>{v_8d41d7("home.more.viewUser")}</Text>
                </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={v_d81136.moreItem}
                  onPress={() => {
                    v_eda097(false);
                    v_fdd7c1({ cloneId: v_8c0b26.cloneId, author: v_8c0b26.author });
                  }}
                >
                  <Feather name="flag" size={20} color="#ef4444" />
                  <Text style={[v_d81136.moreItemText, { color: "#ef4444" }]}>{v_8d41d7("home.more.report")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[v_d81136.moreItem, { borderBottomWidth: 0 }]}
                  onPress={async () => {
                    v_eda097(false);
                    if (!v_2ca7e0) return;
                    try {
                      await v_97c75d(v_2ca7e0, v_8c0b26.cloneId);
                      v_15c939(v_8d41d7("home.toasts.cloneBlocked"));
                      v_c65f5d.goBack();
                    } catch (v_49263d) {
                      console.warn("[CloneFeed] block failed:", v_49263d);
                      v_15c939(v_8d41d7("home.toasts.blockFailed"));
                    }
                  }}
                >
                  <Feather name="slash" size={20} color="#0f172a" />
                  <Text style={v_d81136.moreItemText}>{v_8d41d7("home.more.block")}</Text>
                </TouchableOpacity>
              </>
            )}
          </SwipeDownSheet>
        </View>
      </Modal>

      {}
      <ReportReasonModal
        visible={!!v_f18195}
        targetName={v_f18195?.author}
        onCancel={() => v_fdd7c1(null)}
        onConfirm={async (v_58ca36) => {
          const v_5f5d6d = v_f18195;
          v_fdd7c1(null);
          if (!v_5f5d6d || !v_2ca7e0) return;
          try {

            const v_8f00b9 = await v_9deb40(v_2ca7e0, v_5f5d6d.cloneId, v_58ca36 || undefined);
            v_15c939(
              v_8f00b9.autoPrivated
                ? v_8d41d7("home.toasts.reportSuccessAutoPrivated", {
                    defaultValue: "신고가 접수됐어요. 운영 검토까지 이 클론은 비공개로 전환됐어요",
                  })
                : v_8d41d7("home.toasts.reportSuccessBlocked"),
            );
            v_c65f5d.goBack();
          } catch (v_49263d) {
            console.warn("[CloneFeed] report failed:", v_49263d);
            v_15c939(v_8d41d7("home.toasts.reportFailed"));
          }
        }}
      />

      {}
      <IntimacyEventsSheet
        visible={!!v_d3a183}
        cloneId={v_d3a183?.cloneId ?? null}
        cloneName={v_d3a183?.cloneName ?? ""}
        onClose={() => v_598141(null)}
      />

      {}
      <GiftReceiptsSheet
        visible={!!v_5e9fb7}
        cloneId={v_5e9fb7?.cloneId ?? null}
        cloneName={v_5e9fb7?.cloneName ?? ""}
        onClose={() => v_cc306d(null)}
      />

      {v_8282fa && (
        <View style={v_d81136.toast}>
          <Text style={v_d81136.toastText}>{v_8282fa}</Text>
        </View>
      )}
    </View>
  );
}

const v_d81136 = v_472849.create({
  root: { flex: 1, backgroundColor: "#000" },
  backBtn: {
    position: "absolute",
    left: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    zIndex: 10,
  },

  commentOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  commentSheet: {
    backgroundColor: v_1bfbd0.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 24,
    height: "70%",
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: v_1bfbd0.zinc300,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 12,
  },
  commentHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: v_1bfbd0.zinc100,
  },
  commentTitle: { fontSize: 16, fontWeight: "700", color: v_1bfbd0.zinc900 },

  detailHeader: { paddingBottom: 16, marginBottom: 12, borderBottomWidth: 1, borderBottomColor: v_1bfbd0.zinc100 },
  detailProfileRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: 12, marginBottom: 12, borderBottomWidth: 1, borderBottomColor: v_1bfbd0.zinc100 },
  detailAvatar: { width: 40, height: 40, borderRadius: 20 },
  detailAuthor: { fontSize: 15, fontWeight: "700", color: v_1bfbd0.zinc900 },
  detailUsername: { fontSize: 12, color: v_1bfbd0.zinc500, marginTop: 2 },
  detailDescription: { fontSize: 14, color: v_1bfbd0.zinc700, lineHeight: 20, marginBottom: 14 },
  detailStatsRow: { flexDirection: "row", gap: 8 },
  detailStatCard: { flex: 1, backgroundColor: v_1bfbd0.zinc50, borderRadius: 12, paddingVertical: 10, alignItems: "center" },
  detailStatValue: { fontSize: 16, fontWeight: "700", color: v_1bfbd0.zinc900 },
  detailStatLabel: { fontSize: 11, color: v_1bfbd0.zinc500, marginTop: 2 },
  commentScroll: { flex: 1, marginTop: 12 },

  commentBlock: { marginBottom: 16 },

  commentRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  commentHeart: { alignItems: "center", paddingHorizontal: 4, paddingTop: 2, minWidth: 28 },
  commentHeartCount: { fontSize: 11, color: v_1bfbd0.zinc500, marginTop: 2 },

  replyIndent: { width: 42 },
  commentAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: v_1bfbd0.zinc100 },
  commentInfo: { flex: 1 },
  commentMeta: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  commentAuthor: { fontSize: 13, fontWeight: "600", color: v_1bfbd0.zinc900 },
  commentTime: { fontSize: 11, color: v_1bfbd0.zinc500 },
  commentContent: { fontSize: 14, color: v_1bfbd0.zinc800, lineHeight: 19 },
  emptyComment: { alignItems: "center", paddingVertical: 40 },
  emptyText: { fontSize: 13, color: v_1bfbd0.zinc400, marginTop: 8 },
  commentInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: v_1bfbd0.zinc100,
    paddingTop: 12,
  },
  commentInput: {
    flex: 1,
    backgroundColor: v_1bfbd0.zinc50 ?? v_1bfbd0.zinc100,
    color: v_1bfbd0.zinc900,
    ...v_7c5e29,
  },
  replyActions: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 6 },
  replyActionText: { fontSize: 12, fontWeight: "600", color: v_1bfbd0.zinc500 },
  replyToggleText: { fontSize: 12, fontWeight: "600", color: v_1bfbd0.zinc500 },
  replyRow: { flexDirection: "row", gap: 8, marginTop: 10, alignItems: "flex-start" },
  replyAvatar: { width: 24, height: 24, borderRadius: 12 },
  replyingBanner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6, paddingHorizontal: 4, backgroundColor: v_1bfbd0.zinc50 ?? v_1bfbd0.zinc100, borderRadius: 8, marginTop: 6 },
  replyingText: { fontSize: 12, color: v_1bfbd0.zinc600 },

  moreOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  moreSheet: {
    backgroundColor: v_1bfbd0.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 0,
    paddingHorizontal: 16,

  },
  moreSheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#cbd5e1",
    alignSelf: "center",
    marginVertical: 12,
  },
  moreItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  moreItemText: { fontSize: 15, color: "#0f172a" },
  toast: {
    position: "absolute",
    bottom: 80,
    left: 24,
    right: 24,
    backgroundColor: "rgba(0,0,0,0.85)",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  toastText: { color: v_1bfbd0.white, fontSize: 13 },
});
