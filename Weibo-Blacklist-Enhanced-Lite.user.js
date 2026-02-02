// ==UserScript==
// @name         Weibo Blacklist Enhanced Lite
// @version      1.1.2-lite
// @description  轻量版：专注于黑名单功能的微博增强工具。全接口劫持并隐藏黑名单用户所有言论与转发；自动同步黑名单；支持增量更新。
// @author       DanielZenFlow
// @license      MIT
// @homepage     https://github.com/DanielZenFlow/Weibo-Blacklist-Enhanced-Lite
// @supportURL   https://github.com/DanielZenFlow/Weibo-Blacklist-Enhanced-Lite/issues
// @match        https://weibo.com/*
// @match        https://www.weibo.com/*
// @match        https://weibo.com/set/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
// @run-at       document-start
// ==/UserScript==

/*
 * Weibo Blacklist Enhanced Lite
 * Copyright (c) 2025 DanielZenFlow
 * Licensed under MIT License
 * GitHub: https://github.com/DanielZenFlow
 */

(function () {
  'use strict';

  // === GM_* 接口封装 ===
  const _GM_getValue =
    typeof GM_getValue !== 'undefined' ? GM_getValue : () => {};
  const _GM_setValue =
    typeof GM_setValue !== 'undefined' ? GM_setValue : () => {};
  const _GM_registerMenuCommand =
    typeof GM_registerMenuCommand !== 'undefined'
      ? GM_registerMenuCommand
      : () => {};
  const _GM_openInTab =
    typeof GM_openInTab !== 'undefined' ? GM_openInTab : null;

  // === 智能打开链接函数 ===
  function openGitHub() {
    const url =
      'https://github.com/DanielZenFlow/Weibo-Blacklist-Enhanced-Lite';

    // 优先使用油猴的专用API（不会被拦截）
    if (_GM_openInTab) {
      _GM_openInTab(url, { active: true });
      return;
    }

    // 降级到普通弹窗
    const newWindow = window.open(url, '_blank');

    // 检测是否被拦截
    if (
      !newWindow ||
      newWindow.closed ||
      typeof newWindow.closed === 'undefined'
    ) {
      // 延迟检测，有些浏览器需要时间
      setTimeout(() => {
        if (!newWindow || newWindow.closed) {
          alert(
            '🚫 弹窗被浏览器拦截了！\n\n' +
              '📋 GitHub链接：' +
              url +
              '\n\n' +
              '💡 解决方法：\n' +
              '1. 复制上面的链接到新标签页\n' +
              '2. 或者允许此网站的弹窗权限'
          );
        }
      }, 100);
    }
  }

  // === 智能打开链接函数 ===
  function openGitHub() {
    const url =
      'https://github.com/DanielZenFlow/Weibo-Blacklist-Enhanced-Lite';

    // 优先使用油猴的专用API（不会被拦截）
    if (_GM_openInTab) {
      _GM_openInTab(url, { active: true });
      return;
    }

    // 降级到普通弹窗
    const newWindow = window.open(url, '_blank');

    // 检测是否被拦截
    if (
      !newWindow ||
      newWindow.closed ||
      typeof newWindow.closed === 'undefined'
    ) {
      // 延迟检测，有些浏览器需要时间
      setTimeout(() => {
        if (!newWindow || newWindow.closed) {
          alert(
            '🚫 弹窗被浏览器拦截了！\n\n' +
              '📋 GitHub链接：' +
              url +
              '\n\n' +
              '💡 解决方法：\n' +
              '1. 复制上面的链接到新标签页\n' +
              '2. 或者允许此网站的弹窗权限'
          );
        }
      }, 100);
    }
  }

  // === Star提醒检查（时间间隔策略） ===
  function checkStarReminder() {
    const isDisabled = _GM_getValue(CONFIG.STAR_REMINDER_DISABLED_KEY, false);
    if (isDisabled) return;

    const now = Date.now();
    const lastReminderTime = _GM_getValue(
      CONFIG.LAST_STAR_REMINDER_TIME_KEY,
      0
    );
    const daysSinceLastReminder =
      (now - lastReminderTime) / (1000 * 60 * 60 * 24);

    // 检查是否需要提醒
    let shouldRemind = false;
    let currentInterval = 0;

    if (lastReminderTime === 0) {
      // 首次运行
      shouldRemind = true;
    } else {
      // 找到当前应该的间隔
      for (let i = 1; i < CONFIG.STAR_REMINDER_INTERVALS.length; i++) {
        if (daysSinceLastReminder >= CONFIG.STAR_REMINDER_INTERVALS[i]) {
          currentInterval = i;
          shouldRemind = true;
        }
      }
    }

    if (shouldRemind) {
      setTimeout(() => {
        showStarReminder(currentInterval);
        _GM_setValue(CONFIG.LAST_STAR_REMINDER_TIME_KEY, now);
      }, 3000); // 3秒后弹出
    }
  }

  // === 显示Star提醒 ===
  function showStarReminder(intervalIndex) {
    const isFirstTime = intervalIndex === 0;
    const message = isFirstTime
      ? '🎉 感谢使用 Weibo Blacklist Enhanced Lite！\n\n如果这个工具对您有帮助，请考虑给我们点个 ⭐ Star！'
      : '⭐ 再次感谢使用我们的工具！\n\n如果觉得有用，请考虑给项目点个 Star 支持一下！';

    const result = confirm(
      `${message}\n\n` +
        `点击"确定"打开 GitHub 页面\n` +
        `点击"取消"${isFirstTime ? '稍后提醒' : '不再提醒'}`
    );

    if (result) {
      openGitHub();

      // 30秒后询问是否已给star
      setTimeout(() => {
        const hasStarred = confirm(
          '感谢访问我们的 GitHub 页面！\n\n' +
            '如果您已经给了 ⭐ Star，点击"确定"我们将不再提醒\n' +
            '点击"取消"我们稍后再提醒'
        );

        if (hasStarred) {
          _GM_setValue(CONFIG.STAR_REMINDER_DISABLED_KEY, true);
          alert('🎉 感谢您的 Star！我们将不再显示提醒。');
        }
      }, 30000);
    } else if (!isFirstTime) {
      // 非首次提醒，用户选择取消就不再提醒
      _GM_setValue(CONFIG.STAR_REMINDER_DISABLED_KEY, true);
    }
  }
  function openGitHub() {
    const url =
      'https://github.com/DanielZenFlow/Weibo-Blacklist-Enhanced-Lite';

    // 优先使用油猴的专用API（不会被拦截）
    if (_GM_openInTab) {
      _GM_openInTab(url, { active: true });
      return;
    }

    // 降级到普通弹窗
    const newWindow = window.open(url, '_blank');

    // 检测是否被拦截
    if (
      !newWindow ||
      newWindow.closed ||
      typeof newWindow.closed === 'undefined'
    ) {
      // 延迟检测，有些浏览器需要时间
      setTimeout(() => {
        if (!newWindow || newWindow.closed) {
          alert(
            '🚫 弹窗被浏览器拦截了！\n\n' +
              '📋 GitHub链接：' +
              url +
              '\n\n' +
              '💡 解决方法：\n' +
              '1. 复制上面的链接到新标签页\n' +
              '2. 或者允许此网站的弹窗权限'
          );
        }
      }, 100);
    }
  }

  // === 配置常量 ===
  const CONFIG = {
    STORAGE_KEY: 'WB_BL_LITE_UIDS',
    SETTINGS_KEY: 'WB_BL_LITE_CFG',
    FIRST_RUN_KEY: 'WB_BL_LITE_FIRST_RUN',
    STAR_REMINDER_DISABLED_KEY: 'WB_BL_LITE_STAR_REMINDER_DISABLED',
    LAST_STAR_REMINDER_TIME_KEY: 'WB_BL_LITE_LAST_STAR_REMINDER_TIME',
    THROTTLE_MS: 300,
    MAX_RETRIES: 3,
    VERSION: '1.0.1-lite',
    // Star提醒间隔：首次安装 → 7天后 → 30天后 → 90天后 → 不再提醒
    STAR_REMINDER_INTERVALS: [0, 7, 30, 90], // 天数
  };

  // === 设置管理 ===
  const DEFAULTS = {
    hideNavVideoRecommend: false, // 默认不隐藏导航栏图标
  };

  function loadSettings() {
    try {
      return Object.assign(
        {},
        DEFAULTS,
        JSON.parse(_GM_getValue(CONFIG.SETTINGS_KEY, '{}'))
      );
    } catch {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings(settings) {
    _GM_setValue(CONFIG.SETTINGS_KEY, JSON.stringify(settings || {}));
  }

  let settings = loadSettings();

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // 保存原生接口
  if (!window.WB_BL_NATIVE_LITE) {
    window.WB_BL_NATIVE_LITE = {
      fetch: window.fetch,
      XHROpen: XMLHttpRequest.prototype.open,
      XHRSend: XMLHttpRequest.prototype.send,
      WebSocket: window.WebSocket,
    };
  }

  /**
   * 全量黑名单同步
   */
  async function fullSyncBlacklist() {
    console.log('[WB-BL-Lite] Starting full sync...');
    const uidList = [];
    let page = 1,
      cursor = 0,
      retries = 0;

    while (true) {
      let url = `/ajax/setting/getFilteredUsers?page=${page}`;
      if (cursor) url += `&cursor=${cursor}`;

      try {
        const res = await window.WB_BL_NATIVE_LITE.fetch(url, {
          credentials: 'include',
        });

        if (res.status === 418) {
          console.warn(
            `[WB-BL-Lite] Got 418 on page ${page}, retry ${retries + 1}/${CONFIG.MAX_RETRIES}`
          );
          if (++retries > CONFIG.MAX_RETRIES) {
            console.error('[WB-BL-Lite] Too many 418 errors, stopping sync');
            break;
          }
          await sleep(5000); // 延长等待时间
          continue;
        }

        if (!res.ok) {
          console.error(`[WB-BL-Lite] HTTP ${res.status} on page ${page}`);
          break;
        }

        const data = await res.json();
        if (!data.card_group) {
          console.log(`[WB-BL-Lite] No more data on page ${page}`);
          break;
        }

        let pageCount = 0;
        data.card_group.forEach((item) => {
          const match = item.scheme?.match(/uid=(\d{5,})/);
          if (match) {
            uidList.push(match[1]);
            pageCount++;
          }
        });

        console.log(`[WB-BL-Lite] Page ${page}: ${pageCount} UIDs`);

        if (!data.next_cursor) break;
        cursor = data.next_cursor;
        page++;
        retries = 0; // 重置重试计数
        await sleep(CONFIG.THROTTLE_MS);
      } catch (error) {
        console.error(`[WB-BL-Lite] Error on page ${page}:`, error);
        break;
      }
    }

    console.log(`[WB-BL-Lite] Full sync completed: ${uidList.length} UIDs`);
    _GM_setValue(CONFIG.STORAGE_KEY, uidList.join(','));
    return new Set(uidList);
  }

  /**
   * 增量黑名单同步
   */
  async function deltaSync(existingSet) {
    try {
      console.log('[WB-BL-Lite] Starting delta sync...');
      const res = await window.WB_BL_NATIVE_LITE.fetch(
        '/ajax/setting/getFilteredUsers?page=1',
        { credentials: 'include' }
      );

      if (res.status === 418) {
        console.warn('[WB-BL-Lite] Got 418 during delta sync, skipping');
        return existingSet;
      }

      if (!res.ok) {
        console.warn(`[WB-BL-Lite] Delta sync failed: HTTP ${res.status}`);
        return existingSet;
      }

      const data = await res.json();
      let added = 0;

      if (data.card_group) {
        data.card_group.forEach((item) => {
          const match = item.scheme?.match(/uid=(\d{5,})/);
          if (match && !existingSet.has(match[1])) {
            existingSet.add(match[1]);
            added++;
          }
        });
      }

      if (added) {
        _GM_setValue(CONFIG.STORAGE_KEY, Array.from(existingSet).join(','));
        console.log(`[WB-BL-Lite] Delta sync: ${added} new UIDs added`);
      } else {
        console.log('[WB-BL-Lite] Delta sync: no new UIDs');
      }

      return existingSet;
    } catch (error) {
      console.error('[WB-BL-Lite] Delta sync error:', error);
      return existingSet;
    }
  }

  /**
   * 多页同步
   */
  async function syncPages(existingSet, pages = 5) {
    let page = 1,
      cursor = 0,
      retries = 0,
      added = 0;

    while (page <= pages) {
      let url = `/ajax/setting/getFilteredUsers?page=${page}`;
      if (cursor) url += `&cursor=${cursor}`;

      const res = await window.WB_BL_NATIVE_LITE.fetch(url, {
        credentials: 'include',
      });

      if (res.status === 418) {
        if (++retries > CONFIG.MAX_RETRIES) break;
        await sleep(3000);
        continue;
      }

      if (!res.ok) break;

      const data = await res.json();
      (data.card_group || []).forEach((item) => {
        const match = item.scheme.match(/uid=(\d{5,})/);
        if (match && !existingSet.has(match[1])) {
          existingSet.add(match[1]);
          added++;
        }
      });

      if (!data.next_cursor) break;
      cursor = data.next_cursor;
      page++;
      await sleep(CONFIG.THROTTLE_MS);
    }

    if (added)
      _GM_setValue(CONFIG.STORAGE_KEY, Array.from(existingSet).join(','));
    return added;
  }

  // 首次运行检查和引导
  async function checkFirstRun() {
    const isFirstRun = !_GM_getValue(CONFIG.FIRST_RUN_KEY, false);

    if (isFirstRun) {
      const shouldSync = confirm(
        '欢迎使用 Weibo Blacklist Enhanced Lite！\n\n' +
          '首次使用建议进行全量黑名单同步以确保最佳效果。\n' +
          '这个过程可能需要几分钟时间。\n\n' +
          '点击"确定"开始同步，"取消"跳过同步'
      );

      _GM_setValue(CONFIG.FIRST_RUN_KEY, true);

      if (shouldSync) {
        try {
          const syncedSet = await fullSyncBlacklist();
          alert(`黑名单同步完成！共获取到 ${syncedSet.size} 个用户`);
          return syncedSet;
        } catch (error) {
          alert('同步过程中出现错误，将使用缓存数据');
          console.error('Blacklist sync error:', error);
        }
      }
    }

    return null;
  }

  // 初始化黑名单
  let blacklistSet = new Set();
  (async () => {
    try {
      // 首次运行检查
      const firstRunResult = await checkFirstRun();

      if (firstRunResult) {
        // 首次运行同步成功
        blacklistSet = firstRunResult;
      } else {
        // 使用缓存数据或进行增量同步
        const cachedData = _GM_getValue(CONFIG.STORAGE_KEY, '');
        if (cachedData) {
          blacklistSet = new Set(cachedData.split(',').filter((uid) => uid));
          // 增量同步
          try {
            blacklistSet = await deltaSync(blacklistSet);
          } catch (error) {
            console.warn('Delta sync failed:', error);
          }
        } else {
          // 没有缓存，尝试获取第一页
          try {
            blacklistSet = await deltaSync(new Set());
          } catch (error) {
            console.error('Initial sync failed:', error);
            blacklistSet = new Set(); // 确保有一个空的但有效的Set
          }
        }
      }

      // 等待DOM准备好后注入CSS
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () =>
          injectCSS(generateCSSRules())
        );
      } else {
        injectCSS(generateCSSRules());
      }

      // 检查是否需要显示Star提醒
      checkStarReminder();
    } catch (error) {
      console.error('Blacklist initialization failed:', error);
      blacklistSet = new Set(); // 确保有一个有效的空集合
    }
  })();

  // === CSS注入（黑名单 + 可选导航栏隐藏） ===
  function generateCSSRules() {
    const blRules = Array.from(blacklistSet)
      .map(
        (uid) => `
      .Feed_body_3R0rO:has([data-user-id="${uid}"]),
      .card-wrap:has([data-user-id="${uid}"]) {
        display: none !important;
      }
    `
      )
      .join('\n');

    // 从设置中读取是否隐藏导航栏视频/推荐图标
    let hideNavIconsCSS = '';
    try {
      const cfg = loadSettings();
      if (cfg.hideNavVideoRecommend) {
        hideNavIconsCSS = `
          /* 隐藏导航栏视频和推荐图标 */
          nav a[title="视频"], nav a[title="推荐"],
          nav [title="视频"], nav [title="推荐"],
          [class*="_item_"][title="视频"], [class*="_item_"][title="推荐"],
          a[href*="/tv"], a[href*="/hot"],
          nav svg[title="画板"], nav svg[title="视频"],
          [class*="Nav_"] a[href*="/tv"], [class*="Nav_"] a[href*="/hot"] {
            display: none !important;
          }
        `;
      }
    } catch (e) {}

    return `${blRules}\n${hideNavIconsCSS}`;
  }

  function injectCSS(cssText) {
    const tryInject = () => {
      try {
        const head = document.head || document.getElementsByTagName('head')[0];
        if (head) {
          const style = document.createElement('style');
          style.textContent = cssText;
          style.setAttribute('data-source', 'wb-bl-lite');
          head.appendChild(style);
          console.log('[WB-BL-Lite] CSS rules injected successfully');
        } else {
          setTimeout(tryInject, 100);
        }
      } catch (error) {
        console.error('[WB-BL-Lite] CSS injection failed:', error);
        setTimeout(tryInject, 100);
      }
    };
    tryInject();
  }

  // === UID提取器 ===
  function extractUIDs(data) {
    const uids = new Set();
    (function traverse(obj) {
      if (!obj || typeof obj !== 'object') return;
      Object.entries(obj).forEach(([key, value]) => {
        if (
          /^(?:uid|user_id|userId|id|idstr)$/i.test(key) &&
          typeof value === 'string' &&
          /^\d{5,}$/.test(value)
        ) {
          uids.add(value);
        }
        if (key === 'user' && value && value.id) uids.add(String(value.id));
        if (Array.isArray(value)) value.forEach(traverse);
        else if (value && typeof value === 'object') traverse(value);
      });
    })(data);
    return uids;
  }

  // === 数据过滤器 ===
  function filterData(obj) {
    if (!obj || typeof obj !== 'object') return obj;

    if (Array.isArray(obj)) {
      return obj
        .filter(
          (item) => ![...extractUIDs(item)].some((uid) => blacklistSet.has(uid))
        )
        .map(filterData);
    }

    const result = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = Array.isArray(value)
        ? filterData(value)
        : value && typeof value === 'object'
          ? filterData(value)
          : value;
    }
    return result;
  }

  // === Fetch 拦截 ===
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : input.url;

    // 黑名单操作监听
    if (typeof url === 'string') {
      if (url.includes('/filterUser')) {
        const uid = JSON.parse(init?.body || '{}').uid;
        blacklistSet.add(String(uid));
        _GM_setValue(CONFIG.STORAGE_KEY, [...blacklistSet].join(','));
      }
      if (url.includes('/unfilterUser')) {
        const uid = JSON.parse(init?.body || '{}').uid;
        blacklistSet.delete(String(uid));
        _GM_setValue(CONFIG.STORAGE_KEY, [...blacklistSet].join(','));
      }
    }

    const res = await window.WB_BL_NATIVE_LITE.fetch(input, init);

    if (
      typeof url === 'string' &&
      /\/(?:ajax\/(?:feed|statuses|comment|getCommentList|repost|like)|graphql\/|(?:mymblog|timeline|index))/.test(
        url
      )
    ) {
      try {
        const data = await res.clone().json();
        return new Response(JSON.stringify(filterData(data)), res);
      } catch {}
    }

    return res;
  };

  // === XHR 拦截 ===
  XMLHttpRequest.prototype.open = function (method, url, ...args) {
    this._bl_url = url;
    return window.WB_BL_NATIVE_LITE.XHROpen.call(this, method, url, ...args);
  };

  XMLHttpRequest.prototype.send = function (body) {
    this.addEventListener('readystatechange', () => {
      if (this.readyState === 4 && this.status === 200 && this._bl_url) {
        if (
          /\/(?:ajax\/(?:feed|statuses)|(?:mymblog|timeline))/.test(
            this._bl_url
          )
        ) {
          try {
            const data = JSON.parse(this.responseText);
            Object.defineProperty(this, 'responseText', {
              value: JSON.stringify(filterData(data)),
            });
          } catch {}
        }
      }
    });
    return window.WB_BL_NATIVE_LITE.XHRSend.call(this, body);
  };

  // === WebSocket 拦截 ===
  window.WebSocket = class extends window.WB_BL_NATIVE_LITE.WebSocket {
    constructor(url, protocols) {
      super(url, protocols);
      this.addEventListener('message', (evt) => {
        try {
          const data = JSON.parse(evt.data);
          evt.data = JSON.stringify(filterData(data));
        } catch {}
      });
    }
  };

  // === DOM 监听器 ===
  (function () {
    const observer = new MutationObserver((mutations) => {
      clearTimeout(window._wb_bl_lite_timer);
      window._wb_bl_lite_timer = setTimeout(() => {
        mutations.forEach((mutation) => {
          Array.from(mutation.addedNodes).forEach((node) => {
            if (
              node instanceof HTMLElement &&
              node.matches('.Feed_body_3R0rO')
            ) {
              if (
                [...node.querySelectorAll('[data-user-id]')].some((el) =>
                  blacklistSet.has(el.getAttribute('data-user-id'))
                )
              ) {
                node.style.display = 'none';
              }
            }
          });
        });
      }, CONFIG.THROTTLE_MS);
    });

    const attachObserver = () => {
      const root = document.body || document.documentElement;
      if (root) {
        observer.observe(root, { childList: true, subtree: true });
        window.addEventListener('beforeunload', () => observer.disconnect());

        // SPA 路由监听
        const originalPushState = history.pushState;
        history.pushState = function (state, title, url) {
          originalPushState.call(this, state, title, url);
          observer.disconnect();
          observer.observe(document.body || document.documentElement, {
            childList: true,
            subtree: true,
          });
        };
      } else {
        setTimeout(attachObserver, 50);
      }
    };
    attachObserver();
  })();

  // === 黑名单管理辅助函数 ===
  function parseUIDInput(text) {
    return (text || '')
      .split(/[^0-9]+/g)
      .map((s) => s.trim())
      .filter((s) => /^\d{5,}$/.test(s));
  }

  function addUIDs(uids) {
    uids.forEach((uid) => blacklistSet.add(String(uid).trim()));
    _GM_setValue(CONFIG.STORAGE_KEY, Array.from(blacklistSet).join(','));
    return blacklistSet.size;
  }

  function removeUIDs(uids) {
    uids.forEach((uid) => blacklistSet.delete(String(uid).trim()));
    _GM_setValue(CONFIG.STORAGE_KEY, Array.from(blacklistSet).join(','));
    return blacklistSet.size;
  }

  function exportBlacklist() {
    const uids = Array.from(blacklistSet);
    const exportData = {
      exportTime: new Date().toISOString(),
      version: CONFIG.VERSION,
      scriptName: 'Weibo Blacklist Enhanced Lite',
      count: uids.length,
      uids: uids,
    };
    const jsonStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weibo-blacklist-lite-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return uids.length;
  }

  /**
   * 导入黑名单
   * @param {File} file - 要导入的文件对象
   * @param {string} mode - 导入模式：'merge' 合并，'replace' 替换
   * @returns {Promise} 返回导入结果
   */
  function importBlacklist(file, mode = 'merge') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const content = e.target.result;
          let importData;

          // 尝试解析 JSON
          try {
            importData = JSON.parse(content);
          } catch {
            reject(new Error('文件格式错误：不是有效的 JSON 文件'));
            return;
          }

          // 提取 UID 列表
          let uidsToImport = [];

          if (Array.isArray(importData)) {
            // 直接是数组
            uidsToImport = importData.filter(
              (uid) => typeof uid === 'string' && /^\d{5,}$/.test(uid)
            );
          } else if (importData.uids && Array.isArray(importData.uids)) {
            // 标准导出格式
            uidsToImport = importData.uids.filter(
              (uid) => typeof uid === 'string' && /^\d{5,}$/.test(uid)
            );
          } else {
            reject(
              new Error('文件格式错误：未找到有效的 UID 列表（需要 uids 数组）')
            );
            return;
          }

          if (uidsToImport.length === 0) {
            reject(new Error('导入失败：文件中没有有效的 UID'));
            return;
          }

          const oldSize = blacklistSet.size;
          let newSize,
            addedCount,
            removedCount = 0;

          if (mode === 'replace') {
            // 替换模式：清空后导入
            const newSet = new Set(uidsToImport);
            blacklistSet = newSet;
            _GM_setValue(
              CONFIG.STORAGE_KEY,
              Array.from(blacklistSet).join(',')
            );
            newSize = newSet.size;
            addedCount = uidsToImport.filter(
              (u) => !blacklistSet.has(u)
            ).length;
            removedCount = oldSize;
          } else {
            // 合并模式（默认）：保留现有 + 添加新的
            uidsToImport.forEach((u) => blacklistSet.add(u));
            _GM_setValue(
              CONFIG.STORAGE_KEY,
              Array.from(blacklistSet).join(',')
            );
            newSize = blacklistSet.size;
            addedCount = newSize - oldSize;
          }

          resolve({
            success: true,
            importedCount: uidsToImport.length,
            addedCount,
            removedCount,
            totalCount: newSize,
            mode,
            exportTime: importData.exportTime || '未知',
            exportVersion: importData.version || '未知',
          });
        } catch (err) {
          reject(new Error('导入失败：' + err.message));
        }
      };

      reader.onerror = () => {
        reject(new Error('文件读取失败'));
      };

      reader.readAsText(file);
    });
  }

  // 创建隐藏的文件输入元素
  function createFileInput(onFileSelected) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.txt';
    input.style.display = 'none';
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        onFileSelected(file);
      }
      // 清空以便重复选择同一文件
      input.value = '';
    });
    document.body.appendChild(input);
    return input;
  }

  // === 设置面板 UI ===
  function ensureStyles() {
    const css = `
    .wbset-lite-btn{position:fixed;right:24px;bottom:24px;z-index:999999;border:0;border-radius:999px;padding:10px 12px;background:#111;color:#fff;font-size:13px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.2);}
    .wbset-lite-panel{position:fixed;inset:0;z-index:999998;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.35);}
    .wbset-lite-card{width:min(580px,92vw);max-height:86vh;overflow:auto;background:#fff;color:#111;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.25);}
    .wbset-lite-hdr{padding:14px 18px;border-bottom:1px solid #eee;font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:space-between;}
    .wbset-lite-bdy{padding:16px 18px;display:grid;gap:14px;}
    .wbset-lite-sec{padding:12px 12px;border:1px solid #f0f0f0;border-radius:12px}
    .wbset-lite-sec h4{margin:0 0 8px 0;font-size:14px}
    .wbset-lite-row{display:flex;align-items:center;gap:8px;margin:6px 0}
    .wbset-lite-row input[type="text"], .wbset-lite-row textarea{flex:1;padding:8px 10px;border:1px solid #ddd;border-radius:8px}
    .wbset-lite-note{font-size:12px;color:#777}
    .wbset-lite-ftr{padding:14px 18px;border-top:1px solid #eee;display:flex;gap:10px;justify-content:flex-end}
    .wbset-lite-btn2{border:0;border-radius:10px;padding:10px 14px;cursor:pointer}
    .wbset-lite-btn2.primary{background:#111;color:#fff}
    .wbset-lite-btn2.ghost{background:#f6f6f6}
    .wbset-lite-btn2.danger{background:#e74c3c;color:#fff}
    .wbset-lite-btn2.danger:hover{background:#c0392b}
    .danger-zone{border:1px solid #e74c3c;border-radius:12px;padding:12px;background:#fdf2f2}
    `;
    if (typeof GM_addStyle === 'function') {
      GM_addStyle(css);
    } else {
      const style = document.createElement('style');
      style.textContent = css;
      document.head.appendChild(style);
    }
  }

  function openSettingsPanel() {
    ensureStyles();
    let panel = document.querySelector('.wbset-lite-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'wbset-lite-panel';
      panel.innerHTML = `
        <div class="wbset-lite-card" role="dialog" aria-modal="true">
          <div class="wbset-lite-hdr">
            <div>轻量版设置</div>
            <button class="wbset-lite-btn2 ghost" id="wbset-lite-close">关闭</button>
          </div>
          <div class="wbset-lite-bdy">
            <div class="wbset-lite-sec">
              <h4>导航栏设置</h4>
              <label class="wbset-lite-row"><input type="checkbox" id="wbset-lite-nav"> 隐藏导航栏「视频」「推荐」图标</label>
              <div class="wbset-lite-row wbset-lite-note">说明：隐藏顶部导航栏中的视频和推荐入口图标（可选功能）。</div>
            </div>

            <div class="wbset-lite-sec">
              <h4>🛠️ 手动管理</h4>
              <div class="wbset-lite-row">
                <textarea id="wbset-lite-uids" rows="2" placeholder="输入一个或多个 UID，支持逗号/空格/换行分隔"></textarea>
              </div>
              <div class="wbset-lite-row">
                <button class="wbset-lite-btn2" id="wbset-lite-add">加入黑名单</button>
                <button class="wbset-lite-btn2" id="wbset-lite-remove">移除黑名单</button>
                <button class="wbset-lite-btn2 ghost" id="wbset-lite-reload">重载页面</button>
              </div>
              <div class="wbset-lite-row">
                <span class="wbset-lite-note">当前缓存 UID 数：<b id="wbset-lite-count">-</b></span>
                <button class="wbset-lite-btn2 ghost" id="wbset-lite-refresh">刷新统计</button>
              </div>
              <div class="wbset-lite-row wbset-lite-note">添加/移除后立即写入本地缓存。</div>
            </div>

            <div class="wbset-lite-sec">
              <h4>� 黑名单同步</h4>
              <div class="wbset-lite-row">
                <button class="wbset-lite-btn2" id="wbset-lite-sync-delta">⚡ 增量同步</button>
                <button class="wbset-lite-btn2 ghost" id="wbset-lite-sync-five">🔄 同步前5页</button>
                <button class="wbset-lite-btn2 ghost" id="wbset-lite-sync-full">📡 完整同步</button>
              </div>
              <div class="wbset-lite-row wbset-lite-note">增量：仅第1页；前5页：扫描前5页增量更新；完整：遍历全部分页。</div>
            </div>

            <div class="wbset-lite-sec">
              <h4>�💾 备份与恢复</h4>
              <div class="wbset-lite-row">
                <button class="wbset-lite-btn2" id="wbset-lite-export">📤 导出黑名单</button>
                <button class="wbset-lite-btn2" id="wbset-lite-import-merge">📥 导入（合并）</button>
                <button class="wbset-lite-btn2 ghost" id="wbset-lite-import-replace">🔄 导入（替换）</button>
              </div>
              <div class="wbset-lite-row wbset-lite-note">导出为 JSON 文件；合并保留现有数据；替换完全覆盖。</div>
            </div>

            <div class="wbset-lite-sec danger-zone">
              <h4>⚠️ 危险操作</h4>
              <div class="wbset-lite-row">
                <button class="wbset-lite-btn2 danger" id="wbset-lite-clear-all">🗑️ 清空本地黑名单</button>
              </div>
              <div class="wbset-lite-row wbset-lite-note" style="color:#c0392b;">此操作不可恢复，请先导出备份！</div>
            </div>

            <div class="wbset-lite-row wbset-lite-note" style="margin-top:8px;">
              注：轻量版仅增强黑名单功能，不修改微博内容推荐逻辑，不屏蔽热搜、推荐等官方功能。
            </div>
          </div>
          <div class="wbset-lite-ftr">
            <button class="wbset-lite-btn2 ghost" id="wbset-lite-cancel">取消</button>
            <button class="wbset-lite-btn2 primary" id="wbset-lite-save">保存</button>
          </div>
        </div>
      `;
      document.body.appendChild(panel);

      const $nav = panel.querySelector('#wbset-lite-nav');
      const $uids = panel.querySelector('#wbset-lite-uids');
      const $count = panel.querySelector('#wbset-lite-count');

      function refreshUI() {
        $nav.checked = !!settings.hideNavVideoRecommend;
        $count.textContent = String(blacklistSet.size);
      }

      refreshUI();

      panel
        .querySelector('#wbset-lite-refresh')
        .addEventListener('click', () => {
          $count.textContent = String(blacklistSet.size);
        });

      panel
        .querySelector('#wbset-lite-reload')
        .addEventListener('click', () => location.reload());

      panel
        .querySelector('#wbset-lite-export')
        .addEventListener('click', () => {
          const count = exportBlacklist();
          alert(`✅ 已导出 ${count} 个 UID 到 JSON 文件`);
        });

      // 同步按钮事件
      panel.querySelector('#wbset-lite-sync-delta').addEventListener('click', async () => {
        try {
          const oldSize = blacklistSet.size;
          blacklistSet = await deltaSync(blacklistSet);
          const newSize = blacklistSet.size;
          $count.textContent = String(newSize);
          alert(`✅ 增量同步完成！新增 ${newSize - oldSize} 个 UID`);
        } catch (err) {
          alert(`❌ 同步失败：${err.message}`);
        }
      });

      panel.querySelector('#wbset-lite-sync-five').addEventListener('click', async () => {
        try {
          const added = await syncPages(blacklistSet, 5);
          $count.textContent = String(blacklistSet.size);
          alert(`✅ 同步前5页完成！新增 ${added} 个 UID`);
        } catch (err) {
          alert(`❌ 同步失败：${err.message}`);
        }
      });

      panel.querySelector('#wbset-lite-sync-full').addEventListener('click', async () => {
        try {
          const confirmFull = confirm(
            '完整同步将遍历所有黑名单分页，可能需要较长时间。\n\n确定要继续吗？'
          );
          if (!confirmFull) return;

          const oldSize = blacklistSet.size;
          blacklistSet = await fullSyncBlacklist();
          const newSize = blacklistSet.size;
          $count.textContent = String(newSize);
          alert(`✅ 完整同步完成！新增 ${newSize - oldSize} 个 UID（共 ${newSize}）`);
        } catch (err) {
          alert(`❌ 同步失败：${err.message}`);
        }
      });

      // 导入（合并）
      const fileInputMerge = createFileInput(async (file) => {
        try {
          const result = await importBlacklist(file, 'merge');
          $count.textContent = String(blacklistSet.size);
          alert(
            `✅ 合并成功！\n` +
              `📂 文件导出时间：${result.exportTime}\n` +
              `📊 导入 UID 数：${result.importedCount}\n` +
              `➕ 新增 UID 数：${result.addedCount}\n` +
              `📋 当前总数：${result.totalCount}\n\n` +
              `建议点击"重载页面"使更改生效`
          );
        } catch (err) {
          alert(`❌ ${err.message}`);
        }
      });
      panel
        .querySelector('#wbset-lite-import-merge')
        .addEventListener('click', () => {
          fileInputMerge.click();
        });

      // 导入（替换）
      const fileInputReplace = createFileInput(async (file) => {
        const confirmReplace = confirm(
          `⚠️ 警告：替换模式将清空现有黑名单！\n\n` +
            `当前黑名单有 ${blacklistSet.size} 个 UID，确定要用导入的数据完全替换吗？\n` +
            `（建议先导出当前数据作为备份）`
        );
        if (!confirmReplace) return;

        try {
          const result = await importBlacklist(file, 'replace');
          $count.textContent = String(blacklistSet.size);
          alert(
            `✅ 替换成功！\n` +
              `📂 文件导出时间：${result.exportTime}\n` +
              `📊 导入 UID 数：${result.importedCount}\n` +
              `📋 当前总数：${result.totalCount}\n\n` +
              `建议点击"重载页面"使更改生效`
          );
        } catch (err) {
          alert(`❌ ${err.message}`);
        }
      });
      panel
        .querySelector('#wbset-lite-import-replace')
        .addEventListener('click', () => {
          fileInputReplace.click();
        });

      // 清空黑名单
      panel
        .querySelector('#wbset-lite-clear-all')
        .addEventListener('click', () => {
          const currentCount = blacklistSet.size;
          if (currentCount === 0) {
            alert('黑名单已经是空的');
            return;
          }
          const confirmClear = confirm(
            `⚠️ 警告：此操作不可恢复！\n\n` +
              `确定要清空所有 ${currentCount} 个黑名单 UID 吗？\n` +
              `（强烈建议先点击"导出黑名单"备份）`
          );
          if (!confirmClear) return;

          const doubleConfirm = confirm(
            `🔴 最后确认：真的要清空吗？\n\n` +
              `这将删除 ${currentCount} 个 UID，无法恢复！`
          );
          if (!doubleConfirm) return;

          blacklistSet = new Set();
          _GM_setValue(CONFIG.STORAGE_KEY, '');
          $count.textContent = '0';
          alert(`✅ 已清空黑名单\n建议点击"重载页面"使更改生效`);
        });

      panel.querySelector('#wbset-lite-add').addEventListener('click', () => {
        const ids = parseUIDInput($uids.value);
        if (!ids.length) return alert('请输入有效的 UID');
        const size = addUIDs(ids);
        $count.textContent = String(size);
        alert(`已加入 ${ids.length} 个 UID，当前缓存总数：${size}`);
      });

      panel
        .querySelector('#wbset-lite-remove')
        .addEventListener('click', () => {
          const ids = parseUIDInput($uids.value);
          if (!ids.length) return alert('请输入有效的 UID');
          const size = removeUIDs(ids);
          $count.textContent = String(size);
          alert(
            `已从黑名单移除 ${ids.length} 个 UID，当前缓存总数：${size}\n（建议点击"重载页面"使变更立即生效）`
          );
        });

      panel.querySelector('#wbset-lite-save').addEventListener('click', () => {
        settings.hideNavVideoRecommend = $nav.checked;
        saveSettings(settings);
        alert('✅ 设置已保存，页面将刷新以应用更改');
        location.reload();
      });

      panel
        .querySelector('#wbset-lite-cancel')
        .addEventListener('click', () => {
          settings = loadSettings();
          panel.style.display = 'none';
        });

      panel.querySelector('#wbset-lite-close').addEventListener('click', () => {
        settings = loadSettings();
        panel.style.display = 'none';
      });

      panel.addEventListener('click', (e) => {
        if (e.target === panel) panel.style.display = 'none';
      });
    }
    panel.style.display = 'flex';
  }

  // === 初始化设置按钮 ===
  function initSettingsButton() {
    ensureStyles();
    const btn = document.createElement('button');
    btn.className = 'wbset-lite-btn';
    btn.textContent = '设置';
    btn.title = '轻量版设置';
    btn.addEventListener('click', openSettingsPanel);
    document.documentElement.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSettingsButton);
  } else {
    initSettingsButton();
  }

  // === 菜单命令（精简版）===

  // Star
  _GM_registerMenuCommand('⭐ 给我们 Star', () => {
    openGitHub();
  });

  // 关于
  _GM_registerMenuCommand('ℹ️ 关于', () => {
    const isDisabled = _GM_getValue(CONFIG.STAR_REMINDER_DISABLED_KEY, false);
    const starStatus = isDisabled ? '🔕 Star提醒已关闭' : '🔔 Star提醒已开启';

    alert(
      `Weibo Blacklist Enhanced Lite v${CONFIG.VERSION}\n` +
        `专注于黑名单功能的轻量版微博增强工具\n\n` +
        `当前缓存: ${blacklistSet.size} 个用户\n` +
        `${starStatus}\n\n` +
        `💡 轻量版特点：\n` +
        `- 仅增强黑名单功能\n` +
        `- 不修改内容推荐逻辑\n` +
        `- 不屏蔽热搜、推荐等官方功能\n\n` +
        `作者: DanielZenFlow\n` +
        `许可: MIT License\n` +
        `GitHub: https://github.com/DanielZenFlow/Weibo-Blacklist-Enhanced-Lite\n\n` +
        `感谢使用！如果有帮助请给我们 Star ⭐`
    );
  });

  // 打开设置面板（放在最后）
  _GM_registerMenuCommand('⚙️ 打开设置面板', openSettingsPanel);

  // 启动完成
  setTimeout(() => {
    const isDisabled = _GM_getValue(CONFIG.STAR_REMINDER_DISABLED_KEY, false);
    const starStatus = isDisabled ? '已关闭' : '已开启';

    console.log(
      `[WB-BL-Lite] v${CONFIG.VERSION} 启动完成，专注黑名单功能，已缓存 ${blacklistSet.size} UIDs`
    );
    console.log(`[WB-BL-Lite] Star提醒: ${starStatus}`);
    console.log(
      `[WB-BL-Lite] Author: DanielZenFlow | GitHub: https://github.com/DanielZenFlow/Weibo-Blacklist-Enhanced-Lite`
    );
  }, 1000);
})();
