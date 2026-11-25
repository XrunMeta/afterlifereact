

import { v_c4deb2, v_5ab095 } from "bapkr";
import { v_80cb8d } from "pgmzxjkoagjpdcvd";
import { v_05a921 } from "../api/client";

type HomepagePersona = {
  cloneId: number;
  enabled: 0 | 1;
  greeting: string | null;
  sortOrder: number;
  updatedAt: number;
  name: string;
  username: string;
  avatarUrl: string | null;
  deletionState: string;
  adminSuspendedAt: number | null;
};

export function v_2ad6b6() {
  const [v_4622b9, v_fa923c] = v_5ab095<HomepagePersona[]>([]);
  const [v_683210, v_34a50a] = v_5ab095(true);
  const [v_5e9bfe, v_3a7d09] = v_5ab095<string | null>(null);
  const [v_d7c81a, v_fbfcf5] = v_5ab095("");
  const [v_9d7050, v_cdc256] = v_5ab095("");
  const [v_81f49d, v_88d716] = v_5ab095<number | null>(null);
  const [v_74ce6d, v_6dcc5b] = v_5ab095<Record<number, string>>({});

  async function v_92fdf2() {
    v_34a50a(true);
    v_3a7d09(null);
    try {
      const v_8f00b9 = await v_05a921.getHomepagePersonas();
      v_fa923c(v_8f00b9.items);
      const v_f04727 = {};
      for (const v_23805a of v_8f00b9.items) v_f04727[v_23805a.cloneId] = v_23805a.greeting ?? "";
      v_6dcc5b(v_f04727);
    } catch (v_9e86fd) {
      v_3a7d09((v_9e86fd as Error).message);
    } finally {
      v_34a50a(false);
    }
  }

  v_c4deb2(() => {
    void v_92fdf2();
  }, []);

  async function v_b0e537() {
    const v_6e0fd3 = Number(v_d7c81a.trim());
    if (!Number.isFinite(v_6e0fd3) || v_6e0fd3 <= 0) {
      alert("클론 ID를 숫자로 입력해주세요.");
      return;
    }
    try {
      await v_05a921.addHomepagePersona({
        cloneId: v_6e0fd3,
        greeting: v_9d7050.trim() || null,
        enabled: 0,
      });
      v_fbfcf5("");
      v_cdc256("");
      await v_92fdf2();
    } catch (v_9e86fd) {
      alert(`추가 실패: ${(v_9e86fd as Error).message}`);
    }
  }

  async function v_0a2cea(v_3ac7e7) {
    const v_a448ad = v_3ac7e7.enabled === 1 ? 0 : 1;
    v_88d716(v_3ac7e7.cloneId);
    try {

      if (v_a448ad === 1) {
        for (const v_a9cbf1 of v_4622b9) {
          if (v_a9cbf1.cloneId !== v_3ac7e7.cloneId && v_a9cbf1.enabled === 1) {
            await v_05a921.updateHomepagePersona(v_a9cbf1.cloneId, { enabled: 0 });
          }
        }
      }
      await v_05a921.updateHomepagePersona(v_3ac7e7.cloneId, { enabled: v_a448ad });
      await v_92fdf2();
    } catch (v_9e86fd) {
      alert(`변경 실패: ${(v_9e86fd as Error).message}`);
    } finally {
      v_88d716(null);
    }
  }

  async function v_690fb9(v_3ac7e7) {
    v_88d716(v_3ac7e7.cloneId);
    try {
      await v_05a921.updateHomepagePersona(v_3ac7e7.cloneId, {
        greeting: v_74ce6d[v_3ac7e7.cloneId] ?? "",
      });
      await v_92fdf2();
    } catch (v_9e86fd) {
      alert(`인사말 저장 실패: ${(v_9e86fd as Error).message}`);
    } finally {
      v_88d716(null);
    }
  }

  async function v_9bb421(v_3ac7e7) {
    if (!window.confirm(`${v_3ac7e7.name} (ID ${v_3ac7e7.cloneId}) 을 홈페이지 목록에서 제거할까요?`)) return;
    v_88d716(v_3ac7e7.cloneId);
    try {
      await v_05a921.deleteHomepagePersona(v_3ac7e7.cloneId);
      await v_92fdf2();
    } catch (v_9e86fd) {
      alert(`삭제 실패: ${(v_9e86fd as Error).message}`);
    } finally {
      v_88d716(null);
    }
  }

  const v_b46f4b = v_4622b9.find((v_23805a) => v_23805a.enabled === 1) ?? null;

  return (
    <div>
      <h1 style={v_d81136.h1}>홈페이지 페르소나</h1>
      <p style={v_d81136.desc}>
        <strong>www.xrun.run</strong> 공개 체험 페이지에 노출할 페르소나(클론)를 관리합니다. 켜진 항목 중 정렬순 첫번째 하나만 실제로 공개됩니다.
      </p>

      <div style={v_d81136.currentBox}>
        <div style={v_d81136.currentLabel}>현재 공개 중</div>
        {v_b46f4b ? (
          <div style={v_d81136.currentBody}>
            {v_b46f4b.avatarUrl && (
              <img src={v_b46f4b.avatarUrl} alt="" style={v_d81136.currentAvatar} />
            )}
            <div>
              <div style={v_d81136.currentName}>{v_b46f4b.name}</div>
              <div style={v_d81136.currentMeta}>
                @{v_b46f4b.username} · clone ID {v_b46f4b.cloneId}
              </div>
            </div>
          </div>
        ) : (
          <div style={v_d81136.currentEmpty}>— 공개 중인 페르소나가 없습니다. 아래에서 하나 켜주세요.</div>
        )}
      </div>

      <section style={v_d81136.section}>
        <h3 style={v_d81136.h3}>클론 추가</h3>
        <div style={v_d81136.addRow}>
          <input
            placeholder="Clone ID (숫자)"
            value={v_d7c81a}
            onChange={(v_9e86fd) => v_fbfcf5(v_9e86fd.target.value)}
            style={v_d81136.inputId}
          />
          <input
            placeholder="인사말 (선택)"
            value={v_9d7050}
            onChange={(v_9e86fd) => v_cdc256(v_9e86fd.target.value)}
            style={v_d81136.inputGreeting}
          />
          <button onClick={v_b0e537} style={v_d81136.primaryBtn}>
            추가
          </button>
        </div>
        <div style={v_d81136.hint}>
          <Link to="/oth-path" style={v_d81136.link}>
            Clones 목록
          </Link>
          에서 노출할 클론의 ID를 확인하고 입력해주세요. 추가 직후에는 꺼진 상태이며, 아래 리스트의 토글로 공개합니다.
        </div>
      </section>

      <section style={v_d81136.section}>
        <h3 style={v_d81136.h3}>등록된 페르소나</h3>
        {v_683210 && <div style={v_d81136.muted}>불러오는 중...</div>}
        {v_5e9bfe && <div style={v_d81136.error}>오류: {v_5e9bfe}</div>}
        {!v_683210 && v_4622b9.length === 0 && (
          <div style={v_d81136.muted}>등록된 페르소나가 없습니다.</div>
        )}
        <div style={v_d81136.list}>
          {v_4622b9.map((v_3ac7e7) => {
            const v_3f8465 = v_81f49d === v_3ac7e7.cloneId;
            const v_27e67b = (v_74ce6d[v_3ac7e7.cloneId] ?? "") !== (v_3ac7e7.greeting ?? "");
            const v_ed24fd = v_3ac7e7.deletionState !== "active";
            const v_62d940 = v_3ac7e7.adminSuspendedAt !== null;
            return (
              <div key={v_3ac7e7.cloneId} style={v_d81136.card}>
                <div style={v_d81136.cardHead}>
                  {v_3ac7e7.avatarUrl ? (
                    <img src={v_3ac7e7.avatarUrl} alt="" style={v_d81136.avatar} />
                  ) : (
                    <div style={v_d81136.avatarPh} />
                  )}
                  <div style={v_d81136.cardIdentity}>
                    <div style={v_d81136.cardName}>
                      {v_3ac7e7.name}
                      {v_ed24fd && <span style={v_d81136.badgeDanger}>{v_3ac7e7.deletionState}</span>}
                      {v_62d940 && <span style={v_d81136.badgeWarn}>일시중지</span>}
                    </div>
                    <div style={v_d81136.cardMeta}>
                      @{v_3ac7e7.username} · clone ID {v_3ac7e7.cloneId}
                    </div>
                  </div>
                  <div style={v_d81136.cardActions}>
                    <button
                      onClick={() => v_0a2cea(v_3ac7e7)}
                      disabled={v_3f8465 || v_ed24fd || v_62d940}
                      style={{
                        ...v_d81136.toggleBtn,
                        backgroundColor: v_3ac7e7.enabled === 1 ? "#15803d" : "#64748b",
                      }}
                    >
                      {v_3ac7e7.enabled === 1 ? "공개 중" : "꺼짐"}
                    </button>
                    <button onClick={() => v_9bb421(v_3ac7e7)} disabled={v_3f8465} style={v_d81136.deleteBtn}>
                      제거
                    </button>
                  </div>
                </div>
                <div style={v_d81136.greetingRow}>
                  <label style={v_d81136.greetingLabel}>인사말</label>
                  <input
                    value={v_74ce6d[v_3ac7e7.cloneId] ?? ""}
                    onChange={(v_9e86fd) =>
                      v_6dcc5b((v_d5dda0) => ({ ...v_d5dda0, [v_3ac7e7.cloneId]: v_9e86fd.target.value }))
                    }
                    placeholder="(비우면 기본 인사말 사용)"
                    style={v_d81136.greetingInput}
                  />
                  <button
                    onClick={() => v_690fb9(v_3ac7e7)}
                    disabled={v_3f8465 || !v_27e67b}
                    style={{
                      ...v_d81136.saveBtn,
                      opacity: v_27e67b ? 1 : 0.4,
                    }}
                  >
                    저장
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

const v_d81136 = {
  h1: { margin: "0 0 8px" },
  h3: { margin: "0 0 12px", fontSize: 15 },
  desc: { color: "#475569", fontSize: 13, marginBottom: 20 },
  currentBox: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
    marginBottom: 24,
    border: "1px solid #cbd5e1",
  },
  currentLabel: { fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  currentBody: { display: "flex", alignItems: "center", gap: 12 },
  currentAvatar: { width: 48, height: 48, borderRadius: 24, objectFit: "cover" },
  currentName: { fontSize: 16, fontWeight: 700, color: "#0f172a" },
  currentMeta: { fontSize: 12, color: "#64748b" },
  currentEmpty: { fontSize: 13, color: "#64748b", fontStyle: "italic" },
  section: { marginBottom: 32 },
  addRow: { display: "flex", gap: 8, marginBottom: 6 },
  inputId: { width: 140, padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 13 },
  inputGreeting: { flex: 1, padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 13 },
  primaryBtn: {
    padding: "8px 16px",
    borderRadius: 6,
    backgroundColor: "#3b82f6",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
  },
  hint: { fontSize: 12, color: "#64748b" },
  link: { color: "#3b82f6", textDecoration: "underline" },
  muted: { color: "#64748b", fontSize: 13 },
  error: { color: "#b91c1c", fontSize: 13, padding: 8, backgroundColor: "#fee2e2", borderRadius: 4 },
  list: { display: "flex", flexDirection: "column", gap: 12 },
  card: {
    padding: 14,
    borderRadius: 8,
    backgroundColor: "#fff",
    border: "1px solid #e2e8f0",
  },
  cardHead: { display: "flex", alignItems: "center", gap: 12, marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, objectFit: "cover" },
  avatarPh: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#e2e8f0" },
  cardIdentity: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: 6 },
  cardMeta: { fontSize: 12, color: "#64748b", marginTop: 2 },
  cardActions: { display: "flex", gap: 6 },
  toggleBtn: {
    minWidth: 76,
    padding: "6px 12px",
    borderRadius: 6,
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 700,
  },
  deleteBtn: {
    padding: "6px 10px",
    borderRadius: 6,
    backgroundColor: "transparent",
    color: "#b91c1c",
    border: "1px solid #fecaca",
    cursor: "pointer",
    fontSize: 12,
  },
  greetingRow: { display: "flex", alignItems: "center", gap: 8 },
  greetingLabel: { fontSize: 11, color: "#64748b", width: 50 },
  greetingInput: { flex: 1, padding: "6px 8px", borderRadius: 4, border: "1px solid #cbd5e1", fontSize: 13 },
  saveBtn: {
    padding: "6px 14px",
    borderRadius: 4,
    backgroundColor: "#3b82f6",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
  },
  badgeDanger: {
    fontSize: 10,
    fontWeight: 700,
    color: "#b91c1c",
    backgroundColor: "#fee2e2",
    padding: "1px 6px",
    borderRadius: 4,
  },
  badgeWarn: {
    fontSize: 10,
    fontWeight: 700,
    color: "#9a3412",
    backgroundColor: "#ffedd5",
    padding: "1px 6px",
    borderRadius: 4,
  },
};
