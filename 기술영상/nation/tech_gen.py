# -*- coding: utf-8 -*-
"""조선입지전 나라살림 기술·재해 소개 영상: 로컬 ComfyUI(Wan 2.2 14B + 라이트닝 4단계).
python tech_gen.py auto   → 모든 장면 그림(key) 다음 영상(vid). 이미 있는 것은 건너뛴다. 진행은 run.log"""
import json, sys, time, urllib.request, os, shutil, zlib
HOST = "http://127.0.0.1:8188"
ROOT = r"D:\AI\tech_vid"
CF_OUT = r"D:\AI\ComfyUI_windows_portable\ComfyUI\output"
CF_IN = r"D:\AI\ComfyUI_windows_portable\ComfyUI\input"
W, H = 1280, 720
VID_FRAMES = 81
STEPS, SPLIT = 4, 2
SHIFT = 5.0
KEY_CFG = 2.0
NEG = ("色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，低质量，JPEG压缩残留，丑陋的，残缺的，"
       "多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，倒着走, "
       "text, subtitles, watermark, logo, letters, title, typography, words, hangul, chinese characters, sign")
STYLE = (" Cinematic 3D animated feature film look, Pixar and Unreal Engine 5 quality, stylized but detailed materials, "
         "volumetric lighting, shallow depth of field, smooth camera motion, 16:9 widescreen.")

# -*- coding: utf-8 -*-
# 조선입지전 나라살림 기술·재해 소개 영상 장면 (Wan 2.2): (장면 그림, 움직임)
J = "Korean Joseon-dynasty town with tiled and thatched roofs"
SHOTS = {
 "n_scope": ("A Joseon scholar-official in a black gat hat and jade robe on a wooden watchtower on a town wall, holding a long brass telescope with leather grip to his eye, a vast misty valley and distant sea below at dawn.", "He slowly extends the brass telescope and sweeps it across the horizon, sunlight glints on the lens, mist drifts below, slow orbiting camera."),
 "n_micro": ("A Joseon-era physician scholar in a white robe at a wooden desk peering into an ornate brass microscope by candlelight, glass slides, herbal jars and an open hand-drawn book of tiny creatures beside him.", "He turns the brass focus knob, the camera pushes in toward the lens and reveals tiny glowing microorganisms swimming in a drop of water."),
 "cut_scout_wako": ("View through a brass telescope circular lens vignette: on a grey sea several Japanese pirate ships with dark square sails and red banners approach a Korean coast, armed wokou pirates crowding the decks.", "The telescope view drifts and refocuses, the ships rise and fall on the waves, pirates raise swords and bows, sails billow."),
 "cut_scout_bandit": ("View through a brass telescope circular lens vignette: on a forested mountain ridge a band of ragged Korean bandits in straw hats with spears, clubs and bows marches toward a valley town at dusk.", "The telescope view pans slowly following the bandits, they march in a line, one points toward the town, dust rises from their feet."),
 "n_hammurabi": ("An ancient tall black basalt stele carved with dense cuneiform law text and a relief of a seated king handing laws to a man, standing in a sunlit Babylonian courtyard with sandstone columns, people gathered reading it.", "Slow camera tilt up along the carved stele, dust motes float in golden light, people point at the inscriptions."),
 "n_fire": ("A Joseon-era fire brigade in red uniforms running through a narrow street of thatched houses at night carrying wooden water buckets, hooked poles and a hand pump, a burning thatched roof ahead lights the scene orange.", "Firemen rush forward and throw water, flames flicker and smoke billows, embers drift, camera tracks along with them."),
 "n_weather": ("A Joseon royal weather observatory courtyard: a bronze rain gauge on a carved stone pedestal, a wind flag on a tall pole, a scholar in a white robe writing measurements in a ledger under a cloudy sky.", "The wind flag flutters, light rain begins to fall into the gauge, clouds roll across the sky, the scholar writes."),
 "n_lie": ("A dim investigation room with an antique polygraph lie-detector machine, its needles drawing wavy lines on scrolling paper, wires attached to a nervous man in a Joseon hanbok sitting in a chair, a stern official watching.", "The needles swing wildly drawing jagged lines, the man sweats and fidgets, a lamp sways slightly, slow push-in."),
 "n_forensic": ("A forensic investigator in a white coat dusting a wooden door for fingerprints with a brush and magnifying glass, glowing fingerprints and footprints revealed on the floor, evidence markers with numbers, inside a Joseon house.", "Fingerprints glow as the powder is brushed, the camera slowly moves along the footprints, dust particles swirl in the lamp light."),
 "n_banmin": ("A solemn special tribunal hall: a long table of judges in dark robes, a large national flag behind them, a collaborator in a western suit standing in the dock with head bowed, crowds of citizens watching from benches.", "The chief judge raises a gavel and strikes, the crowd murmurs, slow dramatic push-in toward the bowed man."),
 "n_equal": ("A courtroom with golden balanced scales of justice in the center, a poor farmer in a patched hanbok and a rich merchant in silk standing side by side at equal height before the judge, warm fair light.", "The golden scales sway and settle perfectly level, the judge nods, warm light grows, slow camera arc."),
 "n_anticorr": ("A secret royal inspector in plain clothes revealing his horse-shaped badge in a government office, a corrupt magistrate shocked behind a desk piled with bribe pouches of coins and ledgers.", "The inspector lifts the badge, coins spill from a pouch, the magistrate falls back in shock, guards rush in."),
 "n_cctv": ("A " + J + " street at dusk with small modern security cameras mounted on wooden poles and eaves, inside a control room nearby a wall of glowing monitors shows the street from many angles.", "Cameras slowly pan, red recording lights blink, monitors flicker between views, slow push-in toward the monitor wall."),
 "n_crimenet": ("A huge glowing holographic map of the Korean peninsula with town nodes connected by bright cyan network lines, camera icons and red alert dots, operators in a dark command room watching it.", "Data pulses travel along the network lines between towns, a red dot is tracked and surrounded, the hologram slowly rotates."),
 "n_cctvall": ("An aerial view of a " + J + " densely covered with hundreds of small security cameras on every roof, wall, alley and mountain path, each with a tiny red light, an oppressive grey-blue twilight atmosphere.", "Hundreds of cameras turn in unison toward the viewer, red lights blink, slow ominous crane-down camera move."),
 "n_guardian": ("Tall elegant white humanoid guardian robots with glowing cyan eyes standing watch everywhere in a " + J + ": on street corners, beside doors and inside a home courtyard, scanning with faint infrared and wave-like visual pulses.", "The robots slowly turn their heads, translucent scanning waves ripple outward, children walk by safely, slow camera glide."),
 "n_sch_guard": ("A friendly school guard in a navy uniform kneeling to talk with a crying schoolchild in a sunny traditional Korean school courtyard, other children playing happily in the background.", "The guard gently pats the child's shoulder, the child wipes tears and smiles, children run and play, soft warm light."),
 "n_job_guard": ("A workplace guard in a navy uniform stepping between a shouting boss and a frightened young worker in a busy workshop, other workers watching, papers scattered.", "The guard raises a calm hand, the boss stops shouting and backs off, the worker straightens up, gentle camera push-in."),
 "n_mind_guard": ("A kind counselor sitting with a lonely sad man on a wooden bench beside a quiet pond under a willow tree in soft evening light, a warm lantern between them.", "The man slowly lifts his head and begins to talk, the lantern glows warmer, willow branches sway, slow push-in."),
 "n_fraud": ("Officers of an anti-fraud bureau raiding a fake investment office full of forged documents and empty money chests, a con man in a fancy suit being handcuffed, victims receiving their money pouches back.", "Papers fly as officers burst in, the con man is caught, coins are poured back into a farmer's hands, camera sweeps across the room."),
 "n_cult": ("Authorities arresting a robed fake cult leader on a golden throne in a gaudy temple hall, his staff led away in ropes, freed followers in white clothes walking out toward bright daylight and their waiting families.", "The cult leader is pulled from the throne, followers turn and walk toward the light, families embrace them, slow camera dolly."),
 "n_price": ("Officials of a price stabilization bureau opening a huge national granary, sacks of rice handed out at fair prices at a busy Joseon market, a price board with stable numbers, relieved villagers.", "The granary doors swing open, rice sacks are carried out, smiling villagers buy rice, camera tracks along the market."),
 "n_econ": ("An economic watch office with giant glowing charts and ledgers, officials in hanbok studying a holographic graph of the nation's money flow, a red warning line being corrected upward.", "The red graph line dips then is pulled back up, numbers scroll, officials point, slow camera arc around the hologram."),
 "n_income": ("A welfare official visiting a poor thatched home and handing a pouch of money and a basket of food to a grateful mother with small children and an elderly grandfather.", "The mother bows with tears of joy, children peek at the food basket, warm sunlight enters the room, slow push-in."),
 "n_stock": ("A bustling 19th-century stock exchange hall styled with Korean architecture, traders in hanbok and suits waving papers, a big chalkboard of company names and rising numbers, ticker tape.", "Traders shout and wave, chalk numbers are rewritten higher, ticker tape spills, camera pans across the busy hall."),
 "n_4ins": ("Four glowing shield-shaped symbols for pension, health, employment and accident insurance floating above a Korean family: an old man, a sick woman, a laid-off worker and an injured laborer, each protected by a shield of light.", "The four shields of light expand and wrap around each person, warm light grows, slow camera orbit."),
 "n_medins": ("A clean bright Korean clinic where a poor farmer family is treated by a doctor and nurse for free, an insurance card on the desk, a long line of patients waiting calmly.", "The doctor listens with a stethoscope and smiles, the nurse hands medicine, the family bows gratefully, slow camera glide."),
 "n_transit": ("A busy transit station in an old Korean city: a steam tram, a horse-drawn omnibus and a modern bus side by side, crowds of people in hanbok boarding, clear route signs without text.", "The tram departs puffing steam, passengers board the bus, people hurry along the platform, camera tracks sideways."),
 "n_tcard": ("A close-up of a hand tapping a glowing transit card on a reader at a station gate, behind it trams, buses and a train all waiting in a bright Korean station.", "The card taps and the reader glows green, the gate opens, the person walks through, trains and buses depart in the background."),
 "n_lunch": ("A traditional Korean school dining room with rows of happy schoolchildren eating warm lunch trays of rice, soup and side dishes, cooks serving from steaming pots.", "Steam rises from the pots, children laugh and eat, a cook ladles soup, slow camera dolly along the tables."),
 "n_ingred": ("A colorful Korean food street with a convenience store and a snack shop showing fried chicken, gimbap, bibimbap, spicy pork rice bowls, pizza, cola, cider and snacks, customers lining up happily.", "Chicken sizzles in the fryer, gimbap is rolled and sliced, customers carry food out, camera glides along the shop fronts."),
 "n_grid": ("Tall steel power transmission towers striding across Korean mountains toward a " + J + " at dusk, power lines glowing faintly, windows and street lamps lighting up warmly in the town.", "Lights switch on house by house across the town, power lines hum with faint glow, slow camera pan following the towers."),
 "n_sat": ("A satellite with golden solar panels orbiting high above Earth, the Korean peninsula clearly visible below, a thin beam of signal connecting the satellite to a ground station dish.", "The satellite glides slowly, solar panels catch sunlight, signal pulses travel down the beam, Earth turns gently."),
 "n_multi": ("A multicultural education center classroom with foreign newcomers from many countries learning Korean letters and customs from a teacher in hanbok, smiling and practicing bows together.", "Students repeat after the teacher and laugh, a newcomer bows correctly and others clap, slow camera arc."),
 "n_quake": ("A cutaway view of an earthquake-resistant traditional Korean building with reinforced wooden joints, steel braces and base isolators under the stone foundation, standing firm while the ground shakes.", "The ground shakes violently but the building sways gently and stays standing, dust falls, camera holds steady then pushes in."),
 "n_rehab": ("A rehabilitation center where a man with a robotic leg exoskeleton takes his first steps between parallel bars, a woman with a robotic arm lifts a cup, therapists cheering.", "The man takes careful steps forward with the exoskeleton, the woman lifts the cup, everyone claps, warm hopeful light."),
 "n_philking": ("A wise philosopher-king in white and gold robes standing on palace steps addressing a joyful crowd of citizens, a classical Greek-style scroll in his hand, Gyeongbokgung-like palace behind, radiant sunrise.", "Sunlight breaks through the clouds, the crowd raises hands in joy, petals drift, slow crane-up camera move."),
 "n_foodmass": ("Huge modern glass greenhouses and automated harvesting machines in golden fields beside a giant food hub warehouse full of grain silos and sacks, trucks loading food.", "Harvester machines move through the fields, grain pours into silos, trucks drive out, slow aerial camera pan."),
 "n_bioborg": ("A futuristic laboratory where Joseon soldiers are upgraded into bio-cyborgs: a young soldier in futuristic navy and crimson tactical clothes with a glowing cyan mechanical arm and a cyan eye visor stands up from an operating table.", "The cyborg soldier clenches the glowing mechanical fist, the visor lights up, mechanical joints whir, slow push-in."),
 "n_borgarmy": ("A factory hall where rows of identical fully mechanical robot soldiers made of dark steel and bronze plates with Joseon-style metal helmets and glowing cyan eyes march off an assembly line.", "Robot soldiers march in perfect unison, eyes light up one by one, sparks fly from welding arms, camera tracks along the ranks."),
 "n_caste": ("A cold futuristic citizen ranking hall with a giant holographic wall of citizen faces sorted into ranks one to ten, citizens in grey lining up under glowing rank numbers, guards watching.", "The holographic ranks reshuffle, a citizen's rank drops to ten and a red light flashes, the queue moves forward silently."),
 "n_island": ("A remote rocky island in a grey stormy sea with a lonely prison compound, a boat carrying people in grey clothes approaching the island, waves crashing.", "Waves crash against the rocks, the boat rocks as it approaches the island, storm clouds move, slow camera push-in."),
 "drought": ("A Joseon countryside in severe drought: cracked dry rice paddies like turtle shells, withered crops, a dried-up stream, an old man and a child kneeling with an empty water jar under a harsh blazing sun.", "Heat haze shimmers, dust blows across the cracked earth, the old man lowers his head, slow camera pan."),
 "flood": ("A " + J + " flooded by monsoon rain: a broken river levee, muddy brown water rushing through streets, thatched houses half submerged, villagers on roofs.", "Muddy water surges and swirls, rain pours down, a roof collapses into the water, camera shakes slightly."),
 "typhoon": ("A violent typhoon hitting a Korean coastal port town: giant waves, fishing boats tossed and wrecked, roof tiles and thatch ripped off and flying, palm-like trees bending.", "Huge waves crash over the pier, roofs blow away, boats capsize, rain lashes sideways, camera shakes."),
 "plague": ("A dark Joseon town during a plague: villagers covering their mouths, sick people lying on straw mats, a doctor in a mask burning herbs, homes marked with warning cloth.", "Smoke from burning herbs drifts through the street, a sick man coughs, people hurry away fearfully, slow camera dolly."),
 "cold": ("A summer rice field struck by a cold wave: green rice stalks covered in white frost, grey sky, farmers in thin clothes shivering and looking at the frozen crop.", "Frost spreads across the leaves, cold wind blows, a farmer touches a frozen stalk and it breaks, slow push-in."),
 "fire": ("A great fire sweeping through a " + J + " at night: rows of thatched roofs burning, huge orange flames and smoke, villagers fleeing with belongings.", "Flames leap from roof to roof driven by the wind, sparks swirl into the sky, people run, camera slowly pulls back."),
 "quake": ("An earthquake striking a " + J + ": stone walls collapsing, roof tiles falling, cracks splitting the street, terrified villagers running into the open.", "The ground shakes violently, walls crumble, tiles fall, dust rises, camera shakes heavily."),
}

def post(wf):
    req = urllib.request.Request(HOST + "/prompt", data=json.dumps({"prompt": wf}).encode(), headers={"Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(req).read())["prompt_id"]
def wait(pid, timeout=3600):
    t0 = time.time()
    while time.time() - t0 < timeout:
        h = json.loads(urllib.request.urlopen(HOST + "/history/" + pid).read())
        if pid in h:
            st = h[pid].get("status", {})
            if st.get("status_str") == "error": raise RuntimeError(json.dumps(st)[:1500])
            return h[pid]["outputs"]
        time.sleep(3)
    raise TimeoutError(pid)
def models(kind):
    lv = "v1.1" if kind == "t2v" else "v1"
    return {
      "1": {"class_type": "UNETLoader", "inputs": {"unet_name": f"wan2.2_{kind}_high_noise_14B_fp8_scaled.safetensors", "weight_dtype": "default"}},
      "2": {"class_type": "UNETLoader", "inputs": {"unet_name": f"wan2.2_{kind}_low_noise_14B_fp8_scaled.safetensors", "weight_dtype": "default"}},
      "3": {"class_type": "LoraLoaderModelOnly", "inputs": {"model": ["1", 0], "lora_name": f"wan2.2_{kind}_lightx2v_4steps_lora_{lv}_high_noise.safetensors", "strength_model": 1.0}},
      "4": {"class_type": "LoraLoaderModelOnly", "inputs": {"model": ["2", 0], "lora_name": f"wan2.2_{kind}_lightx2v_4steps_lora_{lv}_low_noise.safetensors", "strength_model": 1.0}},
      "5": {"class_type": "ModelSamplingSD3", "inputs": {"model": ["3", 0], "shift": SHIFT}},
      "6": {"class_type": "ModelSamplingSD3", "inputs": {"model": ["4", 0], "shift": SHIFT}},
      "7": {"class_type": "CLIPLoader", "inputs": {"clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors", "type": "wan", "device": "default"}},
      "10": {"class_type": "VAELoader", "inputs": {"vae_name": "wan_2.1_vae.safetensors"}},
    }
def samplers(g, pos, neg, latent, seed, cfg=1.0):
    g["20"] = {"class_type": "KSamplerAdvanced", "inputs": {"model": ["5", 0], "add_noise": "enable", "noise_seed": seed, "steps": STEPS, "cfg": cfg, "sampler_name": "euler", "scheduler": "simple",
              "positive": pos, "negative": neg, "latent_image": latent, "start_at_step": 0, "end_at_step": SPLIT, "return_with_leftover_noise": "enable"}}
    g["21"] = {"class_type": "KSamplerAdvanced", "inputs": {"model": ["6", 0], "add_noise": "disable", "noise_seed": seed, "steps": STEPS, "cfg": cfg, "sampler_name": "euler", "scheduler": "simple",
              "positive": pos, "negative": neg, "latent_image": ["20", 0], "start_at_step": SPLIT, "end_at_step": 10000, "return_with_leftover_noise": "disable"}}
    g["22"] = {"class_type": "VAEDecode", "inputs": {"samples": ["21", 0], "vae": ["10", 0]}}
def seed_of(s): return zlib.crc32(s.encode()) % 100000 + 1894
def key(shot):
    g = models("t2v"); desc = SHOTS[shot][0]
    g["8"] = {"class_type": "CLIPTextEncode", "inputs": {"text": desc + STYLE, "clip": ["7", 0]}}
    g["9"] = {"class_type": "CLIPTextEncode", "inputs": {"text": NEG, "clip": ["7", 0]}}
    g["11"] = {"class_type": "EmptyHunyuanLatentVideo", "inputs": {"width": W, "height": H, "length": 1, "batch_size": 1}}
    samplers(g, ["8", 0], ["9", 0], ["11", 0], seed_of(shot), KEY_CFG)
    g["30"] = {"class_type": "SaveImage", "inputs": {"images": ["22", 0], "filename_prefix": f"tech_key_{shot}"}}
    out = wait(post(g)); f = out["30"]["images"][0]
    os.makedirs(ROOT + r"\key", exist_ok=True); dst = ROOT + rf"\key\{shot}.png"
    shutil.copy(os.path.join(CF_OUT, f.get("subfolder", ""), f["filename"]), dst); return dst
def vid(shot):
    src = ROOT + rf"\key\{shot}.png"; os.makedirs(CF_IN, exist_ok=True); shutil.copy(src, os.path.join(CF_IN, f"tech_{shot}.png"))
    g = models("i2v"); desc, motion = SHOTS[shot]
    g["8"] = {"class_type": "CLIPTextEncode", "inputs": {"text": motion + " " + desc + STYLE, "clip": ["7", 0]}}
    g["9"] = {"class_type": "CLIPTextEncode", "inputs": {"text": NEG, "clip": ["7", 0]}}
    g["12"] = {"class_type": "LoadImage", "inputs": {"image": f"tech_{shot}.png"}}
    g["11"] = {"class_type": "WanImageToVideo", "inputs": {"positive": ["8", 0], "negative": ["9", 0], "vae": ["10", 0], "width": W, "height": H, "length": VID_FRAMES, "batch_size": 1, "start_image": ["12", 0]}}
    samplers(g, ["11", 0], ["11", 1], ["11", 2], seed_of(shot) + 7)
    g["31"] = {"class_type": "CreateVideo", "inputs": {"images": ["22", 0], "fps": 16}}
    g["32"] = {"class_type": "SaveVideo", "inputs": {"video": ["31", 0], "filename_prefix": f"tech_vid_{shot}", "format": "mp4", "format.codec": "h264"}}
    out = wait(post(g)); o = out["32"]; f = next(v[0] for v in o.values() if isinstance(v, list) and v and isinstance(v[0], dict))
    os.makedirs(ROOT + r"\vid", exist_ok=True); dst = ROOT + rf"\vid\{shot}.mp4"
    shutil.copy(os.path.join(CF_OUT, f.get("subfolder", ""), f["filename"]), dst); return dst
def log(m):
    with open(ROOT + r"\run.log", "a", encoding="utf-8") as f: f.write(time.strftime("%H:%M:%S ") + m + "\n")
def auto(only=None):
    order = [(m, s) for s in SHOTS for m in ("key", "vid")]  # 하나씩 그림→영상 (다 된 것부터 쓸 수 있게)
    for mode, s in order:
        if only and s not in only: continue
        done = ROOT + (rf"\vid\{s}.mp4" if mode == "vid" else rf"\key\{s}.png")
        if os.path.exists(done): continue
        for attempt in range(2):
            t0 = time.time()
            try:
                (key if mode == "key" else vid)(s); log(f"{mode} {s} ok {time.time()-t0:.0f}s"); break
            except Exception as e:
                log(f"{mode} {s} FAIL {repr(e)[:400]}"); time.sleep(10)
    log("AUTO DONE")
if __name__ == "__main__":
    os.makedirs(ROOT, exist_ok=True)
    auto(sys.argv[2].split(",") if len(sys.argv) > 2 else None)
