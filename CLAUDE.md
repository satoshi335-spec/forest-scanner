# 大きな木 / My Tree Diary — 引き継ぎメモ

## プロジェクト概要
- 身近な大きな木（旅先・祖父母の家・近所の公園など）を、誰でも簡単に記録できるPWA
- コンセプトは「専門家向けではなく一般向け」。利用者には高齢者も想定
- 開発者表記：`大きな木　Satoshi (tree doctor)`
- GitHub：satoshi335-spec / forest-scanner
- 本番URL：tree-height-app.vercel.app（Vercel無料プラン、mainへのpushで自動デプロイ）
- 構成：Vite + React。ほぼ全コードが `src/App.jsx`（約3,700行・1ファイル）
- データはすべて端末内のIndexedDBに保存（サーバー・クラウド同期なし）

## 開発者について
- プログラミング初心者。専門用語は避け、手順は具体的に説明すること
- 日本語でやり取りする

## 画面構成（メニュー5項目）
1. 📋 大きな木のアルバム（一覧・詳細・編集・PDF出力・バックアップ・OSM登録・再訪記録）
2. 🗺️ 大きな木の地図（Leaflet / OpenStreetMap）
3. 📏 木の大きさを測る（サブメニュー：樹高・枝張り・幹周り）
4. 🍄 Myきのこ図鑑
5. 📖 使い方・利用規約（HelpApp）

## 主なコンポーネント（App.jsx内）
- `App`：メニュー、mode切替、trees/mushrooms state
- `CarteApp`：アルバム（並び替え・バックアップモーダル・再訪記録モーダル・OSM登録）
- `RegisterWizard`：新規登録7ステップ（GPS→幹周り→写真→樹高→枝張り→基本情報→確認）。各ステップでlocalStorageに下書き保存、24時間以内なら復元確認
- `WizardMeasTrunk` / `WizardMeasHeight` / `WizardMeasSpread`：ウィザード内の測定
- `HeightApp` / `TrunkApp` / `SpreadApp`：単独測定
- `HeightTapView` / `TrunkTapView`：カメラ映像上でタップして測る画面
- `useCameraAndSensor(onOrient)`：カメラとセンサーの起動。`fov` も返す
- `KinokoApp`：きのこ図鑑（独立IndexedDB）
- `saveTreeImage(tree)` / `saveKinokoImage(m)`：Canvasで記録画像を生成
- `HelpApp`：使い方・利用規約
- `openOSMEditor(tree)`：OpenStreetMapのiDエディタを開く

## データ保存
- IndexedDB `ookina_ki_db`（store: `trees`）／ `kinoko_db`（store: `mushrooms`）
- バックアップJSON新形式：`{ trees, mushrooms, exportedAt, version }`。旧形式（treesの配列のみ）も読み込める
- 木のデータ：`measurements: { height, trunk, spread, age }`、`gps: { lat, lng }`、`visits: [...]`（再訪記録）など

## デザインのルール（守ること）
- 色は緑系で統一。**黄色フォントは使わない**
- 高齢者にも見えるよう、フォントは大きめ・コントラスト強め
- 戻るボタンは大きく（16px・太字）
- 主要ボタン：PRI（17px・padding16・太字・緑グラデ）、GHO（15px・padding13・太字）
- **記録写真は加工しない**（フィルター・ビネット・黒い背景やグラデーションは全部不要）。文字の視認性はテキストの影（shadowBlur）だけで確保する
- 記録写真の右下は「大きな木」のみ。開発者名は利用規約の末尾にだけ載せる
- きのこの記録写真の保存方法は、木の記録写真と同じ（navigator.share方式）

## 測定の仕組み
- 7ステップの流れ：木の真横でGPS → 3〜5歩離れて幹周り → 15〜20歩離れて写真 → 樹高（距離は幹周り歩数＋撮影位置歩数の積算）→ 枝張り → 基本情報 → 確認・保存
- 視野角（FOV）は `useCameraAndSensor` が返す `fov`（`hFov`/`vFov`）を使う。既定は 60°/45°、7日間localStorageにキャッシュ
- 樹種58種の成長率データから推定樹齢を計算。案内板の値を手入力することも可能（カルテ編集フォームにヒントあり）

## ⚠️ 未確認の不具合（最優先で確認してほしい）
- 症状：久しぶりに登録したら、幹周り・樹高の「計算して次へ」が動かず、上に赤いカメラマークが出る
- 原因として分かったこと：FOV自動補正を追加した際、測定コンポーネントが `fov` を `useCameraAndSensor` から受け取っておらず、`fov` が未定義で計算が止まっていた
- 直したこと：`useCameraAndSensor` の呼び出し7箇所すべてで `fov` を受け取るようにした。あわせて、カメラを二重に開く処理（`detectCameraFOV`）をやめ、起動済みのストリームからFOVを推定する `estimateFOVFromStream` に変えた
- ただし、実機（iPhone）で直ったかはまだ確認できていない。最初に実機で幹周り・樹高・枝張りの測定を一通り試すこと

## 過去に起きたミスと対策
- 文字列置換が黙って失敗し、関数が挿入されていなかったことが何度かあった（`openOSMEditor`、`HelpApp`など）。**編集後は必ず `grep` で、入れたはずの関数名があるか確認する**
- 文字列の中に改行が入ってしまい「Unexpected EOF」になったことがある。JSX内の `\n` は `\\n` として書く
- `{` と `}` の数がずれて真っ白になったことがある。編集後に括弧の数を数えて確認する
- state（`sortKey` など）を別コンポーネントに誤って足したことがある。どのコンポーネントの中に入れたか確認する
- 子コンポーネントに渡すpropsを忘れて真っ白になったことがある（`CarteApp` への `mushrooms`）
- 実機で動作確認してもらう前に、可能な範囲でビルド（`npm run build`）で構文エラーを確かめる

## デプロイ手順
1. 変更をコミットしてmainにpush
2. Vercelが自動でデプロイ（数十秒）
3. PWAのアイコン・manifestは `public/` 配下（`icon-180.png`、`icon-192.png`、`icon-512.png`、`manifest.json`）。`index.html` に `<link rel="manifest">` と `<link rel="apple-touch-icon">` がある

## 未実装・今後の候補
- きのこ図鑑のAI同定（Claude APIで写真から候補を出す。食毒は必ず専門家確認の注意書きを付ける）
- OpenStreetMapへの直接登録（OAuth2）
- 統計・ランキング、SNS共有
- App.jsx（約3,700行）の分割（コンポーネントごとにファイルを分ける）
- 再訪記録を使った成長グラフ（巨樹は成長が小さいので、樹勢や状態の記録が主）

## 関連ファイル
- `ookina-ki-landing.html`：紹介ホームページ（別リポジトリ想定・文字大きめ・一般向けコンセプト）
- 利用規約・使い方は `HelpApp` 内にある
