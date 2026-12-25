/**
 * Infinite Realm System for "Trường Sinh Tu Đạo"
 *
 * - Nhân giới: Luyện Khí (13 tầng) → Trúc Cơ → Kết Đan → Nguyên Anh → Hóa Thần
 * - Linh giới: Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp
 * - Tiên giới: Chân Tiên → Huyền Tiên → Kim Tiên → Thái Ất Ngọc Tiên → Đại La → Chuẩn Thánh → Thánh Nhân → Hỗn Nguyên → Đạo Tổ
 * - Sau Đạo Tổ: "Hồng Mông cảnh thứ 1, 2, 3…", vô hạn
 *
 * Index s (0-based):
 * - s < 13: Luyện Khí tầng s + 1
 * - s >= 13: m = floor((s - 13) / 4) + 1, k = (s - 13) % 4
 * Required Qi for step s: 30 * 1.55^s
 */
(function (global) {
  'use strict';

  const TSTD = (global.TSTD = global.TSTD || {});
  const { BigNum } = TSTD;

  const STAGES = ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Viên mãn'];

  // 1-indexed major realms starting at Trúc Cơ (m = 1)
  const MAJOR_REALMS = [
    null, // m = 0 reserved for Luyện Khí
    // Nhân giới (m = 1..4)
    { name: 'Trúc Cơ', tier: 'mortal', lifespan: 300 },
    { name: 'Kết Đan', tier: 'mortal', lifespan: 600 },
    { name: 'Nguyên Anh', tier: 'mortal', lifespan: 1200 },
    { name: 'Hóa Thần', tier: 'mortal', lifespan: 3000 },
    // Linh giới (m = 5..8)
    { name: 'Luyện Hư', tier: 'spirit', lifespan: 10000 },
    { name: 'Hợp Thể', tier: 'spirit', lifespan: 30000 },
    { name: 'Đại Thừa', tier: 'spirit', lifespan: 80000 },
    { name: 'Độ Kiếp', tier: 'spirit', lifespan: 200000 },
    // Tiên giới (m = 9..17) — Dữ Thiên Đồng Thọ
    { name: 'Chân Tiên', tier: 'immortal', lifespan: null },
    { name: 'Huyền Tiên', tier: 'immortal', lifespan: null },
    { name: 'Kim Tiên', tier: 'immortal', lifespan: null },
    { name: 'Thái Ất Ngọc Tiên', tier: 'immortal', lifespan: null },
    { name: 'Đại La', tier: 'immortal', lifespan: null },
    { name: 'Chuẩn Thánh', tier: 'immortal', lifespan: null },
    { name: 'Thánh Nhân', tier: 'immortal', lifespan: null },
    { name: 'Hỗn Nguyên', tier: 'immortal', lifespan: null },
    { name: 'Đạo Tổ', tier: 'immortal', lifespan: null }
  ];

  const TIER_INFO = {
    mortal: {
      id: 'mortal',
      name: 'Nhân Giới',
      qiName: 'Linh Khí',
      currency: 'Linh Thạch',
      accent: '#5fd0aa',
      secondary: '#d8c28a',
      spiritColor: '#6ef0c4',
      desc: 'Phàm trần vạn dặm, linh khí mỏng manh, ẩn mình tu tâm.'
    },
    spirit: {
      id: 'spirit',
      name: 'Linh Giới',
      qiName: 'Chân Nguyên',
      currency: 'Linh Tinh',
      accent: '#6cc2f5',
      secondary: '#c8dff5',
      spiritColor: '#8ce2ff',
      desc: 'Linh sơn ngàn trượng, vạn tộc tranh phong, thiên địa rộng lớn.'
    },
    immortal: {
      id: 'immortal',
      name: 'Tiên Giới',
      qiName: 'Tiên Khí',
      currency: 'Tiên Ngọc',
      accent: '#f0c869',
      secondary: '#fff0c4',
      spiritColor: '#ffe38f',
      desc: 'Cửu thiên vân hải, dữ thiên đồng thọ, đạo vận trường tồn.'
    },
    chaos: {
      id: 'chaos',
      name: 'Hồng Mông',
      qiName: 'Hồng Mông Tử Khí',
      currency: 'Hồng Mông Khí',
      accent: '#c792ff',
      secondary: '#f5d284',
      spiritColor: '#e2b8ff',
      desc: 'Siêu thoát đại đạo, vô tướng vô cùng, hít thở nuốt tinh hà.'
    }
  };

  /**
   * Decode step index s into full realm metadata.
   */
  function getRealmInfo(s) {
    const step = Math.max(0, Math.floor(Number(s) || 0));
    const requiredQi = BigNum.pow(1.55, step).mul(30);

    if (step < 13) {
      const floor = step + 1;
      const tier = TIER_INFO.mortal;
      return {
        s: step,
        m: 0,
        k: step,
        tierId: 'mortal',
        tierName: tier.name,
        tier,
        majorName: 'Luyện Khí',
        stageName: `Tầng ${floor}`,
        fullName: `Luyện Khí Tầng ${floor}`,
        shortName: `Luyện Khí ${floor}`,
        lifespan: 100 + Math.floor((floor / 13) * 50), // 103 -> 150 năm
        isImmortalLifespan: false,
        requiredQi,
        isMajorBreakthrough: step === 12,
        isAscension: false,
        ascensionTarget: null,
        baseBreakChance: step === 12 ? 0.68 : 0.92
      };
    }

    const m = Math.floor((step - 13) / 4) + 1;
    const k = (step - 13) % 4;
    const stageName = STAGES[k];

    let majorName;
    let tierId;
    let lifespan;

    if (m < MAJOR_REALMS.length) {
      const entry = MAJOR_REALMS[m];
      majorName = entry.name;
      tierId = entry.tier;
      lifespan = entry.lifespan;
    } else {
      const hongMongIndex = m - 17;
      majorName = `Hồng Mông cảnh thứ ${hongMongIndex}`;
      tierId = 'chaos';
      lifespan = null;
    }

    const tier = TIER_INFO[tierId];
    const isMajorBreakthrough = k === 3;
    let isAscension = false;
    let ascensionTarget = null;

    if (isMajorBreakthrough) {
      if (m === 4) {
        isAscension = true;
        ascensionTarget = 'Linh Giới';
      } else if (m === 8) {
        isAscension = true;
        ascensionTarget = 'Tiên Giới';
      } else if (m === 17) {
        isAscension = true;
        ascensionTarget = 'Hồng Mông Cảnh';
      }
    }

    // Major breakthroughs & ascensions reward "Cẩu Đạo" preparation (Dao Core compression + pills)
    let baseBreakChance = 0.88;
    if (isAscension) baseBreakChance = 0.55;
    else if (isMajorBreakthrough) baseBreakChance = 0.66;

    return {
      s: step,
      m,
      k,
      tierId,
      tierName: tier.name,
      tier,
      majorName,
      stageName,
      fullName: `${majorName} · ${stageName}`,
      shortName: `${majorName} (${stageName})`,
      lifespan,
      isImmortalLifespan: lifespan === null,
      requiredQi,
      isMajorBreakthrough,
      isAscension,
      ascensionTarget,
      baseBreakChance
    };
  }

  /**
   * Natural meridian Qi intake per second for step s.
   * Designed so this is a serene "character absorbing Qi" experience — NOT a grindy clicker.
   * Base scales gracefully with 1.55^s, modulated by a gentle meditative curve so higher stages
   * feel weightier while sanctuaries, mind techniques, and low exposure keep progression flowing
   * infinitely into Hồng Mông without ever hitting a mathematical brick wall.
   */
  function getNaturalBaseQiPerSec(s) {
    const step = Math.max(0, Math.floor(Number(s) || 0));
    const req = BigNum.pow(1.55, step).mul(30);
    // Target unbuffed meditation time per stage: ~16s at s=0, gently lengthening to ~75s-160s at higher tiers
    const gentleSeconds = 16 + Math.min(step, 80) * 1.45 + Math.log1p(Math.max(0, step - 80)) * 22;
    return req.div(gentleSeconds);
  }

  function getArtPath(gender, tierId) {
    if (tierId === 'chaos') {
      return 'assets/art/chaos_formless.jpg';
    }
    const g = gender === 'female' ? 'female' : 'male';
    return `assets/art/${g}_${tierId}.jpg`;
  }

  TSTD.Realms = {
    STAGES,
    TIER_INFO,
    getRealmInfo,
    getNaturalBaseQiPerSec,
    getArtPath
  };
})(window);
