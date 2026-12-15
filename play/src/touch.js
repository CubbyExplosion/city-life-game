// Touch screen walking: a joystick (bottom left) and two turn buttons (bottom right).
// They press the same keys the game already reads (W A S D, and Q / E to turn in first person).
(function () {
    const touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || /[?&]touch=1/.test(location.search);

    // which keys a stick position means (x, y from -1 to 1; up is negative y). Pure, so it can be tested.
    function stickKeys(x, y) {
        return { w: y < -0.35, s: y > 0.35, a: x < -0.35, d: x > 0.35 };
    }
    function setKeys(k) { Object.keys(k).forEach(n => { keys[n] = k[n]; }); }

    let base = null, stick = null, turns = null, pid = null;
    function release() { pid = null; if (stick) stick.style.transform = 'translate(0px,0px)'; setKeys({ w: false, a: false, s: false, d: false, q: false, e: false }); }
    function move(e) {
        const r = base.getBoundingClientRect(), max = r.width / 2;
        let x = (e.clientX - r.left - max) / max, y = (e.clientY - r.top - max) / max;
        const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
        stick.style.transform = `translate(${x * max * 0.6}px,${y * max * 0.6}px)`;
        setKeys(stickKeys(x, y));
    }
    function build() {
        const round = 'position:fixed;border-radius:50%;touch-action:none;user-select:none;-webkit-user-select:none;z-index:110;';
        base = document.createElement('div'); base.id = 'cl-joy';
        base.style.cssText = round + 'left:18px;bottom:112px;width:104px;height:104px;background:rgba(0,0,0,0.35);border:2px solid rgba(255,255,255,0.6);';
        stick = document.createElement('div');
        stick.style.cssText = 'position:absolute;left:31px;top:31px;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,0.75);pointer-events:none;';
        base.appendChild(stick);
        base.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pid = e.pointerId; try { base.setPointerCapture(pid); } catch (err) {} move(e); });
        base.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e); });
        base.addEventListener('pointerup', release); base.addEventListener('pointercancel', release);
        turns = document.createElement('div'); turns.id = 'cl-turns';
        turns.style.cssText = 'position:fixed;right:14px;bottom:130px;display:flex;gap:10px;z-index:110;';
        [['q', '⟲', 'Turn left'], ['e', '⟳', 'Turn right']].forEach(([k, label, name]) => {
            const b = document.createElement('div'); b.textContent = label; b.setAttribute('aria-label', name); b.dataset.k = k;
            b.style.cssText = 'width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;color:#fff;background:rgba(0,0,0,0.45);border:2px solid rgba(255,255,255,0.6);touch-action:none;user-select:none;';
            b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); keys[k] = true; });
            const up = () => { keys[k] = false; };
            b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
            turns.appendChild(b);
        });
        document.body.appendChild(base); document.body.appendChild(turns);
    }
    function playing() {
        const s = document.getElementById('start-screen');
        return !s || getComputedStyle(s).display === 'none';
    }
    function update(force) {
        const on = (touch || force) && playing();
        if (on && !base) build();
        if (base) { base.style.display = on ? 'block' : 'none'; turns.style.display = on ? 'flex' : 'none'; if (!on) release(); }
    }
    setInterval(update, 400);
    window.addEventListener('blur', () => { if (base) release(); });
    window.clTouch = { stickKeys, update, release };
})();
