

import v_a3453e, { v_c4deb2, v_df9f57, v_5ab095 } from "bapkr";
import {
  v_3094a2,
  v_19b633,
  v_472849,
  v_4623af,
  v_79c4f2,
  v_39a996,
  v_aa7413,
  v_9cabcb,
  v_700696,
  v_326be8,
} from "rcmrninabrnb";
import { v_dec439 } from "zvyjokvuouwvifyzks";
import { v_ada615 } from "ixigazcpvfldbecwtbvavtbi";
import type { v_390fcc } from "xpfgrcdafpntkgxfmgxpxnedjkvmtc";
import { v_772971 } from "jmpfvteuuztnp";
import v_570c34 from "../../components/ui/SafeScrollView";
import v_258c1c from "../../components/common/PageHeader";
import v_d56c0a from "../../components/ui/SelectField";
import v_57037e from "../../components/common/CountryRegionPicker";
import { v_889fad } from "../../stores/dialogStore";
import { v_1bfbd0, v_8b0c90, v_8f28b1, v_d43669, v_c10a43 } from "../../components/constants";
import { v_1ed7d9 } from "../../stores/authStore";
import {
  v_2c296e,
  v_ad7aba,
  v_e804ce,
  v_84a859,
  type v_fa06b2,
  type v_cc333b,
} from "../../api/auth";
import type { v_da1883 } from "../../types/country";
import { v_202d44 } from "../../constants/countryDialCodes";
import {
  v_7b2d46,
  v_a2df5a,
  v_51973b,
} from "../../constants/xrunCodes";
import type { v_8ad91b } from "../../navigation/types";

const v_b8da6a = (v_81e2ef): number | null => {
  if (v_81e2ef == null || v_81e2ef === "") return null;
  const v_f4e98d = typeof v_81e2ef === "number" ? v_81e2ef : Number(v_81e2ef);
  return Number.isFinite(v_f4e98d) ? v_f4e98d : null;
};

const v_d97109 = (v_206b88): number | null => {
  if (v_206b88 === "male") return v_7b2d46;
  if (v_206b88 === "female") return v_a2df5a;
  return null;
};
const v_048a83 = (v_f4e98d): "male" | "female" | "" => {
  const v_c99bd2 = v_b8da6a(v_f4e98d);
  if (v_c99bd2 === v_7b2d46) return "male";
  if (v_c99bd2 === v_a2df5a) return "female";
  return "";
};

const v_929bb7 = 14;
function v_43142a(v_64877a, v_35f85c): number {
  return new Date(v_64877a, v_35f85c, 0).getDate();
}
function v_b08de6(v_64877a, v_35f85c, v_d5dda0): number {
  const v_227df7 = new Date();
  let v_2694bd = v_227df7.getFullYear() - v_64877a;
  const v_3bafb7 = v_227df7.getMonth() + 1;
  const v_f0b456 = v_227df7.getDate();
  if (v_3bafb7 < v_35f85c || (v_3bafb7 === v_35f85c && v_f0b456 < v_d5dda0)) v_2694bd -= 1;
  return v_2694bd;
}
function v_315245(v_64877a, v_35f85c, v_d5dda0): string {
  return `${v_64877a.toString().padStart(4, "0")}-${v_35f85c.toString().padStart(2, "0")}-${v_d5dda0.toString().padStart(2, "0")}`;
}
function v_815db2(v_fd5f43): { y: number; m: number; d: number } | null {
  if (!v_fd5f43) return null;
  const v_00ad45 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v_fd5f43);
  if (!v_00ad45) return null;
  return { y: Number(v_00ad45[1]), m: Number(v_00ad45[2]), d: Number(v_00ad45[3]) };
}

type Gender = "male" | "female";
type NavProp = v_390fcc<v_8ad91b>;

export default function v_e2b396() {
  const v_c65f5d = v_ada615<NavProp>();
  const { t: v_8d41d7 } = v_772971();
  const v_b113dd = v_1ed7d9((v_fd5f43) => v_fd5f43.apiUser);
  const v_2ca7e0 = v_1ed7d9((v_fd5f43) => v_fd5f43.accessToken);
  const v_21f395 = v_1ed7d9((v_fd5f43) => v_fd5f43.patchApiUser);

  const v_798085 = v_df9f57(
    () => [
      { value: "male" as const, label: v_8d41d7("auth.signup.male") },
      { value: "female" as const, label: v_8d41d7("auth.signup.female") },
    ],
    [v_8d41d7],
  );

  const v_7d8cc0 = new Date().getFullYear();
  const v_8ce3bd = v_7d8cc0 - v_929bb7;

  const [v_786737, v_9ed797] = v_5ab095<v_fa06b2 | null>(null);
  const [v_6361b5, v_824d29] = v_5ab095<boolean>(!!v_2ca7e0);
  const [v_c538e4, v_8bd811] = v_5ab095<string | null>(null);

  v_c4deb2(() => {
    if (!v_2ca7e0) {
      v_824d29(false);
      return;
    }
    let v_2008a4 = false;
    console.log("[EditProfile] fetch xrun-profile start");
    void (async () => {
      try {
        const v_e2a85c = await v_2c296e(v_2ca7e0);
        console.log("[EditProfile] xrun-profile fetched:", JSON.stringify(v_e2a85c));
        if (!v_2008a4) v_9ed797(v_e2a85c);
      } catch (v_49263d) {
        if (!v_2008a4) {
          const v_badeaf =
            v_49263d instanceof v_84a859
              ? v_49263d.message
              : (v_49263d as Error)?.message ?? "unknown";
          console.warn("[EditProfile] getXrunProfile failed:", v_badeaf);
          v_8bd811(v_badeaf);
        }
      } finally {
        if (!v_2008a4) v_824d29(false);
      }
    })();
    return () => {
      v_2008a4 = true;
    };
  }, [v_2ca7e0]);

  const [v_1833e7, v_318f24] = v_5ab095(v_b113dd?.name ?? "");
  const [v_d74a81, v_fcce73] = v_5ab095(v_b113dd?.phone ?? "");

  const [v_c3eac4, v_bdc43c] = v_5ab095<Gender | "">(
    v_b113dd?.gender === "male" || v_b113dd?.gender === "female"
      ? v_b113dd.gender
      : "",
  );

  const v_71a734 = v_df9f57(() => v_815db2(v_b113dd?.birthDate ?? null), [v_b113dd?.birthDate]);
  const [v_0eaaff, v_1bc832] = v_5ab095<number | null>(v_71a734?.y ?? null);
  const [v_033a94, v_b48742] = v_5ab095<number | null>(v_71a734?.m ?? null);
  const [v_087ffc, v_75e821] = v_5ab095<number | null>(v_71a734?.d ?? null);
  const [v_855c14, v_be8eb2] = v_5ab095<"year" | "month" | "day" | null>(null);

  const [v_d98a9c, v_4f0ed6] = v_5ab095<string | null>(v_b113dd?.birthDate ?? null);

  v_c4deb2(() => {
    if (!v_786737) return;
    const v_32d8c3 = v_786737.firstname ?? "";
    const v_f8874f = v_786737.mobile ?? "";
    const v_3b9456 = v_048a83(v_786737.gender);
    console.log("[EditProfile] prefill from xrun:", JSON.stringify({
      name: v_32d8c3,
      phone: v_f8874f,
      gender: v_3b9456,
      country: v_786737.country,
      region: v_786737.region,
    }));
    v_318f24(v_32d8c3);
    v_fcce73(v_f8874f);
    v_bdc43c(v_3b9456);
    if (v_32d8c3 && v_32d8c3 !== v_b113dd?.name) {
      v_21f395({ name: v_32d8c3 });
    }
  }, [v_786737]);

  v_c4deb2(() => {
    const v_8decf8 = v_815db2(v_b113dd?.birthDate ?? null);
    v_4f0ed6(v_b113dd?.birthDate ?? null);
    if (v_8decf8 && v_0eaaff == null && v_033a94 == null && v_087ffc == null) {
      v_1bc832(v_8decf8.y);
      v_b48742(v_8decf8.m);
      v_75e821(v_8decf8.d);
    }
  }, [v_b113dd?.birthDate]);

  const v_294ec5 = v_df9f57(() => {
    const v_d0c056 = [];
    for (let v_64877a = v_8ce3bd; v_64877a >= 1910; v_64877a -= 1) v_d0c056.push(v_64877a);
    return v_d0c056;
  }, [v_8ce3bd]);
  const v_b50d00 = v_df9f57(() => Array.from({ length: 12 }, (v_37eab7, v_ebec57) => v_ebec57 + 1), []);
  const v_780719 = v_df9f57(() => {
    const v_d2c6bf = v_0eaaff != null && v_033a94 != null ? v_43142a(v_0eaaff, v_033a94) : 31;
    return Array.from({ length: v_d2c6bf }, (v_37eab7, v_ebec57) => v_ebec57 + 1);
  }, [v_0eaaff, v_033a94]);

  const v_c91461 = v_df9f57(
    () => (v_0eaaff != null && v_033a94 != null && v_087ffc != null ? v_315245(v_0eaaff, v_033a94, v_087ffc) : null),
    [v_0eaaff, v_033a94, v_087ffc],
  );

  const [v_b9bbbd, v_b7066f] = v_5ab095<v_da1883 | null>(null);
  const [v_a6c30b, v_c030e3] = v_5ab095<number | null>(null);
  const [v_9d56c4, v_7168a2] = v_5ab095(false);

  v_c4deb2(() => {
    if (!v_786737) return;

    const v_7ebb7c = v_b8da6a(v_786737.country);
    console.log(
      `[EditProfile] country prefill — xrun country=${v_786737.country} (target=${v_7ebb7c})`,
    );
    if (v_7ebb7c != null && v_7ebb7c > 0) {

      const v_4b037d = v_202d44.find((v_3f4e2e) => {
        const v_c99bd2 =
          typeof v_3f4e2e.countryCode === "number"
            ? v_3f4e2e.countryCode
            : Number(v_3f4e2e.dialCode?.replace(/^\+/, "") ?? "");
        return Number.isFinite(v_c99bd2) && v_c99bd2 === v_7ebb7c;
      });
      console.log(
        `[EditProfile] matched country:`,
        v_4b037d ? `${v_4b037d.iso2}/${v_4b037d.name}` : "null",
      );
      v_b7066f(v_4b037d ?? null);
    } else {
      v_b7066f(null);
    }
    const v_fb2a0d = v_b8da6a(v_786737.region);
    console.log(
      `[EditProfile] region prefill — xrun region=${v_786737.region} (target=${v_fb2a0d})`,
    );
    v_c030e3(v_fb2a0d != null && v_fb2a0d > 0 ? v_fb2a0d : null);
  }, [v_786737]);

  const v_afb146 = v_df9f57(
    () => {
      if (!v_b9bbbd) return [];
      const v_f6907d =
        typeof v_b9bbbd.countryCode === "number"
          ? v_b9bbbd.countryCode
          : Number(v_b9bbbd.dialCode?.replace(/^\+/, "") ?? "");
      if (!Number.isFinite(v_f6907d) || v_f6907d <= 0) return [];
      return v_51973b(v_f6907d, v_b9bbbd.iso2).map((v_cb35cb) => ({
        value: v_cb35cb.value,
        label: v_8d41d7(`regions:${v_f6907d}_${v_cb35cb.value}`, { defaultValue: v_cb35cb.label }),
      }));
    },
    [v_b9bbbd, v_8d41d7],
  );

  const [v_35bf26, v_04e389] = v_5ab095(false);

  const v_12b1d1 = v_df9f57(() => {
    const v_6e8c30 = v_c91461 !== v_d98a9c;
    if (!v_786737) {
      return v_1833e7.trim() !== "" || v_d74a81.trim() !== "" || v_c3eac4 !== "" || v_6e8c30 || v_b9bbbd != null || v_a6c30b != null;
    }
    const v_6f86ba = v_b8da6a(v_786737.country);
    const v_f6907d =
      v_b9bbbd == null
        ? null
        : typeof v_b9bbbd.countryCode === "number"
          ? v_b9bbbd.countryCode
          : Number(v_b9bbbd.dialCode?.replace(/^\+/, "") ?? "") || null;
    return (
      v_1833e7.trim() !== (v_786737.firstname ?? "") ||
      v_d74a81.trim() !== (v_786737.mobile ?? "") ||
      v_c3eac4 !== v_048a83(v_786737.gender) ||
      v_6e8c30 ||
      v_f6907d !== v_6f86ba ||
      v_a6c30b !== v_b8da6a(v_786737.region)
    );
  }, [v_1833e7, v_d74a81, v_c3eac4, v_c91461, v_d98a9c, v_b9bbbd, v_a6c30b, v_786737]);

  const v_1b8283 = async () => {
    if (!v_2ca7e0 || !v_b113dd || v_35bf26 || !v_12b1d1) return;

    const v_affc3e = v_1833e7.trim();
    const v_d1d8b2 = v_d74a81.trim();

    if (v_affc3e.length === 0) {
      v_889fad(
        v_8d41d7("common.notice", { defaultValue: "알림" }),
        v_8d41d7("settings.editProfile.nameRequired", {
          defaultValue: "이름은 비워둘 수 없습니다.",
        }),
      );
      return;
    }

    if (v_0eaaff == null || v_033a94 == null || v_087ffc == null) {
      v_889fad(
        v_8d41d7("common.notice", { defaultValue: "알림" }),
        v_8d41d7("auth.signup.birthDateRequired", { defaultValue: "생년월일을 입력해 주세요." }),
      );
      return;
    }
    if (v_087ffc > v_43142a(v_0eaaff, v_033a94)) {
      v_889fad(
        v_8d41d7("common.notice", { defaultValue: "알림" }),
        v_8d41d7("auth.signup.birthDateInvalid", { defaultValue: "생년월일이 올바르지 않습니다." }),
      );
      return;
    }
    if (v_b08de6(v_0eaaff, v_033a94, v_087ffc) < v_929bb7) {
      v_889fad(
        v_8d41d7("common.notice", { defaultValue: "알림" }),
        v_8d41d7("auth.signup.underAge", { defaultValue: "만 14세 미만은 가입할 수 없습니다." }),
      );
      return;
    }
    if (v_d1d8b2 !== "" && v_d1d8b2.length < 4) {
      v_889fad(
        v_8d41d7("common.notice", { defaultValue: "알림" }),
        v_8d41d7("settings.editProfile.phoneTooShort", {
          defaultValue: "전화번호는 4자 이상 입력하거나 비워두세요.",
        }),
      );
      return;
    }

    const xrunPatch: v_cc333b = {};
    if (v_affc3e !== (v_786737?.firstname ?? "")) v_588fa6.firstname = v_affc3e;
    if (v_d1d8b2 !== (v_786737?.mobile ?? "")) v_588fa6.mobile = v_d1d8b2 || null;
    const v_7ac969 = v_d97109(v_c3eac4);
    if (v_7ac969 !== v_b8da6a(v_786737?.gender)) v_588fa6.gender = v_7ac969;
    if (v_b9bbbd) {

      const v_f6907d =
        typeof v_b9bbbd.countryCode === "number"
          ? v_b9bbbd.countryCode
          : Number(v_b9bbbd.dialCode?.replace(/^\+/, "") ?? "");
      if (Number.isFinite(v_f6907d) && v_f6907d > 0) {
        if (v_f6907d !== v_b8da6a(v_786737?.country)) {
          v_588fa6.country = v_f6907d;
        }
        v_588fa6.mobilecode = String(v_f6907d);
      }
      const v_6f9eff = v_b9bbbd.iso2.toLowerCase();
      if (v_6f9eff !== (v_786737?.countrycode?.toLowerCase() ?? null)) {
        v_588fa6.countrycode = v_6f9eff;
      }
    }
    if (v_a6c30b !== v_b8da6a(v_786737?.region)) {
      v_588fa6.region = v_a6c30b;
    }

    const v_97d20e = v_315245(v_0eaaff, v_033a94, v_087ffc);
    const v_f2df09 = v_97d20e !== v_d98a9c;

    v_04e389(true);
    try {
      console.log("[EditProfile] save start:", JSON.stringify({
        birthDateChanged: v_f2df09,
        xrunPatchKeys: Object.keys(v_588fa6),
      }));

      if (v_f2df09) {
        const v_cb35cb = await v_e804ce(v_2ca7e0, v_97d20e);
        console.log("[EditProfile] updateMyBirthDate ok:", JSON.stringify(v_cb35cb));
        v_4f0ed6(v_cb35cb.birthDate);
        v_21f395({ birthDate: v_cb35cb.birthDate, age: v_cb35cb.age });
      }

      if (Object.keys(v_588fa6).length > 0) {
        const v_43c42e = await v_ad7aba(v_2ca7e0, v_588fa6);
        console.log("[EditProfile] patchXrunProfile ok:", JSON.stringify(v_43c42e));
        if (v_43c42e.profile) v_9ed797(v_43c42e.profile);
        if (v_588fa6.firstname) {
          v_21f395({ name: v_588fa6.firstname });
        }
      }

      if (!v_f2df09 && Object.keys(v_588fa6).length === 0) {
        v_04e389(false);
        v_c65f5d.goBack();
        return;
      }

      v_889fad(
        v_8d41d7("settings.editProfile.savedTitle", { defaultValue: "저장됨" }),
        v_8d41d7("settings.editProfile.savedMsg", { defaultValue: "프로필이 저장되었습니다." }),
        [
          {
            text: v_8d41d7("common.ok", { defaultValue: "확인" }),
            onPress: () => v_c65f5d.goBack(),
          },
        ],
      );
    } catch (v_49263d) {
      let v_badeaf = v_8d41d7("settings.editProfile.saveFailedMsg", {
        defaultValue: "저장 중 오류가 발생했습니다.",
      });
      if (v_49263d instanceof v_84a859) {

        v_badeaf = v_49263d.message;
      }
      v_889fad(
        v_8d41d7("settings.editProfile.saveFailedTitle", { defaultValue: "저장 실패" }),
        v_badeaf,
      );
    } finally {
      v_04e389(false);
    }
  };

  if (v_6361b5 || (!v_b113dd && !v_786737)) {
    return (
      <SafeScrollView backgroundColor={v_1bfbd0.white} showBottomBackground={false}>
        <PageHeader
          title={v_8d41d7("settings.editProfile.title")}
          showBackButton
          onBackPress={() => v_c65f5d.goBack()}
        />
        <View style={[v_fd5f43.content, { alignItems: "center", paddingVertical: 60 }]}>
          <ActivityIndicator color={v_1bfbd0.violet600} />
          {v_c538e4 ? (
            <Text style={{ marginTop: 12, color: v_1bfbd0.zinc500, fontSize: 13 }}>
              {v_c538e4}
            </Text>
          ) : null}
        </View>
      </SafeScrollView>
    );
  }

  return (
    <SafeScrollView backgroundColor={v_1bfbd0.white} showBottomBackground={false}>
      <PageHeader
        title={v_8d41d7("settings.editProfile.title")}
        showBackButton
        onBackPress={() => v_c65f5d.goBack()}
      />

      <View style={v_fd5f43.content}>
        <View style={v_fd5f43.card}>
          {}
          <View style={v_fd5f43.fieldRow}>
            <Text style={v_fd5f43.fieldLabel}>{v_8d41d7("settings.editProfile.fields.name")}</Text>
            <TextInput
              style={v_fd5f43.fieldInput}
              value={v_1833e7}
              onChangeText={v_318f24}
              placeholder="—"
              placeholderTextColor={v_1bfbd0.zinc400}
              maxLength={30}
            />
          </View>
          <View style={v_fd5f43.divider} />

          {}
          <View style={v_fd5f43.fieldRow}>
            <Text style={v_fd5f43.fieldLabel}>{v_8d41d7("settings.editProfile.fields.phone")}</Text>
            <TextInput
              style={v_fd5f43.fieldInput}
              value={v_d74a81}

              onChangeText={(v_81e2ef) => v_fcce73(v_81e2ef.replace(/[^0-9]/g, "").slice(0, 11))}
              placeholder="01012345678"
              placeholderTextColor={v_1bfbd0.zinc400}
              keyboardType="phone-pad"
              maxLength={11}
            />
          </View>
          <View style={v_fd5f43.divider} />

          {}
          <View style={v_fd5f43.fieldRowStack}>
            <Text style={v_fd5f43.fieldLabelStack}>
              {v_8d41d7("settings.editProfile.fields.gender")}
            </Text>
            <View style={v_fd5f43.selectWrap}>
              <SelectField<"male" | "female">
                options={v_798085}
                value={v_c3eac4}
                onChange={v_bdc43c}
                placeholder={v_8d41d7("auth.signup.gender")}
              />
            </View>
          </View>
          <View style={v_fd5f43.divider} />

          {
}
          <View style={v_fd5f43.fieldRowStack}>
            <Text style={v_fd5f43.fieldLabelStack}>
              {v_8d41d7("settings.editProfile.fields.birthDate", { defaultValue: "생년월일" })}
            </Text>
            <View style={v_fd5f43.birthRow}>
              <TouchableOpacity
                style={[v_fd5f43.birthPicker, { flex: 2 }]}
                onPress={() => v_be8eb2("year")}
                activeOpacity={0.7}
                disabled={v_35bf26}
              >
                <Text style={v_0eaaff != null ? v_fd5f43.birthPickerValue : v_fd5f43.birthPickerPlaceholder}>
                  {v_0eaaff != null ? `${v_0eaaff}` : "YYYY"}
                </Text>
                <Feather name="chevron-down" size={16} color={v_1bfbd0.zinc500} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[v_fd5f43.birthPicker, { flex: 1 }]}
                onPress={() => v_be8eb2("month")}
                activeOpacity={0.7}
                disabled={v_35bf26}
              >
                <Text style={v_033a94 != null ? v_fd5f43.birthPickerValue : v_fd5f43.birthPickerPlaceholder}>
                  {v_033a94 != null ? String(v_033a94).padStart(2, "0") : "MM"}
                </Text>
                <Feather name="chevron-down" size={16} color={v_1bfbd0.zinc500} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[v_fd5f43.birthPicker, { flex: 1 }]}
                onPress={() => v_be8eb2("day")}
                activeOpacity={0.7}
                disabled={v_35bf26}
              >
                <Text style={v_087ffc != null ? v_fd5f43.birthPickerValue : v_fd5f43.birthPickerPlaceholder}>
                  {v_087ffc != null ? String(v_087ffc).padStart(2, "0") : "DD"}
                </Text>
                <Feather name="chevron-down" size={16} color={v_1bfbd0.zinc500} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={v_fd5f43.divider} />

          {}
          <View style={v_fd5f43.fieldRowStack}>
            <Text style={v_fd5f43.fieldLabelStack}>
              {v_8d41d7("settings.editProfile.fields.country", { defaultValue: "국가" })}
            </Text>
            <TouchableOpacity
              style={v_fd5f43.pickerField}
              onPress={() => v_7168a2(true)}
              activeOpacity={0.7}
            >
              <Feather name="globe" size={18} color={v_1bfbd0.zinc500} />
              <View style={{ flex: 1 }}>
                {v_b9bbbd ? (
                  <Text style={v_fd5f43.pickerValue} numberOfLines={1}>
                    {v_8d41d7(`countries:${v_b9bbbd.iso2.toUpperCase()}`, {
                      defaultValue: v_b9bbbd.name,
                    })}
                  </Text>
                ) : (
                  <Text style={v_fd5f43.pickerPlaceholder}>
                    {v_8d41d7("auth.signup.countryPlaceholder", {
                      defaultValue: "국가를 선택해주세요",
                    })}
                  </Text>
                )}
              </View>
              <Feather name="chevron-down" size={18} color={v_1bfbd0.zinc500} />
            </TouchableOpacity>
          </View>
          <View style={v_fd5f43.divider} />

          {
}
          <View style={v_fd5f43.fieldRowStack}>
            <Text style={v_fd5f43.fieldLabelStack}>
              {v_8d41d7("settings.editProfile.fields.region", { defaultValue: "지역" })}
            </Text>
            <View style={v_fd5f43.selectWrap}>
              {v_afb146.length > 0 ? (
                <SelectField<number>
                  options={v_afb146.map((v_b6c474) => ({ value: v_b6c474.value, label: v_b6c474.label }))}
                  value={v_a6c30b ?? null}
                  onChange={(v_81e2ef) => v_c030e3(v_81e2ef ?? null)}
                  placeholder={v_8d41d7("auth.signup.regionPlaceholder", { defaultValue: "지역을 선택해주세요" })}
                />
              ) : (
                <View style={v_fd5f43.pickerField}>
                  <Feather name="map-pin" size={18} color={v_1bfbd0.zinc500} />
                  <Text style={[v_fd5f43.pickerPlaceholder, { flex: 1 }]}>
                    {v_b9bbbd
                      ? v_8d41d7("settings.editProfile.regionUnsupported", {
                          defaultValue: "선택한 국가의 지역은 아직 지원하지 않아요",
                        })
                      : v_8d41d7("settings.editProfile.regionAfterCountry", {
                          defaultValue: "먼저 국가를 선택해주세요",
                        })}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View style={v_fd5f43.divider} />

          {

}
          <TouchableOpacity
            style={v_fd5f43.fieldRow}
            onPress={() => {
              if (!v_b113dd?.email) {
                v_889fad(
                  v_8d41d7("settings.editProfile.noEmailTitle", {
                    defaultValue: "이메일 없음",
                  }),
                  v_8d41d7("settings.editProfile.noEmailMsg", {
                    defaultValue:
                      "계정 이메일이 없어요. 로그아웃 후 [비밀번호를 잊으셨나요?] 에서 진행해주세요.",
                  }),
                );
                return;
              }
              v_c65f5d.navigate("ResetPassword", { email: v_b113dd.email });
            }}
          >
            <Text style={v_fd5f43.fieldLabel}>
              {v_8d41d7("settings.editProfile.fields.password", { defaultValue: "비밀번호" })}
            </Text>
            <Text style={[v_fd5f43.fieldValueLink]}>
              {v_8d41d7("settings.editProfile.fields.passwordReset", { defaultValue: "재설정" })}
            </Text>
            <Feather
              name="chevron-right"
              size={18}
              color={v_1bfbd0.zinc400}
              style={{ marginLeft: 4 }}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[v_fd5f43.saveBtn, (!v_12b1d1 || v_35bf26) && v_fd5f43.saveBtnDisabled]}
          onPress={v_1b8283}
          disabled={!v_12b1d1 || v_35bf26}
        >
          {v_35bf26 ? (
            <ActivityIndicator color={v_1bfbd0.white} />
          ) : (
            <Text style={v_fd5f43.saveBtnText}>
              {v_8d41d7("common.save", { defaultValue: "저장" })}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {
}
      <CountryRegionPicker
        visible={v_9d56c4}
        selectedCountry={v_b9bbbd}
        selectedRegion={null}
        countryOnly
        onClose={() => v_7168a2(false)}
        onSelect={(c: v_da1883, _r: v_da1883 | null) => {
          v_b7066f(v_3f4e2e);
          v_c030e3(null); 
        }}
      />

      {}
      <Modal
        animationType="slide"
        transparent
        visible={v_855c14 !== null}
        onRequestClose={() => v_be8eb2(null)}
      >
        <View style={v_fd5f43.birthModalOverlay}>
          <TouchableOpacity
            style={v_fd5f43.birthModalBackdrop}
            activeOpacity={1}
            onPress={() => v_be8eb2(null)}
          />
          <View style={v_fd5f43.birthModalContent}>
            <View style={v_fd5f43.birthModalHeader}>
              <Text style={v_fd5f43.birthModalTitle}>
                {v_855c14 === "year"
                  ? (v_8d41d7("auth.signup.birthYearTitle", { defaultValue: "연도" }) as string)
                  : v_855c14 === "month"
                    ? (v_8d41d7("auth.signup.birthMonthTitle", { defaultValue: "월" }) as string)
                    : (v_8d41d7("auth.signup.birthDayTitle", { defaultValue: "일" }) as string)}
              </Text>
              <TouchableOpacity onPress={() => v_be8eb2(null)}>
                <Text style={v_fd5f43.birthModalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={
                v_855c14 === "year"
                  ? v_294ec5
                  : v_855c14 === "month"
                    ? v_b50d00
                    : v_780719
              }
              keyExtractor={(v_f4e98d) => String(v_f4e98d)}
              renderItem={({ item: v_8c0b26 }) => {
                const v_587413 =
                  (v_855c14 === "year" && v_0eaaff === v_8c0b26) ||
                  (v_855c14 === "month" && v_033a94 === v_8c0b26) ||
                  (v_855c14 === "day" && v_087ffc === v_8c0b26);
                return (
                  <TouchableOpacity
                    style={[v_fd5f43.birthModalItem, v_587413 && v_fd5f43.birthModalItemSelected]}
                    onPress={() => {
                      if (v_855c14 === "year") {
                        v_1bc832(v_8c0b26);
                        if (v_033a94 != null && v_087ffc != null && v_087ffc > v_43142a(v_8c0b26, v_033a94)) v_75e821(null);
                      } else if (v_855c14 === "month") {
                        v_b48742(v_8c0b26);
                        if (v_0eaaff != null && v_087ffc != null && v_087ffc > v_43142a(v_0eaaff, v_8c0b26)) v_75e821(null);
                      } else {
                        v_75e821(v_8c0b26);
                      }
                      v_be8eb2(null);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={v_fd5f43.birthModalItemLabel}>{String(v_8c0b26)}</Text>
                    {v_587413 ? <Feather name="check" size={18} color={v_1bfbd0.primary} /> : null}
                  </TouchableOpacity>
                );
              }}
              contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 }}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        </View>
      </Modal>
    </SafeScrollView>
  );
}

const v_fd5f43 = v_472849.create({
  content: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
    maxWidth: 780,
    alignSelf: "center",
    width: "100%",
  },
  card: {
    backgroundColor: v_1bfbd0.white,
    borderWidth: 1,
    borderColor: v_1bfbd0.zinc200,
    borderRadius: v_8b0c90.lg,
    overflow: "hidden",
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    minHeight: 56,
  },
  fieldRowStack: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
  },
  fieldLabel: {
    width: 80,
    fontSize: 14,
    fontWeight: "500",
    color: v_1bfbd0.zinc700,
  },
  fieldLabelStack: {
    fontSize: 14,
    fontWeight: "500",
    color: v_1bfbd0.zinc700,
  },
  fieldInput: {
    flex: 1,
    fontSize: 14,
    color: v_1bfbd0.zinc900,
    textAlign: "right",
    padding: 0,
  },
  fieldValueLink: {
    flex: 1,
    fontSize: 14,
    color: v_1bfbd0.violet600,
    textAlign: "right",
    fontWeight: "600",
  },
  divider: { height: 1, backgroundColor: v_1bfbd0.zinc100, marginLeft: 20 },
  selectWrap: {
    width: "100%",
  },
  pickerField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: v_1bfbd0.zinc200,
    borderRadius: v_8f28b1.borderRadius,
    paddingHorizontal: v_8f28b1.paddingHorizontal,
    height: v_8f28b1.height,
    backgroundColor: v_1bfbd0.white,
  },
  pickerValue: { fontSize: v_8f28b1.fontSize, lineHeight: v_8f28b1.lineHeight, color: v_1bfbd0.zinc900 },
  pickerRegion: { fontSize: 12, color: v_1bfbd0.zinc500 },
  pickerPlaceholder: { fontSize: v_8f28b1.fontSize, lineHeight: v_8f28b1.lineHeight, color: v_1bfbd0.zinc400 },
  saveBtn: {
    marginTop: 24,
    ...v_d43669.lg,
    backgroundColor: v_1bfbd0.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnDisabled: { backgroundColor: v_1bfbd0.zinc300 },
  saveBtnText: { ...v_c10a43.lg, color: v_1bfbd0.white },

  birthRow: {
    flexDirection: "row",
    gap: 8,
  },
  birthPicker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: v_8f28b1.height,
    borderWidth: 1,
    borderColor: v_1bfbd0.zinc200,
    borderRadius: v_8f28b1.borderRadius,
    backgroundColor: v_1bfbd0.white,
    paddingHorizontal: v_8f28b1.paddingHorizontal,
  },
  birthPickerValue: {
    fontSize: v_8f28b1.fontSize,
    lineHeight: v_8f28b1.lineHeight,
    color: v_1bfbd0.zinc900,
    fontWeight: "500",
  },
  birthPickerPlaceholder: {
    fontSize: v_8f28b1.fontSize,
    lineHeight: v_8f28b1.lineHeight,
    color: v_1bfbd0.zinc400,
  },
  birthModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  birthModalBackdrop: { flex: 1 },
  birthModalContent: {
    backgroundColor: v_1bfbd0.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: v_700696.get("window").height * 0.8,
    minHeight: v_700696.get("window").height * 0.6,
    maxHeight: v_700696.get("window").height * 0.8,
    paddingBottom: v_326be8.OS === "ios" ? 34 : 20,
  },
  birthModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: v_1bfbd0.zinc100,
  },
  birthModalTitle: { fontSize: 18, fontWeight: "700", color: v_1bfbd0.zinc900 },
  birthModalClose: { fontSize: 24, color: v_1bfbd0.zinc500, lineHeight: 24 },
  birthModalItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: v_1bfbd0.white,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: v_1bfbd0.zinc100,
  },
  birthModalItemSelected: { borderColor: v_1bfbd0.primary },
  birthModalItemLabel: { fontSize: 15, color: v_1bfbd0.zinc900, fontWeight: "500" },
});
