# jp-rail-map

[English](README.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

鉄道路線図のための TypeScript ライブラリです。オフライン対応、実行時の外部依存・APIキー不要です。

## 使い方

docs/index.html をブラウザで開くとそのまま試せます。ソースから使う場合は、このリポジトリで npm ci と npm pack を実行し、アプリ側で生成物をインストールしてください。

```sh
npm install /path/to/jp-rail-map-0.1.0.tgz
```

```ts
import { renderRailMap } from 'jp-rail-map';

const svg = renderRailMap({
  bounds: [139.52, 35.67, 139.62, 35.73],
  markers: [{ label: '三鷹', lat: 35.70269, lng: 139.56064 }],
});
console.log(svg.slice(0, 140));
```

## 設定

railGeoJSON は範囲で切り抜いた線形、renderRailMap は SVG 文字列を返します。color に関数を渡して路線別に色を設定でき、markers で地名を追加できます。

## データと精度

全国21,933区間、事業者と路線名の組合せ596件。座標配列は経度・緯度順です。共有データは読み取り専用として扱ってください。 範囲は [西経度, 南緯度, 東経度, 北緯度] の順です。

地理的な線形を表示します。停車順・乗換・運行経路は含みません。範囲指定で描画量を抑えられます。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
