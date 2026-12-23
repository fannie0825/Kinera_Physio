# Kinera Physiotherapy & Sports Rehab Exercise Database
# Kinera 物理治療及運動復康處方資料庫

> **Version**: `3.1.0` · **Updated**: `2026-12-23` · **4 Specialties** · **24 Protocols** · **92 Bilingual Exercises** · **92 Articulated Poses**

Auto-generated from [`database/exercise_database.json`](./exercise_database.json) and [`database/pose_library.json`](./pose_library.json) via `npm run sync:db`.

---

## 1. Dosage & Pain Guidelines

- **Pain Monitoring (痛楚指標)**: Keep discomfort within VAS 0–5/10 during exercise; reduce speed, reps, or rest longer if pain exceeds 5/10 or provokes new symptoms.  
  運動期間痛楚應維持於 VAS 0–5 分（輕微至可接受不適）；若超過 5 分或引發新疼痛，應減慢速度、減少次數或增加組間休息。
- **Stretching (伸展原則)**: Stretching: build gradually from short holds up to 20–30 seconds × 2–3 sets, 2–3 times daily.  
  伸展運動：先短暫維持數秒適應，逐步延長至每下維持 20–30 秒，重複 2–3 組，每日 2–3 次。
- **Strengthening (肌力漸進)**: Strengthening: 8–15 controlled reps × 2–3 sets; progress repetitions or load every few days as tolerated.  
  肌力與肌腱負荷：每組 8–15 次，做 2–3 組，按耐受度每數天漸進增加次數或阻力。
- **Early 24–48h Mobility (急性期早期活動)**: First 24–48h early stage: maintain gentle movement within pain limits for 10–20 seconds every waking hour.  
  急性期首 24–48 小時：在痛楚容許下保持日常活動，清醒時每小時輕柔活動 10–20 秒。

---

## 2. Clinical & Sports Protocols (24)

| Code | Protocol (香港繁體中文 / English) | Specialty | Region | Exercises Included |
| :--- | :--- | :--- | :--- | :--- |
| `KP-01` | **頸椎退化及頸痛方案**<br>Cervical Spondylosis & Neck Pain | 骨科及痛症 (MSK & pain) | 頸部 / 胸椎 (Neck & upper back) | `CERV-01, CERV-03, CERV-02, CERV-05, SHLD-01` (5) |
| `KP-02` | **姿勢及上背伸展方案**<br>Posture & Upper Back Mobility | 骨科及痛症 (MSK & pain) | 頸部 / 胸椎 (Neck & upper back) | `CERV-01, CERV-06, CERV-04, SHLD-03` (4) |
| `KP-03` | **五十肩及肩關節活動方案**<br>Shoulder Mobility & Frozen Shoulder | 骨科及痛症 (MSK & pain) | 肩關節 (Shoulder) | `SHLD-04, SHLD-06, SHLD-02` (3) |
| `KP-04` | **肩峰下疼痛及旋轉肌強化**<br>Subacromial & Rotator Cuff Rehab | 骨科及痛症 (MSK & pain) | 肩關節 (Shoulder) | `SHLD-02, SHLD-01, SHLD-07, SHLD-03, SHLD-05` (5) |
| `KP-05` | **下背痛及坐骨神經活動方案**<br>Low Back Pain & Sciatica Mobility | 骨科及痛症 (MSK & pain) | 腰背 / 核心 / 呼吸 (Lumbar, core & breathing) | `LUMB-07, LUMB-08, LUMB-06, LUMB-09, LUMB-03, LUMB-05` (6) |
| `KP-06` | **腰椎核心穩定控制方案**<br>Lumbar Core Stability | 骨科及痛症 (MSK & pain) | 腰背 / 核心 / 呼吸 (Lumbar, core & breathing) | `LUMB-07, LUMB-01, LUMB-02, LUMB-04, HIP-01` (5) |
| `KP-07` | **外側髖痛及臀中肌強化方案**<br>Lateral Hip Pain & Glute Med Strength | 骨科及痛症 (MSK & pain) | 髖關節 / 腹股溝 / 後大腿 (Hip, groin & hamstring) | `HIP-01, HIP-05, ANKL-08, HIP-02` (4) |
| `KP-08` | **髖關節及大腿伸展強化方案**<br>Hip & Thigh Flexibility / Strength | 骨科及痛症 (MSK & pain) | 髖關節 / 腹股溝 / 後大腿 (Hip, groin & hamstring) | `HIP-03, HIP-07, HIP-06, HIP-01, HIP-04` (5) |
| `KP-09` | **膝關節退化及早期復康方案**<br>Knee Pain & Early Knee OA | 骨科及痛症 (MSK & pain) | 膝關節 / 大腿 (Knee & thigh) | `KNEE-01, KNEE-02, KNEE-03, KNEE-04` (4) |
| `KP-10` | **下肢功能肌力訓練方案**<br>Functional Knee & Quad Strength | 骨科及痛症 (MSK & pain) | 膝關節 / 大腿 (Knee & thigh) | `KNEE-05, KNEE-06, KNEE-07, KNEE-08, KNEE-09` (5) |
| `KP-11` | **小腿及足踝扭傷復康方案**<br>Calf & Ankle Rehab | 骨科及痛症 (MSK & pain) | 足踝 / 小腿 / 平衡 (Ankle, calf & balance) | `ANKL-01, ANKL-02, ANKL-04, ANKL-05, ANKL-06` (5) |
| `KP-12` | **足底筋膜炎及足部強化方案**<br>Foot Conditions & Plantar Heel | 骨科及痛症 (MSK & pain) | 足踝 / 小腿 / 平衡 (Ankle, calf & balance) | `ANKL-02, ANKL-03, ANKL-04, ANKL-05` (4) |
| `KP-13` | **長者防跌及平衡訓練方案**<br>Balance & Falls Prevention | 手部 / 神經 / 長者 (Hand, nerve & senior) | 足踝 / 小腿 / 平衡 (Ankle, calf & balance) | `ANKL-06, ANKL-07, ANKL-08, HIP-06, KNEE-05` (5) |
| `KP-14` | **網球肘、高爾夫球肘及手腕方案**<br>Tennis / Golfer's Elbow & Wrist | 骨科及痛症 (MSK & pain) | 手肘 / 手腕 / 手部 (Elbow, wrist & hand) | `ELBW-01, ELBW-02, ELBW-03, ELBW-04, ELBW-05, ELBW-06` (6) |
| `KP-15` | **手部肌腱及神經滑動方案**<br>Hand Tendon & Nerve Gliding | 手部 / 神經 / 長者 (Hand, nerve & senior) | 手肘 / 手腕 / 手部 (Elbow, wrist & hand) | `ELBW-07, ELBW-08, ELBW-09, ELBW-10, ELBW-11, ELBW-12, ELBW-13` (7) |
| `KP-16` | **長者呼吸及胸椎活動方案**<br>Senior Breathing & Thoracic Mobility | 手部 / 神經 / 長者 (Hand, nerve & senior) | 腰背 / 核心 / 呼吸 (Lumbar, core & breathing) | `LUMB-10, CERV-07, CERV-08, HIP-08, LUMB-11, ANKL-09` (6) |
| `KP-17` | **髖關節置換術後早期復康**<br>Early Post-Op Hip Replacement | 術後及關節復康 (Post-op & joint) | 髖關節 / 腹股溝 / 後大腿 (Hip, groin & hamstring) | `ANKL-01, KNEE-02, KNEE-01, KNEE-05, HIP-09, HIP-10` (6) |
| `KP-18` | **膝關節置換術後早期復康**<br>Early Post-Op Knee Replacement | 術後及關節復康 (Post-op & joint) | 膝關節 / 大腿 (Knee & thigh) | `ANKL-01, KNEE-02, KNEE-01, KNEE-03, KNEE-04, HIP-08, KNEE-10` (7) |
| `KP-19` | **過頭及投擲運動員肩部方案**<br>Overhead Athlete Shoulder | 運動物理治療 (Sports therapy) | 肩關節 (Shoulder) | `SHLD-08, SHLD-09, SHLD-10, SHLD-11, SHLD-12` (5) |
| `KP-20` | **運動員核心及抗旋轉控制**<br>Athletic Core & Anti-Rotation | 運動物理治療 (Sports therapy) | 腰背 / 核心 / 呼吸 (Lumbar, core & breathing) | `LUMB-02, LUMB-04, LUMB-12, LUMB-13, LUMB-14` (5) |
| `KP-21` | **腹股溝及內收肌重返運動**<br>Groin & Adductor Return-to-Play | 運動物理治療 (Sports therapy) | 髖關節 / 腹股溝 / 後大腿 (Hip, groin & hamstring) | `HIP-01, HIP-11, HIP-12, HIP-13` (4) |
| `KP-22` | **後大腿拉傷重返運動**<br>Hamstring Strain Return-to-Play | 運動物理治療 (Sports therapy) | 髖關節 / 腹股溝 / 後大腿 (Hip, groin & hamstring) | `HIP-14, HIP-15, HIP-16, HIP-17, KNEE-11` (5) |
| `KP-23` | **膝關節及十字韌帶重返運動**<br>Knee, Patellar Tendon & ACL Return-to-Play | 運動物理治療 (Sports therapy) | 膝關節 / 大腿 (Knee & thigh) | `KNEE-08, KNEE-12, KNEE-13, KNEE-14, KNEE-15` (5) |
| `KP-24` | **跟腱及足踝運動復康**<br>Achilles & Ankle Sports Rehab | 運動物理治療 (Sports therapy) | 足踝 / 小腿 / 平衡 (Ankle, calf & balance) | `ANKL-06, ANKL-10, ANKL-11, ANKL-12, ANKL-13` (5) |

---

## 3. Exercise Catalog by Body Region (92 Exercises)

### 頸部 / 胸椎 — Neck & upper back (8)

| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CERV-01` | 收下巴運動 (仰臥/坐姿) | Cervical Chin Tuck | 骨科及痛症 | 穩定及控制 / Stability & control | 3×10 / 5s · 每日 2 次 (2× / day) · 雙側 | `chin-tuck` |
| `CERV-02` | 頸部側屈伸展 (上斜方肌) | Lateral Neck Tilt Stretch | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `neck-tilt` |
| `CERV-03` | 頸椎左右轉動活動 | Cervical Rotation Mobility | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 5s · 每日 2 次 (2× / day) · 雙側 | `neck-rot` |
| `CERV-04` | 胸椎泡沫軸伸展 | Thoracic Roller Extension | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 3s · 每日 1 次 (1× / day) · 雙側 | `thoracic-roller` |
| `CERV-05` | 頸椎前屈低頭活動 | Cervical Flexion Mobility | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×8 / 2s · 每日 2 次 (2× / day) · 雙側 | `neck-flex` |
| `CERV-06` | 坐姿擴胸姿勢伸展 | Seated Posture Chest Stretch | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `chest-stretch` |
| `CERV-07` | 坐姿胸椎左右轉體 | Seated Thoracic Rotation | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×10 / 3s · 每日 2 次 (2× / day) · 左右交替 | `seated-thoracic-rot` |
| `CERV-08` | 側臥開書式胸椎旋轉 | Side-Lying Open-Book Rotation | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×8 / 4s · 每日 2 次 (2× / day) · 雙側 | `open-book` |

### 肩關節 — Shoulder (12)

| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SHLD-01` | 屈肘肩關節外旋 (彈力帶) | Shoulder External Rotation (90°) | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 2s · 每日 1 次 (1× / day) · 患側 | `band-er` |
| `SHLD-02` | 貼牆手臂上滑 | Shoulder Wall Slides | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 3×10 / 2s · 每日 2 次 (2× / day) · 雙側 | `wall-slide` |
| `SHLD-03` | 彈力帶肩胛後收划船 | Scapular Band Row | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 3s · 每日 1 次 (1× / day) · 雙側 | `scap-row` |
| `SHLD-04` | 鐘擺運動 (前後/左右/畫圈) | Pendulum Arm Swings & Circles | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×15 · 每日 3 次 (3× / day) · 患側 | `pendulum` |
| `SHLD-05` | 靠牆掌上壓 (前鋸肌穩定) | Wall Press-Up Plus | 骨科及痛症 | 穩定及控制 / Stability & control | 3×10 / 2s · 每日 1 次 (1× / day) · 雙側 | `wall-pushup` |
| `SHLD-06` | 仰臥輔助舉手過頭伸展 | Supine Overhead Shoulder Flexion | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 5s · 每日 2 次 (2× / day) · 患側 | `wand-flex` |
| `SHLD-07` | 側臥肩外旋肌力 (輕啞鈴) | Side-Lying External Rotation with Weight | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 2s · 每日 1 次 (1× / day) · 患側 | `side-lying-er` |
| `SHLD-08` | 側臥肩後關節囊伸展 | Side-Lying Posterior Shoulder Stretch | 運動物理治療 | 伸展及活動 / Mobility & stretch | 2×3 / 30s · 每日 1 次 (1× / day) · 患側 | `post-shld-stretch` |
| `SHLD-09` | 站姿 90/90 彈力帶外旋 | Standing 90/90 Band External Rotation | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×12 / 2s · 每週 3 次 (3× / week) · 患側 | `shoulder-90-er` |
| `SHLD-10` | 俯臥 Y-T 肩胛上提 | Prone Y-T Scapular Raise | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×10 / 3s · 每週 3 次 (3× / week) · 雙側 | `prone-yt` |
| `SHLD-11` | 仰臥前鋸肌上推 | Supine Serratus Punch | 運動物理治療 | 穩定及控制 / Stability & control | 3×12 / 2s · 每日 1 次 (1× / day) · 雙側 | `serratus-punch` |
| `SHLD-12` | 高平板交替拍肩 | High-Plank Shoulder Tap | 運動物理治療 | 穩定及控制 / Stability & control | 3×12 · 每週 3 次 (3× / week) · 左右交替 | `plank-shoulder-tap` |

### 手肘 / 手腕 / 手部 — Elbow, wrist & hand (13)

| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ELBW-01` | 手肘屈伸活動及二頭肌彎舉 | Elbow Bend / Biceps Curl | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×10 / 2s · 每日 1 次 (1× / day) · 患側 | `biceps-curl` |
| `ELBW-02` | 伸腕肌離心負重 (網球肘) | Eccentric Wrist Extension (Tennis Elbow) | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 4s · 每日 1 次 (1× / day) · 患側 | `wrist-ext-curl` |
| `ELBW-03` | 屈腕肌離心負重 (高爾夫球肘) | Eccentric Wrist Flexion (Golfer's Elbow) | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 4s · 每日 1 次 (1× / day) · 患側 | `wrist-flex-curl` |
| `ELBW-04` | 前臂伸腕肌群伸展 | Wrist Extensor Stretch | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 25s · 每日 2 次 (2× / day) · 雙側 | `wrist-ext-stretch` |
| `ELBW-05` | 前臂屈腕肌群伸展 | Wrist Flexor Stretch | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 25s · 每日 2 次 (2× / day) · 雙側 | `wrist-flex-stretch` |
| `ELBW-06` | 前臂掌心翻上翻下旋轉 | Forearm Pronation & Supination | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 2s · 每日 2 次 (2× / day) · 患側 | `forearm-rot` |
| `ELBW-07` | 手指肌腱滑動 (五式握拳) | Finger Tendon Glides | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×10 / 3s · 每日 3 次 (3× / day) · 患側 | `tendon-glide` |
| `ELBW-08` | 拇指逐一對指活動 | Thumb Opposition Taps | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×10 / 2s · 每日 3 次 (3× / day) · 患側 | `thumb-opposition` |
| `ELBW-09` | 虎口及拇指伸展 | Thumb Web-Space Stretch | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 患側 | `thumb-web-stretch` |
| `ELBW-10` | 十指緊扣掌心向外推伸展 | Interlocked Palms-Out Stretch | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `palms-out-stretch` |
| `ELBW-11` | 正中神經滑動 | Median Nerve Slider | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×10 · 每日 2 次 (2× / day) · 患側 | `median-nerve-glide` |
| `ELBW-12` | 尺神經滑動 | Ulnar Nerve Slider | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×10 · 每日 2 次 (2× / day) · 患側 | `ulnar-nerve-glide` |
| `ELBW-13` | 軟球握力訓練 | Soft Ball Grip Squeeze | 手部 / 神經 / 長者 | 肌力及離心 / Strength & eccentric | 3×10 / 5s · 每日 1 次 (1× / day) · 患側 | `grip-squeeze` |

### 腰背 / 核心 / 呼吸 — Lumbar, core & breathing (14)

| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `LUMB-01` | 鳥狗式對側手腳延伸 | Bird-Dog Core Hold | 骨科及痛症 | 穩定及控制 / Stability & control | 3×10 / 6s · 每日 1 次 (1× / day) · 左右交替 | `bird-dog` |
| `LUMB-02` | 仰臥死蟲式核心控制 | Dead Bug Core Control | 骨科及痛症 | 穩定及控制 / Stability & control | 2×8 / 3s · 每日 1 次 (1× / day) · 左右交替 | `dead-bug` |
| `LUMB-03` | 貓牛式背脊活動 (四點跪) | Cat-Cow Spinal Mobility | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 3s · 每日 2 次 (2× / day) · 雙側 | `cat-cow` |
| `LUMB-04` | 改良側平板核心支撐 | Modified Side Plank Hold | 骨科及痛症 | 穩定及控制 / Stability & control | 3×5 / 10s · 每日 1 次 (1× / day) · 雙側 | `side-plank` |
| `LUMB-05` | 俯臥撐起腰背伸展 | Prone Lumbar Press-Up | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 3s · 每日 3 次 (3× / day) · 雙側 | `prone-pressup` |
| `LUMB-06` | 仰臥單膝抱胸拉腰 | Single Knee-to-Chest Stretch | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `knee-to-chest` |
| `LUMB-07` | 仰臥盆骨前後傾運動 | Supine Pelvic Tilt | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 2s · 每日 2 次 (2× / day) · 雙側 | `pelvic-tilt` |
| `LUMB-08` | 仰臥左右擺膝鬆腰 | Lumbar Knee Rolls | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 3s · 每日 2 次 (2× / day) · 雙側 | `knee-rolls` |
| `LUMB-09` | 仰臥雙膝抱胸伸展 | Double Knee-to-Chest Hug | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `double-knee-hug` |
| `LUMB-10` | 仰臥腹式呼吸 | Supine Diaphragmatic Breathing | 手部 / 神經 / 長者 | 穩定及控制 / Stability & control | 2×10 / 4s · 每日 3 次 (3× / day) · 雙側 | `diaphragm-breath` |
| `LUMB-11` | 坐姿坐骨神經滑動 | Seated Sciatic Nerve Slider | 手部 / 神經 / 長者 | 伸展及活動 / Mobility & stretch | 2×10 · 每日 2 次 (2× / day) · 患側 | `sciatic-slump-glide` |
| `LUMB-12` | 半跪姿抗旋轉推壓 | Half-Kneeling Anti-Rotation Press | 運動物理治療 | 穩定及控制 / Stability & control | 3×10 / 3s · 每週 3 次 (3× / week) · 雙側 | `antirot-press` |
| `LUMB-13` | 中立脊柱捲腹 | Neutral-Spine Curl-Up | 運動物理治療 | 穩定及控制 / Stability & control | 3×8 / 8s · 每日 1 次 (1× / day) · 雙側 | `curl-up` |
| `LUMB-14` | 四點跪提膝熊爬靜止 | Quadruped Bear-Plank Hover | 運動物理治療 | 穩定及控制 / Stability & control | 3×6 / 15s · 每週 3 次 (3× / week) · 雙側 | `bear-crawl-hold` |

### 髖關節 / 腹股溝 / 後大腿 — Hip, groin & hamstring (17)

| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `HIP-01` | 仰臥雙腿臀橋運動 | Supine Glute Bridging | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 4s · 每日 1 次 (1× / day) · 雙側 | `glute-bridge` |
| `HIP-02` | 側臥屈膝蚌式開合 | Side-Lying Clamshell | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×15 / 2s · 每日 1 次 (1× / day) · 雙側 | `clamshell` |
| `HIP-03` | 單膝跪髖屈肌伸展 | Half-Kneeling Hip Flexor Stretch | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 30s · 每日 2 次 (2× / day) · 雙側 | `hip-flexor` |
| `HIP-04` | 單腳羅馬尼亞硬拉 | Single-Leg RDL Hinge | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×8 / 3s · 每週 3 次 (3× / week) · 雙側 | `standing-rdl` |
| `HIP-05` | 側臥枕頭直腿側抬 | Side-Lying Leg Lift with Pillow | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 3s · 每日 1 次 (1× / day) · 雙側 | `side-leg-lift` |
| `HIP-06` | 扶椅站立側踢腿外展 | Standing Sideways Leg Lift | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×10 / 2s · 每週 3 次 (3× / week) · 雙側 | `standing-abd` |
| `HIP-07` | 仰臥抱膝後大腿伸展 | Supine Hamstring Stretch | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `hamstring-stretch` |
| `HIP-08` | 坐姿交替提膝踏步 | Seated Alternating Knee March | 手部 / 神經 / 長者 | 肌力及離心 / Strength & eccentric | 2×12 · 每日 2 次 (2× / day) · 左右交替 | `seated-march` |
| `HIP-09` | 仰臥直腿向外滑動 | Supine Hip Abduction Slide | 術後及關節復康 | 肌力及離心 / Strength & eccentric | 2×10 / 2s · 每日 3 次 (3× / day) · 患側 | `supine-hip-abd` |
| `HIP-10` | 扶牆站立後踢腿 | Standing Hip Extension | 術後及關節復康 | 肌力及離心 / Strength & eccentric | 2×10 / 2s · 每日 2 次 (2× / day) · 患側 | `standing-hip-ext` |
| `HIP-11` | 坐姿 90/90 髖關節轉換 | Seated 90/90 Hip Switch | 運動物理治療 | 伸展及活動 / Mobility & stretch | 2×8 / 3s · 每日 1 次 (1× / day) · 雙側 | `hip-90-90` |
| `HIP-12` | 墊高內收肌側平板 | Elevated Adductor Side-Plank Lift | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×8 / 3s · 每週 3 次 (3× / week) · 雙側 | `adductor-plank` |
| `HIP-13` | 側臥下側腿內收上提 | Side-Lying Bottom-Leg Adduction | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×12 / 3s · 每日 1 次 (1× / day) · 雙側 | `side-adductor-lift` |
| `HIP-14` | 仰臥 90° 主動伸膝 | Supine 90° Active Knee Extension | 運動物理治療 | 伸展及活動 / Mobility & stretch | 3×12 / 2s · 每日 2 次 (2× / day) · 患側 | `ham-extender` |
| `HIP-15` | 單腳前傾俯衝髖鉸鏈 | Single-Leg Forward Dive Hinge | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×6 / 2s · 隔日 1 次 (Alt days) · 患側 | `ham-diver` |
| `HIP-16` | 分腿後滑離心控制 | Split-Stance Backward Eccentric Glide | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×4 · 每週 3 次 (3× / week) · 患側 | `ham-glider` |
| `HIP-17` | 跪姿後大腿離心前傾 | Kneeling Eccentric Hamstring Lower | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×5 · 每週 3 次 (3× / week) · 雙側 | `ecc-ham-lower` |

### 膝關節 / 大腿 — Knee & thigh (15)

| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `KNEE-01` | 仰臥屈膝滑腳踭活動 | Lying Knee Bend (Heel Slide) | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×10 / 2s · 每日 2 次 (2× / day) · 患側 | `heel-slide` |
| `KNEE-02` | 捲毛巾壓膝股四頭肌等長收縮 | Static Quad & Inner-Range Lift | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×10 / 10s · 每日 2 次 (2× / day) · 患側 | `static-quad` |
| `KNEE-03` | 仰臥直腿抬高訓練 | Lying Straight Leg Raise | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×10 / 5s · 每日 2 次 (2× / day) · 患側 | `supine-slr` |
| `KNEE-04` | 坐姿伸直膝蓋訓練 | Seated Knee Extension | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×12 / 5s · 每日 2 次 (2× / day) · 患側 | `seated-knee-ext` |
| `KNEE-05` | 無扶手坐站起身訓練 | Chair Sit-to-Stand | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×8 · 每週 3 次 (3× / week) · 雙側 | `sit-to-stand` |
| `KNEE-06` | 扶椅微蹲膝蓋對準訓練 | Supported Mini-Squats | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×10 / 2s · 每週 3 次 (3× / week) · 雙側 | `mini-squat` |
| `KNEE-07` | 梯級控制落級訓練 | Controlled Lateral Step-Down | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×10 / 3s · 每日 1 次 (1× / day) · 雙側 | `step-down` |
| `KNEE-08` | 前後分腿蹲訓練 | Forward Split Squat | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×10 / 2s · 每週 3 次 (3× / week) · 雙側 | `split-squat` |
| `KNEE-09` | 靠牆無影凳等長訓練 | Wall Sit Isometric Hold | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×4 / 30s · 每日 1 次 (1× / day) · 雙側 | `wall-sit` |
| `KNEE-10` | 俯臥垂腿伸直膝蓋 | Prone Knee Extension Hang | 術後及關節復康 | 伸展及活動 / Mobility & stretch | 2×3 / 60s · 每日 3 次 (3× / day) · 患側 | `prone-knee-hang` |
| `KNEE-11` | 高抬膝 A 字跳步 | High-Knee A-Skip Drill | 運動物理治療 | 平衡及爆發 / Balance & plyometric | 3×16 · 每週 3 次 (3× / week) · 左右交替 | `a-skip` |
| `KNEE-12` | 微蹲彈力圈側步 | Mini-Squat Lateral Band Walk | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×12 · 每週 3 次 (3× / week) · 雙側 | `lateral-band-walk` |
| `KNEE-13` | 綁帶直脛蹲姿等長 | Strap-Supported Vertical-Shin Squat Hold | 運動物理治療 | 肌力及離心 / Strength & eccentric | 4×5 / 45s · 每日 1 次 (1× / day) · 雙側 | `strap-squat` |
| `KNEE-14` | 落箱著地緩衝控制 | Step Drop-Landing Control | 運動物理治療 | 平衡及爆發 / Balance & plyometric | 3×8 / 2s · 每週 3 次 (3× / week) · 雙側 | `drop-landing` |
| `KNEE-15` | 單腳前跳穩定落地 | Single-Leg Forward Hop & Stick | 運動物理治療 | 平衡及爆發 / Balance & plyometric | 3×6 / 2s · 每週 3 次 (3× / week) · 患側 | `sl-hop-stick` |

### 足踝 / 小腿 / 平衡 — Ankle, calf & balance (13)

| Code | 香港繁體中文 | English | Specialty | Goal | Default Amount | Pose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ANKL-01` | 坐姿足踝上下泵動活動 | Ankle Pumps (Dorsi / Plantar) | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×15 / 2s · 每日 3 次 (3× / day) · 患側 | `ankle-pump` |
| `ANKL-02` | 直膝靠牆腓腸肌伸展 | Wall Calf Stretch (Gastrocnemius) | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 30s · 每日 2 次 (2× / day) · 雙側 | `wall-calf-stretch` |
| `ANKL-03` | 屈膝靠牆比目魚肌伸展 | Bent-Knee Calf Stretch (Soleus) | 骨科及痛症 | 伸展及活動 / Mobility & stretch | 2×3 / 30s · 每日 2 次 (2× / day) · 雙側 | `bent-calf-stretch` |
| `ANKL-04` | 坐姿踮腳尖強化 | Seated Heel Raise | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×15 / 2s · 每日 2 次 (2× / day) · 雙側 | `seated-heel-raise` |
| `ANKL-05` | 扶牆雙腳／單腳踮腳尖 | Standing Double/Single Calf Raise | 骨科及痛症 | 肌力及離心 / Strength & eccentric | 3×15 / 2s · 每日 1 次 (1× / day) · 雙側 | `calf-raise` |
| `ANKL-06` | 單腳站立平衡訓練 | Single-Leg Balance Stand | 骨科及痛症 | 平衡及爆發 / Balance & plyometric | 3×3 / 10s · 每日 2 次 (2× / day) · 雙側 | `sl-balance` |
| `ANKL-07` | 腳踭貼腳尖直線步行 | Heel-to-Toe Tandem Walk | 手部 / 神經 / 長者 | 平衡及爆發 / Balance & plyometric | 3×10 · 每日 1 次 (1× / day) · 雙側 | `tandem-walk` |
| `ANKL-08` | 穩步登級及盆骨控制 | Step-Up Stability Control | 骨科及痛症 | 平衡及爆發 / Balance & plyometric | 3×10 / 2s · 每日 1 次 (1× / day) · 患側 | `step-up` |
| `ANKL-09` | 坐姿腳趾抓毛巾 | Seated Towel Toe Scrunches | 手部 / 神經 / 長者 | 肌力及離心 / Strength & eccentric | 3×10 / 2s · 每日 1 次 (1× / day) · 雙側 | `towel-scrunch` |
| `ANKL-10` | 梯級單腳離心降腳踭 | Step Single-Leg Eccentric Heel Drop | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×15 / 3s · 每日 2 次 (2× / day) · 患側 | `eccentric-heel-drop` |
| `ANKL-11` | 單腳三方向伸腳平衡 | Single-Leg 3-Direction Reach Balance | 運動物理治療 | 平衡及爆發 / Balance & plyometric | 3×6 · 每週 3 次 (3× / week) · 患側 | `three-dir-balance` |
| `ANKL-12` | 足踝反應彈跳 | Reactive Ankle Pogo Hops | 運動物理治療 | 平衡及爆發 / Balance & plyometric | 3×15 · 每週 3 次 (3× / week) · 雙側 | `ankle-pogo` |
| `ANKL-13` | 坐姿彈力帶足踝外翻 | Seated Banded Ankle Eversion | 運動物理治療 | 肌力及離心 / Strength & eccentric | 3×15 / 2s · 每日 1 次 (1× / day) · 患側 | `ankle-band-eversion` |

---

## 4. Extending & Customising the Database

1. **Repository workflow**: Edit [`database/exercise_database.json`](./exercise_database.json) (or add new vector mannequin frames to [`database/pose_library.json`](./pose_library.json)), then run:
   ```bash
   npm run sync:db
   ```
   This validates all foreign keys and pose bounds, updates [`public/exercise_database.json`](../public/exercise_database.json), regenerates this Markdown reference, and embeds the updated JSON directly into [`kinera_exercise_sheet_standalone.html`](../kinera_exercise_sheet_standalone.html) and [`public/kinera_exercise_sheet_standalone.html`](../public/kinera_exercise_sheet_standalone.html).
2. **No-build standalone HTML workflow**: Open [`kinera_exercise_sheet_standalone.html`](../kinera_exercise_sheet_standalone.html) offline via `file://`, click **`載入 JSON / Load JSON`** to import your customised `.json` file, then click **`離線 HTML / Offline HTML`** to save a new self-contained copy with your database baked in.
