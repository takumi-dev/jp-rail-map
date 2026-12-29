# jp-rail-map

指定した範囲の線路をSVGやGeoJSONで取り出せます。施設の案内図に目印を加えたり、地図に特定の路線だけを重ねたりできます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.en.md) · [デモ](https://takumi-dev.github.io/jp-rail-map/) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## こんな使い方ができます

- **地図に特定の路線を重ねる**　表示範囲内の線路をGeoJSONで取り出し、選択した路線だけを強調できます。
- **施設の案内図を作る**　会場周辺の線路と駅の目印をSVGに描き、イベントページや配布資料に載せられます。
- **沿線の店舗を紹介する**　店舗の座標と名前を目印にして、各店舗と路線の位置関係を比較できます。

## 使用例　東京周辺の地図に山手線だけを表示する

東京周辺の線路を表示しています。「山手線だけ表示」で路線を絞り込めます。路線名を空にして「地図を描く」を押すと、全路線に戻ります。「先頭3件のJSONをコピー」で、表示した線路のデータを最大3件までコピーできます。

路線を絞り込んだ後に、抽出された区間数を確認します。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="地図の線路区間 · jp-rail-map">

## 使い方

[公開デモ](https://takumi-dev.github.io/jp-rail-map/) をブラウザで開いて試せます。ダウンロードしたリポジトリの `docs/index.html` でもSVGのオフライン表示が可能です。アプリに導入すると、共通データ `jp-rail-data` も自動でインストールされます。

```sh
npm install jp-rail-map
```

npmを直接利用できない環境では、GitHub Releaseの固定版から共有データと本体をインストールすることもできます。

```sh
npm install https://github.com/takumi-dev/jp-rail-data/releases/download/v0.2.1/jp-rail-data-0.2.1.tgz https://github.com/takumi-dev/jp-rail-map/releases/download/v0.1.0/jp-rail-map-0.1.0.tgz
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

## Google Maps・Leafletで使う

`railGeoJSON()` の結果をそのままGeoJSONデータレイヤーに渡します。経度・緯度を入れ替えず、表示範囲は `[西, 南, 東, 北]` で指定します。

**Google Maps JavaScript API**（別途有効なAPIキーと利用者自身の契約が必要）:

```ts
import { railGeoJSON } from 'jp-rail-map';
const tracks = railGeoJSON({ bounds: [139.61, 35.595, 139.85, 35.76], line: '山手線' });
// google.maps.Map を生成済みの例
map.data.addGeoJson(tracks);
map.data.setStyle({ strokeColor: '#448929', strokeWeight: 4 });
```

[Google Mapsの実行例](https://takumi-dev.github.io/jp-rail-map/maps/google-maps.html)では、キーを入力しボタンを押すまでGoogle APIを読み込みません。

**Leaflet**（`import L from 'leaflet'` で読み込む場合）:

```js
import L from 'leaflet';
import { railGeoJSON } from 'jp-rail-map';
const map = L.map('map').setView([35.68,139.76], 12);
const tracks = railGeoJSON({ bounds: [139.61, 35.595, 139.85, 35.76], line: '山手線' });
const overlay = L.geoJSON(tracks, { style: { color: '#448929', weight: 4 } }).addTo(map);
if (overlay.getBounds().isValid()) map.fitBounds(overlay.getBounds());
```

[Leafletの実行例](https://takumi-dev.github.io/jp-rail-map/maps/leaflet.html)では外部ライブラリとOpenStreetMapタイル（出典表示付き）をボタン操作で読み込みます。コード/GeoJSON生成はオフラインでも利用できます。地図APIと地図タイルの利用条件・料金は各サービスに従います。

## 結果のデータ構造

`renderRailMap()` は `<svg` で始まるSVG文字列を返します。地図に線路の座標を重ねる場合は `railGeoJSON()` を使います。戻り値は `{ type: "FeatureCollection", features: [...] }` です。範囲内に対象の線路がなければ `features` は空配列になります。

| 各 `features[i]` の項目 | 型・値 | 内容 |
| --- | --- | --- |
| `type` | `"Feature"` | 切り出した線路の一続きの部分。元の区間が範囲を出入りすると複数に分かれます |
| `properties.operator` | `string` | 鉄道事業者名 |
| `properties.line` | `string` | 路線名 |
| `geometry.type` | `"LineString"` | 線路を表す折れ線 |
| `geometry.coordinates` | `number[][]` | 描画順に並んだ `[経度, 緯度]` の配列（度） |

次の節の架空路線Xを指定範囲で切り出すと、`map` は次の形になります。

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {"operator": "Demo", "line": "X"},
      "geometry": {"type": "LineString", "coordinates": [[139.4, 35], [139.6, 35]]}
    }
  ]
}
```

## 検索した路線だけを地図に出す

独自の線路データの各区間には事業者（`operator`）、路線名（`line`）、経度・緯度の組を並べた `coordinates` が入っています。次の例では架空の1区間を使います。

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

全国の線路の座標列を直接取得するには、[jp-rail-data の使い方（`railSections()`）](https://github.com/takumi-dev/jp-rail-data#使い方)をご覧ください。この関数は `jp-rail-data` からインポートします。

全国21,933区間、事業者と路線名の組合せ596件。座標配列は経度・緯度順です。共有データは読み取り専用として扱ってください。 範囲は西端の経度、南端の緯度、東端の経度、北端の緯度の順です。

地理的な線形を表示します。停車順・乗換・運行経路は含みません。範囲指定で描画量を抑えられます。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。

メインデモでも「実地図を表示（Leaflet）」を押すと、地域・路線名・線の色の変更が地図に反映されます。利用者がボタンを押すまで外部通信はありません。地図が利用できない場合もSVGを使用できます。

試作時はGoogle公式の [Maps Demo Keyの案内](https://developers.google.com/maps/documentation/javascript/get-api-key) も参照できます。本番では自身の制限付きキーを使用してください。OpenStreetMapのタイルは [利用規約](https://operations.osmfoundation.org/policies/tiles/) に従い、表示範囲のみを通常のブラウザキャッシュで読み込みます。
