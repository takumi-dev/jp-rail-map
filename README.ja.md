# jp-rail-map

指定した範囲の線路をSVGやGeoJSONで取り出せます。施設の案内図に目印を加えたり、地図に特定の路線だけを重ねたりできます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.md) · [デモ](docs/index.html) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## 使用例　東京周辺の地図に山手線だけを表示する

東京周辺の線路を表示しています。「山手線だけ表示」で路線を絞り込めます。路線名を空にして「地図を描く」を押すと、全路線に戻ります。「先頭3件のJSONをコピー」で、表示した線路のデータを最大3件までコピーできます。

路線を絞り込んだ後に、抽出された区間数を確認します。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="地図の線路区間 · jp-rail-map">

## 使い方

[docs/index.html](docs/index.html) は単体で動きます。共通データ同梱のローカル検証版を使う場合は、本体の tgz だけで導入できます。通常版の配布ファイルを使う場合は次の2つを指定します。npm公開後は本体を指定すると共通データ `@takumi_dev/jp-rail-data` も自動で入ります。

```sh
npm install /path/to/jp-rail-map-0.1.0.tgz /path/to/takumi_dev-jp-rail-data-0.1.0.tgz
```

山手線だけを描き、東京駅の位置に目印を付けます。ブラウザでは `<img id="map" alt="山手線と東京駅">` に表示できます。

```ts
import { renderRailMap } from 'jp-rail-map';

const svg = renderRailMap({
  bounds: [139.61, 35.595, 139.85, 35.76],
  line: '山手線',
  color: '#448929',
  markers: [{ label: '東京駅', lat: 35.6812, lng: 139.7671 }],
});
if (typeof document !== 'undefined') {
  const map = document.querySelector<HTMLImageElement>('#map');
  if (map) map.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
console.log(svg.includes('東京駅')); // => true
```

## 検索した路線だけを地図に出す

`railSections()` で共通の線路データを取得できます。各区間には事業者（`operator`）、路線名（`line`）、経度・緯度の組を並べた `coordinates` が入っています。次の例では架空の1区間を使います。

`createRailIndex` で作った索引は繰り返し使えます。`nearestRailways(緯度, 経度, 条件)` は最寄りの線路上の点（`lat`、`lng`）と距離（`distanceMeters`）を返します。`sectionIndex` は元の区間、`segmentIndex` は区間内の線分の位置で、どちらも0始まりです。`radiusMeters` 以内に該当路線がなければ空配列です。

最寄りの区間を選んで `railGeoJSON` に渡すと、その区間だけを地図に重ねられます。同じ `sections` と `bounds` を `renderRailMap` に渡すとSVGを取得できます。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

```ts
import { createRailIndex, railGeoJSON, type RailSection } from 'jp-rail-map';

const sections: RailSection[] = [
  { operator: 'Demo', line: 'X', coordinates: [[139, 35], [140, 35]] },
];
const index = createRailIndex(sections);
const [hit] = index.nearestRailways(35, 139.5, { radiusMeters: 50 });
const map = railGeoJSON({
  sections: hit ? [sections[hit.sectionIndex]] : [],
  bounds: [139.4, 34.9, 139.6, 35.1],
});
console.log(map.features[0]?.geometry.type, map.features[0]?.properties.line); // => LineString X
```

## 設定

railGeoJSON は範囲で切り抜いた線形、renderRailMap は SVG 文字列を返します。color に関数を渡して路線別に色を設定でき、markers で地名を追加できます。

範囲は西・南・東・北の順です。`line`、`operator`、`where` で絞り込み、`sections` でデータを差し替えます。範囲で切り抜いたLineStringのFeatureCollectionを返します。SVGは局所的な正距円筒図法で描画し、色名・16進数の色指定、`strokeWidth`、`width`、`height`、`padding`、`title` に対応します。範囲を狭めるとSVGが小さくなります。対象が空のときは範囲の指定が必要です。

## データと精度

全国21,933区間、事業者と路線名の組合せ596件。座標配列は経度・緯度順です。共有データは読み取り専用として扱ってください。 範囲は西端の経度、南端の緯度、東端の経度、北端の緯度の順です。

地理的な線形を表示します。停車順・乗換・運行経路は含みません。範囲指定で描画量を抑えられます。

## 開発

初回公開前にソースからビルドする場合は、共通データのリポジトリで `npm pack` を実行し、生成したファイルを `npm cache add /path/to/takumi_dev-jp-rail-data-0.1.0.tgz` で登録してから実行します。

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
