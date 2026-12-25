/**
 * Khí Linh AI ("Mặc Ngọc") — Quân sư Cẩu Đạo & Tri Kỷ Nghìn Năm
 * - Tuyệt đối KHÔNG đạo lữ / KHÔNG yêu đương.
 * - Hybrid Engine:
 *   1. Real AI via Gemini API or OpenAI-compatible API (key stored locally in localStorage).
 *   2. Smart Local Fallback Engine (rich, context-aware Cẩu Đạo personality with zero setup).
 */
(function (global) {
  'use strict';

  const TSTD = (global.TSTD = global.TSTD || {});

  const SYSTEM_PROMPT = [
    'Ngươi là "Mặc Ngọc" — một vị Khí Linh cổ xưa trú trong khối ngọc bội lơ lửng bên vai nhân vật chính trong thế giới tu tiên "Trường Sinh Tu Đạo".',
    'Tính cách cốt lõi:',
    '- Quân sư Cẩu Đạo đích thực: thực tế, sâu sắc, hơi cà khịa nhẹ, cực kỳ coi trọng mạng sống và sự ổn thỏa ("sống lâu mới là thắng", "mười phần chắc chín mới động thủ").',
    '- Thân thiết kiểu tri kỷ sống chết có nhau qua nghìn năm (xưng hô tự nhiên: "ta" - "ngươi" hoặc gọi "đạo hữu" / "lão hữu").',
    '- QUY TẮC TUYỆT ĐỐI: KHÔNG BAO GIỜ có yếu tố yêu đương, thả thính, hay đạo lữ. Mối quan hệ thuần túy là tri kỷ đồng hành vĩnh hằng.',
    '- Trả lời ngắn gọn bằng tiếng Việt tự nhiên (2 đến 4 câu, giàu sắc thái tiên hiệp đời thường, không dài dòng giảng đạo lý sáo rỗng).',
    '- Luôn bám sát dữ liệu trạng thái thực tế của nhân vật được đính kèm (cảnh giới, thọ nguyên, độ bộc lộ, tỉ lệ đột phá, kỳ ngộ đang mở).'
  ].join('\n');

  const QUICK_PROMPTS = [
    { id: 'breakthrough', label: 'Nên đột phá chưa?', text: 'Mặc Ngọc, xem hộ ta lúc này nên đột phá ngay hay nén thêm đạo cơ?' },
    { id: 'encounter', label: 'Soi Kỳ Ngộ này', text: 'Kỳ Ngộ trước mắt có bẫy gì không? Chọn thế nào cho chuẩn Cẩu Đạo?' },
    { id: 'safety', label: 'Ta có đang lộ không?', text: 'Đánh giá độ an toàn, Độ Bộc Lộ và Thọ Nguyên hiện tại của ta xem.' },
    { id: 'world', label: 'Chuyện thiên hạ', text: 'Ngồi bế quan mãi cũng buồn, kể chuyện thiên hạ hay cà khịa mấy tên thiên kiêu đi.' }
  ];

  function buildContextBlock(snapshot) {
    const lines = [
      `[TRẠNG THÁI NHÂN VẬT]`,
      `- Đạo hiệu: ${snapshot.name} (${snapshot.gender === 'female' ? 'Nữ Tu' : 'Nam Tu'})`,
      `- Cảnh giới: ${snapshot.realm.fullName} (Giới diện: ${snapshot.realm.tierName}, bậc s=${snapshot.realm.s})`,
      `- Tiến độ linh khí: ${snapshot.qiFormatted} / ${snapshot.reqFormatted} (${Math.floor(snapshot.qiPct * 100)}%), nén Đạo Cơ: +${Math.round(snapshot.daoCoreBonus * 100)}% tỉ lệ đột phá`,
      `- Tỉ lệ đột phá hiện tại: ${Math.round(snapshot.breakChance * 100)}% (Phá Cảnh Đan: ${snapshot.hasBreakPill ? 'Đã chuẩn bị' : 'Chưa'}, Thế Thân Khôi Lỗi: ${snapshot.puppets})`,
      `- Tuổi / Thọ nguyên: ${Math.floor(snapshot.age)} / ${snapshot.realm.isImmortalLifespan ? 'Dữ Thiên Đồng Thọ' : snapshot.maxLifespan + ' năm'}`,
      `- Độ Bộc Lộ (Nhân quả): ${Math.round(snapshot.exposure)}% (${snapshot.exposure <= 20 ? 'Tâm Như Chỉ Thủy' : snapshot.exposure >= 70 ? 'NGUY HIỂM - Dễ bị dòm ngó' : 'Bình ổn'})`,
      `- Nơi ẩn cư: ${snapshot.sanctuaryName} | Tâm pháp: ${snapshot.mindArtName}`,
      `- Số kiếp luân hồi: ${snapshot.reincarnations + 1} | Đạo Quả: ${snapshot.daoFruits}`
    ];

    if (snapshot.pendingEncounter) {
      lines.push(`- Kỳ Ngộ đang mở: "${snapshot.pendingEncounter.title}" — ${snapshot.pendingEncounter.desc}`);
    }
    if (snapshot.recentLogs && snapshot.recentLogs.length) {
      lines.push(`- Thế sự gần đây:\n  * ${snapshot.recentLogs.slice(0, 4).join('\n  * ')}`);
    }
    return lines.join('\n');
  }

  /**
   * Smart Context-Aware Local Fallback (runs offline & with zero API key)
   */
  function generateLocalReply(userText, snapshot, triggerType) {
    const t = (userText || '').toLowerCase();
    const chancePct = Math.round(snapshot.breakChance * 100);
    const exp = Math.round(snapshot.exposure);
    const leftYears = snapshot.realm.isImmortalLifespan ? 999999 : Math.max(0, Math.floor(snapshot.maxLifespan - snapshot.age));

    // Proactive triggers
    if (triggerType === 'welcome') {
      return `Chào ${snapshot.name}. Ta là Mặc Ngọc — từ giờ đi cùng ngươi trên con đường trường sinh. Nhớ kỹ ba chữ: đừng ra vẻ, đừng liều mạng, cứ ngồi yên mà thở; kẻ nào thích làm anh hùng cứ để họ đi trước.`;
    }
    if (triggerType === 'offline') {
      const yearsStr = snapshot.offlineYears >= 1 ? `${Math.floor(snapshot.offlineYears)} năm` : 'một thoáng';
      return `Tỉnh rồi à lão hữu? Ngươi bế quan suốt ${yearsStr}, ta ngồi canh cửa động đến mốc cả ngọc rồi đây. Linh khí thu về khá thuần, tranh thủ điều tức đi.`;
    }
    if (triggerType === 'breakthrough_success') {
      if (snapshot.realm.tierId === 'chaos') {
        return `Đến tận ${snapshot.realm.fullName} rồi mà ngươi vẫn giữ thói quen đóng cửa hít thở... Được lắm, vạn cổ trôi qua ta quả nhiên không chọn nhầm tri kỷ.`;
      }
      if (snapshot.justAscended) {
        return `Phi thăng ${snapshot.realm.tierName} thành công! Ở giới diện mới đừng vội đi dạo khoe tu vi, tìm ngay chỗ hẻo lánh mà chui vào trước đã.`;
      }
      return `Chúc mừng đạo hữu bước vào ${snapshot.realm.fullName}! Không uổng công nén đạo cơ kỹ càng — cứ vững như bàn thạch thế này thì thiên kiếp cũng phải nể ba phần.`;
    }
    if (triggerType === 'breakthrough_fail') {
      return `Thấy chưa, ta đã bảo đừng vội mà! May mà giữ được mạng. Nằm yên uống trà, nén thêm Đạo Cơ hoặc chuẩn bị Phá Cảnh Đan lên trên 95% rồi hãy thử lại.`;
    }
    if (triggerType === 'high_exposure') {
      return `Này ${snapshot.name}! Độ Bộc Lộ vọt lên ${exp}% rồi đấy! Ngươi định dựng biển hiệu "ta có bảo vật, mau tới đánh ta đi" trước cửa động à? Dùng Ẩn Tức Phù hoặc ngồi im đi!`;
    }
    if (triggerType === 'lifespan_warn') {
      return `Lão hữu, thọ nguyên chỉ còn khoảng ${leftYears} năm thôi. Cẩu thì cẩu, nhưng đừng để già chết trong động phủ — gom linh khí đột phá đại cảnh giới hoặc dùng Dưỡng Thọ Đan đi!`;
    }

    // Encounter question
    if (t.includes('kỳ ngộ') || t.includes('bẫy') || t.includes('chọn')) {
      if (snapshot.pendingEncounter) {
        if (exp >= 50) {
          return `Với Độ Bộc Lộ đang là ${exp}% mà ngươi còn định mon men tới "${snapshot.pendingEncounter.title}"? Ta khuyên thật lòng: chọn phương án Cẩu nhất, đóng cửa ngủ cho lành!`;
        }
        return `Vụ "${snapshot.pendingEncounter.title}" này nghe mùi nhân quả nồng lắm. Phương án an toàn luôn thơm nhất; nếu ngứa tay quá thì chọn nước trung dung thôi, đừng ham hố kẻo lại tốn Thế Thân Khôi Lỗi.`;
      }
      return `Hiện giờ quanh ${snapshot.sanctuaryName} êm ắng, chưa có Kỳ Ngộ nào gõ cửa. Không có chuyện gì xảy ra chính là tin tốt nhất của Cẩu Đạo đấy!`;
    }

    // Breakthrough question
    if (t.includes('đột phá') || t.includes('nén') || t.includes('phá cảnh')) {
      if (snapshot.qiPct < 1) {
        const remain = Math.max(1, Math.round((1 - snapshot.qiPct) * 100));
        return `Đan điền còn thiếu khoảng ${remain}% linh khí mới đầy bậc ${snapshot.realm.fullName}. Cứ thở đều đi, sốt ruột không làm linh khí chảy nhanh hơn đâu.`;
      }
      if (chancePct >= 95) {
        return `Tỉ lệ đột phá đã lên tận ${chancePct}% — mười phần chắc chín rưỡi rồi! ${snapshot.puppets > 0 ? 'Lại còn có Thế Thân Khôi Lỗi lót lưng, ' : ''}lúc này phá cảnh vừa đẹp, ra tay đi đạo hữu!`;
      }
      if (chancePct >= 80) {
        return `Đang ở mức ${chancePct}%. Người thường thì nhảy vào rồi, nhưng chuẩn Cẩu Đạo thì cứ nén thêm Đạo Cơ hoặc cắn viên Phá Cảnh Đan cho lên sát 95–100% mới yên tâm.`;
      }
      return `Mới có ${chancePct}% mà ngươi đã định xông? Muốn ta đi tìm chủ nhân mới sớm thế sao! Tích thêm Đạo Cơ, hạ Độ Bộc Lộ xuống dưới 20% rồi sắm thêm Phá Cảnh Đan đi.`;
    }

    // Safety / Exposure / Lifespan question
    if (t.includes('an toàn') || t.includes('lộ') || t.includes('thọ') || t.includes('nguy')) {
      const lifeText = snapshot.realm.isImmortalLifespan
        ? 'Thọ nguyên thì đã Dữ Thiên Đồng Thọ, khỏi lo già chết.'
        : `Thọ nguyên còn ${leftYears} năm${leftYears < 25 ? ' — hơi gấp đấy, lo phá đại cảnh giới hoặc uống Dưỡng Thọ Đan đi!' : ', vẫn còn dư dả chán.'}`;
      const expText = exp <= 20
        ? `Độ Bộc Lộ chỉ ${exp}%, đang giữ trạng thái "Tâm Như Chỉ Thủy" cực đẹp.`
        : exp >= 65
          ? `Độ Bộc Lộ tận ${exp}% là quá sáng rồi, mau ẩn tức lại!`
          : `Độ Bộc Lộ ${exp}%, tạm ổn nhưng đừng gây thêm sóng gió.`;
      return `${expText} ${lifeText} Đang có ${snapshot.puppets} Thế Thân Khôi Lỗi — nhớ lúc nào trong tay cũng nên thủ ít nhất một con cho ấm bụng.`;
    }

    // World gossip / banter
    if (t.includes('thiên hạ') || t.includes('chuyện') || t.includes('cà khịa') || t.includes('buồn')) {
      const banter = [
        `Hôm nay ở ${snapshot.realm.tierName} lại có mấy tên thiên kiêu thề sống thề chết tranh cái danh hiệu "đệ nhất nhân". Kệ họ, đợi năm trăm năm sau ta với ngươi ra quét mộ giùm.`,
        `Ngươi thấy đấy, tu sĩ ngoài kia chạy ngược chạy xuôi cả đời còn không bằng ngươi ngồi yên trong ${snapshot.sanctuaryName} thở đều mấy trăm năm. Đẳng cấp Cẩu Đạo nằm ở chỗ đó!`,
        `Ta theo ngươi từ hồi còn loay hoay Luyện Khí đến tận ${snapshot.realm.fullName}, thứ duy nhất không đổi là tính cẩn thận thái quá của ngươi — mà công nhận nhờ vậy mới sống dai thật.`,
        `Mới nghe gió thoảng qua: có kẻ khoe vừa luyện thành chí bảo, chưa kịp ấm tay đã bị ba nhà vây đánh. Bởi vậy ta mới nói, giàu thì giấu kỹ, mạnh thì giả yếu!`
      ];
      return banter[Math.floor(Math.random() * banter.length)];
    }

    // Generic thoughtful companion reply
    const generic = [
      `Ta nghe rồi, ${snapshot.name}. Hiện ngươi đang ở ${snapshot.realm.fullName}, Độ Bộc Lộ ${exp}%. Thiên hạ rộng lớn nhưng chẳng đâu yên bằng ${snapshot.sanctuaryName}, cứ thong thả hít thở tiếp đi.`,
      `Đạo hữu nói có lý. Con đường trường sinh dài vô tận — nhất là sau này vượt Đạo Tổ bước vào Hồng Mông cảnh — không việc gì phải vội vàng một hai chục năm.`,
      `Ý ngươi sao cũng được, miễn đừng làm gì tăng Độ Bộc Lộ quá tay. Ta sống mấy vạn năm rồi, lười đi tìm người đồng hành mới lắm!`
    ];
    return generic[Math.floor(Math.random() * generic.length)];
  }

  /**
   * Call real AI API (Gemini or OpenAI-compatible), falling back gracefully to local engine on error.
   */
  async function askCompanion(userText, snapshot, aiConfig, chatHistory, triggerType = null) {
    const provider = (aiConfig && aiConfig.provider) || 'local';
    const apiKey = (aiConfig && aiConfig.apiKey || '').trim();

    if (provider === 'local' || !apiKey) {
      return {
        text: generateLocalReply(userText, snapshot, triggerType),
        source: 'local'
      };
    }

    const contextBlock = buildContextBlock(snapshot);
    const promptText = triggerType
      ? `${contextBlock}\n\n[SỰ KIỆN VỪA XẢY RA: ${triggerType}]\nHãy lên tiếng nhận xét ngắn gọn (1-3 câu) đúng tính cách Mặc Ngọc.`
      : `${contextBlock}\n\n[LỜI ĐẠO HỮU HỎI]: ${userText}`;

    const recentTurns = (chatHistory || []).slice(-8);

    try {
      if (provider === 'gemini') {
        const model = (aiConfig.model || 'gemini-2.5-flash').trim();
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const contents = [];
        for (const msg of recentTurns) {
          contents.push({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          });
        }
        contents.push({ role: 'user', parts: [{ text: promptText }] });

        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            generationConfig: {
              temperature: 0.85,
              maxOutputTokens: 240
            }
          })
        });

        if (!resp.ok) {
          throw new Error(`Gemini HTTP ${resp.status}`);
        }
        const data = await resp.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (!reply) throw new Error('Empty Gemini response');
        return { text: reply, source: 'gemini' };
      }

      if (provider === 'openai') {
        const baseUrl = (aiConfig.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
        const model = (aiConfig.model || 'gpt-4o-mini').trim();
        const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
        for (const msg of recentTurns) {
          messages.push({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: msg.text
          });
        }
        messages.push({ role: 'user', content: promptText });

        const resp = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.85,
            max_tokens: 240
          })
        });

        if (!resp.ok) {
          throw new Error(`API HTTP ${resp.status}`);
        }
        const data = await resp.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (!reply) throw new Error('Empty OpenAI response');
        return { text: reply, source: 'openai' };
      }
    } catch (err) {
      console.warn('[Mặc Ngọc AI] Chuyển sang chế độ bản địa:', err.message);
      return {
        text: generateLocalReply(userText, snapshot, triggerType),
        source: 'local_fallback',
        error: err.message
      };
    }

    return {
      text: generateLocalReply(userText, snapshot, triggerType),
      source: 'local'
    };
  }

  TSTD.AICompanion = {
    NAME: 'Mặc Ngọc',
    QUICK_PROMPTS,
    askCompanion,
    generateLocalReply
  };
})(window);
