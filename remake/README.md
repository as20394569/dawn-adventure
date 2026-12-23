# 曙光冒險 重製版（第一章・第一段）
- 主角以外的圖全部用程式畫（`paint.js` 平面像素繪圖、`people.js` 人物、`mons.js` 魔物），`node bake.js` 產生 `out/`。
- `maps.js` 地圖、`story.js` 劇情和遇敵、`battle.js` 站位回合制、`field.js` 地圖和選單、`core.js` 畫面・音效・對話。
- `node test.js`：截圖、自動打 11 種戰鬥、檢查地圖走得到。
- 玩家決定：回合制、點選單（不要劃螢幕）；左中右三路、先看魔物要打哪一路；畫風貼近原本；一格一格走；從第一章重做。
- 玩家：「我還是喜歡回合制 但希望能做出更有動態感的動作」→ 衝刺・跳劈・迴旋・居合、魔物撲擊和被打飛、鏡頭拉近、打中停格、殘影、×2 速度鈕。
- `node film.js [招] [間隔]` 把每一招截成連續圖檢查動作。
- 主角＝3D 模型（玩家確認過「非常好」）：`model/boy_src.png`、`girl_src.png` 是玩家的三視圖，`python3 model/build.py` 切成「橢圓切片網格＋原圖貼圖」→ `boy.png`、`girl.png`、`model.js`。正、側、背面看＝原圖，斜角是推算的，遊戲只用正側背。
- `model/rig3d.js`：骨架、WebGL、動作（`ACT` 平常、`PZ` 關鍵姿勢、`SEQ` 戰鬥連續動作、`trail` 刀光）。`model/index.html` 是檢視頁。加新動作：在 PZ 加姿勢、SEQ 排時間。
- `hero3d.js`：遊戲用的接口（`POSE.at(動作, 幀)`、`doll()`）；裝備：木劍、鐵劍、皮甲會顯示在身上。
