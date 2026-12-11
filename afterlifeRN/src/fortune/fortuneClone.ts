

export const v_d44420 = 9286;
export const v_ee53a3 = "yeongyeongsa";
export const v_a92bc5 = "연경사";

export function v_ca540f(v_328259): boolean {

  if (v_328259.isFortune === true || v_328259.isFortune === 1) return true;

  if (v_328259.cloneId === v_d44420) return true;
  const v_ceb55a = (v_328259.username ?? "").trim().toLowerCase().replace(/^@/, "");
  if (v_ceb55a === v_ee53a3) return true;
  const v_1833e7 = (v_328259.displayName ?? "").trim();
  return v_1833e7 === v_a92bc5;
}
