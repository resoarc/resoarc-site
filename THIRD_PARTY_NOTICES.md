# 第三者素材・ライセンス

MIT Licenseの適用範囲を誤認しないための一覧です。

| ファイル | 出所 | 適用条件 |
| --- | --- | --- |
| `site/assets/fonts/noto-serif-jp-v5.woff2` ～ `site/assets/fonts/noto-serif-jp-v10.woff2` （v5, v6, v7, v8, v9, v10 の6ファイル） | Google Fonts / Noto Serif JP (サブセット) | SIL Open Font License 1.1、全文は `site/licenses/NOTOSERIFJP-OFL.txt` |
| `site/assets/hero-architecture.jpg` | Unsplash掲載写真、識別子 `photo-1486406146926-c627a92ad1ab` | [Unsplash License](https://unsplash.com/license)。ResoArcのMITライセンス対象外 |

写真の作者・権利帰属などは元配布ページと権利者の表示を優先してください。**写真に対するAIモデル学習・単独の写真販売・素材集への再配布などを、ResoArc独自の権限で一律に許可するものではありません。**

第三者素材を外してオリジナル部分だけ再利用する場合、上記の追加条件はその取り除いた素材に関しては不要です。写真やフォントの条件に不明点がある場合は、それぞれの提供元のライセンスを確認してください。

## 機械可読の権利情報（REUSE Specification）

[REUSE.toml](REUSE.toml) と [LICENSES/](LICENSES/) に、公開リポジトリ内のライセンスを機械可読形式で明示しています。
ResoArcが権利を持つ公開物はMIT、Noto Serif JPのサブセットはOFL-1.1、Unsplash由来の写真は独自識別子 `LicenseRef-Unsplash` で区別します。
写真については原著作者の権利を尊重し、ResoArcが著作権を主張するものではありません。
**REUSE準拠はライセンス情報の明示に関する確認であり、すべての権利・安全性の第三者保証ではありません。**

## LexiForge (web)
- Princeton WordNet 3.0 (wordnet-db 3.1.14): extracted English headwords and glosses; see `site/tools/lexiforge/licenses/wordnet.txt`.
- SCOWL (dictionary-en 4.0.0): extracted spelling list; see `site/tools/lexiforge/licenses/scowl.txt`.
- Tesseract.js 6.0.1 and Tesseract.js Core 6.1.2, Apache-2.0. Bundled dependency notices (MIT and BSD-3-Clause) are retained in the vendor directory, with license texts in LICENSES/.
- English OCR language asset from @tesseract.js-data/eng 1.0.0 (4.0.0_best_int), derived from Tesseract traineddata, Apache-2.0.
