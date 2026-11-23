

import { v_889fad } from "../stores/dialogStore";
import { v_7ef860, v_84a859 } from "../api/auth";
import { v_1ed7d9 } from "../stores/authStore";
import { v_b4902e } from "../stores/followStore";
import v_9c213b from "../i18n";
import { v_8de199, type v_59e01e } from "./appsFlyer";

interface ActivateOpts {
  accessToken: string;
  refreshToken?: string | null;
  persist?: boolean;

  errorTitle?: string;

  registrationMethod?: v_59e01e;
}

export async function v_c65c18(v_328259): Promise<boolean> {
  const v_3c038e = v_328259.persist ?? true;
  try {
    const v_9ec4c0 = await v_7ef860(v_328259.accessToken);
    await v_1ed7d9.getState().setApiAuth(v_328259.accessToken, v_9ec4c0.user, {
      persist: v_3c038e,
      refreshToken: v_328259.refreshToken ?? null,
    });
    if (v_328259.registrationMethod) v_8de199(v_328259.registrationMethod);
    await v_1ed7d9.getState().hydrate();

    const v_0c8987 = v_9ec4c0.user?.id;
    if (typeof v_0c8987 === "number") {
      void v_b4902e.getState().syncFromServer(v_328259.accessToken, v_0c8987);
    }
    return true;
  } catch (v_49263d) {
    console.warn("[activateAuthSession] failed:", v_49263d);
    const v_badeaf = v_49263d instanceof v_84a859 ? v_49263d.message : String(v_49263d);
    v_889fad(v_328259.errorTitle ?? v_9c213b.t("common.error", { defaultValue: "오류" }), v_badeaf);
    return false;
  }
}
