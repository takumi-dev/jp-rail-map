# jp-rail-map

指定した範囲の線路をSVGやGeoJSONで取り出せます。施設の案内図に目印を加えたり、地図に特定の路線だけを重ねたりできます。

案内図に山手線を描き、東京駅の目印がSVGに含まれるか調べます。

[デモ](../docs/index.html) を保存してブラウザで開くと、インストールせずに操作を確認できます。

空のフォルダに [main.ts](main.ts) をコピーし、Node.js 24で次のコマンドを実行します。`/path/to/` は [日本語ガイド](../README.ja.md) の手順で作ったtgzファイルの保存先に置き換えてください。

```sh
npm init -y
npm pkg set type=module
npm install /path/to/jp-rail-map-0.1.0.tgz /path/to/takumi_dev-jp-rail-data-0.1.0.tgz
node main.ts
```

## English

Export Japanese railway lines within a bounding box as SVG or GeoJSON for a location guide or map overlay.

Draw the Yamanote Line and check that the SVG includes a Tokyo Station marker.

Copy [main.ts](main.ts) into an empty folder and run the commands above with Node.js 24. Replace `/path/to/` with the directory containing the package built in the [installation guide](../README.md).
