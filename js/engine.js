/**
 * Core Simulation Engine for "Trường Sinh Tu Đạo"
 * Manages serene Qi absorption, Dao Core compression (Nén Cảnh Giới),
 * Exposure (Độ Bộc Lộ), Lifespan & Reincarnation, Offline Bế Quan, Save/Load Base64.
 */
(function (global) {
  'use strict';

  const TSTD = (global.TSTD = global.TSTD || {});
  const { BigNum, Realms, Data, AICompanion } = TSTD;

  const SAVE_KEY = 'truong_sinh_tu_dao_save_v1';
  const AI_CONFIG_KEY = 'truong_sinh_tu_dao_ai_cfg_v1';
  const MONTHS_PER_REAL_SEC = 1; // 1 giây thực = 1 tháng tu tiên (12s = 1 năm)

  function createDefaultState() {
    return {
      initialized: false,
      name: 'Vô Danh Đạo Hữu',
      gender: 'male', // 'male' | 'female'
      s: 0, // Bậc cảnh giới vô hạn (0 = Luyện Khí tầng 1)
      highestS: 0,
      qi: BigNum.zero(),
      essence: 35, // Linh Thạch / Linh Tinh / Tiên Ngọc / Hồng Mông Khí
      age: 18, // Tuổi hiện tại (có thập phân theo tháng)
      bonusLifespan: 0, // Thọ nguyên cộng thêm từ Dưỡng Thọ Đan
      exposure: 6, // Độ Bộc Lộ 0..100
      sanctuaryId: 'hut',
      ownedSanctuaries: ['hut'],
      mindArtId: 'quy_tuc',
      ownedMindArts: ['quy_tuc'],
      hasBreakPill: false,
      puppets: 1, // Khởi đầu Mặc Ngọc tặng sẵn 1 Thế Thân Khôi Lỗi
      reincarnations: 0,
      daoFruits: 0, // Đạo Quả vĩnh viễn sau luân hồi
      breathCooldownUntil: 0, // Hồi chiêu Điều Tức Tĩnh Tâm (không spam click)
      nextWorldLogAge: 19,
      nextEncounterAge: 21,
      pendingEncounterId: null,
      logs: [],
      chatHistory: [],
      lastBubbleText: 'Ngồi yên, thở đều. Trời đất rộng lớn, sống lâu mới là thắng.',
      lastTickAt: Date.now(),
      createdAt: Date.now()
    };
  }

  function loadAIConfig() {
    try {
      const raw = localStorage.getItem(AI_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          provider: parsed.provider || 'local', // 'local' | 'gemini' | 'openai'
          apiKey: parsed.apiKey || '',
          model: parsed.model || 'gemini-2.5-flash',
          baseUrl: parsed.baseUrl || 'https://api.openai.com/v1',
          autoComment: parsed.autoComment !== false
        };
      }
    } catch (_) {}
    return {
      provider: 'local',
      apiKey: '',
      model: 'gemini-2.5-flash',
      baseUrl: 'https://api.openai.com/v1',
      autoComment: true
    };
  }

  function saveAIConfig(cfg) {
    try {
      localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  class GameEngine {
    constructor() {
      this.state = createDefaultState();
      this.aiConfig = loadAIConfig();
      this.listeners = new Set();
      this.lastSaveAt = Date.now();
      this.highExpWarned = false;
      this.lifespanWarned = false;
      this.offlineSummary = null;
      this.timer = null;
    }

    on(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit(event, payload) {
      this.listeners.forEach((fn) => {
        try {
          fn(event, payload);
        } catch (err) {
          console.error('[Engine listener error]', err);
        }
      });
    }

    getSanctuary() {
      return Data.SANCTUARIES.find((x) => x.id === this.state.sanctuaryId) || Data.SANCTUARIES[0];
    }

    getMindArt() {
      return Data.MIND_ARTS.find((x) => x.id === this.state.mindArtId) || Data.MIND_ARTS[0];
    }

    getRealm() {
      return Realms.getRealmInfo(this.state.s);
    }

    getMaxLifespan() {
      const r = this.getRealm();
      if (r.isImmortalLifespan) return Infinity;
      return r.lifespan + this.state.bonusLifespan;
    }

    /**
     * Tổng tốc độ hấp thu linh khí / giây (BigNum)
     */
    getQiPerSec() {
      const base = Realms.getNaturalBaseQiPerSec(this.state.s);
      const sanctuary = this.getSanctuary();
      const mindArt = this.getMindArt();
      const calmMult = this.state.exposure <= 20 ? 1.2 : this.state.exposure >= 75 ? 0.85 : 1.0;
      const daoFruitMult = 1 + this.state.daoFruits * 0.15;
      const totalMult = sanctuary.qiMult * mindArt.qiMult * calmMult * daoFruitMult;
      return base.mul(totalMult);
    }

    /**
     * Tốc độ tụ tập tài nguyên (Linh Thạch / Tiên Ngọc...) mỗi năm tu tiên
     */
    getEssencePerYear() {
      const sanctuary = this.getSanctuary();
      const realmBonus = 1 + this.state.s * 0.25;
      return Math.round(4.5 * sanctuary.qiMult * realmBonus * 10) / 10;
    }

    /**
     * Nén Đạo Cơ: khi linh khí vượt 100% yêu cầu, phần dư nén thành bonus tỉ lệ đột phá (+0% -> +30%)
     */
    getDaoCoreBonus() {
      const realm = this.getRealm();
      const ratio = this.state.qi.ratio(realm.requiredQi);
      if (ratio <= 1) return 0;
      const excess = ratio - 1; // 1.0 excess (=200% Qi) gives max +30% Dao Core bonus
      return Math.min(0.3, excess * 0.3);
    }

    /**
     * Tổng tỉ lệ đột phá (chuẩn Cẩu Đạo: có thể đẩy tới 99-100%)
     */
    getBreakthroughChance() {
      const realm = this.getRealm();
      const mindArt = this.getMindArt();
      let chance = realm.baseBreakChance;
      chance += this.getDaoCoreBonus();
      chance += mindArt.breakBonus;
      if (this.state.exposure <= 20) chance += 0.1;
      else if (this.state.exposure >= 60) chance -= (this.state.exposure - 50) * 0.004;
      if (this.state.hasBreakPill) chance += 0.18;
      chance += Math.min(0.1, this.state.daoFruits * 0.02);
      return Math.max(0.15, Math.min(0.999, chance));
    }

    getPendingEncounter() {
      if (!this.state.pendingEncounterId) return null;
      return Data.ENCOUNTERS.find((e) => e.id === this.state.pendingEncounterId) || null;
    }

    getSnapshot() {
      const realm = this.getRealm();
      const qiPct = this.state.qi.ratio(realm.requiredQi);
      return {
        name: this.state.name,
        gender: this.state.gender,
        realm,
        qiFormatted: this.state.qi.format(),
        reqFormatted: realm.requiredQi.format(),
        qiPct,
        daoCoreBonus: this.getDaoCoreBonus(),
        breakChance: this.getBreakthroughChance(),
        hasBreakPill: this.state.hasBreakPill,
        puppets: this.state.puppets,
        age: this.state.age,
        maxLifespan: this.getMaxLifespan(),
        exposure: this.state.exposure,
        sanctuaryName: this.getSanctuary().name,
        mindArtName: this.getMindArt().name,
        reincarnations: this.state.reincarnations,
        daoFruits: this.state.daoFruits,
        pendingEncounter: this.getPendingEncounter(),
        recentLogs: this.state.logs.slice(0, 6).map((l) => `Năm ${l.year}: ${l.text}`)
      };
    }

    addLog(text, type = 'world') {
      const entry = {
        id: Date.now() + Math.random(),
        year: Math.floor(this.state.age),
        text,
        type
      };
      this.state.logs.unshift(entry);
      if (this.state.logs.length > 80) {
        this.state.logs.length = 80;
      }
      this.emit('log', entry);
    }

    addChat(role, text, source = 'local') {
      const msg = {
        id: Date.now() + Math.random(),
        role,
        text,
        source,
        year: Math.floor(this.state.age)
      };
      this.state.chatHistory.push(msg);
      if (this.state.chatHistory.length > 40) {
        this.state.chatHistory.shift();
      }
      if (role === 'assistant') {
        this.state.lastBubbleText = text;
      }
      this.emit('chat', msg);
    }

    async triggerProactiveComment(triggerType, extraSnapshot = {}) {
      const snap = Object.assign(this.getSnapshot(), extraSnapshot);
      const useRealAI = this.aiConfig.autoComment && this.aiConfig.provider !== 'local' && !!this.aiConfig.apiKey;
      const cfg = useRealAI ? this.aiConfig : { provider: 'local' };
      const res = await AICompanion.askCompanion('', snap, cfg, this.state.chatHistory, triggerType);
      this.addChat('assistant', res.text, res.source);
      this.emit('spirit_pulse', { text: res.text });
    }

    async sendUserChat(text) {
      const clean = (text || '').trim();
      if (!clean) return;
      this.addChat('user', clean, 'user');
      this.emit('chat_loading', true);
      const snap = this.getSnapshot();
      const res = await AICompanion.askCompanion(clean, snap, this.aiConfig, this.state.chatHistory, null);
      this.emit('chat_loading', false);
      this.addChat('assistant', res.text, res.source);
      this.save();
    }

    /**
     * Khởi tạo nhân vật lần đầu (chọn Đạo Hiệu + Nam/Nữ Tu)
     */
    setupCultivator(name, gender) {
      this.state.name = (name || 'Vô Danh Đạo Hữu').trim().slice(0, 24) || 'Vô Danh Đạo Hữu';
      this.state.gender = gender === 'female' ? 'female' : 'male';
      this.state.initialized = true;
      this.state.lastTickAt = Date.now();
      if (this.state.logs.length === 0) {
        this.addLog(`${this.state.name} tìm thấy một gốc tùng cổ ngoài chân núi, bắt đầu hít thở dẫn linh khí nhập thể.`, 'milestone');
      }
      if (this.state.chatHistory.length === 0) {
        this.triggerProactiveComment('welcome');
      }
      this.save();
      this.emit('state');
    }

    setGender(gender) {
      this.state.gender = gender === 'female' ? 'female' : 'male';
      this.save();
      this.emit('state');
    }

    setName(name) {
      const clean = (name || '').trim().slice(0, 24);
      if (clean) {
        this.state.name = clean;
        this.save();
        this.emit('state');
      }
    }

    /**
     * Điều Tức Tĩnh Tâm (chạm nhẹ nhân vật, hồi chiêu 4 giây — KHÔNG spam click)
     */
    meditateBreath() {
      const now = Date.now();
      if (now < this.state.breathCooldownUntil) {
        return { ok: false, remainingMs: this.state.breathCooldownUntil - now };
      }
      this.state.breathCooldownUntil = now + 4000;
      const gain = this.getQiPerSec().mul(3.5);
      this.state.qi = this.state.qi.add(gain);
      this.state.exposure = Math.max(0, this.state.exposure - 0.6);
      this.emit('breath', { gain });
      this.emit('state');
      return { ok: true, gain };
    }

    /**
     * Đột Phá / Độ Kiếp Phi Thăng
     */
    attemptBreakthrough() {
      const realm = this.getRealm();
      if (this.state.qi.lt(realm.requiredQi)) {
        return { ok: false, reason: 'not_enough_qi' };
      }

      const chance = this.getBreakthroughChance();
      const roll = Math.random();
      const usedPill = this.state.hasBreakPill;
      this.state.hasBreakPill = false;

      if (roll <= chance) {
        // Thành công! Giữ lại tối đa 20% linh khí dư làm nền tảng
        const excess = this.state.qi.subFloor(realm.requiredQi).mul(0.2);
        const prevTier = realm.tierId;
        this.state.s += 1;
        if (this.state.s > this.state.highestS) this.state.highestS = this.state.s;
        this.state.qi = excess;

        const nextRealm = this.getRealm();
        const ascended = nextRealm.tierId !== prevTier;

        // Reward a modest surge of Dao Essence on breakthrough
        const essenceReward = Math.round(18 * (1 + this.state.s * 0.45));
        this.state.essence += essenceReward;

        if (ascended) {
          this.addLog(
            `Lôi kiếp tan biến! ${this.state.name} chính thức phi thăng ${nextRealm.tierName}, bước vào ${nextRealm.fullName}!`,
            'ascension'
          );
        } else if (realm.isMajorBreakthrough) {
          this.addLog(
            `Đạo cơ vững như núi! ${this.state.name} đột phá đại cảnh giới, đạt tới ${nextRealm.fullName}.`,
            'milestone'
          );
        } else {
          this.addLog(`Linh khí tuần hoàn một đại chu thiên, tiến cảnh ${nextRealm.fullName}.`, 'milestone');
        }

        this.lifespanWarned = false;
        this.emit('breakthrough', { success: true, ascended, prevRealm: realm, nextRealm });

        if (ascended || realm.isMajorBreakthrough) {
          this.triggerProactiveComment('breakthrough_success', { justAscended: ascended });
        }
        this.save();
        this.emit('state');
        return { ok: true, success: true, ascended, nextRealm, chance };
      }

      // Thất bại!
      let savedByPuppet = false;
      if ((realm.isMajorBreakthrough || realm.isAscension) && this.state.puppets > 0) {
        this.state.puppets -= 1;
        savedByPuppet = true;
        this.state.qi = realm.requiredQi.mul(0.85);
        this.addLog(
          `Đột phá ${realm.fullName} gặp tâm ma phản phệ! May nhờ Thế Thân Khôi Lỗi vỡ nát gánh trọn kiếp nạn, bảo toàn nguyên khí.`,
          'warning'
        );
      } else {
        this.state.qi = realm.requiredQi.mul(0.72);
        const yearLoss = realm.isAscension ? 15 : realm.isMajorBreakthrough ? 8 : 2;
        if (!realm.isImmortalLifespan) {
          this.state.age += yearLoss;
        }
        this.addLog(
          `Đột phá thất bại (tỉ lệ ${Math.round(chance * 100)}%${usedPill ? ', đã dùng Phá Cảnh Đan' : ''}). Kinh mạch chấn động, mất một phần linh khí.`,
          'warning'
        );
      }

      this.emit('breakthrough', { success: false, savedByPuppet, realm });
      this.triggerProactiveComment('breakthrough_fail');
      this.save();
      this.emit('state');
      return { ok: true, success: false, savedByPuppet, chance };
    }

    /**
     * Đổi / Mở Nơi Ẩn Cư
     */
    selectSanctuary(id) {
      const item = Data.SANCTUARIES.find((x) => x.id === id);
      if (!item) return { ok: false, msg: 'Không tìm thấy linh địa.' };
      if (this.state.s < item.minS) {
        return { ok: false, msg: `Cần đạt ${Realms.getRealmInfo(item.minS).fullName} để ẩn cư tại đây.` };
      }
      if (!this.state.ownedSanctuaries.includes(id)) {
        if (this.state.essence < item.cost) {
          return { ok: false, msg: `Cần ${item.cost.toLocaleString('vi-VN')} ${this.getRealm().tier.currency}.` };
        }
        this.state.essence -= item.cost;
        this.state.ownedSanctuaries.push(id);
        this.addLog(`Lặng lẽ dời động phủ tới "${item.name}", bố trí lại trận ẩn tức.`, 'milestone');
      }
      this.state.sanctuaryId = id;
      this.save();
      this.emit('state');
      return { ok: true };
    }

    /**
     * Chuyển Tâm Pháp Nhập Định
     */
    selectMindArt(id) {
      const item = Data.MIND_ARTS.find((x) => x.id === id);
      if (!item) return { ok: false, msg: 'Không tìm thấy tâm pháp.' };
      if (this.state.s < item.minS) {
        return { ok: false, msg: `Cần đạt ${Realms.getRealmInfo(item.minS).fullName} để lĩnh ngộ.` };
      }
      if (!this.state.ownedMindArts.includes(id)) {
        if (this.state.essence < item.cost) {
          return { ok: false, msg: `Cần ${item.cost.toLocaleString('vi-VN')} ${this.getRealm().tier.currency}.` };
        }
        this.state.essence -= item.cost;
        this.state.ownedMindArts.push(id);
        this.addLog(`Lĩnh ngộ tâm pháp "${item.name}", hơi thở càng thêm thuần khiết.`, 'milestone');
      }
      this.state.mindArtId = id;
      this.save();
      this.emit('state');
      return { ok: true };
    }

    getProvisionCost(id) {
      const item = Data.PROVISIONS.find((x) => x.id === id);
      if (!item) return 0;
      const scale = 1 + this.state.s * 0.28;
      return Math.round(item.baseCost * scale);
    }

    useProvision(id) {
      const cost = this.getProvisionCost(id);
      if (this.state.essence < cost) {
        return { ok: false, msg: `Không đủ ${this.getRealm().tier.currency}.` };
      }

      if (id === 'break_pill' && this.state.hasBreakPill) {
        return { ok: false, msg: 'Ngươi đã chuẩn bị sẵn 1 viên Phá Cảnh Đan cho lần đột phá tới rồi.' };
      }
      if (id === 'stealth_talisman' && this.state.exposure <= 0) {
        return { ok: false, msg: 'Độ Bộc Lộ đã về 0%, không cần phí phù chú.' };
      }

      this.state.essence -= cost;

      if (id === 'stealth_talisman') {
        this.state.exposure = Math.max(0, this.state.exposure - 25);
        this.addLog('Kích hoạt Ẩn Tức Phù, toàn thân khí tức hòa tan vào núi đá (-25% Độ Bộc Lộ).', 'world');
      } else if (id === 'break_pill') {
        this.state.hasBreakPill = true;
        this.addLog('Đã luyện sẵn Phá Cảnh Đan (+18% tỉ lệ đột phá lần tới).', 'milestone');
      } else if (id === 'lifespan_pill') {
        this.state.bonusLifespan += 35;
        this.lifespanWarned = false;
        this.addLog('Uống Dưỡng Thọ Đan, sinh cơ dồi dào thêm +35 năm Thọ Nguyên.', 'milestone');
      } else if (id === 'substitute_puppet') {
        this.state.puppets += 1;
        this.addLog('Chế tạo thêm 1 Thế Thân Khôi Lỗi cất sâu trong tay áo. Lòng an yên hơn hẳn!', 'milestone');
      }

      this.save();
      this.emit('state');
      return { ok: true };
    }

    /**
     * Xử lý lựa chọn trong Kỳ Ngộ
     */
    resolveEncounter(choiceIndex) {
      const enc = this.getPendingEncounter();
      if (!enc) return null;
      const choice = enc.choices[choiceIndex];
      if (!choice) return null;

      this.state.pendingEncounterId = null;
      const ef = choice.effect || {};
      const failed = ef.failChance && Math.random() < ef.failChance;

      if (ef.exposure) {
        this.state.exposure = Math.max(0, Math.min(100, this.state.exposure + ef.exposure));
      }

      let resultText = choice.result;
      if (failed) {
        resultText = choice.failResult || choice.result;
        if (ef.failYears && !this.getRealm().isImmortalLifespan) {
          this.state.age += ef.failYears;
        }
        this.state.qi = this.state.qi.mul(0.9);
        this.addLog(`[${enc.title}] ${resultText}`, 'warning');
      } else {
        if (ef.qiPct) {
          const bonusQi = this.getRealm().requiredQi.mul(ef.qiPct);
          this.state.qi = this.state.qi.add(bonusQi);
        }
        if (ef.essence) {
          const scaledEssence = Math.round(ef.essence * (1 + this.state.s * 0.2));
          this.state.essence += scaledEssence;
        }
        this.addLog(`[${enc.title}] ${resultText}`, 'encounter');
      }

      this.save();
      this.emit('state');
      return { failed, resultText };
    }

    /**
     * Tọa Hóa & Chuyển Thế Luân Hồi (Mặc Ngọc giữ lại ký ức & Đạo Quả)
     */
    reincarnate() {
      const earnedFruits = Math.max(1, Math.floor(this.state.s / 6) + 1);
      const keepName = this.state.name;
      const keepGender = this.state.gender;
      const keepHighest = Math.max(this.state.highestS, this.state.s);
      const keepReinc = this.state.reincarnations + 1;
      const keepFruits = this.state.daoFruits + earnedFruits;
      const keepChat = this.state.chatHistory.slice(-12);

      this.state = createDefaultState();
      this.state.initialized = true;
      this.state.name = keepName;
      this.state.gender = keepGender;
      this.state.highestS = keepHighest;
      this.state.reincarnations = keepReinc;
      this.state.daoFruits = keepFruits;
      this.state.chatHistory = keepChat;
      this.lifespanWarned = false;
      this.highExpWarned = false;

      this.addLog(
        `Chuyển thế luân hồi kiếp thứ ${keepReinc + 1}! Ngưng tụ +${earnedFruits} Đạo Quả (tổng ${keepFruits}, +${keepFruits * 15}% tốc độ hấp thu vĩnh viễn).`,
        'ascension'
      );
      this.addChat(
        'assistant',
        `Lại gặp nhau ở kiếp thứ ${keepReinc + 1} rồi, ${keepName}. Thân xác mới còn yếu nhưng có ${keepFruits} Đạo Quả hộ thân — kiếp này nhớ cẩu kỹ hơn kiếp trước nhé!`,
        'local'
      );
      this.save();
      this.emit('state');
    }

    /**
     * Advance simulation by deltaSeconds (both online tick & offline Bế Quan)
     */
    stepSimulation(dtSec, isOffline = false) {
      if (!this.state.initialized || dtSec <= 0) return;

      const realm = this.getRealm();
      const maxLife = this.getMaxLifespan();
      const deltaYearsRaw = (dtSec * MONTHS_PER_REAL_SEC) / 12;

      // Chốt an toàn offline: không bao giờ chết già đột ngột trong lúc tắt máy
      let effectiveDt = dtSec;
      let deltaYears = deltaYearsRaw;
      if (!realm.isImmortalLifespan && isOffline) {
        const safeCeiling = Math.max(this.state.age, maxLife - 1);
        if (this.state.age + deltaYears > safeCeiling) {
          deltaYears = Math.max(0, safeCeiling - this.state.age);
          effectiveDt = (deltaYears * 12) / MONTHS_PER_REAL_SEC;
        }
      }

      // 1. Hấp thu linh khí tự nhiên (giới hạn mềm Đạo Cơ tới 220% yêu cầu để không phình vô lý)
      const qiGain = this.getQiPerSec().mul(effectiveDt);
      this.state.qi = this.state.qi.add(qiGain);
      const maxCap = realm.requiredQi.mul(2.5);
      if (this.state.qi.gt(maxCap)) {
        this.state.qi = maxCap;
      }

      // 2. Tài nguyên thụ động
      const essenceGain = this.getEssencePerYear() * deltaYears;
      this.state.essence += essenceGain;

      // 3. Thời gian & Ẩn tức
      this.state.age += deltaYears;
      const sanctuary = this.getSanctuary();
      this.state.exposure = Math.max(0, this.state.exposure - sanctuary.stealthPerYear * deltaYears);

      if (!isOffline) {
        // Nhật Ký Thế Sự định kỳ
        if (this.state.age >= this.state.nextWorldLogAge) {
          this.state.nextWorldLogAge = this.state.age + 2.5 + Math.random() * 3.5;
          const pool = Data.WORLD_LOGS[realm.tierId] || Data.WORLD_LOGS.mortal;
          const text = pool[Math.floor(Math.random() * pool.length)];
          this.addLog(text, 'world');
        }

        // Kỳ Ngộ Cẩu Đạo định kỳ
        if (!this.state.pendingEncounterId && this.state.age >= this.state.nextEncounterAge) {
          this.state.nextEncounterAge = this.state.age + 6 + Math.random() * 6;
          const tierRank = { mortal: 0, spirit: 1, immortal: 2, chaos: 3 };
          const curRank = tierRank[realm.tierId] || 0;
          const eligible = Data.ENCOUNTERS.filter((e) => (tierRank[e.minTier] || 0) <= curRank);
          if (eligible.length) {
            const picked = eligible[Math.floor(Math.random() * eligible.length)];
            this.state.pendingEncounterId = picked.id;
            this.emit('encounter', picked);
          }
        }

        // Cảnh báo Khí Linh khi Độ Bộc Lộ cao
        if (this.state.exposure >= 70 && !this.highExpWarned) {
          this.highExpWarned = true;
          this.triggerProactiveComment('high_exposure');
        } else if (this.state.exposure < 40) {
          this.highExpWarned = false;
        }

        // Cảnh báo thọ nguyên
        if (!realm.isImmortalLifespan) {
          const left = maxLife - this.state.age;
          if (left <= 15 && left > 0 && !this.lifespanWarned) {
            this.lifespanWarned = true;
            this.triggerProactiveComment('lifespan_warn');
          }
          if (this.state.age >= maxLife) {
            this.state.age = maxLife;
            this.emit('lifespan_ended');
          }
        }
      }

      return { qiGain, essenceGain, deltaYears };
    }

    start() {
      this.load();
      if (this.timer) clearInterval(this.timer);
      this.timer = setInterval(() => {
        const now = Date.now();
        const dt = Math.min(2, (now - this.state.lastTickAt) / 1000);
        this.state.lastTickAt = now;
        if (this.state.initialized) {
          const realm = this.getRealm();
          const expired = !realm.isImmortalLifespan && this.state.age >= this.getMaxLifespan();
          if (!expired) {
            this.stepSimulation(dt, false);
          }
          this.emit('tick');
          if (now - this.lastSaveAt >= 5000) {
            this.save();
          }
        }
      }, 150);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.save();
        } else {
          this.handleResume();
        }
      });
    }

    handleResume() {
      if (!this.state.initialized) return;
      const now = Date.now();
      const elapsedSec = (now - this.state.lastTickAt) / 1000;
      this.state.lastTickAt = now;
      if (elapsedSec >= 60) {
        const res = this.stepSimulation(elapsedSec, true);
        if (res && res.deltaYears > 0) {
          this.offlineSummary = {
            realSeconds: elapsedSec,
            years: res.deltaYears,
            qiGain: res.qiGain,
            essenceGain: Math.floor(res.essenceGain)
          };
          this.emit('offline_return', this.offlineSummary);
          this.triggerProactiveComment('offline', { offlineYears: res.deltaYears });
        }
        this.save();
      }
      this.emit('state');
    }

    serializeState() {
      return Object.assign({}, this.state, {
        qi: this.state.qi.toJSON()
      });
    }

    applySerializedState(raw) {
      const def = createDefaultState();
      this.state = Object.assign(def, raw || {});
      this.state.qi = BigNum.from(raw && raw.qi ? raw.qi : 0);
      if (!Array.isArray(this.state.ownedSanctuaries)) this.state.ownedSanctuaries = ['hut'];
      if (!Array.isArray(this.state.ownedMindArts)) this.state.ownedMindArts = ['quy_tuc'];
      if (!Array.isArray(this.state.logs)) this.state.logs = [];
      if (!Array.isArray(this.state.chatHistory)) this.state.chatHistory = [];
    }

    save() {
      try {
        this.lastSaveAt = Date.now();
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.serializeState()));
      } catch (err) {
        console.warn('[Save failed]', err);
      }
    }

    load() {
      try {
        const rawStr = localStorage.getItem(SAVE_KEY);
        if (!rawStr) return;
        const parsed = JSON.parse(rawStr);
        this.applySerializedState(parsed);
        if (this.state.initialized && this.state.lastTickAt) {
          const elapsedSec = (Date.now() - this.state.lastTickAt) / 1000;
          this.state.lastTickAt = Date.now();
          if (elapsedSec >= 60) {
            const res = this.stepSimulation(elapsedSec, true);
            if (res && res.deltaYears > 0) {
              this.offlineSummary = {
                realSeconds: elapsedSec,
                years: res.deltaYears,
                qiGain: res.qiGain,
                essenceGain: Math.floor(res.essenceGain)
              };
            }
          }
        }
      } catch (err) {
        console.warn('[Load failed]', err);
      }
    }

    utf8ToBase64(str) {
      if (typeof TextEncoder !== 'undefined') {
        const bytes = new TextEncoder().encode(str);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        return btoa(binary);
      }
      return btoa(unescape(encodeURIComponent(str)));
    }

    base64ToUtf8(b64) {
      const cleaned = String(b64).replace(/\s+/g, '');
      const binary = atob(cleaned);
      if (typeof TextDecoder !== 'undefined') {
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return new TextDecoder().decode(bytes);
      }
      return decodeURIComponent(escape(binary));
    }

    /**
     * Compact Zalo/Messenger-safe Base64 save code (~900-1500 chars, never truncated)
     */
    exportSaveBase64() {
      const full = this.serializeState();
      full.logs = (full.logs || []).slice(0, 6);
      full.chatHistory = (full.chatHistory || []).slice(-4);
      const json = JSON.stringify(full);
      return 'TSTD1:' + this.utf8ToBase64(json);
    }

    /**
     * Full JSON string for downloading as .json save file (keeps full logs & chat)
     */
    exportSaveJson() {
      return JSON.stringify(this.serializeState(), null, 2);
    }

    /**
     * Flexible importer: accepts TSTD1:Base64, raw Base64 (ignoring newlines/spaces), or raw JSON file text.
     */
    importSaveBase64(code) {
      try {
        let raw = String(code || '').trim();
        if (!raw) return { ok: false, msg: 'Chưa dán mã Save hoặc chọn file Save.' };

        let parsed;
        if (raw.startsWith('{')) {
          parsed = JSON.parse(raw);
        } else {
          if (raw.startsWith('TSTD1:')) raw = raw.slice(6);
          const json = this.base64ToUtf8(raw);
          parsed = JSON.parse(json);
        }

        if (typeof parsed.s !== 'number' || !parsed.qi) {
          return {
            ok: false,
            msg: 'Mã Save này không thuộc bản Trường Sinh Tu Đạo này (lưu ý: bản cũ có Đạo Lữ và bản mới có Khí Linh AI dùng mã khác nhau).'
          };
        }

        this.applySerializedState(parsed);
        this.state.initialized = true;
        this.state.lastTickAt = Date.now();
        this.save();
        this.emit('state');
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          msg: 'Mã lưu bị thiếu ký tự hoặc sai định dạng. Hãy thử dùng nút "Tải File Save (.json)" để gửi sang máy khác cho chắc chắn.'
        };
      }
    }

    updateAIConfig(partial) {
      this.aiConfig = Object.assign({}, this.aiConfig, partial);
      saveAIConfig(this.aiConfig);
      this.emit('ai_config', this.aiConfig);
    }

    resetAll() {
      localStorage.removeItem(SAVE_KEY);
      this.state = createDefaultState();
      this.emit('state');
    }
  }

  TSTD.GameEngine = GameEngine;
})(window);
