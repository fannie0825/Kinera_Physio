# Kinera × NHS MSK Physiotherapy Exercise Protocol Database
# Kinera × NHS 肌肉骨骼物理治療運動處方資料庫

> **Version**: `2.1.0` · **Updated**: `2026-12-07` · **15 Official NHS Sources** · **14 Clinical Protocols** · **52 Bilingual Exercises** · **52 Articulated Poses**

Auto-generated from [`database/nhs_exercise_database.json`](./nhs_exercise_database.json) and [`database/nhs_pose_library.json`](./nhs_pose_library.json) via `npm run sync:db`.

---

## 1. NHS Musculoskeletal Dosage & Pain Guidelines

- **Pain Monitoring (痛楚指標)**: Keep discomfort within VAS 0–5/10 during exercise; reduce speed, reps, or rest longer if pain exceeds 5/10 or provokes new symptoms.  
  運動期間痛楚應維持於 VAS 0–5 分（輕微至可接受不適）；若超過 5 分或引發新疼痛，應減慢速度、減少次數或增加組間休息。
- **Stretching (伸展原則)**: Stretching: build gradually from short holds up to 20–30 seconds × 2–3 sets, 2–3 times daily.  
  伸展運動：先短暫維持數秒適應，逐步延長至每下維持 20–30 秒，重複 2–3 組，每日 2–3 次。
- **Strengthening (肌力漸進)**: Strengthening: 8–15 controlled reps × 2–3 sets; progress repetitions or load every few days as tolerated.  
  肌力與肌腱負荷：每組 8–15 次，做 2–3 組，按耐受度每數天漸進增加次數或阻力。
- **Early 24–48h Mobility (急性期早期活動)**: First 24–48h early stage: maintain gentle movement within pain limits for 10–20 seconds every waking hour.  
  急性期首 24–48 小時：在痛楚容許下保持日常活動，清醒時每小時輕柔活動 10–20 秒。

---

## 2. Official NHS Exercise Protocols (14)

| Code | Protocol (香港繁體中文 / English) | Region | Exercises Included | Official NHS Reference |
| :--- | :--- | :--- | :--- | :--- |
| `NHS-P01` | **頸椎退化及頸痛方案**<br>NHS Cervical Spondylosis & Neck Pain | 頸部 / 胸椎 (Neck & Upper Back) | `CERV-01, CERV-03, CERV-02, CERV-05, SHLD-01` (5) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-cervical-spondylosis) |
| `NHS-P02` | **姿勢及上背伸展方案**<br>NHS Posture & Upper Back Mobility | 頸部 / 胸椎 (Neck & Upper Back) | `CERV-01, CERV-06, CERV-04, SHLD-03` (4) | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/flexibility-exercises/) |
| `NHS-P03` | **五十肩及肩關節活動方案**<br>NHS Shoulder Mobility & Frozen Shoulder | 肩關節 (Shoulder) | `SHLD-04, SHLD-06, SHLD-02` (3) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/) |
| `NHS-P04` | **肩峰下疼痛及旋轉肌強化**<br>NHS Subacromial & Rotator Cuff Rehab | 肩關節 (Shoulder) | `SHLD-02, SHLD-01, SHLD-07, SHLD-03, SHLD-05` (5) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/) |
| `NHS-P05` | **下背痛及坐骨神經活動方案**<br>NHS Low Back Pain & Sciatica Mobility | 腰背部 / 核心 (Lumbar & Core) | `LUMB-07, LUMB-08, LUMB-06, LUMB-09, LUMB-03, LUMB-05` (6) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `NHS-P06` | **腰椎核心穩定控制方案**<br>NHS Lumbar Core Stability | 腰背部 / 核心 (Lumbar & Core) | `LUMB-07, LUMB-01, LUMB-02, LUMB-04, HIP-01` (5) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `NHS-P07` | **大轉子疼痛綜合症 (GTPS) 及外側髖痛**<br>NHS Lateral Hip Pain (GTPS) | 髖關節 (Hip) | `HIP-01, HIP-05, ANKL-08, HIP-02` (4) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-greater-trochanteric-pain-syndrome/) |
| `NHS-P08` | **髖關節及大腿伸展強化方案**<br>NHS Hip & Thigh Flexibility / Strength | 髖關節 (Hip) | `HIP-03, HIP-07, HIP-06, HIP-01, HIP-04` (5) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-thigh-problems/) |
| `NHS-P09` | **膝關節退化及早期復康方案**<br>NHS Knee Pain & Early Knee OA | 膝關節 (Knee) | `KNEE-01, KNEE-02, KNEE-03, KNEE-04` (4) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems/) |
| `NHS-P10` | **下肢功能肌力訓練方案**<br>NHS Functional Knee & Quad Strength | 膝關節 (Knee) | `KNEE-05, KNEE-06, KNEE-07, KNEE-08, KNEE-09` (5) | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/strength-exercises/) |
| `NHS-P11` | **小腿及足踝扭傷復康方案**<br>NHS Calf & Ankle Rehab | 足踝及小腿 (Ankle & Foot) | `ANKL-01, ANKL-02, ANKL-04, ANKL-05, ANKL-06` (5) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-calf-and-ankle-problems/) |
| `NHS-P12` | **足底筋膜炎及足部強化方案**<br>NHS Foot Conditions & Plantar Heel | 足踝及小腿 (Ankle & Foot) | `ANKL-02, ANKL-03, ANKL-04, ANKL-05` (4) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-foot-conditions) |
| `NHS-P13` | **長者防跌及平衡訓練方案**<br>NHS Balance & Falls Prevention | 足踝及小腿 (Ankle & Foot) | `ANKL-06, ANKL-07, ANKL-08, HIP-06, KNEE-05` (5) | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/balance-exercises/) |
| `NHS-P14` | **網球肘、高爾夫球肘及手腕方案**<br>NHS Tennis / Golfer's Elbow & Wrist | 手肘及手腕 (Elbow & Wrist) | `ELBW-01, ELBW-02, ELBW-03, ELBW-04, ELBW-05, ELBW-06` (6) | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-elbow-problems/) |

---

## 3. Exercise Catalog by Body Region (52 Exercises)

### 頸部 / 胸椎 — Neck & Upper Back (6)

| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CERV-01` | 收下巴運動 (仰臥/坐姿) | Cervical Chin Tuck | 穩定控制 / Stability | 3×10 / 5s · 每日 2 次 (2× / day) · 雙側 | `chin-tuck` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-cervical-spondylosis) |
| `CERV-02` | 頸部側屈伸展 (上斜方肌) | Lateral Neck Tilt Stretch | 伸展及活動 / Mobility / Stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `neck-tilt` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-cervical-spondylosis) |
| `CERV-03` | 頸椎左右轉動活動 | Cervical Rotation Mobility | 伸展及活動 / Mobility / Stretch | 2×10 / 5s · 每日 2 次 (2× / day) · 雙側 | `neck-rot` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-cervical-spondylosis) |
| `CERV-04` | 胸椎泡沫軸伸展 | Thoracic Roller Extension | 伸展及活動 / Mobility / Stretch | 2×10 / 3s · 每日 1 次 (1× / day) · 雙側 | `thoracic-roller` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/flexibility-exercises/) |
| `CERV-05` | 頸椎前屈低頭活動 | Cervical Flexion Mobility | 伸展及活動 / Mobility / Stretch | 2×8 / 2s · 每日 2 次 (2× / day) · 雙側 | `neck-flex` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-cervical-spondylosis) |
| `CERV-06` | 坐姿擴胸姿勢伸展 | Seated Posture Chest Stretch | 伸展及活動 / Mobility / Stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `chest-stretch` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/flexibility-exercises/) |

### 肩關節 — Shoulder (7)

| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SHLD-01` | 屈肘肩關節外旋 (彈力帶) | Shoulder External Rotation (90°) | 肌力訓練 / Strength | 3×12 / 2s · 每日 1 次 (1× / day) · 患側 | `band-er` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-cervical-spondylosis) |
| `SHLD-02` | 貼牆手臂上滑 | Shoulder Wall Slides | 伸展及活動 / Mobility / Stretch | 3×10 / 2s · 每日 2 次 (2× / day) · 雙側 | `wall-slide` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/) |
| `SHLD-03` | 彈力帶肩胛後收划船 | Scapular Band Row | 肌力訓練 / Strength | 3×12 / 3s · 每日 1 次 (1× / day) · 雙側 | `scap-row` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/) |
| `SHLD-04` | 鐘擺運動 (前後/左右/畫圈) | Pendulum Arm Swings & Circles | 伸展及活動 / Mobility / Stretch | 2×15 · 每日 3 次 (3× / day) · 患側 | `pendulum` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/) |
| `SHLD-05` | 靠牆掌上壓 (前鋸肌穩定) | Wall Press-Up Plus | 穩定控制 / Stability | 3×10 / 2s · 每日 1 次 (1× / day) · 雙側 | `wall-pushup` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/strength-exercises/) |
| `SHLD-06` | 仰臥輔助舉手過頭伸展 | Supine Overhead Shoulder Flexion | 伸展及活動 / Mobility / Stretch | 2×10 / 5s · 每日 2 次 (2× / day) · 患側 | `wand-flex` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/) |
| `SHLD-07` | 側臥肩外旋肌力 (輕啞鈴) | Side-Lying External Rotation w/ Weight | 肌力訓練 / Strength | 3×12 / 2s · 每日 1 次 (1× / day) · 患側 | `side-lying-er` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/) |

### 腰背部 / 核心 — Lumbar & Core (9)

| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `LUMB-01` | 鳥狗式對側手腳延伸 | Bird-Dog Core Hold | 穩定控制 / Stability | 3×10 / 6s · 每日 1 次 (1× / day) · 左右交替 | `bird-dog` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-02` | 仰臥死蟲式核心控制 | Dead Bug Core Control | 穩定控制 / Stability | 2×8 / 3s · 每日 1 次 (1× / day) · 左右交替 | `dead-bug` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-03` | 貓牛式背脊活動 (四點跪) | Cat-Cow Spinal Mobility | 伸展及活動 / Mobility / Stretch | 2×10 / 3s · 每日 2 次 (2× / day) · 雙側 | `cat-cow` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-04` | 改良側平板核心支撐 | Modified Side Plank Hold | 穩定控制 / Stability | 3×5 / 10s · 每日 1 次 (1× / day) · 雙側 | `side-plank` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-05` | 俯臥撐腰伸展 (McKenzie) | Prone Press-Up Extension | 伸展及活動 / Mobility / Stretch | 2×10 / 3s · 每日 3 次 (3× / day) · 雙側 | `prone-pressup` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-06` | 仰臥單膝抱胸拉腰 | Single Knee-to-Chest Stretch | 伸展及活動 / Mobility / Stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `knee-to-chest` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-07` | 仰臥骨盆前後傾運動 | Supine Pelvic Tilt | 伸展及活動 / Mobility / Stretch | 2×10 / 2s · 每日 2 次 (2× / day) · 雙側 | `pelvic-tilt` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-08` | 仰臥左右擺膝鬆腰 | Lumbar Knee Rolls | 伸展及活動 / Mobility / Stretch | 2×10 / 3s · 每日 2 次 (2× / day) · 雙側 | `knee-rolls` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |
| `LUMB-09` | 仰臥雙膝抱胸伸展 | Double Knee-to-Chest Hug | 伸展及活動 / Mobility / Stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `double-knee-hug` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/) |

### 髖關節 — Hip (7)

| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `HIP-01` | 仰臥雙腿臀橋運動 | Supine Glute Bridging | 肌力訓練 / Strength | 3×12 / 4s · 每日 1 次 (1× / day) · 雙側 | `glute-bridge` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-greater-trochanteric-pain-syndrome/) |
| `HIP-02` | 側臥屈膝蚌式開合 | Side-Lying Clamshell | 肌力訓練 / Strength | 3×15 / 2s · 每日 1 次 (1× / day) · 雙側 | `clamshell` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-greater-trochanteric-pain-syndrome/) |
| `HIP-03` | 單膝跪髖屈肌伸展 | Half-Kneeling Hip Flexor Stretch | 伸展及活動 / Mobility / Stretch | 2×3 / 30s · 每日 2 次 (2× / day) · 雙側 | `hip-flexor` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-thigh-problems/) |
| `HIP-04` | 單腳羅馬尼亞硬舉 | Single-Leg RDL Hinge | 肌力訓練 / Strength | 3×8 / 3s · 每週 3 次 (3× / week) · 雙側 | `standing-rdl` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-thigh-problems/) |
| `HIP-05` | 側臥枕頭直腿側抬 (GTPS) | Side-Lying Leg Lift w/ Pillow | 肌力訓練 / Strength | 3×12 / 3s · 每日 1 次 (1× / day) · 雙側 | `side-leg-lift` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-greater-trochanteric-pain-syndrome/) |
| `HIP-06` | 扶椅站立側踢腿外展 | Standing Sideways Leg Lift | 肌力訓練 / Strength | 3×10 / 2s · 每週 3 次 (3× / week) · 雙側 | `standing-abd` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/strength-exercises/) |
| `HIP-07` | 仰臥抱膝後拉膕繩肌伸展 | Supine Hamstring Stretch | 伸展及活動 / Mobility / Stretch | 2×3 / 20s · 每日 2 次 (2× / day) · 雙側 | `hamstring-stretch` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-thigh-problems/) |

### 膝關節 — Knee (9)

| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `KNEE-01` | 仰臥屈膝滑腳跟活動 | Lying Knee Bend (Heel Slide) | 伸展及活動 / Mobility / Stretch | 2×10 / 2s · 每日 2 次 (2× / day) · 患側 | `heel-slide` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems/) |
| `KNEE-02` | 捲毛巾壓膝股四頭肌等長收縮 | Static Quad & Inner-Range Lift | 肌力訓練 / Strength | 3×10 / 10s · 每日 2 次 (2× / day) · 患側 | `static-quad` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems/) |
| `KNEE-03` | 仰臥直腿抬高訓練 | Lying Straight Leg Raise | 肌力訓練 / Strength | 3×10 / 5s · 每日 2 次 (2× / day) · 患側 | `supine-slr` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems/) |
| `KNEE-04` | 坐姿伸直膝蓋訓練 | Seated Knee Extension | 肌力訓練 / Strength | 3×12 / 5s · 每日 2 次 (2× / day) · 患側 | `seated-knee-ext` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems/) |
| `KNEE-05` | 無扶手坐站起身訓練 | Chair Sit-to-Stand | 肌力訓練 / Strength | 3×8 · 每週 3 次 (3× / week) · 雙側 | `sit-to-stand` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/strength-exercises/) |
| `KNEE-06` | 扶椅微蹲膝蓋對準訓練 | Supported Mini-Squats | 肌力訓練 / Strength | 3×10 / 2s · 每週 3 次 (3× / week) · 雙側 | `mini-squat` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/strength-exercises/) |
| `KNEE-07` | 梯級控制落級訓練 | Controlled Lateral Step-Down | 肌力訓練 / Strength | 3×10 / 3s · 每日 1 次 (1× / day) · 雙側 | `step-down` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-greater-trochanteric-pain-syndrome/) |
| `KNEE-08` | 前後分腿蹲訓練 | Forward Split Squat | 肌力訓練 / Strength | 3×10 / 2s · 每週 3 次 (3× / week) · 雙側 | `split-squat` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/strength-exercises/) |
| `KNEE-09` | 靠牆無影凳等長訓練 | Wall Sit Isometric Hold | 肌力訓練 / Strength | 3×4 / 30s · 每日 1 次 (1× / day) · 雙側 | `wall-sit` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems/) |

### 足踝及小腿 — Ankle & Foot (8)

| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ANKL-01` | 坐姿足踝上下泵動活動 | Ankle Pumps (Dorsi / Plantar) | 伸展及活動 / Mobility / Stretch | 2×15 / 2s · 每日 3 次 (3× / day) · 患側 | `ankle-pump` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-calf-and-ankle-problems/) |
| `ANKL-02` | 直膝靠牆腓腸肌伸展 | Wall Calf Stretch (Gastrocnemius) | 伸展及活動 / Mobility / Stretch | 2×3 / 30s · 每日 2 次 (2× / day) · 雙側 | `wall-calf-stretch` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-foot-conditions) |
| `ANKL-03` | 屈膝靠牆比目魚肌伸展 | Bent-Knee Calf Stretch (Soleus) | 伸展及活動 / Mobility / Stretch | 2×3 / 30s · 每日 2 次 (2× / day) · 雙側 | `bent-calf-stretch` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-foot-conditions) |
| `ANKL-04` | 坐姿踮腳提踵訓練 | Seated Heel Raise | 肌力訓練 / Strength | 3×15 / 2s · 每日 2 次 (2× / day) · 雙側 | `seated-heel-raise` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-foot-conditions) |
| `ANKL-05` | 扶牆雙腳/單腳提踵 | Standing Double/Single Calf Raise | 肌力訓練 / Strength | 3×15 / 2s · 每日 1 次 (1× / day) · 雙側 | `calf-raise` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-calf-and-ankle-problems/) |
| `ANKL-06` | 單腳站立平衡訓練 | Single-Leg Balance Stand | 平衡訓練 / Balance | 3×3 / 10s · 每日 2 次 (2× / day) · 雙側 | `sl-balance` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/balance-exercises/) |
| `ANKL-07` | 腳跟貼腳尖直線步行 | Heel-to-Toe Tandem Walk | 平衡訓練 / Balance | 3×10 · 每日 1 次 (1× / day) · 雙側 | `tandem-walk` | [NHS.uk Live Well](https://www.nhs.uk/live-well/exercise/balance-exercises/) |
| `ANKL-08` | 穩步登級及盆骨控制 (GTPS) | Step-Up Stability Control | 平衡訓練 / Balance | 3×10 / 2s · 每日 1 次 (1× / day) · 患側 | `step-up` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-greater-trochanteric-pain-syndrome/) |

### 手肘及手腕 — Elbow & Wrist (6)

| Code | 香港繁體中文 | English | Goal | Default Amount | Pose | NHS Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ELBW-01` | 手肘屈伸活動及二頭肌彎舉 | Elbow Bend / Biceps Curl | 肌力訓練 / Strength | 3×10 / 2s · 每日 1 次 (1× / day) · 患側 | `biceps-curl` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-elbow-problems/) |
| `ELBW-02` | 伸腕肌離心負重 (網球肘) | Eccentric Wrist Extension (Tennis Elbow) | 肌力訓練 / Strength | 3×12 / 4s · 每日 1 次 (1× / day) · 患側 | `wrist-curl` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/tennis-elbow/) |
| `ELBW-03` | 屈腕肌離心負重 (高爾夫球肘) | Eccentric Wrist Flexion (Golfer's Elbow) | 肌力訓練 / Strength | 3×12 / 4s · 每日 1 次 (1× / day) · 患側 | `wrist-curl` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-golfers-elbow) |
| `ELBW-04` | 前臂伸腕肌群伸展 | Wrist Extensor Stretch | 伸展及活動 / Mobility / Stretch | 2×3 / 25s · 每日 2 次 (2× / day) · 雙側 | `wrist-stretch` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-elbow-problems/) |
| `ELBW-05` | 前臂屈腕肌群伸展 | Wrist Flexor Stretch | 伸展及活動 / Mobility / Stretch | 2×3 / 25s · 每日 2 次 (2× / day) · 雙側 | `wrist-stretch` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-golfers-elbow) |
| `ELBW-06` | 前臂掌心翻上翻下旋轉 | Forearm Pronation & Supination | 伸展及活動 / Mobility / Stretch | 2×10 / 2s · 每日 2 次 (2× / day) · 患側 | `forearm-rot` | [NHS inform](https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-osteoarthritis-of-the-hand/) |

---

## 4. Official NHS Reference Sources (15)

| ID | Organisation | Title (香港繁體中文 / English) | URL |
| :--- | :--- | :--- | :--- |
| `nhs-inform-neck` | NHS inform | NHS inform：頸椎退化及頸痛運動指南 / NHS inform: Exercises for cervical spondylosis | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-cervical-spondylosis |
| `nhs-inform-back` | NHS inform | NHS inform：下背痛舒緩及核心運動 / NHS inform: Exercises to help with back pain | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/ |
| `nhs-inform-shoulder` | NHS inform | NHS inform：肩關節肌肉及關節問題運動 / NHS inform: Exercises for shoulder problems | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems/ |
| `nhs-inform-elbow` | NHS inform | NHS inform：手肘問題復康運動 / NHS inform: Exercises for elbow problems | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-elbow-problems/ |
| `nhs-inform-tennis-elbow` | NHS inform | NHS inform：網球肘護理及活動指引 / NHS inform: Tennis elbow guidance | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/tennis-elbow/ |
| `nhs-inform-golfers-elbow` | NHS inform | NHS inform：高爾夫球肘復康運動 / NHS inform: Exercises for golfers elbow | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-golfers-elbow |
| `nhs-inform-hand-oa` | NHS inform | NHS inform：手腕及手部關節活動運動 / NHS inform: Exercises for osteoarthritis of the hand | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-osteoarthritis-of-the-hand/ |
| `nhs-inform-gtps` | NHS inform | NHS inform：大轉子疼痛綜合症 (GTPS) 運動 / NHS inform: Exercises for greater trochanteric pain syndrome | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-greater-trochanteric-pain-syndrome/ |
| `nhs-inform-thigh` | NHS inform | NHS inform：大腿肌肉及筋腱伸展運動 / NHS inform: Exercises for thigh problems | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-thigh-problems/ |
| `nhs-inform-knee` | NHS inform | NHS inform：膝關節復康及強化運動 / NHS inform: Exercises for knee problems | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems/ |
| `nhs-inform-ankle` | NHS inform | NHS inform：小腿及足踝關節問題運動 / NHS inform: Exercises for calf and ankle problems | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-calf-and-ankle-problems/ |
| `nhs-inform-foot` | NHS inform | NHS inform：足部及足底強化伸展運動 / NHS inform: Exercises for foot conditions | https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-foot-conditions |
| `nhs-uk-strength` | NHS.uk Live Well | NHS Live Well：居家肌力訓練運動 / NHS Live Well: Strength exercises | https://www.nhs.uk/live-well/exercise/strength-exercises/ |
| `nhs-uk-flexibility` | NHS.uk Live Well | NHS Live Well：全身柔韌性及伸展運動 / NHS Live Well: Flexibility exercises | https://www.nhs.uk/live-well/exercise/flexibility-exercises/ |
| `nhs-uk-balance` | NHS.uk Live Well | NHS Live Well：防跌及站立平衡訓練 / NHS Live Well: Balance exercises | https://www.nhs.uk/live-well/exercise/balance-exercises/ |

---

## 5. Extending & Customising the Database

1. **Repository workflow**: Edit [`database/nhs_exercise_database.json`](./nhs_exercise_database.json) (or add new vector mannequin frames to [`database/nhs_pose_library.json`](./nhs_pose_library.json)), then run:
   ```bash
   npm run sync:db
   ```
   This validates all foreign keys, updates [`public/nhs_exercise_database.json`](../public/nhs_exercise_database.json), regenerates this Markdown reference, and embeds the updated JSON directly into [`kinera_physiotools_standalone.html`](../kinera_physiotools_standalone.html) and [`public/kinera_physiotools_standalone.html`](../public/kinera_physiotools_standalone.html).
2. **No-build standalone HTML workflow**: Open [`kinera_physiotools_standalone.html`](../kinera_physiotools_standalone.html) offline via `file://`, click **`載入 JSON / Load JSON`** to import your customised `.json` file, then click **`離線 HTML / Offline HTML`** to save a new self-contained copy with your database baked in.
