/**
 * UI Controller for "Trường Sinh Tu Đạo"
 * Connects GameEngine, CultivatorCanvas, Mobile 1-Handed Tabs, Desktop 3-Column Layout,
 * Zen Mode, Khí Linh AI Chat & Settings, and Save/Load Base64.
 */
(function (global) {
  'use strict';

  const TSTD = (global.TSTD = global.TSTD || {});
  const { Realms, Data, AICompanion, GameEngine, CultivatorCanvas } = TSTD;

  document.addEventListener('DOMContentLoaded', () => {
    const engine = new GameEngine();

    // DOM refs
    const el = {
      hdrRealmName: document.getElementById('hdrRealmName'),
      hdrTierBadge: document.getElementById('hdrTierBadge'),
      hdrLifespan: document.getElementById('hdrLifespan'),
      hdrEssence: document.getElementById('hdrEssence'),
      btnZenToggle: document.getElementById('btnZenToggle'),
      btnZenExit: document.getElementById('btnZenExit'),

      panelWorld: document.getElementById('panelWorld'),
      panelStage: document.getElementById('panelStage'),
      panelRight: document.getElementById('panelRight'),
      subpaneChat: document.getElementById('subpaneChat'),
      subpaneSanctuary: document.getElementById('subpaneSanctuary'),
      subpaneDao: document.getElementById('subpaneDao'),

      stageViewport: document.getElementById('stageViewport'),
      cultivatorArt: document.getElementById('cultivatorArt'),
      qiCanvas: document.getElementById('qiCanvas'),
      exposureChip: document.getElementById('exposureChip'),
      exposureChipText: document.getElementById('exposureChipText'),
      sanctuaryChipText: document.getElementById('sanctuaryChipText'),
      spiritBubble: document.getElementById('spiritBubble'),
      spiritModeBadge: document.getElementById('spiritModeBadge'),
      spiritBubbleText: document.getElementById('spiritBubbleText'),

      stageEncounterAlert: document.getElementById('stageEncounterAlert'),
      stageEncounterTitle: document.getElementById('stageEncounterTitle'),
      qiCurText: document.getElementById('qiCurText'),
      qiReqText: document.getElementById('qiReqText'),
      qiNameText: document.getElementById('qiNameText'),
      qiRateText: document.getElementById('qiRateText'),
      qiBarFill: document.getElementById('qiBarFill'),
      qiBarCore: document.getElementById('qiBarCore'),
      breakChanceMini: document.getElementById('breakChanceMini'),
      btnBreakthrough: document.getElementById('btnBreakthrough'),
      btnBreakLabel: document.getElementById('btnBreakLabel'),
      btnQuickAskSpirit: document.getElementById('btnQuickAskSpirit'),
      miniLogText: document.getElementById('miniLogText'),

      encounterBox: document.getElementById('encounterBox'),
      worldAgeTag: document.getElementById('worldAgeTag'),
      worldLogList: document.getElementById('worldLogList'),
      mobileDaoFruitTag: document.getElementById('mobileDaoFruitTag'),
      mobileProfileMount: document.getElementById('mobileProfileMount'),
      desktopProfileMount: document.getElementById('desktopProfileMount'),

      chatAiStatus: document.getElementById('chatAiStatus'),
      btnOpenAiConfig: document.getElementById('btnOpenAiConfig'),
      chatMessages: document.getElementById('chatMessages'),
      quickPromptsBar: document.getElementById('quickPromptsBar'),
      chatForm: document.getElementById('chatForm'),
      chatInput: document.getElementById('chatInput'),
      btnChatSend: document.getElementById('btnChatSend'),

      sanctuaryCurrencyTag: document.getElementById('sanctuaryCurrencyTag'),
      provisionsList: document.getElementById('provisionsList'),
      sanctuaryList: document.getElementById('sanctuaryList'),
      mindArtList: document.getElementById('mindArtList'),

      navBadgeChat: document.getElementById('navBadgeChat'),
      navBadgeWorld: document.getElementById('navBadgeWorld'),

      modalOnboarding: document.getElementById('modalOnboarding'),
      inputDaoName: document.getElementById('inputDaoName'),
      btnStartDao: document.getElementById('btnStartDao'),
      btnToggleOnboardImport: document.getElementById('btnToggleOnboardImport'),
      onboardImportBox: document.getElementById('onboardImportBox'),
      onboardImportText: document.getElementById('onboardImportText'),
      btnOnboardImportCode: document.getElementById('btnOnboardImportCode'),
      btnOnboardImportFile: document.getElementById('btnOnboardImportFile'),
      onboardFileInput: document.getElementById('onboardFileInput'),

      modalOffline: document.getElementById('modalOffline'),
      offlineTimeSub: document.getElementById('offlineTimeSub'),
      offlineQiVal: document.getElementById('offlineQiVal'),
      offlineEssenceVal: document.getElementById('offlineEssenceVal'),
      offlineSpiritMsg: document.getElementById('offlineSpiritMsg'),
      btnCloseOffline: document.getElementById('btnCloseOffline'),

      modalReincarnate: document.getElementById('modalReincarnate'),
      reincDesc: document.getElementById('reincDesc'),
      btnConfirmReincarnate: document.getElementById('btnConfirmReincarnate'),

      toast: document.getElementById('toast')
    };

    let currentMobileTab = 'stage';
    let currentDesktopRightTab = 'chat';
    let selectedOnboardingGender = 'male';
    let currentArtSrc = '';
    let toastTimer = null;
    let chatLoading = false;

    function showToast(msg) {
      el.toast.textContent = msg;
      el.toast.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2600);
    }

    function spawnWhisper(x, y, text) {
      const node = document.createElement('div');
      node.className = 'floating-whisper mono';
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      node.textContent = text;
      el.stageViewport.appendChild(node);
      setTimeout(() => node.remove(), 1550);
    }

    // Initialize 60fps Canvas scene
    const canvasScene = new CultivatorCanvas(el.qiCanvas, el.stageViewport, {
      onSpiritTap: () => {
        openChatPanel();
      },
      onMeditateTap: (x, y) => {
        const res = engine.meditateBreath();
        if (res.ok) {
          canvasScene.triggerBreathRipple();
          spawnWhisper(x, y, `+${res.gain.format()} ${engine.getRealm().tier.qiName}`);
        } else {
          const sec = (res.remainingMs / 1000).toFixed(1);
          spawnWhisper(x, y, `Điều tức... (${sec}s)`);
        }
      }
    });

    // Navigation helpers
    function setMobileTab(tab) {
      currentMobileTab = tab;
      document.querySelectorAll('.nav-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.mtab === tab);
      });

      el.panelStage.classList.toggle('mobile-active', tab === 'stage');
      el.panelWorld.classList.toggle('mobile-active', tab === 'world');
      el.panelRight.classList.toggle('mobile-active', tab === 'chat' || tab === 'sanctuary');

      if (tab === 'chat') {
        setDesktopRightTab('chat');
        el.navBadgeChat.style.display = 'none';
      } else if (tab === 'sanctuary') {
        setDesktopRightTab('sanctuary');
      } else if (tab === 'world') {
        el.navBadgeWorld.style.display = 'none';
      }
      if (tab === 'stage') {
        setTimeout(() => canvasScene.resize(), 40);
      }
    }

    function setDesktopRightTab(rtab) {
      currentDesktopRightTab = rtab;
      document.querySelectorAll('.dtab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.rtab === rtab);
      });
      el.subpaneChat.classList.toggle('active', rtab === 'chat');
      el.subpaneSanctuary.classList.toggle('active', rtab === 'sanctuary');
      el.subpaneDao.classList.toggle('active', rtab === 'dao');
      if (rtab === 'chat') {
        scrollChatBottom();
      }
    }

    function openChatPanel() {
      if (window.innerWidth < 1024) {
        setMobileTab('chat');
      } else {
        setDesktopRightTab('chat');
      }
      el.chatInput.focus();
    }

    function openDaoSettingsPanel() {
      if (window.innerWidth < 1024) {
        setMobileTab('world');
        setTimeout(() => {
          el.mobileProfileMount.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      } else {
        setDesktopRightTab('dao');
      }
    }

    // Bind nav tabs
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => setMobileTab(btn.dataset.mtab));
    });
    document.querySelectorAll('.dtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => setDesktopRightTab(btn.dataset.rtab));
    });

    // Zen Mode toggle
    el.btnZenToggle.addEventListener('click', () => {
      document.body.classList.add('zen-mode');
      setTimeout(() => canvasScene.resize(), 50);
    });
    el.btnZenExit.addEventListener('click', () => {
      document.body.classList.remove('zen-mode');
      setTimeout(() => canvasScene.resize(), 50);
    });

    // Spirit bubble & quick ask
    el.spiritBubble.addEventListener('click', openChatPanel);
    el.btnQuickAskSpirit.addEventListener('click', openChatPanel);
    el.btnOpenAiConfig.addEventListener('click', openDaoSettingsPanel);
    el.stageEncounterAlert.addEventListener('click', () => {
      if (window.innerWidth < 1024) setMobileTab('world');
    });

    // Breakthrough button
    el.btnBreakthrough.addEventListener('click', () => {
      const res = engine.attemptBreakthrough();
      if (!res.ok) {
        showToast('Linh khí trong đan điền chưa đủ để đột phá.');
        return;
      }
      if (res.success) {
        canvasScene.triggerBreakthroughVFX(res.ascended);
        showToast(
          res.ascended
            ? `Phi thăng ${res.nextRealm.tierName} · ${res.nextRealm.fullName}!`
            : `Đột phá thành công: ${res.nextRealm.fullName}!`
        );
      } else {
        showToast(res.savedByPuppet ? 'Thế Thân Khôi Lỗi đã đỡ kiếp nạn thay ngươi!' : 'Đột phá thất bại! Hãy nén thêm Đạo Cơ.');
      }
    });

    // Onboarding modal
    document.querySelectorAll('.gender-card').forEach((card) => {
      card.addEventListener('click', () => {
        selectedOnboardingGender = card.dataset.gender;
        document.querySelectorAll('.gender-card').forEach((c) => c.classList.toggle('selected', c === card));
      });
    });

    el.btnStartDao.addEventListener('click', () => {
      engine.setupCultivator(el.inputDaoName.value, selectedOnboardingGender);
      el.modalOnboarding.classList.remove('open');
      renderAll();
    });

    el.btnToggleOnboardImport?.addEventListener('click', () => {
      const box = el.onboardImportBox;
      if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
    });

    el.btnOnboardImportCode?.addEventListener('click', () => {
      const res = engine.importSaveBase64(el.onboardImportText ? el.onboardImportText.value : '');
      if (!res.ok) showToast(res.msg);
      else {
        el.modalOnboarding.classList.remove('open');
        showToast('Đã khôi phục dữ liệu tu hành từ máy cũ!');
        renderAll();
      }
    });

    el.btnOnboardImportFile?.addEventListener('click', () => {
      el.onboardFileInput?.click();
    });

    el.onboardFileInput?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = engine.importSaveBase64(String(reader.result || ''));
        if (!res.ok) showToast(res.msg);
        else {
          el.modalOnboarding.classList.remove('open');
          showToast('Đã khôi phục dữ liệu từ file Save!');
          renderAll();
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Offline modal close
    el.btnCloseOffline.addEventListener('click', () => {
      el.modalOffline.classList.remove('open');
      engine.offlineSummary = null;
    });

    // Reincarnate modal confirm
    el.btnConfirmReincarnate.addEventListener('click', () => {
      el.modalReincarnate.classList.remove('open');
      engine.reincarnate();
      renderAll();
      showToast('Chuyển thế thành công! Mặc Ngọc đã giữ lại Đạo Quả cho ngươi.');
    });

    // Chat quick prompts
    AICompanion.QUICK_PROMPTS.forEach((qp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-chip';
      btn.textContent = qp.label;
      btn.addEventListener('click', () => {
        if (chatLoading) return;
        engine.sendUserChat(qp.text);
      });
      el.quickPromptsBar.appendChild(btn);
    });

    el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (chatLoading) return;
      const val = el.chatInput.value.trim();
      if (!val) return;
      el.chatInput.value = '';
      engine.sendUserChat(val);
    });

    function scrollChatBottom() {
      requestAnimationFrame(() => {
        el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
      });
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    // =========================================================================
    // Render Functions
    // =========================================================================
    function renderTick() {
      const st = engine.state;
      const realm = engine.getRealm();
      const maxLife = engine.getMaxLifespan();
      const qiRate = engine.getQiPerSec();
      const qiRatio = st.qi.ratio(realm.requiredQi);
      const daoBonus = engine.getDaoCoreBonus();
      const breakChance = engine.getBreakthroughChance();

      // Theme & Artwork
      if (document.documentElement.dataset.tier !== realm.tierId) {
        document.documentElement.dataset.tier = realm.tierId;
        canvasScene.setTier(realm.tierId);
      }

      const desiredArt = Realms.getArtPath(st.gender, realm.tierId);
      if (currentArtSrc !== desiredArt) {
        currentArtSrc = desiredArt;
        el.cultivatorArt.src = desiredArt;
      }

      // Top Header
      el.hdrRealmName.textContent = realm.fullName;
      el.hdrTierBadge.textContent = realm.tierName;
      el.hdrLifespan.textContent = realm.isImmortalLifespan
        ? `${Math.floor(st.age).toLocaleString('vi-VN')} tuổi · Bất tử`
        : `${Math.floor(st.age)} / ${maxLife.toLocaleString('vi-VN')} năm`;
      el.hdrEssence.textContent = Math.floor(st.essence).toLocaleString('vi-VN');
      el.worldAgeTag.textContent = `Năm ${Math.floor(st.age).toLocaleString('vi-VN')}`;

      // Stage chips
      const exp = Math.round(st.exposure);
      el.exposureChip.className = 'stage-chip' + (exp >= 70 ? ' danger' : exp >= 40 ? ' warn' : '');
      el.exposureChipText.textContent =
        exp <= 20 ? `Tâm Như Chỉ Thủy · Lộ ${exp}%` : `Độ Bộc Lộ · ${exp}%`;
      el.sanctuaryChipText.textContent = `${realm.tierName} · ${engine.getSanctuary().name}`;

      // Qi progress & Dao Core compression
      el.qiCurText.textContent = st.qi.format();
      el.qiReqText.textContent = realm.requiredQi.format();
      el.qiNameText.textContent = realm.tier.qiName;
      el.qiRateText.textContent = `+${qiRate.format()}/s`;

      const fillPct = Math.min(100, qiRatio * 100);
      const corePct = qiRatio > 1 ? Math.min(100, (qiRatio - 1) * 100) : 0;
      el.qiBarFill.style.width = `${fillPct.toFixed(2)}%`;
      el.qiBarCore.style.width = `${corePct.toFixed(2)}%`;

      const chancePct = Math.round(breakChance * 100);
      el.breakChanceMini.textContent =
        daoBonus > 0
          ? `Đạo Cơ +${Math.round(daoBonus * 100)}% · Tỉ lệ: ${chancePct}%`
          : `Tỉ lệ phá cảnh: ${chancePct}%`;

      // Breakthrough button state
      const canBreak = qiRatio >= 1;
      el.btnBreakthrough.classList.toggle('ready', canBreak);
      if (canBreak) {
        if (realm.isAscension) {
          el.btnBreakLabel.textContent = `Độ Kiếp Phi Thăng ${realm.ascensionTarget} (${chancePct}%)`;
        } else if (realm.isMajorBreakthrough) {
          el.btnBreakLabel.textContent = `Đột Phá Đại Cảnh Giới (${chancePct}%)`;
        } else {
          el.btnBreakLabel.textContent = `Đột Phá (${chancePct}%)`;
        }
      } else {
        el.btnBreakLabel.textContent = `Đang Hấp Thu (${Math.floor(fillPct)}%)`;
      }

      // Spirit bubble & badge
      el.spiritBubbleText.textContent = st.lastBubbleText;
      const aiActive = engine.aiConfig.provider !== 'local' && !!engine.aiConfig.apiKey;
      el.spiritModeBadge.textContent = aiActive ? `AI · ${engine.aiConfig.provider.toUpperCase()}` : 'Bản địa';
      el.chatAiStatus.textContent = aiActive
        ? `Tri kỷ nghìn năm · Đã kết nối ${engine.aiConfig.provider.toUpperCase()}`
        : 'Tri kỷ nghìn năm · Chế độ Bản địa (Offline)';

      // Pending encounter alert on Stage
      const enc = engine.getPendingEncounter();
      if (enc) {
        el.stageEncounterAlert.style.display = 'flex';
        el.stageEncounterTitle.textContent = `⚡ Kỳ Ngộ: ${enc.title}`;
      } else {
        el.stageEncounterAlert.style.display = 'none';
      }

      // Latest world log snippet
      if (st.logs.length > 0) {
        el.miniLogText.textContent = `Năm ${st.logs[0].year}: ${st.logs[0].text}`;
      }
    }

    function renderEncounter() {
      const enc = engine.getPendingEncounter();
      if (!enc) {
        el.encounterBox.innerHTML = '';
        return;
      }
      const choicesHtml = enc.choices
        .map(
          (c, idx) => `
          <button class="choice-btn tone-${c.tone || 'balanced'}" data-enc-choice="${idx}">
            <span>${escapeHtml(c.label)}</span>
            <span class="tag ${c.tone === 'safe' ? 'accent' : c.tone === 'risky' ? 'danger' : 'gold'}">${escapeHtml(c.tag)}</span>
          </button>`
        )
        .join('');

      el.encounterBox.innerHTML = `
        <div class="card highlight">
          <div class="card-title">
            <span class="serif" style="color:var(--gold)">⚡ ${escapeHtml(enc.title)}</span>
            <span class="tag gold">Kỳ Ngộ</span>
          </div>
          <p class="card-desc" style="margin-bottom:10px">${escapeHtml(enc.desc)}</p>
          <div class="item-list">${choicesHtml}</div>
          <div style="margin-top:8px; text-align:right">
            <button id="btnAskEncSpirit" class="btn-subtle" style="padding:5px 10px; font-size:11.5px">Hỏi Mặc Ngọc soi bẫy →</button>
          </div>
        </div>
      `;

      el.encounterBox.querySelectorAll('[data-enc-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.encChoice, 10);
          const res = engine.resolveEncounter(idx);
          if (res) {
            showToast(res.failed ? 'Gặp rủi ro! Xem Nhật Ký Thế Sự.' : 'Đã xử lý Kỳ Ngộ êm đẹp.');
          }
          renderAll();
        });
      });

      const askBtn = document.getElementById('btnAskEncSpirit');
      if (askBtn) {
        askBtn.addEventListener('click', () => {
          openChatPanel();
          engine.sendUserChat(`Mặc Ngọc, soi giúp ta Kỳ Ngộ "${enc.title}" này có bẫy gì không?`);
        });
      }
    }

    function renderWorldLogs() {
      const logs = engine.state.logs;
      if (!logs.length) {
        el.worldLogList.innerHTML = `<div class="card-desc">Chưa có biến cố thế sự nào được ghi chép.</div>`;
        return;
      }
      el.worldLogList.innerHTML = logs
        .slice(0, 35)
        .map(
          (l) => `
          <div class="log-entry ${l.type || 'world'}">
            <div class="log-year">Năm ${l.year.toLocaleString('vi-VN')}</div>
            <div>${escapeHtml(l.text)}</div>
          </div>`
        )
        .join('');
    }

    function renderChat() {
      const msgs = engine.state.chatHistory;
      let html = msgs
        .map(
          (m) => `
          <div class="msg-row ${m.role}">
            <div class="msg-bubble">${escapeHtml(m.text)}</div>
            <div class="msg-meta">${m.role === 'assistant' ? 'Mặc Ngọc' : escapeHtml(engine.state.name)} · Năm ${m.year}</div>
          </div>`
        )
        .join('');

      if (chatLoading) {
        html += `
          <div class="msg-row assistant">
            <div class="msg-bubble" style="color:var(--text-dim); font-style:italic">Mặc Ngọc đang bấm quẻ...</div>
          </div>`;
      }
      el.chatMessages.innerHTML = html;
      scrollChatBottom();
    }

    function renderSanctuaryPanel() {
      const st = engine.state;
      const realm = engine.getRealm();
      const currency = realm.tier.currency;
      el.sanctuaryCurrencyTag.textContent = `${Math.floor(st.essence).toLocaleString('vi-VN')} ${currency}`;

      // Provisions
      el.provisionsList.innerHTML = Data.PROVISIONS.map((p) => {
        const cost = engine.getProvisionCost(p.id);
        let statusTag = '';
        if (p.id === 'break_pill' && st.hasBreakPill) statusTag = '<span class="tag accent">Đã sẵn sàng</span>';
        if (p.id === 'substitute_puppet') statusTag = `<span class="tag gold">Đang giữ: ${st.puppets}</span>`;
        const canAfford = st.essence >= cost && !(p.id === 'break_pill' && st.hasBreakPill);
        return `
          <div class="card">
            <div class="card-title">
              <span>${escapeHtml(p.name)} ${statusTag}</span>
              <button class="action-btn" data-prov="${p.id}" ${canAfford ? '' : 'disabled'}>
                ${cost.toLocaleString('vi-VN')} ${escapeHtml(currency)}
              </button>
            </div>
            <div class="card-desc">${escapeHtml(p.desc)}</div>
          </div>`;
      }).join('');

      el.provisionsList.querySelectorAll('[data-prov]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = engine.useProvision(btn.dataset.prov);
          if (!res.ok) showToast(res.msg);
          else {
            showToast('Đã chuẩn bị xong vật phẩm Cẩu Đạo.');
            renderAll();
          }
        });
      });

      // Sanctuaries
      el.sanctuaryList.innerHTML = Data.SANCTUARIES.map((s) => {
        const owned = st.ownedSanctuaries.includes(s.id);
        const active = st.sanctuaryId === s.id;
        const unlocked = st.s >= s.minS;
        const reqName = Realms.getRealmInfo(s.minS).fullName;
        let btnHtml;
        if (active) {
          btnHtml = `<button class="action-btn active" disabled>Đang ẩn cư</button>`;
        } else if (owned) {
          btnHtml = `<button class="action-btn" data-sanc="${s.id}">Dời tới</button>`;
        } else if (!unlocked) {
          btnHtml = `<button class="action-btn" disabled>Cần ${escapeHtml(reqName)}</button>`;
        } else {
          btnHtml = `<button class="action-btn" data-sanc="${s.id}" ${st.essence >= s.cost ? '' : 'disabled'}>${s.cost.toLocaleString('vi-VN')} ${escapeHtml(currency)}</button>`;
        }

        return `
          <div class="card ${active ? 'highlight' : ''}">
            <div class="card-title">
              <span>${escapeHtml(s.name)}</span>
              ${btnHtml}
            </div>
            <div class="card-desc">
              ${escapeHtml(s.desc)}
              <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap">
                <span class="tag accent">×${s.qiMult} Linh khí</span>
                <span class="tag">Ẩn tức -${s.stealthPerYear}%/năm</span>
              </div>
            </div>
          </div>`;
      }).join('');

      el.sanctuaryList.querySelectorAll('[data-sanc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = engine.selectSanctuary(btn.dataset.sanc);
          if (!res.ok) showToast(res.msg);
          else {
            showToast('Đã an tọa tại linh địa mới.');
            renderAll();
          }
        });
      });

      // Mind Arts
      el.mindArtList.innerHTML = Data.MIND_ARTS.map((m) => {
        const owned = st.ownedMindArts.includes(m.id);
        const active = st.mindArtId === m.id;
        const unlocked = st.s >= m.minS;
        const reqName = Realms.getRealmInfo(m.minS).fullName;
        let btnHtml;
        if (active) {
          btnHtml = `<button class="action-btn active" disabled>Đang vận hành</button>`;
        } else if (owned) {
          btnHtml = `<button class="action-btn" data-mind="${m.id}">Tu luyện</button>`;
        } else if (!unlocked) {
          btnHtml = `<button class="action-btn" disabled>Cần ${escapeHtml(reqName)}</button>`;
        } else {
          btnHtml = `<button class="action-btn" data-mind="${m.id}" ${st.essence >= m.cost ? '' : 'disabled'}>${m.cost.toLocaleString('vi-VN')} ${escapeHtml(currency)}</button>`;
        }

        return `
          <div class="card ${active ? 'highlight' : ''}">
            <div class="card-title">
              <span>${escapeHtml(m.name)}</span>
              ${btnHtml}
            </div>
            <div class="card-desc">
              ${escapeHtml(m.desc)}
              <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap">
                <span class="tag accent">×${m.qiMult} Linh khí</span>
                <span class="tag gold">+${Math.round(m.breakBonus * 100)}% Đột phá</span>
              </div>
            </div>
          </div>`;
      }).join('');

      el.mindArtList.querySelectorAll('[data-mind]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = engine.selectMindArt(btn.dataset.mind);
          if (!res.ok) showToast(res.msg);
          else {
            showToast('Đã chuyển sang tâm pháp mới.');
            renderAll();
          }
        });
      });
    }

    function buildProfileHtml() {
      const st = engine.state;
      const cfg = engine.aiConfig;
      const highestInfo = Realms.getRealmInfo(st.highestS);
      return `
        <div class="card">
          <div class="section-heading" style="margin-bottom:8px">
            <span>Hồ Sơ Đạo Thân</span>
            <span class="tag gold">Kiếp thứ ${st.reincarnations + 1}</span>
          </div>
          <div class="stat-grid-2" style="margin-bottom:10px">
            <div class="mini-stat-box">
              <div class="lbl">Đạo Quả Luân Hồi</div>
              <div class="val mono">${st.daoFruits} (+${st.daoFruits * 15}%)</div>
            </div>
            <div class="mini-stat-box">
              <div class="lbl">Đỉnh Cao Từng Đạt</div>
              <div class="val">${escapeHtml(highestInfo.shortName)}</div>
            </div>
          </div>

          <label class="field-label">Đạo Hiệu</label>
          <div style="display:flex; gap:8px">
            <input class="field-input js-name-input" value="${escapeHtml(st.name)}" maxlength="24" />
            <button class="action-btn js-name-save">Lưu</button>
          </div>

          <label class="field-label">Hình Thái Nhân Vật (Hồng Mông tự hóa Vô Tướng)</label>
          <div style="display:flex; gap:8px">
            <button class="action-btn js-gender-btn ${st.gender === 'male' ? 'active' : ''}" data-g="male" style="flex:1">Nam Tu</button>
            <button class="action-btn js-gender-btn ${st.gender === 'female' ? 'active' : ''}" data-g="female" style="flex:1">Nữ Tu</button>
          </div>
        </div>

        <div class="card">
          <div class="section-heading" style="margin-bottom:6px">
            <span>Cấu Hình Khí Linh AI (Mặc Ngọc)</span>
          </div>
          <div class="card-desc" style="margin-bottom:8px">
            Chạy mặc định bằng <strong>Chế độ Bản địa</strong> không cần mạng. Nếu muốn trò chuyện AI thật, chọn Gemini hoặc OpenAI-compatible và dán API Key (chỉ lưu trên thiết bị của bạn).
          </div>
          <label class="field-label">Nguồn Trí Tuệ</label>
          <select class="field-select js-ai-provider">
            <option value="local" ${cfg.provider === 'local' ? 'selected' : ''}>Bản địa (Offline, miễn phí)</option>
            <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini API</option>
            <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI-Compatible API</option>
          </select>

          <label class="field-label">API Key (lưu cục bộ)</label>
          <input class="field-input js-ai-key" type="password" value="${escapeHtml(cfg.apiKey)}" placeholder="Dán API Key nếu dùng AI thật..." />

          <label class="field-label">Model</label>
          <input class="field-input js-ai-model" type="text" value="${escapeHtml(cfg.model)}" placeholder="gemini-2.5-flash" />

          <div class="js-openai-url-wrap" style="display:${cfg.provider === 'openai' ? 'block' : 'none'}">
            <label class="field-label">Base URL (OpenAI-compatible)</label>
            <input class="field-input js-ai-baseurl" type="text" value="${escapeHtml(cfg.baseUrl)}" placeholder="https://api.openai.com/v1" />
          </div>

          <label style="display:flex; align-items:center; gap:8px; margin-top:10px; font-size:12px; color:var(--text-dim); cursor:pointer">
            <input type="checkbox" class="js-ai-auto" ${cfg.autoComment ? 'checked' : ''} />
            Cho phép Mặc Ngọc tự bình luận khi đột phá / lộ tung tích
          </label>

          <button class="action-btn js-ai-save" style="width:100%; margin-top:10px">Lưu Cấu Hình Khí Linh AI</button>
        </div>

        <div class="card">
          <div class="section-heading" style="margin-bottom:6px">
            <span>Đồng Bộ Điện Thoại &amp; PC (Save)</span>
          </div>
          <div class="card-desc" style="margin-bottom:8px">
            Khuyên dùng <strong>Tải File Save (.json)</strong> gửi qua Zalo/Messenger để không bao giờ bị cắt chữ, hoặc dùng <strong>Mã Save gọn</strong>.
          </div>
          <div style="display:flex; gap:8px; margin-bottom:8px">
            <button class="action-btn js-export-save" style="flex:1">Sao Chép Mã Save</button>
            <button class="action-btn js-download-save" style="flex:1">Tải File Save (.json)</button>
          </div>
          <textarea class="field-textarea js-import-text" rows="2" placeholder="Dán mã Save TSTD1:... vào đây hoặc bấm Chọn File .json bên dưới"></textarea>
          <div style="display:flex; gap:8px; margin-top:8px">
            <button class="action-btn js-import-save" style="flex:1">Nhập Mã Save</button>
            <button class="action-btn js-upload-save" style="flex:1">Chọn File .json</button>
            <input type="file" class="js-upload-input" accept=".json,.txt" style="display:none" />
          </div>
          <div style="display:flex; gap:8px; margin-top:8px">
            <button class="action-btn js-reinc-manual" style="flex:1">Chủ Động Luân Hồi</button>
            <button class="action-btn danger js-reset-all" style="flex:1">Khởi Lại Từ Đầu</button>
          </div>
        </div>
      `;
    }

    function bindProfileHandlers(container) {
      const nameInput = container.querySelector('.js-name-input');
      container.querySelector('.js-name-save')?.addEventListener('click', () => {
        engine.setName(nameInput.value);
        showToast('Đã cập nhật Đạo Hiệu.');
      });

      container.querySelectorAll('.js-gender-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          engine.setGender(btn.dataset.g);
          showToast(btn.dataset.g === 'female' ? 'Đã chuyển sang hình thái Nữ Tu.' : 'Đã chuyển sang hình thái Nam Tu.');
          renderAll();
        });
      });

      const provSel = container.querySelector('.js-ai-provider');
      const keyInp = container.querySelector('.js-ai-key');
      const modInp = container.querySelector('.js-ai-model');
      const baseInp = container.querySelector('.js-ai-baseurl');
      const urlWrap = container.querySelector('.js-openai-url-wrap');
      const autoChk = container.querySelector('.js-ai-auto');

      provSel?.addEventListener('change', () => {
        if (urlWrap) urlWrap.style.display = provSel.value === 'openai' ? 'block' : 'none';
        if (provSel.value === 'gemini' && (!modInp.value || modInp.value.startsWith('gpt'))) {
          modInp.value = 'gemini-2.5-flash';
        } else if (provSel.value === 'openai' && modInp.value.startsWith('gemini')) {
          modInp.value = 'gpt-4o-mini';
        }
      });

      container.querySelector('.js-ai-save')?.addEventListener('click', () => {
        engine.updateAIConfig({
          provider: provSel.value,
          apiKey: keyInp.value.trim(),
          model: modInp.value.trim() || 'gemini-2.5-flash',
          baseUrl: baseInp ? baseInp.value.trim() : 'https://api.openai.com/v1',
          autoComment: autoChk.checked
        });
        showToast('Đã lưu cấu hình Khí Linh AI!');
        renderAll();
      });

      container.querySelector('.js-export-save')?.addEventListener('click', async () => {
        const code = engine.exportSaveBase64();
        const ta = container.querySelector('.js-import-text');
        if (ta) {
          ta.value = code;
          ta.focus();
          ta.select();
        }
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(code);
            showToast('Đã sao chép mã Save gọn (và hiện sẵn trong ô bên dưới)!');
            return;
          }
        } catch (_) {}
        try {
          document.execCommand('copy');
          showToast('Đã sao chép mã Save gọn vào bộ nhớ tạm!');
        } catch (_) {
          showToast('Đã xuất mã Save vào ô bên dưới — hãy bấm chọn tất cả rồi Sao chép.');
        }
      });

      container.querySelector('.js-download-save')?.addEventListener('click', () => {
        const json = engine.exportSaveJson();
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `truong-sinh-tu-dao-save.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Đã tải file truong-sinh-tu-dao-save.json!');
      });

      container.querySelector('.js-import-save')?.addEventListener('click', () => {
        const ta = container.querySelector('.js-import-text');
        const res = engine.importSaveBase64(ta ? ta.value : '');
        if (!res.ok) showToast(res.msg);
        else {
          if (ta) ta.value = '';
          el.modalOnboarding.classList.remove('open');
          showToast('Đã nhập dữ liệu tu hành thành công!');
          renderAll();
        }
      });

      const uploadInp = container.querySelector('.js-upload-input');
      container.querySelector('.js-upload-save')?.addEventListener('click', () => {
        uploadInp?.click();
      });

      uploadInp?.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const res = engine.importSaveBase64(String(reader.result || ''));
          if (!res.ok) showToast(res.msg);
          else {
            el.modalOnboarding.classList.remove('open');
            showToast('Đã khôi phục dữ liệu từ file Save thành công!');
            renderAll();
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });

      container.querySelector('.js-reinc-manual')?.addEventListener('click', () => {
        const earned = Math.max(1, Math.floor(engine.state.s / 6) + 1);
        el.reincDesc.textContent = `Chuyển thế ngay sẽ ngưng tụ +${earned} Đạo Quả vĩnh viễn (+${earned * 15}% tốc độ hấp thu) và bắt đầu lại từ Luyện Khí tầng 1. Mặc Ngọc vẫn giữ nguyên ký ức.`;
        el.modalReincarnate.classList.add('open');
      });

      container.querySelector('.js-reset-all')?.addEventListener('click', () => {
        if (confirm('Xóa toàn bộ hành trình hiện tại để bắt đầu lại từ đầu?')) {
          engine.resetAll();
          el.modalOnboarding.classList.add('open');
          renderAll();
        }
      });
    }

    function renderProfileMounts() {
      el.mobileDaoFruitTag.textContent = `${engine.state.daoFruits} Đạo Quả`;
      // Avoid wiping out an active save-code paste or text edit inside Profile/Settings
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (el.desktopProfileMount.contains(activeEl) || el.mobileProfileMount.contains(activeEl)) &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT')
      ) {
        return;
      }
      const html = buildProfileHtml();
      el.desktopProfileMount.innerHTML = html;
      el.mobileProfileMount.innerHTML = html;
      bindProfileHandlers(el.desktopProfileMount);
      bindProfileHandlers(el.mobileProfileMount);
    }

    function showOfflineModal(summary) {
      const mins = Math.floor(summary.realSeconds / 60);
      const hrs = Math.floor(mins / 60);
      const timeLabel = hrs > 0 ? `${hrs} giờ ${mins % 60} phút` : `${mins} phút`;
      el.offlineTimeSub.textContent = `Bế quan ngoại tuyến ${timeLabel} (~${Math.floor(summary.years).toLocaleString('vi-VN')} năm tu tiên).`;
      el.offlineQiVal.textContent = `+${summary.qiGain.format()} ${engine.getRealm().tier.qiName}`;
      el.offlineEssenceVal.textContent = `+${summary.essenceGain.toLocaleString('vi-VN')} ${engine.getRealm().tier.currency}`;
      el.offlineSpiritMsg.textContent = AICompanion.generateLocalReply('', Object.assign(engine.getSnapshot(), { offlineYears: summary.years }), 'offline');
      el.modalOffline.classList.add('open');
    }

    function renderAll() {
      renderTick();
      renderEncounter();
      renderWorldLogs();
      renderChat();
      renderSanctuaryPanel();
      renderProfileMounts();
    }

    // Engine event hooks
    engine.on((evt, payload) => {
      if (evt === 'tick') {
        renderTick();
      } else if (evt === 'state') {
        renderAll();
      } else if (evt === 'log') {
        renderWorldLogs();
      } else if (evt === 'encounter') {
        renderEncounter();
        if (window.innerWidth < 1024 && currentMobileTab !== 'world') {
          el.navBadgeWorld.style.display = 'block';
        }
      } else if (evt === 'chat') {
        renderChat();
        if (payload && payload.role === 'assistant') {
          canvasScene.pulseSpiritOrb();
          if (window.innerWidth < 1024 && currentMobileTab !== 'chat') {
            el.navBadgeChat.style.display = 'block';
          }
        }
      } else if (evt === 'chat_loading') {
        chatLoading = !!payload;
        el.btnChatSend.disabled = chatLoading;
        renderChat();
      } else if (evt === 'offline_return' && payload) {
        showOfflineModal(payload);
      } else if (evt === 'lifespan_ended') {
        const earned = Math.max(1, Math.floor(engine.state.s / 6) + 1);
        el.reincDesc.textContent = `Thọ nguyên ${engine.getMaxLifespan()} năm đã hết. Mặc Ngọc sẽ thu giữ +${earned} Đạo Quả vĩnh viễn và dẫn ngươi chuyển thế luân hồi!`;
        el.modalReincarnate.classList.add('open');
      }
    });

    // Boot engine
    engine.start();
    canvasScene.setTier(engine.getRealm().tierId);

    if (!engine.state.initialized) {
      el.modalOnboarding.classList.add('open');
    } else if (engine.offlineSummary) {
      showOfflineModal(engine.offlineSummary);
    }

    renderAll();
  });
})(window);
