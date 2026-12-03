(function () {
    'use strict';
    /* ENVIO AUTOMÁTICO DO PEDIDO (veja o passo a passo): cole aqui a "Access Key" do Web3Forms.
       Enquanto estiver vazio, o site usa o modo antigo (abre o WhatsApp com a mensagem pronta). */
    var ORDER_KEY = '';
    var ORDER_URL = 'https://api.web3forms.com/submit';
    var WHATS = '5514988349715'; // DDD 14 + número, com 55 do Brasil
    var FREE_SHIP = 299;

    /* ===== EDITE SEUS PRODUTOS AQUI (nomes, preços, categorias, cores) ===== */
    var PRODUCTS = [
        { id: 'ob-preto', name: 'Oversized Bereck — Preto', cat: 'oversized', price: 89.90, old: 119.90, color: '#141414', ink: '#f3f0ea', tag: 'Mais vendida', print: 'BERECK', desc: 'Modelagem oversized, 100% algodão premium. Estampa frontal distressed.' },
        { id: 'ob-off', name: 'Oversized Bereck — Off White', cat: 'oversized', price: 89.90, old: 119.90, color: '#e8e2d4', ink: '#141414', print: 'BERECK', desc: 'Modelagem oversized, 100% algodão premium. Caimento solto e confortável.' },
        { id: 'ob-cinza', name: 'Oversized Bereck — Chumbo', cat: 'oversized', price: 89.90, color: '#3a3a3a', ink: '#f3f0ea', print: 'BERECK', desc: 'Modelagem oversized em tom chumbo. Tecido encorpado, não encolhe.' },
        { id: 'pm-preto', name: 'Camiseta Premium — Preto', cat: 'premium', price: 99.90, old: 129.90, color: '#0f0f0f', ink: '#f3f0ea', tag: 'Nova', print: 'ONE', desc: 'Linha Premium: algodão de toque macio e acabamento reforçado.' },
        { id: 'pm-bege', name: 'Camiseta Premium — Bege', cat: 'premium', price: 99.90, color: '#cdbf9e', ink: '#141414', print: 'ONE', desc: 'Linha Premium em bege. Caimento perfeito do P ao GG.' },
        { id: 'pm-marinho', name: 'Camiseta Premium — Marinho', cat: 'premium', price: 99.90, color: '#1c2a44', ink: '#f3f0ea', print: 'ONE', desc: 'Linha Premium em azul marinho. Resistente e não encolhe.' },
        { id: 'pm-sage', name: 'Camiseta Premium — Verde Sage', cat: 'premium', price: 99.90, color: '#8a9a7e', ink: '#141414', print: 'ONE', desc: 'Linha Premium em verde sage. Cor que combina com tudo.' },
        { id: 'bs-branco', name: 'Camiseta Básica — Branco', cat: 'basicas', price: 69.90, color: '#f1eee6', ink: '#141414', print: '', desc: 'Básica essencial em 100% algodão. Para o dia a dia.' },
        { id: 'bs-preto', name: 'Camiseta Básica — Preto', cat: 'basicas', price: 69.90, color: '#111', ink: '#f3f0ea', print: '', desc: 'Básica essencial em 100% algodão. Para o dia a dia.' },
        { id: 'ml-preto', name: 'Moletom Bereck — Preto', cat: 'moletom', price: 179.90, old: 219.90, color: '#101010', ink: '#f3f0ea', print: 'BERECK', hood: true, desc: 'Moletom felpudo por dentro, capuz com cordão e bolso canguru.' },
        { id: 'ml-off', name: 'Moletom Bereck — Off White', cat: 'moletom', price: 179.90, color: '#ddd6c4', ink: '#141414', print: 'BERECK', hood: true, desc: 'Moletom felpudo por dentro, capuz com cordão e bolso canguru.' },
        { id: 'ml-chumbo', name: 'Moletom Bereck — Chumbo', cat: 'moletom', price: 179.90, color: '#3b3b3b', ink: '#f3f0ea', print: 'BERECK', hood: true, desc: 'Moletom felpudo por dentro, capuz com cordão e bolso canguru.' }
    ];
    var CATS = [
        { k: 'oversized', n: 'Oversized', s: 'Caimento solto' },
        { k: 'premium', n: 'Premium', s: 'Algodão premium' },
        { k: 'basicas', n: 'Básicas', s: 'Essenciais' },
        { k: 'moletom', n: 'Moletom', s: 'Pra o frio' }
    ];
    var SIZES = ['P', 'M', 'G', 'GG'];

    var $ = function (s, r) { return (r || document).querySelector(s) };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) };
    var money = function (n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) };
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };

    /* storage seguro (pode falhar em modo privado) */
    function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } }
    function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
    var cart = load('bo_cart', []).filter(function (l) { return PRODUCTS.some(function (p) { return p.id === l.id }) });
    var favs = load('bo_favs', []);
    var state = { f: 'todos', q: '' };

    /* camiseta em SVG (substitua por fotos reais quando tiver) */
    function tee(p, w) {
        var c = p.color, ink = p.ink, hood = p.hood;
        var body = hood
            ? '<path d="M70 70 L40 95 L12 190 L50 205 L62 150 L62 330 L238 330 L238 150 L250 205 L288 190 L260 95 L230 70 Q150 20 70 70Z" fill="' + c + '"/><path d="M105 62 Q150 110 195 62 Q150 28 105 62Z" fill="#000" opacity=".35"/><rect x="95" y="250" width="110" height="52" rx="8" fill="#000" opacity=".15"/><path d="M135 100v50M165 100v50" stroke="' + ink + '" stroke-width="3" opacity=".7"/>'
            : '<path d="M95 40 L28 80 L8 150 L52 170 L66 130 L66 330 L234 330 L234 130 L248 170 L292 150 L272 80 L205 40 Q150 85 95 40Z" fill="' + c + '"/><path d="M95 40 Q150 85 205 40 Q150 70 95 40Z" fill="#000" opacity=".28"/>';
        var pr = p.print ? '<text x="150" y="' + (hood ? 210 : 182) + '" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="' + (p.print === 'ONE' ? 34 : 30) + '" letter-spacing="2" fill="' + ink + '">' + p.print + '</text>' : '';
        return '<svg viewBox="0 0 300 360" role="img" aria-label="' + esc(p.name) + '" ' + (w ? 'width="' + w + '"' : '') + '>' + body + pr + '</svg>';
    }

    /* ===== categorias ===== */
    $('#cats').innerHTML = CATS.map(function (c) {
        var p = PRODUCTS.filter(function (x) { return x.cat === c.k })[0];
        return '<a class="cat" href="#colecao" data-f="' + c.k + '"><svg class="art" viewBox="0 0 300 360" aria-hidden="true">' + tee(p).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg><div><h3>' + c.n + '</h3><span>' + c.s + '</span></div></a>';
    }).join('');
    $('#featVis').innerHTML = tee(PRODUCTS.filter(function (x) { return x.id === 'pm-preto' })[0]);

    /* ===== filtros ===== */
    function renderFilters() {
        var items = [{ k: 'todos', n: 'Todos' }].concat(CATS.map(function (c) { return { k: c.k, n: c.n } }));
        $('#filters').innerHTML = items.map(function (i) { return '<button class="chip" data-chip="' + i.k + '" aria-pressed="' + (state.f === i.k) + '">' + i.n + '</button>' }).join('');
    }
    function match(p) {
        var okC = state.f === 'todos' || p.cat === state.f;
        var q = state.q.trim().toLowerCase();
        return okC && (!q || (p.name + ' ' + p.cat + ' ' + p.desc).toLowerCase().indexOf(q) > -1);
    }

    /* ===== grade ===== */
    function renderGrid() {
        var list = PRODUCTS.filter(match);
        $('#resCount').textContent = list.length + (list.length === 1 ? ' produto' : ' produtos');
        if (!list.length) { $('#grid').innerHTML = '<p class="empty">Nenhum produto encontrado. Tente outra busca.</p>'; return }
        $('#grid').innerHTML = list.map(function (p) {
            var off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
            var fav = favs.indexOf(p.id) > -1;
            return '<article class="card">' +
                '<div class="thumb" data-open="' + p.id + '" tabindex="0" role="button" aria-label="Ver detalhes de ' + esc(p.name) + '">' +
                (p.tag ? '<span class="tag">' + p.tag + '</span>' : (off ? '<span class="tag">' + off + '% off</span>' : '')) +
                '<button class="fav" data-fav="' + p.id + '" aria-pressed="' + fav + '" aria-label="Favoritar ' + esc(p.name) + '"><svg viewBox="0 0 24 24"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z"/></svg></button>' +
                tee(p) +
                '</div>' +
                '<h3>' + esc(p.name) + '</h3>' +
                '<div class="price"><b>' + money(p.price) + '</b>' + (p.old ? '<s>' + money(p.old) + '</s>' : '') + '</div>' +
                '<div class="inst">Até 3x no crédito · Pix à vista</div>' +
                '<button class="add" data-open="' + p.id + '">Escolher tamanho</button>' +
                '</article>';
        }).join('');
    }

    /* ===== carrinho ===== */
    function cartTotals() {
        var n = 0, t = 0; cart.forEach(function (l) { var p = PRODUCTS.filter(function (x) { return x.id === l.id })[0]; if (p) { n += l.qty; t += p.price * l.qty } });
        return { n: n, t: t };
    }
    function renderCart() {
        var tt = cartTotals();
        $('#cartCount').textContent = tt.n;
        var b = $('#cartBody'), f = $('#cartFoot');
        if (!cart.length) {
            b.innerHTML = '<p class="empty" style="padding:48px 0">Seu carrinho está vazio.</p>';
            f.innerHTML = '<a class="btn solid" href="#colecao" data-close>Ver coleção</a>';
            return;
        }
        b.innerHTML = cart.map(function (l, i) {
            var p = PRODUCTS.filter(function (x) { return x.id === l.id })[0];
            return '<div class="line"><div class="mini">' + tee(p) + '</div><div><h3>' + esc(p.name) + '</h3><small>Tamanho ' + l.size + '</small>' +
                '<div class="qty"><button data-q="-1" data-i="' + i + '" aria-label="Diminuir">−</button><span>' + l.qty + '</span><button data-q="1" data-i="' + i + '" aria-label="Aumentar">+</button></div></div>' +
                '<div style="text-align:right"><b>' + money(p.price * l.qty) + '</b><br><button class="rm" data-rm="' + i + '">Remover</button></div></div>';
        }).join('');
        var left = Math.max(0, FREE_SHIP - tt.t), pct = Math.min(100, tt.t / FREE_SHIP * 100);
        f.innerHTML = '<div class="ship">' + (left > 0 ? 'Faltam <b>' + money(left) + '</b> para o frete grátis' : '🎉 Você ganhou <b>frete grátis</b>!') + '<div class="bar2"><i style="width:' + pct + '%"></i></div></div>' +
            '<div class="tot"><span>Subtotal</span><span>' + money(tt.t) + '</span></div>' +
            '<button class="btn solid" id="goCk">Finalizar compra</button>';
    }
    function addToCart(id, size) {
        var f = cart.filter(function (l) { return l.id === id && l.size === size })[0];
        if (f) f.qty = Math.min(10, f.qty + 1); else cart.push({ id: id, size: size, qty: 1 });
        save('bo_cart', cart); renderCart();
    }
    function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on') }, 2200) }

    /* ===== abrir / fechar camadas ===== */
    var lastFocus = null;
    function openCart() { lastFocus = document.activeElement; $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('on'); document.body.style.overflow = 'hidden'; $('#closeCart').focus() }
    function closeAll() {
        $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true');
        $('#scrim').classList.remove('on'); $('#pmodal').classList.remove('on');
        $('#mnav').classList.remove('open'); document.body.style.overflow = '';
        if (lastFocus && lastFocus.focus) try { lastFocus.focus() } catch (e) { }
    }
    function openProduct(id) {
        var p = PRODUCTS.filter(function (x) { return x.id === id })[0]; if (!p) return;
        lastFocus = document.activeElement;
        var sel = null;
        var off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
        $('#pmbox').innerHTML = '<button class="ico close" data-close aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
            '<div class="pv">' + tee(p) + '</div><div class="pi">' +
            '<div class="labelx">' + (CATS.filter(function (c) { return c.k === p.cat })[0].n) + '</div>' +
            '<h2 id="pmTitle">' + esc(p.name) + '</h2>' +
            '<div class="price"><b style="font-size:26px">' + money(p.price) + '</b>' + (p.old ? '<s>' + money(p.old) + '</s><span class="tag" style="position:static">' + off + '% off</span>' : '') + '</div>' +
            '<div class="inst">Até 3x no crédito · Pix à vista</div>' +
            '<p style="color:var(--muted)">' + esc(p.desc) + '</p>' +
            '<div class="labelx">Tamanho <a href="#tamanhos" data-close style="text-decoration:underline;text-transform:none;letter-spacing:0;margin-left:8px">guia de tamanhos</a></div>' +
            '<div class="opts" id="opts">' + SIZES.map(function (s) { return '<button class="sz" data-sz="' + s + '" aria-pressed="false">' + s + '</button>' }).join('') + '</div>' +
            '<div class="warn" id="szWarn" role="alert"></div>' +
            '<button class="btn solid" id="addBtn">Adicionar ao carrinho</button>' +
            '<ul style="list-style:none;color:var(--muted);font-size:13px;display:grid;gap:4px"><li>🧵 100% algodão · 💪 não encolhe</li><li>🚚 Frete grátis acima de R$ 299</li><li>🔄 Troca em até 7 dias</li></ul></div>';
        $('#pmodal').classList.add('on'); $('#scrim').classList.add('on'); document.body.style.overflow = 'hidden';
        $('#opts').addEventListener('click', function (e) {
            var b = e.target.closest('[data-sz]'); if (!b) return; sel = b.dataset.sz;
            $$('.sz', $('#opts')).forEach(function (x) { x.setAttribute('aria-pressed', x === b) }); $('#szWarn').textContent = '';
        });
        $('#addBtn').addEventListener('click', function () {
            if (!sel) { $('#szWarn').textContent = 'Escolha um tamanho para continuar.'; return }
            addToCart(p.id, sel); closeAll(); openCart();
        });
        $('#pmbox .close').focus();
    }

    /* ===== checkout → WhatsApp ===== */
    function showCheckout() {
        $('#ckTot').textContent = money(cartTotals().t);
        $('#conteudo').hidden = true; $('#checkoutPage').hidden = false;
    }
    function openCheckout() {
        if (!cart.length) return;
        closeAll(); showCheckout();
        try { history.replaceState(null, '', '#finalizar') } catch (e) { }
        window.scrollTo(0, 0);
    }
    function closeCheckout() {
        if ($('#checkoutPage').hidden) return;
        $('#ckForm').hidden = false; $('#ckDone').hidden = true; $('#ckWa').hidden = true;
        $('#checkoutPage').hidden = true; $('#conteudo').hidden = false;
        try { if (location.hash === '#finalizar') history.replaceState(null, '', location.pathname + location.search) } catch (e) { }
    }
    /* guarda o que foi digitado (só nesta aba; some quando fechar o navegador) */
    var autoEnd = '';
    var FIELDS = ['fNome', 'fTel', 'fMail', 'fCep', 'fNum', 'fEnd', 'fComp'];
    function saveForm() {
        try { var o = {}; FIELDS.forEach(function (id) { o[id] = $('#' + id).value }); o._auto = autoEnd; sessionStorage.setItem('bo_form', JSON.stringify(o)) } catch (e) { }
    }
    function restoreForm() {
        try {
            var o = JSON.parse(sessionStorage.getItem('bo_form') || 'null'); if (!o) return;
            FIELDS.forEach(function (id) { if (o[id] && !$('#' + id).value) $('#' + id).value = o[id] }); autoEnd = o._auto || ''
        } catch (e) { }
    }
    function clearForm() { try { sessionStorage.removeItem('bo_form') } catch (e) { } }
    function maskTel(v) { v = v.replace(/\D/g, '').slice(0, 11); return v.length > 10 ? v.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3') : v.length > 6 ? v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3') : v.replace(/(\d{0,2})/, '($1') }
    function maskCep(v) { v = v.replace(/\D/g, '').slice(0, 8); return v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v }
    $('#fTel').addEventListener('input', function () { this.value = maskTel(this.value) });
    $('#ckForm').addEventListener('input', saveForm);
    $('#fCep').addEventListener('input', function () {
        this.value = maskCep(this.value);
        var d = this.value.replace(/\D/g, '');
        if (d.length === 8) {
            fetch('https://viacep.com.br/ws/' + d + '/json/').then(function (r) { return r.json() }).then(function (j) {
                if (j && !j.erro) {
                    var f = $('#fEnd');
                    /* preenche se estiver vazio ou se o endereço atual foi o que o CEP anterior preencheu */
                    if (!f.value || f.value === autoEnd) { autoEnd = [j.logradouro, j.bairro, j.localidade + '-' + j.uf].filter(Boolean).join(', '); f.value = autoEnd; saveForm() }
                }
            }).catch(function () { });
        }
    });
    $('#ckForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var err = $('#ckErr'); err.textContent = '';
        var nome = $('#fNome').value.trim(), tel = $('#fTel').value.replace(/\D/g, ''), cep = $('#fCep').value.replace(/\D/g, ''), end = $('#fEnd').value.trim(), num = $('#fNum').value.trim();
        if (nome.length < 3) { err.textContent = 'Informe seu nome completo.'; $('#fNome').focus(); return }
        if (tel.length < 10) { err.textContent = 'Informe um WhatsApp válido com DDD.'; $('#fTel').focus(); return }
        var mail = $('#fMail').value.trim();
        if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { err.textContent = 'E-mail inválido.'; $('#fMail').focus(); return }
        if (cep.length !== 8) { err.textContent = 'Informe um CEP válido.'; $('#fCep').focus(); return }
        if (!end || !num) { err.textContent = 'Complete o endereço e o número.'; (!end ? $('#fEnd') : $('#fNum')).focus(); return }
        if (!$('#fOk').checked) { err.textContent = 'Aceite os Termos e a Política de Privacidade para continuar.'; $('#fOk').focus(); return }
        var pay = $('input[name=pay]:checked').value, tt = cartTotals();
        var L = ['*NOVO PEDIDO — BERECK ONE*', ''];
        cart.forEach(function (l) { var p = PRODUCTS.filter(function (x) { return x.id === l.id })[0]; L.push('• ' + l.qty + 'x ' + p.name + ' (tam. ' + l.size + ') — ' + money(p.price * l.qty)) });
        L.push('', '*Subtotal:* ' + money(tt.t), '*Frete:* ' + (tt.t >= FREE_SHIP ? 'GRÁTIS' : 'a calcular pelo CEP'), '*Pagamento:* ' + pay, '',
            '*Cliente:* ' + nome, '*WhatsApp:* ' + $('#fTel').value, mail ? '*E-mail:* ' + mail : null,
            '*Entrega:* ' + end + ', nº ' + num + ($('#fComp').value.trim() ? ' — ' + $('#fComp').value.trim() : '') + ' — CEP ' + $('#fCep').value);
        var msg = L.filter(function (x) { return x !== null }).join('\n');
        var d = new Date(), num = 'BO-' + String(d.getFullYear()).slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-' + Math.floor(1000 + Math.random() * 9000);
        msg = '*Pedido ' + num + '*\n' + msg;
        var waUrl = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(msg);
        if (!ORDER_KEY) { window.open(waUrl, '_blank', 'noopener'); clearForm(); toast('Pedido aberto no WhatsApp ✔'); return }
        var btn = $('#ckSend'), wa = $('#ckWa');
        btn.disabled = true; btn.textContent = 'Enviando…'; wa.hidden = true;
        var payload = { access_key: ORDER_KEY, subject: 'Novo pedido ' + num + ' — Bereck One', from_name: 'Site Bereck One', name: nome, phone: $('#fTel').value, message: msg.replace(/\*/g, '') };
        if (mail) payload.email = mail;
        fetch(ORDER_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
            .then(function (r) { return r.json() })
            .then(function (res) {
                if (!res || !res.success) throw new Error('falhou');
                var tel = $('#fTel').value;
                cart = []; save('bo_cart', cart); renderCart(); clearForm(); autoEnd = '';
                FIELDS.forEach(function (id) { $('#' + id).value = '' }); $('#fOk').checked = false;
                $('#doneNum').textContent = num; $('#doneTel').textContent = tel;
                $('#ckForm').hidden = true; $('#ckDone').hidden = false; window.scrollTo(0, 0); $('#ckDone').focus();
            })
            .catch(function () {
                err.textContent = 'Não conseguimos enviar agora. Tente de novo ou envie o pedido pelo WhatsApp.';
                wa.href = waUrl; wa.hidden = false;
            })
            .then(function () { btn.disabled = false; btn.textContent = 'Enviar pedido' });
    });

    /* ===== eventos ===== */
    document.addEventListener('click', function (e) {
        var t = e.target;
        if (t.closest('header.top a[href^="#"], .mnav a[href^="#"], .btns a, .wa-none')) closeCheckout();
        var fv = t.closest('[data-fav]');
        if (fv) { e.stopPropagation(); var id = fv.dataset.fav, i = favs.indexOf(id); if (i > -1) favs.splice(i, 1); else favs.push(id); save('bo_favs', favs); syncFav(); renderGrid(); return }
        var op = t.closest('[data-open]'); if (op) { openProduct(op.dataset.open); return }
        var ch = t.closest('[data-chip]'); if (ch) { state.f = ch.dataset.chip; renderFilters(); renderGrid(); return }
        var f = t.closest('[data-f]'); if (f) { state.f = f.dataset.f; state.q = ''; $('#q').value = ''; renderFilters(); renderGrid(); $('#mnav').classList.remove('open'); document.body.style.overflow = '' }
        var cl = t.closest('[data-close]'); if (cl) { closeAll() }
        var q = t.closest('[data-q]'); if (q) { var l = cart[+q.dataset.i]; l.qty += +q.dataset.q; if (l.qty < 1) cart.splice(+q.dataset.i, 1); if (l && l.qty > 10) l.qty = 10; save('bo_cart', cart); renderCart(); return }
        var rm = t.closest('[data-rm]'); if (rm) { cart.splice(+rm.dataset.rm, 1); save('bo_cart', cart); renderCart(); return }
        if (t.closest('#goCk')) { openCheckout() }
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeAll();
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('thumb')) { e.preventDefault(); openProduct(e.target.dataset.open) }
    });
    $('#scrim').addEventListener('click', closeAll);
    $('#btnCart').addEventListener('click', openCart);
    $('#closeCart').addEventListener('click', closeAll);
    $('#doneBack').addEventListener('click', function () { closeCheckout(); window.scrollTo(0, 0) });
    $('#closeCk').addEventListener('click', function () { closeCheckout(); window.scrollTo(0, 0) });
    $('#pmodal').addEventListener('click', function (e) { if (e.target === this) closeAll() });
    $('#openMenu').addEventListener('click', function () { $('#mnav').classList.add('open'); document.body.style.overflow = 'hidden' });
    $('#closeMenu').addEventListener('click', function () { $('#mnav').classList.remove('open'); document.body.style.overflow = '' });
    $('#btnSearch').addEventListener('click', function () {
        var s = $('#searchBox'), o = s.classList.toggle('open'); this.setAttribute('aria-expanded', o); if (o) $('#q').focus();
    });
    $('#q').addEventListener('input', function () { state.q = this.value; renderGrid(); if (this.value) location.hash = '#colecao' });
    function syncFav() { var c = $('#favCount'); c.textContent = favs.length; c.hidden = !favs.length }
    $('#btnFav').addEventListener('click', function () {
        if (!favs.length) { toast('Toque no ♥ de um produto para favoritar'); return }
        state.f = 'todos'; state.q = ''; renderFilters();
        var list = PRODUCTS.filter(function (p) { return favs.indexOf(p.id) > -1 });
        $('#resCount').textContent = 'Seus favoritos (' + list.length + ')';
        var keep = PRODUCTS; PRODUCTS = list; renderGrid(); PRODUCTS = keep; $('#resCount').textContent = 'Seus favoritos (' + list.length + ')';
        location.hash = '#colecao';
    });

    /* logo: usa logo.png (mesma pasta). Se o arquivo faltar, mostra texto limpo no lugar */
    (function () {
        var hero = $('#heroLogo');
        function fallback() {
            $('.wordmark').textContent = 'BERECK';
            $('.one').hidden = false;
        }
        if (hero) {
            if (hero.complete && hero.naturalWidth === 0) fallback();
            else hero.addEventListener('error', fallback);
        }
        var im = new Image();
        im.onload = function () { $('#logo').innerHTML = '<img src="logo.png" alt="Bereck One">' };
        im.src = 'logo.png';
    })();

    renderFilters(); renderGrid(); renderCart(); syncFav();
    restoreForm();
    if (location.hash === '#finalizar' && cart.length) showCheckout();
})();