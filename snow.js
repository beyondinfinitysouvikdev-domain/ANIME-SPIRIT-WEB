
/* Anime Spirit winter: add <script src="snow.js"></script> before </body> */

(() => {
    const BOXES = '.card, [data-snow]';
    const YEAR = 2027, MAX_PILE = 16, COL = 4, MAX_MASS = 600;

    document.head.insertAdjacentHTML('beforeend',
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap">');

    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';

    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:10000;display:flex;gap:8px';

    document.body.append(cv, bar);
    const ctx = cv.getContext('2d');

    const button = (text, fn) => {
        const b = document.createElement('button');
        b.textContent = text;
        b.onclick = () => fn(b);
        b.style.cssText = 'padding:10px 14px;border:1px solid #8b5cf6;border-radius:24px;background:#15131c;color:#fff;cursor:pointer';
        bar.append(b);
    };

    let W, H, on = !matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
        const d = devicePixelRatio || 1;
        W = innerWidth;
        H = innerHeight;
        cv.width = W * d;
        cv.height = H * d;
        ctx.setTransform(d, 0, 0, d, 0, 0);
    }

    addEventListener('resize', resize);
    resize();

    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = v => Math.max(-25, Math.min(25, v));

    // ---------- natural snowflakes ----------

    const canvas = n => {
        const c = document.createElement('canvas');
        c.width = c.height = n;
        return c;
    };

    const sprites = Array.from({ length: 5 }, () => {
        const c = canvas(32), g = c.getContext('2d');

        for (let i = 0; i < 7; i++) {
            const x = rand(11, 21), y = rand(11, 21), r = rand(4, 10);
            const glow = g.createRadialGradient(x, y, 0, x, y, r);

            glow.addColorStop(0, 'rgba(255,255,255,.85)');
            glow.addColorStop(1, 'rgba(220,235,255,0)');

            g.fillStyle = glow;
            g.fillRect(0, 0, 32, 32);
        }

        return c;
    });

    const newFlake = (y = -12) => {
        const d = Math.random(), r = .8 + d ** 3 * 3.6;

        return {
            x: rand(0, W),
            y,
            r,
            depth: .3 + d,
            vy: .35 + r * .32,
            s: rand(0, 6),
            img: sprites[Math.floor(rand(0, 5))]
        };
    };

    const flakes = Array.from(
        { length: W < 700 ? 140 : 320 },
        () => newFlake(rand(0, H))
    );

    function drawFlake(f) {
        ctx.globalAlpha = Math.min(1, .3 + f.depth * .6);
        ctx.drawImage(
            f.img,
            f.x - f.r * 1.8,
            f.y - f.r * 1.8,
            f.r * 3.6,
            f.r * 3.6
        );
        ctx.globalAlpha = 1;
    }

    // ---------- boxes and snow piles ----------

    let boxes = [];
    const piles = new WeakMap();

    function findBoxes() {
        const list = [...document.querySelectorAll(BOXES)].filter(el =>
            el.offsetWidth > 100 &&
            el.offsetWidth < 800 &&
            el.offsetHeight > 90
        );

        boxes = list.filter(el =>
            !list.some(o => o !== el && o.contains(el))
        );
    }

    findBoxes();
    setInterval(findBoxes, 1000);

    function visibleBoxes() {
        return boxes.map(el => {
            const b = el.getBoundingClientRect();

            if (b.bottom < 0 || b.top > H) return null;

            const n = Math.ceil(b.width / COL);
            let p = piles.get(el);

            if (!p || p.length !== n) {
                piles.set(el, p = Array(n).fill(5));
            }

            return { el, b, p };
        }).filter(Boolean);
    }

    function scoop(rects, x, y, reach) {
        let got = 0;

        for (const { b, p } of rects) {
            if (y < b.top - MAX_PILE - reach || y > b.top + reach) continue;

            p.forEach((h, i) => {
                if (Math.abs(b.left + i * COL - x) > reach) return;

                const t = Math.min(h, 3);
                p[i] -= t;
                got += t;
            });
        }

        return got;
    }

    // ---------- snowballs ----------

    let balls = [], sparks = [], held = null, rects = [];

    const mouse = { x: 0, y: 0, vx: 0, vy: 0, t: 0 };

    const radius = m => 6 + Math.sqrt(m) * 1.35;

    const makeBall = (x, y) => ({
        x, y,
        vx: 0,
        vy: 0,
        m: 6,
        rot: 0,
        pack: 0,
        rest: false,
        bumps: Array.from({ length: 22 }, () => rand(-.28, .22))
    });

    const grain = canvas(128), gg = grain.getContext('2d');

    for (let i = 0; i < 900; i++) {
        gg.fillStyle = i % 2
            ? 'rgba(255,255,255,.9)'
            : 'rgba(120,155,200,.28)';

        gg.beginPath();
        gg.arc(rand(0, 128), rand(0, 128), rand(.6, 2.6), 0, 6.3);
        gg.fill();
    }

    function drawBall(s) {
        const r = radius(s.m);
        const lump = 1 - s.pack * .85;

        if (s.rest) {
            ctx.fillStyle = 'rgba(0,0,0,.3)';
            ctx.beginPath();
            ctx.ellipse(s.x + 3, s.y + r, r * .9, r * .18, 0, 0, 6.3);
            ctx.fill();
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.beginPath();

        s.bumps.forEach((b, i) => {
            const a = s.rot + i / s.bumps.length * 6.283;
            const d = r * (1 + b * lump);
            ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        });

        ctx.closePath();
        ctx.clip();

        ctx.fillStyle = '#e6f0fb';
        ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4);

        ctx.rotate(s.rot);
        ctx.drawImage(grain, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
        ctx.rotate(-s.rot);

        const light = ctx.createRadialGradient(
            -r * .4, -r * .45, 0, 0, 0, r * 1.25
        );

        light.addColorStop(0, 'rgba(255,255,255,.85)');
        light.addColorStop(.5, 'rgba(255,255,255,0)');
        light.addColorStop(1, 'rgba(70,105,160,.65)');

        ctx.fillStyle = light;
        ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4);
        ctx.restore();
    }

    function chunk(x, y, size, spread) {
        sparks.push({
            x, y,
            vx: rand(-spread, spread),
            vy: rand(-spread, spread * .3),
            life: 1,
            c: Math.random() < .5 ? '#fff' : '#cfe2f7',
            z: size,
            g: .28
        });
    }

    function crumble(s) {
        const r = radius(s.m);
        snowSound();

        for (let i = 0; i < r + 14; i++) {
            chunk(
                s.x + rand(-r, r) * .5,
                s.y + rand(-r, r) * .5,
                rand(1, r * .22),
                4
            );
        }
    }

    function burst(x, y, n, colors) {
        for (let i = 0; i < n; i++) {
            const a = rand(0, 6.3), v = rand(1, 7);

            sparks.push({
                x, y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v,
                life: 1,
                c: colors[i % colors.length]
            });
        }
    }

    let press = null, timer, blockClick = false;

    function grab() {
        const i = balls.findIndex(s =>
            Math.hypot(s.x - press.x, s.y - press.y) < radius(s.m) + 10
        );
        if (i >= 0) {
            held = balls.splice(i, 1)[0];
        } else {
            const snow = scoop(rects, press.x, press.y, 22);
            if (!snow) { press = null; return; } // no snow here
            held = makeBall(press.x, press.y);
            held.m += snow;
        }
        document.body.style.userSelect = 'none';
    }

    function release() {
        clearTimeout(timer);

        if (held) {
            blockClick = performance.now() - press.t > 220 || press.moved;

            if (blockClick) {
                const fresh = performance.now() - mouse.t < 100;

                held.vx = fresh ? clamp(mouse.vx) : 0;
                held.vy = fresh ? clamp(mouse.vy) : 0;

                balls.push(held);

                if (balls.length > 8) balls.shift();
            }

            held = null;
            setTimeout(() => blockClick = false, 50);
        }

        press = null;
        document.body.style.userSelect = '';
    }

    addEventListener('pointerdown', e => {
        if (
            !on ||
            e.button !== 0 ||
            e.target.closest('button,input,select,textarea,label,dialog,#wish')
        ) return;

        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.vx = mouse.vy = 0;

        press = {
            x: e.clientX,
            y: e.clientY,
            t: performance.now(),
            moved: false
        };

        if (e.pointerType === 'mouse') grab();
        else timer = setTimeout(grab, 300);
    });

    addEventListener('pointermove', e => {
        mouse.vx = mouse.vx * .4 + (e.clientX - mouse.x) * .6;
        mouse.vy = mouse.vy * .4 + (e.clientY - mouse.y) * .6;

        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.t = performance.now();

        if (press && Math.hypot(
            e.clientX - press.x,
            e.clientY - press.y
        ) > 8) {
            press.moved = true;

            if (!held) clearTimeout(timer);
        }
    });

    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    addEventListener('blur', release);

    addEventListener('touchmove', e => {
        if (held) e.preventDefault();
    }, { passive: false });

    for (const type of ['dragstart', 'selectstart', 'contextmenu']) {
        addEventListener(type, e => {
            if (held || press) e.preventDefault();
        });
    }

    addEventListener('click', e => {
        if (blockClick) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);

    // ---------- snowball physics ----------

    let lastScroll = scrollY;

    function moveBalls(k) {
        const dy = scrollY - lastScroll;
        lastScroll = scrollY;

        balls = balls.filter(s => {
            const r = radius(s.m);
            const oldBottom = s.y - dy + r;

            s.rest = false;
            s.y -= dy;
            s.vy += .45 * k;
            s.x += s.vx * k;
            s.y += s.vy * k;

            const speed = Math.hypot(s.vx, s.vy);
            let ground = s.y + r >= H ? H : null;

            for (const { el, b, p } of rects) {
                if (s.x < b.left || s.x > b.right) continue;

                if (
                    s.vy >= 0 &&
                    oldBottom <= b.top + 6 &&
                    s.y + r >= b.top
                ) ground = b.top;

                if (
                    speed > 12 + s.pack * 12 &&
                    s.y + r > b.top &&
                    s.y - r < b.bottom
                ) {
                    p.fill(0);

                    el.animate([
                        { translate: '0' },
                        { translate: '-8px' },
                        { translate: '8px' },
                        { translate: '0' }
                    ], 350);

                    crumble(s);
                    return false;
                }
            }

            if (ground !== null) {
                if (s.vy > 12 + s.pack * 12) {
                    s.y = ground - r;
                    crumble(s);
                    return false;
                }

                s.rest = true;
                s.y = ground - r;
                s.vy = s.vy > 5 ? -s.vy * .15 : 0;
                s.vx *= .97;

                if (Math.abs(s.vx) > .5) {
                    s.m = Math.min(
                        MAX_MASS,
                        s.m + scoop(rects, s.x, ground, r) * .5
                    );
                }
            }

            if (s.x < r || s.x > W - r) {
                s.x = Math.max(r, Math.min(W - r, s.x));
                s.vx *= -.5;
            }

            s.rot += s.vx / r * k;
            return true;
        });

        // Snowballs rest against each other
        balls.forEach((a, i) => balls.slice(i + 1).forEach(b => {
            const dx = b.x - a.x;
            const dyy = b.y - a.y;
            const d = Math.hypot(dx, dyy) || 1;

            const over = radius(a.m) + radius(b.m) - d;
            if (over <= 0) return;

            const top = a.y < b.y ? a : b;
            const sign = top === b ? 1 : -1;

            top.x += sign * dx / d * over;
            top.y += sign * dyy / d * over;
            top.vx *= .6;
            top.vy = Math.min(top.vy, 0) * .4;
        }));
    }

    // ---------- sounds ----------

    const sound = (src, volume) =>
        Object.assign(new Audio(src), {
            volume,
            preload: 'auto'
        });

    const music = sound('newyear.mp3', .6);
    const crackers = sound('fireworks.mp3', .8);
    const crack = sound('snow-break.mp3', .7);

    crackers.addEventListener('timeupdate', () => {
        if (crackers.currentTime > 3.8) crackers.currentTime = 0;
    });

    let muted = false, ac, lastCrack = 0;

    const play = a => {
        clearInterval(a.fader);
        a.volume = a === music ? .6 : .8;
        a.currentTime = 0;
        a.muted = muted;
        a.play().catch(() => { });
    };

    function fadeOut(a) {
        clearInterval(a.fader);

        a.fader = setInterval(() => {
            a.volume = Math.max(0, a.volume - .08);

            if (!a.volume) {
                a.pause();
                clearInterval(a.fader);
            }
        }, 80);
    }

    function snowSound() {
        if (muted || performance.now() - lastCrack < 120) return;

        lastCrack = performance.now();

        const a = crack.cloneNode();
        a.volume = .7;
        a.play().catch(() => { });
    }

    function selectSound() {
        if (muted) return;

        ac = ac || new AudioContext();
        ac.resume();

        [660, 990].forEach((f, i) => {
            const o = ac.createOscillator();
            const g = ac.createGain();
            const t = ac.currentTime + i * .06;

            o.frequency.value = f;

            g.gain.setValueAtTime(.12, t);
            g.gain.exponentialRampToValueAtTime(.001, t + .14);

            o.connect(g).connect(ac.destination);
            o.start(t);
            o.stop(t + .15);
        });
    }

    addEventListener('click', e => {
        if (e.target.closest('.card, .btn')) selectSound();
    });

    // ---------- Happy New Year greeting ----------

    let show = false, rockets = 0, endTimer;

    document.head.insertAdjacentHTML('beforeend', `<style>
        #wish {
            position: fixed;
            inset: 0;
            z-index: 9998;
            display: flex;
            flex-direction: column;
            gap: 22px;
            align-items: center;
            justify-content: center;
            text-align: center;
            cursor: pointer;
            background: rgba(5,4,10,.9);
            transition: background 1s;
        }

        #wish[hidden], #wish.gate .wish-text {
            display: none;
        }

        #wish.leaving {
            background: transparent;
            pointer-events: none;
        }

        #wish:not(.gate) > button,
        #wish:not(.gate) > small {
            display: none;
        }

        #wish > button {
            padding: 16px 30px;
            border-radius: 40px;
            border: 1px solid #f3c65f;
            background: #15131c;
            color: #fff3c4;
            font: 700 1.2rem "Playfair Display", serif;
            cursor: pointer;
            box-shadow: 0 0 30px #f3c65f66;
        }

        #wish > small {
            color: #bbb;
        }

        .wish-text, #wish-badge {
            font-family: "Playfair Display", Georgia, serif;
            font-weight: 700;
            color: #fff;
            white-space: nowrap;
        }

        .wish-text {
            font-size: min(10vw, 76px);
            line-height: 1.15;
        }

        .wish-text b {
            display: block;
            font-size: 1.8em;
            color: #f3c65f;
            text-shadow: 0 0 30px #f3c65f88;
        }

        #wish-badge {
            background: none;
            border: 0;
            cursor: pointer;
            font-size: 1.05rem;
            flex-shrink: 0;
        }

        #wish-badge b {
            color: #f3c65f;
        }

        @media (max-width: 900px) {
            #wish-badge span, .logo small {
                display: none;
            }

            .nav .top-search {
                flex: 1;
                width: auto;
                min-width: 0;
            }
        }
    </style>`);

    const wish = document.createElement('div');
    wish.id = 'wish';
    wish.hidden = true;

    // Fixed template string
    wish.innerHTML = `
        <div class="wish-text">
            Happy New Year <b>${YEAR}</b>
        </div>
        <button type="button">🎁 Tap to celebrate</button>
        <small>Turn your sound on</small>
    `;

    const badge = document.createElement('button');
    badge.id = 'wish-badge';
    badge.type = 'button';

    // Fixed template string
    badge.innerHTML = `
        <span>Happy New Year </span><b>${YEAR}</b>
    `;

    document.body.append(wish);

    const search = document.querySelector('.top-search');

    if (search) {
        search.after(badge);
    } else {
        document.body.prepend(badge);
    }

    const text = wish.querySelector('.wish-text');

    function stopWish() {
        clearTimeout(endTimer);
        show = false;

        text.getAnimations().forEach(a => a.cancel());

        wish.hidden = true;
        wish.classList.remove('leaving', 'gate');

        badge.style.visibility = 'visible';

        music.pause();
        crackers.pause();
    }

    function celebrate() {
        stopWish();

        on = true;
        show = true;

        wish.hidden = false;
        badge.style.visibility = 'hidden';

        play(music);
        play(crackers);

        text.animate(
            [
                { opacity: 0, transform: 'scale(.6)' },
                { opacity: 1, transform: 'none' }
            ],
            {
                duration: 900,
                easing: 'ease-out'
            }
        );

        endTimer = setTimeout(minimise, 10000);
    }

    function minimise() {
        if (!show) return;

        clearTimeout(endTimer);
        show = false;

        const a = text.getBoundingClientRect();
        const b = badge.getBoundingClientRect();

        const dx = b.left + b.width / 2 - a.left - a.width / 2;
        const dy = b.top + b.height / 2 - a.top - a.height / 2;

        wish.classList.add('leaving');

        // Fixed animation template string
        text.animate(
            [
                { transform: 'none' },
                {
                    transform: `translate(${dx}px, ${dy}px) scale(${b.width / a.width})`
                }
            ],
            {
                duration: 1300,
                easing: 'ease-in-out',
                fill: 'forwards'
            }
        ).onfinish = () => {
            fadeOut(music);
            fadeOut(crackers);

            text.getAnimations().forEach(x => x.cancel());

            wish.hidden = true;
            wish.classList.remove('leaving');

            badge.style.visibility = 'visible';
        };
    }

    wish.onclick = () => {
        if (wish.classList.contains('gate')) {
            celebrate();
        } else {
            minimise();
        }
    };

    badge.onclick = celebrate;

    addEventListener('keydown', e => {
        if (e.key !== 'Escape' || wish.hidden) return;

        if (show) {
            minimise();
        } else {
            stopWish();
        }
    });

    // ---------- NAVBAR BUTTON CONNECTION ----------

    let volumeStep = 0;

    const volumeLevels = [
        { value: 1, icon: "🔊" },
        { value: 0.6, icon: "🔉" },
        { value: 0.25, icon: "🔈" },
        { value: 0, icon: "🔇" }
    ];

    window.AnimeSpiritWinter = {
        isSnowOn() {
            return on;
        },

        toggleSnow() {
            on = !on;

            held = press = null;
            balls = [];
            sparks = [];

            stopWish();

            return on;
        },

        toggleSound() {
            muted = !muted;

            music.muted = crackers.muted = muted;

            return !muted;
        },

        celebrate
    };

    window.dispatchEvent(new Event("anime-spirit-winter-ready"));


    // ---------- first-visit greeting ----------

    let seen = false;

    try {
        seen = sessionStorage.getItem('wished');
        sessionStorage.setItem('wished', '1');
    } catch { }

    if (on && !seen) {
        wish.hidden = false;
        wish.classList.add('gate');
        badge.style.visibility = 'hidden';
    }

    const wait = new Date(YEAR, 0, 1) - Date.now();

    if (wait > 0 && wait < 2 ** 31) {
        setTimeout(() => on && celebrate(), wait);
    }

    // ---------- main animation loop ----------

    let last = performance.now();

    function frame(now) {
        requestAnimationFrame(frame);

        const k = Math.min((now - last) / 16.7, 2);
        last = now;

        ctx.clearRect(0, 0, W, H);

        if (!on) return;

        rects = visibleBoxes();

        // Snowflakes
        for (const f of flakes) {
            const oldY = f.y;

            f.y += f.vy * k;

            const wind =
                Math.sin(now / 5000) * .7 +
                Math.sin(now / 1700) * .25;

            f.x = (
                f.x +
                (wind * f.depth + Math.sin(now / 700 + f.s) * .35) * k +
                W
            ) % W;

            for (const { b, p } of rects) {
                const i = Math.floor((f.x - b.left) / COL);

                if (
                    i < 0 ||
                    i >= p.length ||
                    oldY >= b.top - p[i] ||
                    f.y < b.top - p[i]
                ) continue;

                for (let j = -3; j <= 3; j++) {
                    if (p[i + j] !== undefined) {
                        p[i + j] = Math.min(
                            MAX_PILE,
                            p[i + j] + f.r * (1 - Math.abs(j) / 4)
                        );
                    }
                }

                Object.assign(f, newFlake());
                break;
            }

            if (f.y > H + 12) {
                Object.assign(f, newFlake());
            }

            drawFlake(f);
        }

        // Snow piles
        const header =
            document.querySelector('.header')?.offsetHeight || 0;

        for (const { b, p } of rects) {
            for (let i = 1; i < p.length - 1; i++) {
                p[i] += (
                    (p[i - 1] + p[i + 1]) / 2 - p[i]
                ) * .2;
            }

            if (b.top - MAX_PILE < header) continue;

            const n = Math.ceil(b.width / 8);

            const pts = Array.from({ length: n + 1 }, (_, j) => {
                const dx = b.width * j / n;

                const h = p[
                    Math.min(p.length - 1, Math.floor(dx / COL))
                ];

                const edge = Math.min(
                    1,
                    Math.sqrt(Math.min(dx, b.width - dx) / 18)
                );

                const thick = Math.min(1, h / 4);

                return {
                    x: b.left - 2 + (b.width + 4) * j / n,
                    top: b.top - h * edge,
                    low: b.top + thick * (
                        3 + 5 * Math.max(0, Math.sin(dx / 13)) ** 3
                    )
                };
            });

            const g = ctx.createLinearGradient(
                0,
                b.top - MAX_PILE,
                0,
                b.top + 8
            );

            g.addColorStop(0, '#fff');
            g.addColorStop(1, '#c4dcf5');

            ctx.save();

            ctx.fillStyle = g;
            ctx.shadowColor = 'rgba(0,0,0,.45)';
            ctx.shadowBlur = 5;
            ctx.shadowOffsetY = 3;

            ctx.beginPath();

            ctx.moveTo(pts[0].x, pts[0].low);
            ctx.lineTo(pts[0].x, pts[0].top);

            for (let j = 1; j <= n; j++) {
                const a = pts[j - 1];
                const c = pts[j];

                ctx.quadraticCurveTo(
                    a.x,
                    a.top,
                    (a.x + c.x) / 2,
                    (a.top + c.top) / 2
                );
            }

            ctx.lineTo(pts[n].x, pts[n].top);

            for (let j = n; j >= 0; j--) {
                ctx.lineTo(pts[j].x, pts[j].low);
            }

            ctx.fill();
            ctx.restore();

            // Twinkling ice grains
            ctx.fillStyle = '#fff';

            pts.forEach((q, j) => {
                const seed = Math.abs(Math.sin(j * 91.7));

                ctx.globalAlpha =
                    .5 + .5 * Math.sin(now / 400 + seed * 20);

                if (b.top - q.top > 3) {
                    ctx.fillRect(
                        q.x,
                        q.top + 1 + seed * (b.top - q.top - 2),
                        1.6,
                        1.6
                    );
                }
            });

            ctx.globalAlpha = 1;
        }

        // Snowball being held
        if (held) {
            held.x = mouse.x;
            held.y = mouse.y;

            const moving =
                performance.now() - mouse.t < 100
                    ? Math.hypot(mouse.vx, mouse.vy)
                    : 0;

            held.m = Math.min(
                MAX_MASS,
                held.m + .5 * k + scoop(rects, mouse.x, mouse.y, 22)
            );

            held.pack = Math.min(
                1,
                held.pack + (
                    .004 + Math.min(moving, 20) * .0005
                ) * k
            );

            if (held.pack < 1 && Math.random() < .3) {
                chunk(
                    mouse.x + rand(-8, 8),
                    mouse.y + radius(held.m) * .6,
                    rand(.8, 2.4),
                    .8
                );
            }

            held.rot += mouse.vx * .01;
        }

        // Moving snowballs
        moveBalls(k);

        balls.forEach(drawBall);

        if (held) drawBall(held);

        // Sparks
        sparks = sparks.filter(s => {
            s.vy += (s.g || .08) * k;
            s.vx *= .98;

            s.x += s.vx * k;
            s.y += s.vy * k;

            s.life -= .016 * k;

            if (s.life <= 0) return false;

            ctx.globalAlpha = s.life;
            ctx.fillStyle = s.c;

            ctx.beginPath();
            ctx.arc(s.x, s.y, s.z || 2.2, 0, 6.3);
            ctx.fill();

            ctx.globalAlpha = 1;

            return true;
        });

        // New Year fireworks
        if (show && now - rockets > 700) {
            rockets = now;

            burst(
                W * (
                    Math.random() < .5
                        ? rand(.05, .25)
                        : rand(.75, .95)
                ),
                rand(H * .12, H * .45),
                45,
                ['#fbbf24', '#fff7d6']
            );
        }
    }

    requestAnimationFrame(frame);

})();
