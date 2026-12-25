/**
 * Content & World Lore Data for "Trường Sinh Tu Đạo"
 * Sanctuaries, Mind Techniques, Cẩu Đạo Provisions, World Chronicles, Interactive Encounters.
 */
(function (global) {
  'use strict';

  const TSTD = (global.TSTD = global.TSTD || {});

  // Nơi Ẩn Cư (Linh Địa) — mở dần theo cảnh giới, không cần cày 100 cấp
  const SANCTUARIES = [
    {
      id: 'hut',
      name: 'Túp Lều Chân Núi',
      tier: 'mortal',
      minS: 0,
      cost: 0,
      qiMult: 1.0,
      stealthPerYear: 1.4,
      desc: 'Góc núi hẻo lánh dưới tán tùng cổ, ít người qua lại, đủ để bắt đầu hít thở linh khí.'
    },
    {
      id: 'cave',
      name: 'Thâm Sơn Cổ Động',
      tier: 'mortal',
      minS: 6,
      cost: 120,
      qiMult: 1.45,
      stealthPerYear: 2.2,
      desc: 'Động đá khuất sau thác sương, đặt thêm vài viên đá che cửa là tách biệt hồng trần.'
    },
    {
      id: 'valley',
      name: 'U Cốc Linh Tuyền',
      tier: 'mortal',
      minS: 13,
      cost: 480,
      qiMult: 2.1,
      stealthPerYear: 3.0,
      desc: 'Thung lũng ẩn mật có mạch suối linh khí êm đềm, rất hợp cho tu sĩ Trúc Cơ nén đạo cơ.'
    },
    {
      id: 'hidden_grove',
      name: 'Tĩnh Tâm Trúc Lâm',
      tier: 'mortal',
      minS: 21,
      cost: 1800,
      qiMult: 3.0,
      stealthPerYear: 4.0,
      desc: 'Rừng trúc mờ sương tự sinh mê trận thiên nhiên, Nguyên Anh bình thường khó lòng dò xét.'
    },
    {
      id: 'spirit_peak',
      name: 'Vân Đỉnh Linh Sơn',
      tier: 'spirit',
      minS: 29,
      cost: 6500,
      qiMult: 4.4,
      stealthPerYear: 4.8,
      desc: 'Vách núi cheo leo trên tầng mây Linh Giới, linh khí cuộn xoáy nhưng ít ai buồn đặt chân.'
    },
    {
      id: 'secret_grotto',
      name: 'Thất Tinh Ẩn Phủ',
      tier: 'spirit',
      minS: 37,
      cost: 24000,
      qiMult: 6.5,
      stealthPerYear: 6.0,
      desc: 'Động thiên bỏ hoang từ thời thượng cổ, che giấu thiên cơ cực tốt trước khi độ đại kiếp.'
    },
    {
      id: 'immortal_isle',
      name: 'Phù Không Tiên Đảo',
      tier: 'immortal',
      minS: 45,
      cost: 90000,
      qiMult: 10.0,
      stealthPerYear: 7.5,
      desc: 'Hòn đảo mây trôi dạt ngoài rìa Tiên Giới, tránh xa mọi tranh đấu tiên triều.'
    },
    {
      id: 'void_pavilion',
      name: 'Thái Sơ Tĩnh Điện',
      tier: 'immortal',
      minS: 61,
      cost: 350000,
      qiMult: 16.0,
      stealthPerYear: 9.0,
      desc: 'Cổ điện cô tịch giữa biển mây kim quang, trăm vạn năm không một bóng khách.'
    },
    {
      id: 'chaos_sea',
      name: 'Hồng Mông Tinh Hải',
      tier: 'chaos',
      minS: 81,
      cost: 1200000,
      qiMult: 28.0,
      stealthPerYear: 12.0,
      desc: 'Giữa dòng tinh vân sơ khai vô biên, nhân quả khó chạm, hít thở hòa cùng đại đạo.'
    }
  ];

  // Tâm Pháp Nhập Định (Cẩu Đạo)
  const MIND_ARTS = [
    {
      id: 'quy_tuc',
      name: 'Quy Tức Tĩnh Tâm Quyết',
      minS: 0,
      cost: 0,
      qiMult: 1.0,
      breakBonus: 0.02,
      desc: 'Học theo thần quy nín thở dưỡng sinh, linh khí chậm nhưng thuần, cực khó bị phát giác.'
    },
    {
      id: 'kho_moc',
      name: 'Khô Mộc Trường Sinh Công',
      minS: 8,
      cost: 180,
      qiMult: 1.38,
      breakBonus: 0.05,
      desc: 'Ngoài như gỗ mục vô hại, trong sinh cơ dồi dào, giữ vững tâm cảnh qua trăm năm.'
    },
    {
      id: 'an_thien',
      name: 'Ẩn Thiên Dưỡng Khí Lục',
      minS: 17,
      cost: 950,
      qiMult: 1.95,
      breakBonus: 0.08,
      desc: 'Thu liễm toàn bộ khí tức Kết Đan về bằng phàm nhân, kẻ mạnh lướt qua cũng làm ngơ.'
    },
    {
      id: 'thai_hu',
      name: 'Thái Hư Quy Nguyên Điển',
      minS: 29,
      cost: 5200,
      qiMult: 2.9,
      breakBonus: 0.10,
      desc: 'Tâm pháp Linh Giới lấy tĩnh chế động, tự động hóa giải tâm ma khi bế quan dài hạn.'
    },
    {
      id: 'bat_dong',
      name: 'Bất Động Tiên Tâm Kinh',
      minS: 45,
      cost: 42000,
      qiMult: 4.6,
      breakBonus: 0.12,
      desc: 'Tiên triều đổi chủ mặc người, một thân tiên khí chỉ thu không phát.'
    },
    {
      id: 'hon_nguyen',
      name: 'Hỗn Nguyên Vô Lượng Thư',
      minS: 65,
      cost: 280000,
      qiMult: 7.5,
      breakBonus: 0.14,
      desc: 'Đạo vận tự xoay trong đan điền, nhìn vạn kiếp trôi qua như mây khói.'
    },
    {
      id: 'hong_mong_kinh',
      name: 'Hồng Mông Vô Tướng Kinh',
      minS: 81,
      cost: 1500000,
      qiMult: 12.5,
      breakBonus: 0.16,
      desc: 'Vô tướng, vô niệm, vô biên — mỗi nhịp thở là một kỷ nguyên sinh diệt.'
    }
  ];

  // Đan Dược & Pháp Bảo Bảo Mệnh (chuẩn Cẩu Đạo)
  const PROVISIONS = [
    {
      id: 'stealth_talisman',
      name: 'Ẩn Tức Phù',
      baseCost: 45,
      desc: 'Xóa nhòa khí tức, giảm ngay 25% Độ Bộc Lộ để giữ tâm cảnh "Tâm Như Chỉ Thủy".'
    },
    {
      id: 'break_pill',
      name: 'Phá Cảnh Đan',
      baseCost: 85,
      desc: 'Uống trước khi đột phá: cộng thẳng +18% tỉ lệ thành công cho lần phá cảnh kế tiếp.'
    },
    {
      id: 'lifespan_pill',
      name: 'Dưỡng Thọ Đan',
      baseCost: 110,
      desc: 'Bồi bổ sinh cơ: tăng +35 năm Thọ Nguyên (ở Tiên Giới trở lên giúp trấn áp Kỷ Nguyên Kiếp).'
    },
    {
      id: 'substitute_puppet',
      name: 'Thế Thân Khôi Lỗi',
      baseCost: 220,
      desc: 'Bảo vật trấn phái của Cẩu Đạo: tự động đỡ thay 1 lần tử kiếp / đột phá đại cảnh giới thất bại.'
    }
  ];

  // Nhật Ký Thế Sự theo từng Giới Diện
  const WORLD_LOGS = {
    mortal: [
      'Ngoài sơn cốc, hai gia tộc tu tiên tranh đoạt một mỏ linh thạch nhỏ đến lưỡng bại câu thương. Ngươi vẫn đóng cửa động, thở đều đặn.',
      'Một vị thiên kiêu Trúc Cơ trẻ tuổi ngang qua chân núi, khí thế ngút trời. Mấy chục năm sau nghe tin đã vẫn lạc trong bí cảnh.',
      'Vương triều phàm trần dưới núi đổi chủ thêm một lần nữa. Cành tùng trước cửa động lại mọc dài thêm một tấc.',
      'Sương thu giăng kín vách đá. Một đàn hạc trắng bay ngang qua thung lũng rồi biến mất vào mây mù.',
      'Nghe đồn Đông Hoang mở ra di tích cổ tu, hàng ngàn tán tu đổ xô đi tranh bảo. Ngươi chỉ lặng lẽ gia cố thêm một lớp đá che cửa động.',
      'Mưa đêm rả rích suốt ba tháng liền. Linh khí trong không khí sạch sẽ hơn thường ngày, đan điền ấm áp lạ thường.',
      'Có tiếng kiếm khí xé gió rất xa ngoài chân trời, thoáng chốc lại chìm vào tĩnh lặng. Ngươi thu liễm toàn bộ hơi thở về như gỗ mục.',
      'Một lão tiều phu ngày xưa hay đốn củi dưới chân núi đã hóa thành nắm đất vàng. Thời gian trôi thật nhẹ mà thật tàn nhẫn.'
    ],
    spirit: [
      'Một đại tông môn Linh Giới sụp đổ sau trận chiến kéo dài ba trăm năm. Đỉnh núi vô danh nơi ngươi ẩn cư vẫn phủ đầy mây trắng.',
      'Linh triều trăm năm mới có một lần tràn qua tầng mây, mang theo hơi thở lạnh thanh khiết thấm vào kinh mạch.',
      'Cổ tộc phương Tây xuất thế tuyên chiến với vạn tộc, thiên địa biến sắc suốt nửa năm. Ngươi ngồi yên bất động như tượng đá.',
      'Hư ảnh Nguyên Anh sau lưng rung nhẹ theo từng nhịp hít thở, linh khí quanh vách núi tự kết thành vòng xoáy yên bình.',
      'Một luồng thần thức Đại Thừa quét ngang trăm vạn dặm rồi rời đi, hoàn toàn bỏ qua hang động tĩnh lặng của ngươi.'
    ],
    immortal: [
      'Tiên triều phương Nam tổ chức Bàn Đào thịnh hội, chư tiên tề tựu khoe thần thông. Ngươi ở rìa vân hải lặng lẽ pha một ấm linh trà.',
      'Một vị Kim Tiên kiêu ngạo phá vỡ thiên quy bị lôi phạt hóa tro. Đạo vận trên tiên đảo của ngươi vẫn xoay chậm đều đặn.',
      'Biển mây vàng dưới chân dâng lên rồi hạ xuống suốt ngàn năm, vạn vật trong mắt đã hóa thành một nhịp thở thong dong.',
      'Tiên cung xa xa thắp sáng đèn lưu ly suốt một kỷ nguyên rồi lại tắt. Chỉ có đốm ngọc quang bên vai vẫn lặng lẽ đồng hành.'
    ],
    chaos: [
      'Một phương đại thiên thế giới sinh ra rồi tàn lụi ở rìa tinh vân. Hơi thở của ngươi vừa kịp hoàn thành một chu thiên.',
      'Dòng sông tinh quang uốn lượn chảy vào đạo ảnh vô tướng, không còn phân biệt thời gian hay phương hướng.',
      'Hồng Mông tử khí tụ tán vô định. Giữa hư không vĩnh hằng, chỉ còn đạo tâm bất động và tiếng cà khịa quen thuộc của Mặc Ngọc.',
      'Ngàn vạn kỷ nguyên lướt qua như giọt sương trên lá. Con đường trường sinh vốn không có đích đến, chỉ có tự tại.'
    ]
  };

  // Kỳ Ngộ Cẩu Đạo (2–3 lựa chọn rõ ràng giữa Cẩu / Trung dung / Liều)
  const ENCOUNTERS = [
    {
      id: 'ruin_rumor',
      minTier: 'mortal',
      title: 'Tin Đồn Cổ Động Xuất Thế',
      desc: 'Cách nơi ẩn cư ba trăm dặm bỗng tỏa ra cột sáng xanh ngọc — nghi là động phủ tiền bối mở cửa. Rất nhiều tu sĩ quanh vùng đang ùn ùn kéo tới.',
      choices: [
        {
          label: 'Đóng kín cửa động, giả điếc làm ngơ (Cẩu)',
          tag: 'An toàn',
          tone: 'safe',
          effect: { exposure: -12, qiPct: 0.08, essence: 25 },
          result: 'Ngươi củng cố thêm trận ẩn tức rồi tiếp tục tĩnh tọa. Mấy tháng sau nghe tin cổ động là bẫy đoạt xá, mười người vào chín người không ra.'
        },
        {
          label: 'Đợi nửa năm sau, lén nhặt mảnh vụn bên ngoài',
          tag: 'Khéo léo',
          tone: 'balanced',
          effect: { exposure: 4, qiPct: 0.16, essence: 70 },
          result: 'Khi đám đông đã chém giết rồi rút hết, ngươi lặng lẽ nhặt được vài mảnh linh thảo sót lại trong bụi cỏ mà không để lại dấu vết.'
        },
        {
          label: 'Lập tức xông vào tranh đoạt cơ duyên (Liều)',
          tag: 'Rủi ro cao',
          tone: 'risky',
          effect: { exposure: 26, qiPct: 0.35, essence: 160, failChance: 0.35, failYears: 8 },
          result: 'Ngươi liều mình đoạt được một bình linh dịch quý giá, nhưng khí tức bị không ít kẻ nhớ mặt!',
          failResult: 'Bên trong hỗn chiến kinh hoàng! Ngươi vội bỏ chạy trối chết, hao tổn nguyên khí và bị lộ hành tung.'
        }
      ]
    },
    {
      id: 'injured_cultivator',
      minTier: 'mortal',
      title: 'Kẻ Trọng Thương Ngang Qua',
      desc: 'Một tu sĩ áo rách đầy máu loạng choạng ngã gục ngoài sườn núi, tay nắm chặt một chiếc túi trữ vật tỏa linh quang mờ nhạt. Phía xa có tiếng truy sát.',
      choices: [
        {
          label: 'Thu liễm hơi thở về 0, không nhúng tay vào nhân quả',
          tag: 'Cẩu Đạo',
          tone: 'safe',
          effect: { exposure: -10, qiPct: 0.06, essence: 20 },
          result: 'Kẻ truy sát lướt ngang qua đỉnh đầu mà không hề nhận ra ngươi. Không dính nhân quả, tâm cảnh thêm một phần trong sáng.'
        },
        {
          label: 'Lén ném một viên thảo dược từ xa rồi rời đi ngay',
          tag: 'Thiện duyên',
          tone: 'balanced',
          effect: { exposure: 6, qiPct: 0.12, essence: 85 },
          result: 'Không lộ diện, không lưu tên. Người kia may mắn thoát kiếp, để lại một khối linh thạch cảm tạ dưới gốc tùng.'
        },
        {
          label: 'Nhân cơ hội đoạt túi trữ vật (Liều)',
          tag: 'Nhân quả nặng',
          tone: 'risky',
          effect: { exposure: 30, qiPct: 0.25, essence: 210, failChance: 0.4, failYears: 10 },
          result: 'Ngươi lấy được không ít tài nguyên, nhưng trên túi trữ vật có ấn ký truy tung mờ nhạt khiến Độ Bộc Lộ tăng vọt!',
          failResult: 'Kẻ truy sát ập tới đúng lúc ngươi thò tay! Vất vả lắm mới thoát thân, tổn hao không ít nguyên khí.'
        }
      ]
    },
    {
      id: 'wandering_merchant',
      minTier: 'mortal',
      title: 'Lão Đạo Sĩ Bán Đồ Lạ',
      desc: 'Một lão đạo sĩ gầy gò dừng chân ngoài bìa rừng, rao bán một nén "Tĩnh Tâm Cổ Hương" trông cũ kỹ nhưng tỏa mùi đàn hương lạ lùng.',
      choices: [
        {
          label: 'Không giao dịch với người lạ, lẳng lặng rút lui',
          tag: 'Cẩn trọng',
          tone: 'safe',
          effect: { exposure: -8, qiPct: 0.07, essence: 15 },
          result: 'Tránh được phiền phức không rõ nguồn gốc, trở về động phủ an tâm điều tức.'
        },
        {
          label: 'Hóa trang đổi dung mạo rồi mua bằng linh thạch lẻ',
          tag: 'Cao tay',
          tone: 'balanced',
          effect: { exposure: 2, qiPct: 0.22, essence: 40 },
          result: 'Nén cổ hương quả thực là vật thật! Đốt lên trong động phủ khiến linh khí hội tụ thuần khiết hẳn một đoạn.'
        }
      ]
    },
    {
      id: 'spirit_rain',
      minTier: 'mortal',
      title: 'Đêm Linh Vũ Ngàn Năm',
      desc: 'Bầu trời đêm bỗng đổ xuống cơn mưa bụi phát sáng nhẹ — thiên địa linh vũ hiếm gặp. Ra ngoài hứng trực tiếp sẽ hấp thu cực nhanh, nhưng dễ bị kẻ khác dò thấy khí tức.',
      choices: [
        {
          label: 'Ở nguyên trong động phủ, chỉ hứng phần sương lọt qua khe đá',
          tag: 'Ổn thỏa',
          tone: 'safe',
          effect: { exposure: -6, qiPct: 0.18, essence: 45 },
          result: 'Tuy không hưởng trọn cơn mưa, nhưng tuyệt đối an toàn và linh khí cực kỳ ôn hòa.'
        },
        {
          label: 'Ngồi hẳn lên mỏm đá cao mở rộng toàn bộ kinh mạch',
          tag: 'Hấp thu mạnh',
          tone: 'risky',
          effect: { exposure: 18, qiPct: 0.40, essence: 90, failChance: 0.2, failYears: 4 },
          result: 'Linh vũ rót thẳng vào đan điền như suối nguồn! Chỉ tiếc linh quang tỏa sáng hơi rực khiến quanh vùng chú ý.',
          failResult: 'Linh khí quá cuồng bạo làm kinh mạch hơi nghẽn, phải mất vài năm điều dưỡng lại.'
        }
      ]
    },
    {
      id: 'ancient_stele',
      minTier: 'spirit',
      title: 'Tàn Bi Đạo Vận Trôi Ngang',
      desc: 'Một mảnh bia đá cổ khắc đạo văn mơ hồ trôi dạt qua biển mây gần linh sơn của ngươi. Nhìn kỹ có thể ngộ ra huyền cơ, nhưng cũng có thể chứa thần niệm của đại năng thượng cổ.',
      choices: [
        {
          label: 'Chỉ quan sát từ xa qua khe mây, tuyệt đối không dùng thần thức chạm vào',
          tag: 'Cẩu Đạo đỉnh cao',
          tone: 'safe',
          effect: { exposure: -10, qiPct: 0.16, essence: 120 },
          result: 'Ngươi ngộ ra vài nét đạo vận rồi để mảnh bia trôi tiếp. An toàn tuyệt đối!'
        },
        {
          label: 'Thả một tia thần niệm thăm dò đạo văn bên trong',
          tag: 'Đánh cược ngộ tính',
          tone: 'risky',
          effect: { exposure: 22, qiPct: 0.42, essence: 260, failChance: 0.3, failYears: 20 },
          result: 'Đạo văn bừng sáng truyền vào thức hải một đoạn tâm đắc vô giá!',
          failResult: 'Một luồng kiếm ý tàn dư bật ra làm thức hải rung chuyển, may mà ngươi cắt đứt thần niệm kịp lúc.'
        }
      ]
    },
    {
      id: 'cosmic_echo',
      minTier: 'immortal',
      title: 'Tiếng Vọng Từ Kỷ Nguyên Trước',
      desc: 'Giữa vùng vân hải tịch mịch bỗng vọng lại một tiếng chuông đạo âm từ vết nứt thời không, khiến đạo vận quanh thân ngươi cộng hưởng mạnh mẽ.',
      choices: [
        {
          label: 'Thu tâm giữ tĩnh, chỉ lắng nghe dư âm mà không tiến lại vết nứt',
          tag: 'Tự tại',
          tone: 'safe',
          effect: { exposure: -14, qiPct: 0.22, essence: 300 },
          result: 'Một tiếng chuông rửa sạch tạp niệm ngàn năm, đạo cơ càng thêm kiên cố bất hoại.'
        },
        {
          label: 'Đưa một sợi đạo niệm bước vào vết nứt tìm cổ bảo',
          tag: 'Mạo hiểm',
          tone: 'risky',
          effect: { exposure: 24, qiPct: 0.48, essence: 650, failChance: 0.32, failYears: 50 },
          result: 'Từ trong vết nứt rơi ra một giọt Hỗn Độn Linh Dịch, đạo hạnh tăng tiến vượt bậc!',
          failResult: 'Luồng loạn lưu thời không suýt cuốn phăng đạo niệm, khiến thiên cơ quanh ngươi dao động dữ dội.'
        }
      ]
    }
  ];

  TSTD.Data = {
    SANCTUARIES,
    MIND_ARTS,
    PROVISIONS,
    WORLD_LOGS,
    ENCOUNTERS
  };
})(window);
