// An illustrative loss, not an experiment. The surface and updates share the
// same function, with an exact minimum at (0.98, 0.58 sin(1.9 * 0.98)).
(() => {
    const hero = document.querySelector('.profile-section .landscape');
    const dialog = document.querySelector('#optimizer-demo');
    const slider = dialog.querySelector('input');
    const stepLabel = dialog.querySelector('[data-step]');
    const lossLabel = dialog.querySelector('[data-loss]');
    const settings = dialog.querySelector('[data-settings]');
    const methods = {
        gd: { name: 'Gradient descent', rate: 0.275 },
        momentum: { name: 'Momentum', rate: 0.112, beta: 0.77 },
        adam: { name: 'Adam', rate: 0.119, beta: 0.9, beta2: 0.98, epsilon: 1e-8 }
    };
    const start = [-1.23, 1.1];
    const steps = Number(slider.max);
    let method = 'gd';
    let canvas = hero.querySelector('canvas');
    let ctx = canvas.getContext('2d');
    if (!ctx || !window.ResizeObserver || !dialog.showModal) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const valley = x => 0.58 * Math.sin(1.9 * x);
    const loss = (x, y) => 0.15 * (x - 0.98) ** 2 + (y - valley(x)) ** 2;
    const project = (x, y) => [280 + 93*x + 50*y, 181 + 5.5*x - 50*y - 25*loss(x, y)];

    function trajectory(method) {
        const {rate, beta, beta2, epsilon} = methods[method];
        const point = [...start], m = [0, 0], v = [0, 0];
        const sample = () => ({ xy: project(...point), loss: loss(...point) });
        const points = [sample()];
        for (let step = 1; step <= steps; step++) {
            const [x, y] = point;
            const dy = 2 * (y - valley(x));
            const gradient = [0.3 * (x - 0.98) - dy * 0.58 * 1.9 * Math.cos(1.9 * x), dy];
            gradient.forEach((g, j) => {
                if (method === 'adam') {
                    m[j] = beta*m[j] + (1-beta)*g;
                    v[j] = beta2*v[j] + (1-beta2)*g*g;
                    const rms = Math.sqrt(v[j] / (1 - beta2 ** step));
                    point[j] -= rate * m[j] / (1 - beta ** step) / (rms + epsilon);
                } else if (method === 'momentum') {
                    m[j] = beta*m[j] + g;
                    point[j] -= rate*m[j];
                } else {
                    point[j] -= rate*g;
                }
            });
            points.push(sample());
        }
        return points;
    }

    // Draw back to front once, then reuse the mesh for every animation frame.
    const mesh = document.createElement('canvas');
    const pen = mesh.getContext('2d');
    const dark = () => document.body.classList.contains('dark');
    function drawSurface() {
        const scale = Math.min(4, Math.max(1.5, devicePixelRatio * canvas.clientWidth / 560));
        canvas.width = mesh.width = Math.round(560 * scale);
        canvas.height = mesh.height = Math.round(250 * scale);
        pen.setTransform(mesh.width/560, 0, 0, mesh.height/250, 0, 0);
        const night = dark();
        const ink = pen.createLinearGradient(48, 140, 540, 100);
        const colors = night ? ['#7098fc','#7acffe','#5ddfcb'] : ['#2659b0','#227dba','#168f92'];
        colors.forEach((color,i) => ink.addColorStop(i/2, color));
        pen.strokeStyle = ink;
        const stripe = (layer) => Array.from({length:121}, (_, j) => project((j - 60)*0.036, 1.25 - layer/16));
        let back = stripe(0);
        for (let i = 1; i <= 40; i++) {
            const front = stripe(i);
            pen.beginPath();
            front.forEach(p => pen.lineTo(...p));
            for(let j = back.length - 1; j >= 0; j--) pen.lineTo(...back[j]);
            pen.closePath();
            pen.fillStyle = night ? '#132335' : '#edf6fc';
            pen.globalAlpha = 0.88;
            pen.fill();
            pen.globalAlpha = night ? 0.6 : 0.48;
            pen.lineWidth = 0.85;
            pen.beginPath();
            front.forEach(p => pen.lineTo(...p));
            pen.stroke();
            pen.globalAlpha = 0.34;
            pen.beginPath();
            for (let j = 0; j < front.length; j+=2) {
                pen.moveTo(...back[j]);
                pen.lineTo(...front[j]);
            }
            pen.stroke();
            back = front;
        }
        ctx.setTransform(mesh.width/560, 0, 0, mesh.height/250, 0, 0);
    }

    let points = trajectory(method);
    let animation;
    function draw(n) {
        ctx.clearRect(0, 0, 560, 250);
        ctx.drawImage(mesh, 0, 0, 560, 250);
        const last = Math.floor(n);
        const end = points[last].xy.map((a,i) => a + ((points[last+1]?.xy[i] ?? a) - a) * (n-last));
        if (dialog.open) {
            slider.value = last;
            stepLabel.textContent = last;
            const value = points[last].loss;
            lossLabel.textContent = value < 0.0001 ? value.toExponential(3) : value.toFixed(5);
        }
        const accent = dark() ? '#ffbe74' : '#bc5216';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i <= last; i++) ctx.lineTo(...points[i].xy);
        ctx.lineTo(...end);
        ctx.stroke();
        function dot(p,r,color) {
            ctx.beginPath();
            ctx.arc(...p,r,0,Math.PI*2);
            ctx.fillStyle = color;
            ctx.fill();
        }
        let prev = points[0].xy;
        for (let i=0; i<=last; i++) {
            const p = points[i].xy;
            if (i && Math.hypot(p[0]-prev[0],p[1]-prev[1]) < 17) continue;
            dot(p, i ? 3.3 : 5, accent);
            dot(p, i ? 1.6 : 2.8, dark() ? '#172837' : '#fff');
            prev = p;
        }
        dot(end, 12, accent+'40');
        dot(end, 6, accent);
        dot(end, 2.8, '#fff');
    }
    function replay() {
        cancelAnimationFrame(animation);
        if (motion.matches) return draw(steps);
        const t0 = performance.now();
        function frame(t) {
            const p = Math.min(1, Math.max(0, t-t0) / 2400);
            // Slow down the larger early movements without changing any updates.
            draw(steps * (Math.pow(24, p)-1) / 23);
            if (p < 1) animation = requestAnimationFrame(frame);
        }
        animation = requestAnimationFrame(frame);
    }

    function describeMethod() {
        const {name, rate, beta, beta2, epsilon} = methods[method];
        const parameters = [name, 'η = ' + rate];
        if (beta2) parameters.push('β₁ = ' + beta, 'β₂ = ' + beta2, 'ε = ' + epsilon);
        else if (beta) parameters.push('β = ' + beta);
        settings.textContent = parameters.join(' · ') + ' · Start (' + start.join(', ') + ')';
        canvas.setAttribute('aria-label', name + ' on a sample loss surface');
    }

    const choices = document.querySelectorAll('.landscape [data-method]');
    for (const button of choices) {
        button.addEventListener('click', () => {
            method = button.dataset.method;
            for (const choice of choices) {
                choice.setAttribute('aria-pressed', String(choice.dataset.method === method));
            }
            points = trajectory(method);
            describeMethod();
            if (dialog.open) {
                cancelAnimationFrame(animation);
                draw(Number(slider.value));
            } else replay();
        });
    }
    document.querySelectorAll('.trajectory-replay').forEach(el => el.addEventListener('click', replay));
    slider.addEventListener('input', () => {
        cancelAnimationFrame(animation);
        draw(Number(slider.value));
    });
    function render() {
        drawSurface();
        draw(dialog.open ? Number(slider.value) : steps);
    }
    function activate(container) {
        cancelAnimationFrame(animation);
        canvas = container.querySelector('canvas');
        ctx = canvas.getContext('2d');
        describeMethod();
        render();
    }
    hero.querySelector('.landscape-open').addEventListener('click', () => {
        slider.value = steps;
        dialog.showModal();
        activate(dialog);
    });
    dialog.addEventListener('close', () => activate(hero));
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const b = dialog.getBoundingClientRect();
        if (event.clientX < b.left || event.clientX > b.right ||
            event.clientY < b.top || event.clientY > b.bottom) dialog.close();
    });
    hero.hidden = false;
    activate(hero);
    const resize = new ResizeObserver(render);
    resize.observe(hero);
    resize.observe(dialog);
    new MutationObserver(render).observe(document.body, {attributes:true, attributeFilter:['class']});
})();
