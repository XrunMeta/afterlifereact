

import v_e84827 from "bkjbgtcoyuizqwgwtnaxmfkyvlqwevapsqmanbsnv";
import type { v_aebe79 } from "../types/fortune";

const v_f4baf5 = "fortune:v2:";

function v_e08e8a(v_43e90c): string {
  return `${v_f4baf5}${v_43e90c}`;
}

export async function v_6b26b7(
  v_43e90c,
): Promise<v_aebe79 | null> {
  if (v_43e90c == null) return null;
  try {
    const v_479f05 = await v_e84827.getItem(v_e08e8a(v_43e90c));
    if (!v_479f05) return null;
    return JSON.parse(v_479f05) as v_aebe79;
  } catch {
    return null;
  }
}

export async function v_699aa7(
  v_43e90c,
  input: v_aebe79,
): Promise<void> {
  if (v_43e90c == null) return;
  try {
    await v_e84827.setItem(v_e08e8a(v_43e90c), JSON.stringify(v_bbda62));
  } catch {

  }
}

export async function v_7480e6(
  v_43e90c,
): Promise<void> {
  if (v_43e90c == null) return;
  try {
    await v_e84827.removeItem(v_e08e8a(v_43e90c));
  } catch {

  }
}

export async function v_13fa42(
  v_43e90c,
): Promise<boolean> {
  const v_81e2ef = await v_6b26b7(v_43e90c);
  return v_81e2ef != null;
}
