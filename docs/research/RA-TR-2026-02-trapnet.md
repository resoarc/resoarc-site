# trapNET: A Distributed Threat Observation and Verifiable Defensive Intelligence Architecture

**分散型脅威観測と検証可能な防御情報共有ネットワーク**

ResoArc Research · RA-TR-2026-02 · v0.1 · 2026-12-16  
Technical preprint / experimental research architecture. Not peer reviewed or certified.  
[日本語](#日本語) | [English](#english) | [References](#references)

## 日本語

### 要旨
インターネットに接続されたサービスには自動探索、認証試行、正当な測定等が混在する。本稿は隔離された観測点Sonar、集約・評価層Hub、端末側の防御判断Guardian、独立証跡保全Witnessを組み合わせるtrapNET構想を提示する。単一観測者の報告やAIの分類をそのまま防御命令に変換せず、由来、完全性、鮮度、誤検知および撤回可能性を管理する。2026年10月25日から11月3日までの関連サービスのSSH認証ログには存在しない利用者名への試行4,115件が記録された。ただし侵入成功数でもハニーポット固有イベント数でもない。本稿は防御構想と限定的観測を記述し、本番安全性・攻撃者帰属・防御効果を立証しない。

**Keywords:** honeypot, threat intelligence, distributed sensing, evidence integrity, privacy, defensive automation.

### 1. 背景と研究課題
単体のハニーポットは観測を提供するが、端末の防御意思決定、複数観測者の信頼、観測欠損、改変検知、誤検知対策は別課題である。RQ1: 観測点が侵害されても保護対象への影響を制限できるか。RQ2: 偽報告やリプレイを含む条件下で証拠の来歴と欠損を表現できるか。RQ3: 防御情報を可逆的かつ最小権限で端末に反映できるか。RQ4: プライバシーと有用性を両立できるか。

### 2. 構想アーキテクチャ

```text
Untrusted Internet
        ↓ observation only
Sonar (isolated observation zone)
        ↓ minimized, validated telemetry
Hub (normalization / quality / analysis)
        ↓ reviewable, authenticated intelligence
Guardian (local policy / reversible decision)

Witness ← independent commitments / audit evidence
```

Sonarは管理・保護ネットワークから分離した観測点である。Hubは形式検証、重複排除、鮮度と品質の評価を担う。Guardianは信頼済み情報を参照するが、受信した情報を無条件に遮断命令として適用しない。Witnessは証拠の外部保全を目指す。署名、権限分離、外部保全の独立性は別個に試験する。観測点の公開は本稿の指示ではなく、承認された隔離実験に限る。

### 3. 観測から防御判断への変換
イベント e を観測種別、期間、観測元識別子、正規化された属性、品質フラグ、来歴として扱う。生の認証情報や個人識別可能な情報を共有用フィードに含めない。設計上、候補の信頼度は独立性 I、鮮度 F、品質 Q、観測の一貫性 C、欠損 G の関数 S = f(I,F,Q,C,G) と表現する。係数・閾値は未校正であり、スコアは攻撃者である確率ではない。

防御判断は署名検証、期限、ローカルポリシー、対象範囲、誤検知影響、撤回可否が成立して初めて検討する。欠損・偽報告・署名不整合・古い情報・過負荷では自動反映を保留し、既存の安全な端末状態を維持する。分析AIは信頼されない入力を解釈する補助であり、命令を実行する権限を持たない。

### 4. 脅威モデルと安全性
| 故障・脅威 | 設計上の対策 | 未解決の検証 |
|---|---|---|
| 観測点の侵害・横移動 | 隔離、最小権限、資源上限 | 実ネットワークの独立試験 |
| 偽観測・リプレイ・Sybil | 来歴、重複・鮮度検査、独立性評価 | 複数運用主体による試験 |
| Hubの誤配信・改変 | 署名、外部Witness、ローカルポリシー | 独立鍵管理と失効・復旧 |
| ログ欠損・容量枯渇 | 欠損状態の明示、保留、復旧検証 | 本番規模・長時間試験 |
| AIへの命令注入 | データと命令を分離、権限を持たせない | 全経路独立監査 |
| 誤検知・プライバシー侵害 | 集約、最小化、保持期限、撤回 | 運用・法的適合性確認 |

報復、第三者環境への侵入、観測データを用いた攻撃を行わない。生ログや運用情報の公開を前提としない。

### 5. 探索的観測（2026年10月25日～11月3日）
| 観測対象 | 記録 |
|---|---:|
| 関連VPSのSSH認証ログ、存在しない利用者名を指定した試行 | 4,115 |
| うち1接続元の試行 | 851 |
| 同接続元の10月29日～11月2日の概数 | 約93/日 |
| 11月2日夕方～3日夜の関連Webログ：設定・秘密情報探索パターン一致 | 2,640 |
| 同：WordPress関連 | 419 |
| 同：PHP/CGI関連 | 264 |

出典は運営者の2026-11-04観測報告原稿。生ログの公開・第三者再集計は行っていない。Web分類はパターン一致件数であり、重複可能性、分母、完全性を検証していないので合計や比率の一般化はしない。反復パターンは自動探索と整合するが、個人や組織の帰属を示さない。調査ログ範囲では侵入成功の証拠は確認されていない。これは侵害が存在しなかった証明ではない。

### 6. 限定実験と受入状況
2026-11-04付内部リリース判定の20項目では、技術受入3 PASS・15 PARTIAL・2 TODO、正式ゲート1 PASS・17 PARTIAL・2 TODOで、総合判定はHOLDだった。隔離ラボでの容量枯渇再現・復旧、コンテナ制約等の実験は本番受入と区別する。後続の改修の現時点での受入状態は本稿では再確認していない。第三者による実環境審査、複数独立運用者、プライバシーとデータ保持・削除手順の実証が必要である。

### 7. 評価計画
合成イベントと承認済み隔離ラボを用いる。観測完全性は欠損率、重複率、時刻不確かさ、処理遅延で測る。防御品質は適合率、再現率、誤遮断率、復旧時間をラベル付きデータで評価する。信頼評価は偽報告、期限切れ、署名不整合、観測者間不一致、再起動、資源枯渇に対する保留・復旧を試験する。単一センサー、単純集約、提案構成を比較し、観測地点・期間・正解ラベル・欠損の違いを明示する。未知の攻撃者に対する効果は別途評価する。

### 8. 関連研究・位置付け
ハニーポット、侵入検知、脅威情報交換、署名・透明性ログは既存研究・標準である。提案の独自性候補は観測、証跡、信頼評価、端末側での可逆的判断を分離し、一貫した失敗時保留・復旧条件で接続する構成にある。STIX/TAXIIへの準拠を主張しない。分散化が信頼性や防御品質を向上させるかは比較実験による検証が必要である。

### 9. 結論と制約
trapNETは脅威を観測するだけでなく、観測の不確実性を明示し、安全に防御判断へ変換する分散研究構想である。本稿は探索的記録と設計モデルの初期報告であり、実運用推奨や第三者認証ではない。独立監査、長期試験、適用先端末の安全性、運用コストを今後の研究課題とする。実環境のIP、接続先、秘密情報、個別攻撃詳細は公開しない。

## English

### Abstract
Internet-facing services receive automated discovery, authentication attempts and legitimate measurements. trapNET proposes an architecture combining isolated Sonar observation nodes, a Hub for normalization and quality assessment, Guardian for local defensive decisions, and Witness for independent evidence preservation. Observations and AI classifications are not automatically converted into enforcement commands. Provenance, integrity, freshness, false positives and reversibility are explicit design concerns. A maintainer-authored exploratory report recorded 4,115 invalid-user SSH authentication attempts on a related VPS during October 25–November 3, 2026. This is neither a count of successful intrusions nor a Sonar-specific event total. Production safety and defensive effectiveness remain unestablished.

### 1. Research questions and architecture
Can isolated sensing limit blast radius? Can provenance and data gaps be represented under replay and false-report conditions? Can defensive decisions be locally authorized and reversible? Can useful telemetry coexist with privacy constraints? Sonar observes in an isolated zone; Hub validates and normalizes minimized telemetry; Guardian applies independent local policy; Witness aims to preserve evidence outside the producer's trust boundary. Each boundary requires separate verification.

### 2. Decision model and security
A conceptual quality function S = f(I,F,Q,C,G) represents source independence, freshness, quality, consistency and gaps. No calibrated coefficients or attack probabilities are claimed. Candidate intelligence requires authenticity, freshness, local-policy checks and reversible actions before enforcement. Invalid or missing evidence triggers a hold rather than blind enforcement. AI is an analytical aid and receives no execution authority. Threats include compromised sensors, false reports, replay, Sybil behavior, resource exhaustion, compromised aggregation, prompt injection and privacy leakage. No retaliatory actions are supported by this research proposal.

### 3. Exploratory observations
The related VPS recorded 4,115 invalid-user SSH attempts over ten days, including 851 from one source. The related Web-service logs in a shorter observation window recorded 2,640 configuration/secret-discovery pattern matches, 419 WordPress-related matches and 264 PHP/CGI-related matches. These figures derive from a maintainer report dated November 4, 2026; no raw-data publication or independent re-count is asserted. Categories may overlap and have different windows. Repetition is consistent with automation, not attribution. No evidence of successful intrusion was found within the examined logs; absence of evidence is not proof of absence.

### 4. Experimental status and evaluation
The November 4 internal release assessment reported technical gates 3 PASS, 15 PARTIAL, 2 TODO; formal gates 1 PASS, 17 PARTIAL, 2 TODO; overall HOLD. Lab fault-injection and containment evidence does not establish production acceptance. Later acceptance status was not independently rechecked for this report. Future experiments compare single sensing, simple aggregation and the proposed architecture using synthetic and authorized isolated workloads. Measure missing and duplicate events, latency, precision, recall, false blocks, recovery time and behavior under invalid or stale data. Publish methodology and negative results without releasing operational secrets or personal data.

### 5. Contribution and limitations
Honeypots, IDS, threat intelligence sharing, signed data and transparency logs are established. The candidate contribution is a unified architecture that separates observation, evidence preservation, trust assessment and reversible endpoint decisions with testable hold/recovery semantics. STIX/TAXII compatibility is not claimed. Independent auditing, multiple independently administered operators, privacy controls, long-run reliability and comparative efficacy remain open. This is an experimental research report, not a production security recommendation.

## References
1. ResoArc (2026-11-04), maintainer exploratory ten-day observation report and internal release-gate scorecard. Aggregate figures reproduced here; raw evidence and independent verification are not published.
2. [ResoArc project](https://resoarc.com/).
3. [Cowrie documentation](https://docs.cowrie.org/), related honeypot technology.
4. OASIS, [STIX 2.1](https://docs.oasis-open.org/cti/stix/v2.1/os/stix-v2.1-os.html), threat intelligence representation.
5. OASIS, [TAXII 2.1](https://docs.oasis-open.org/cti/taxii/v2.1/os/taxii-v2.1-os.html), threat intelligence exchange.
6. [RFC 9162: Certificate Transparency Version 2.0](https://www.rfc-editor.org/rfc/rfc9162), related evidence transparency concept.

**Citation:** ResoArc (2026). trapNET: A Distributed Threat Observation and Verifiable Defensive Intelligence Architecture. RA-TR-2026-02, v0.1, preprint.  
AI-assisted drafting based on maintainer records; no independent peer review or DOI.
