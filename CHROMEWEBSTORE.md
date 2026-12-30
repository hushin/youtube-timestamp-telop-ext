# Chrome Web Store Listing — YouTube Timestamp Telop - タイムスタンプコメント

> Last Updated: 2026-12-30
> Extension ID: `plinnkloiiiafbmolaajkecmfiodpnid`
> Developer Dashboard: https://chrome.google.com/webstore/devconsole/4b762c0e-cfd3-4824-9f62-ae1c6f2fbbb1/plinnkloiiiafbmolaajkecmfiodpnid/edit?hl=ja

## Store Listing

**Extension Name**
YouTube Timestamp Telop - タイムスタンプコメント

**Short Description**
YouTubeのタイムスタンプ付きコメントを流れるコメントとして表示するブラウザ拡張

**Detailed Description**
YouTube動画に投稿されたタイムスタンプ付きコメントを、再生時刻に合わせて動画上に流れるコメントとして表示します。

主な機能
- タイムスタンプ付きコメント（例: 1:23 / 01:23:45）を自動で抽出し、動画の再生に合わせて画面上へ表示
- 1件のコメント内に複数のタイムスタンプが含まれる場合も自動で分割してそれぞれの時刻に表示
- 動画の一時停止・シークに連動してコメントも停止・再同期
- タイムスタンプ付きコメント一覧パネルからクリックするだけで該当シーンへジャンプ
- コメント一覧パネルの折りたたみ対応（折りたたみ状態を保存）
- 文字サイズ・透明度・流れる速度を好みに合わせてリアルタイム調整
- 手動取得がデフォルトで、必要な動画だけでコメントを取得可能（設定で自動取得にも切替可能）

使い方
1. 動画ページの設定画面で、ご自身の YouTube Data API v3 キーを登録します。
2. YouTube の動画ページを開き、パネルの「コメント取得」ボタンを押します。
3. 動画の再生に合わせてタイムスタンプ付きコメントが画面上に流れ、一覧から任意のシーンへジャンプできます。

プライバシーについて
API キーと表示設定はお使いのブラウザ内にのみ保存され、開発者のサーバーへ送信されることはありません。外部との通信はコメント取得のための YouTube Data API のみです。

サポート・不具合報告
GitHub Issues にて受け付けています: https://github.com/hushin/youtube-timestamp-telop-ext/issues

**Category**
Fun / Entertainment（エンターテインメント）

**Single Purpose**
YouTube動画のタイムスタンプ付きコメントを取得し、動画の再生時刻に合わせて画面上へ流れるコメントおよび一覧パネルとして表示します。

**Primary Language**
Japanese（日本語）

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|---|---|---|---|
| Store Icon | 128×128 PNG | ✅ Ready | `icon/icon.png`（拡張同梱は `src/assets/icon.png` から自動生成） |
| Screenshot 1 | 1280×800 | ✅ Ready | `icon/screenshot_1.png` |
| Small Promo Tile | 440×280 | ✅ Ready | `icon/promo_small.png` |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

### Screenshot Notes
- `icon/screenshot_1.png`: ダークモードの YouTube 動画ページ上で、流れるコメントと右サイドバーのタイムスタンプコメントパネルを表示した状態を紹介。
- パネルの折りたたみ UI やチャット欄下配置を反映した追加スクリーンショットを今後作成してもよい。

## Permissions Justification

| Permission | Type | Justification |
|---|---|---|
| `storage` | permissions | ユーザーが入力した YouTube Data API キー、表示設定（文字サイズ・透明度・速度・自動取得のON/OFF）、およびコメントパネルの折りたたみ状態をブラウザ内に保存し、次回再生時にも維持するために必要です。 |
| `*://www.youtube.com/*` | content_scripts | YouTube の動画再生ページにタイムスタンプコメントのオーバーレイ表示とコメント一覧パネルを表示するために必要です。YouTube 以外のサイトでは動作しません。 |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No（開発者サーバーへの収集・送信はなし。ユーザーが入力した API キーと表示設定はブラウザのローカルストレージのみに保存）

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|---|---|---|---|---|
| Personally identifiable info | No | No | - | No |
| Health info | No | No | - | No |
| Financial info | No | No | - | No |
| Authentication info | Local only (user's own YouTube Data API key) | Only to `www.googleapis.com` for YouTube Data API v3 requests | Fetching public comments of the currently watched YouTube video | No |
| Personal communications | No | No | - | No |
| Location | No | No | - | No |
| Web history | No | No | - | No |
| User activity | No | No | - | No |
| Website content | No | No | - | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL**
https://github.com/hushin/youtube-timestamp-telop-ext/blob/main/docs/privacy-policy.md

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name**
hushin

**Support URL**
https://github.com/hushin/youtube-timestamp-telop-ext/issues

**Homepage URL**
https://github.com/hushin/youtube-timestamp-telop-ext

## Version History

| Version | Date | Changes | Status |
|---|---|---|---|
| 0.1.1 | 2026-12-30 | 複数タイムスタンプを含むコメントの分割表示に対応、タイムスタンプコメントパネルの折りたたみ機能と状態永続化を追加、サイドバー配置をチャット欄の下に調整、流れるコメント1行目の上部マージンを調整 | Published |
| 0.1.0 | 2026-02-24 | 初回リリース（YouTube タイムスタンプ付きコメント取得・流れるコメント表示・一覧パネル・設定画面） | Published |

## Review Notes

### Release Checklist
1. `package.json`、`wxt.config.ts`、`src/entrypoints/popup/App.svelte` のバージョンを更新
2. `mise exec -- pnpm check && mise exec -- pnpm lint` を実行
3. `mise exec -- pnpm zip` で `.output/youtube-timestamp-telop-ext-<version>-chrome.zip` を生成
4. 生成 ZIP 内の `manifest.json`（`version`・`permissions`）と不要ファイル混入がないことを確認
5. Chrome Web Store Developer Dashboard に ZIP をアップロードして審査提出
6. バージョン更新をコミットし、`v<version>` タグと本ドキュメントを更新してプッシュ

### Known Issues / Limitations
- 動作にはユーザー自身の YouTube Data API v3 キーが必要（取得手順: `docs/API_KEY_SETUP.md`）
- トップレベルコメントのみ取得対象（返信コメント内のタイムスタンプは対象外）
- コメント投稿機能はなく読み取り専用
