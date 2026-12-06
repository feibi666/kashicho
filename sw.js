const SHELL = 'kashicho-shell-v36';
const DICT = 'kashicho-dict-v4';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-180.png', './icon-512.png', './kuromoji.js', './dict-worker.js'];

/* 词典快源。kuromoji 内部用 path.join 拼地址，会把 https:// 压成 https:/，
   所以它自己不能直接用绝对 URL——只能请求同源的 ./dict/，由这里代理出去。 */
const DICT_CDN = 'https://fastly.jsdelivr.net/gh/feibi666/kashicho@main/dict/';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    /* 不能用 addAll：它走普通 fetch，会命中 GitHub Pages 给 HTML 的 600s HTTP 缓存，
       install 抓到的可能还是上一版内容，于是「缓存里永远是旧的」自我延续。
       逐个 cache:'reload' 强制回源。单个失败不影响其它资源（旧的 addAll 是全军覆没） */
    const c = await caches.open(SHELL);
    await Promise.all(ASSETS.map(async (u) => {
      try{
        const r = await fetch(u, { cache: 'reload' });
        if(r && r.ok) await c.put(u, r);
      }catch(err){}
    }));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => (k.startsWith('kashicho-shell-') && k !== SHELL) ||
                       (k.startsWith('kashicho-dict-') && k !== DICT))
          .map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* 分词词典：同源 URL 进来，实际内容优先从 jsdelivr 取（快），取不到才回落到
     站点自带的同源副本（慢但一定在）。缓存键用同源 URL，所以只下一次。
     注意 put 必须 await：页面预取完立刻开始构建，缓存没写好就会重复下载 17MB。 */
  if (url.origin === location.origin && /\/dict\/[^/]*\.dat\.gz$/.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(DICT);
      const hit = await c.match(req);
      if (hit) return hit;
      const name = url.pathname.split('/').pop();
      try{
        const r = await fetch(DICT_CDN + name);
        if (r && r.ok){
          await c.put(req, r.clone()).catch(() => {});
          return r;
        }
      }catch (err) {}
      try{
        const r2 = await fetch(req);
        if (r2 && r2.ok) await c.put(req, r2.clone()).catch(() => {});
        return r2;
      }catch (err) {}
      return Response.error();
    })());
    return;
  }

  /* 页面本身（导航、刷新、从主屏图标打开）：**缓存优先 + 后台校验**。
     这一条是为启动速度定的，别改回网络优先。

     从主屏图标打开时，安卓会先盖一层系统启动页（就是那颗 App 图标 + background_color），
     直到页面画出第一帧才撤掉。所以「打开时先闪几秒图标」= 首帧来得晚。曾经这里是
     网络优先、还用 cache:'reload' 绕过 HTTP 缓存，等于每次启动都去 GitHub Pages
     重新下一遍 174KB 的 HTML，国内单次 1s 起，手机网络更久 —— 启动页就那么僵着。

     现在的顺序：先把缓存里的 HTML 交出去（毫秒级，启动页一眨眼就没了），
     同时后台用 no-cache 回源：有 ETag 时只回 304，几乎不耗流量。
     注意必须 no-cache 而不是默认策略 —— 默认会吃到 GitHub Pages 的 600s HTTP 缓存，
     那正是 v24 之前「改完代码死活不生效」的根源（§5.8/5.9）。
     新内容落进缓存后**下一次启动**生效；平时发版都会 bump SHELL，安装阶段就已经
     precache 了新 HTML，所以用户不会真的落后一版。 */
  const isHtml = req.mode === 'navigate' ||
                 url.pathname.endsWith('/') ||
                 /\.html$/.test(url.pathname);
  if(isHtml){
    /* 只有「应用本体」（scope 根 或 index.html）才配走缓存。
       proto.html 也在 scope 里，如果让它走下面那条分支，它会把原型页的内容
       写进 './index.html' 和 './' 两个键里 —— 之后从主屏打开就是带自检条的原型页。
       这类页面永远回源（no-cache 会校验，不会被 GitHub Pages 的 600s 挡住，
       改完 proto 立刻能看到），而且绝不写缓存。 */
    const scopePath = (() => { try { return new URL(self.registration.scope).pathname; } catch (e) { return '/'; } })();
    const scopeBase = scopePath.replace(/\/$/, '');
    const isAppDoc = url.pathname === scopePath || url.pathname === scopeBase || url.pathname === scopePath + 'index.html';
    if(!isAppDoc){
      e.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => Response.error()));
      return;
    }

    const open = caches.open(SHELL);
    /* 后台校验。'./' 和 './index.html' 是同一份内容，两个键都刷，否则 match 命中的那个永远是旧的 */
    const net = open.then(c => fetch(req.url, { cache: 'no-cache' })
      .then(async r => {
        if(!r || !r.ok) return null;
        /* 等写完再返回，否则 SW 可能在 put 落盘前被回收，缓存永远停在旧版 */
        await Promise.all(['./index.html', './'].map(k => c.put(k, r.clone()).catch(() => {})));
        return r;
      })
      .catch(() => null));
    e.waitUntil(net);                 /* 必须在这里同步登记，await 之后会被判定为事件已结束 */
    e.respondWith((async () => {
      const c = await open;
      const hit = await c.match(req, { ignoreSearch: true }) || await c.match('./index.html');
      if(hit) return hit;             /* 命中就走，不等网络 */
      return (await net) || Response.error();
    })());
    return;
  }

  // 其它自身资源（kuromoji.js、图标）：缓存优先 + 后台更新，体积大、几乎不变
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const hit = await c.match(req);
      const net = fetch(req)
        .then(r => { if (r && r.ok) c.put(req, r.clone()); return r; })
        .catch(() => hit);
      return hit || net;
    })());
  }
});
