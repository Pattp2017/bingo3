(() => {
  'use strict';

  const $ = (s, c=document)=>c.querySelector(s);

  const el = {
    pergunta: $("#pergunta"),
    resposta: $("#resposta"),
    pool: $("#pool"),
    prog: $("#progresso"),
    btnPrev: $("#btnPrev"),
    btnNext: $("#btnNext"),
    btnReveal: $("#btnReveal"),
    btnShuffle: $("#btnShuffle"),
    btnFull: $("#btnFullscreen"),
    btnTema: $("#btnTema"),
    btnEditar: $("#btnEditar"),
    selectBanco: $("#selectBanco")
  };

  let banco = (window.BANCO_TI || []).slice();
  let deck = [];
  let cur = -1;
  let incrementalMode = false;        // false => pool cheio, true => incremental
  const poolSet = new Set();
  let answerAtual = "";               // resposta guardada; só mostra ao revelar

  // ---- NOVO: referência rápida resposta->chip e modo do pool ----
  const chipByAnswer = Object.create(null);
  let poolMode = "normal"; // "normal" | "muted-highlight"

  function setTema(){
    const isLight = document.body.classList.toggle('light', localStorage.getItem('bingo_tema')==='light');
    el.btnTema.textContent = isLight ? "🌞" : "🌙";
  }
  function toggleTema(){ 
    const newVal = localStorage.getItem('bingo_tema')==='light' ? 'dark' : 'light';
    localStorage.setItem('bingo_tema', newVal);
    setTema();
  }

  // ---- Pool ----
  function renderPoolFull(mode = "normal"){
    poolMode = mode;
    el.pool.innerHTML = "";
    poolSet.clear();
    for (const k of Object.keys(chipByAnswer)) delete chipByAnswer[k];

    const frag = document.createDocumentFragment();
    banco.forEach(item => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      if (poolMode === "muted-highlight") chip.classList.add('muted');
      chip.textContent = item.resposta;
      frag.appendChild(chip);
      poolSet.add(item.resposta);
      chipByAnswer[item.resposta] = chip;
    });
    el.pool.appendChild(frag);
  }

  function addToPool(resposta){
    if (!incrementalMode) return;
    if (poolSet.has(resposta)) return;
    poolSet.add(resposta);
    const chip = document.createElement('span');
    chip.className = 'chip';
    if (poolMode === "muted-highlight") chip.classList.add('muted');
    chip.textContent = resposta;
    el.pool.appendChild(chip);
    chipByAnswer[resposta] = chip;
  }

  // ---- Destaque solicitado ----
  function highlightAnswerInPool(resposta){
    if (poolMode !== "muted-highlight") return;
    const chip = chipByAnswer[resposta];
    if (!chip) return;
    chip.classList.remove('muted');
    chip.classList.add('active');
  }

  // ---- Resposta ----
  function hideAnswer(){
    el.resposta.textContent = "";
    el.resposta.classList.remove('show');
    el.resposta.setAttribute('hidden','hidden');
  }
  function showAnswer(){
    if (!answerAtual) return;
    el.resposta.textContent = answerAtual;   // ÚNICO ponto onde injeta
    el.resposta.classList.add('show');
    el.resposta.removeAttribute('hidden');
    highlightAnswerInPool(answerAtual);
  }

  // ---- Baralho ----
  function buildDeck(clearPool=false){
    deck = [...banco.keys()];
    for (let i = deck.length-1; i>0; i--){
      const j = Math.floor(Math.random()*(i+1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    cur = -1;
    if (clearPool){
      incrementalMode = true;
      poolSet.clear();
      el.pool.innerHTML = "";
    } else {
      incrementalMode = false;
      renderPoolFull("normal"); // mantém comportamento anterior
    }
    renderProgresso();
    el.pergunta.textContent = "Clique no botão Próxima para começar";
    answerAtual = "";
    hideAnswer();
  }

  function renderProgresso(){ el.prog.textContent = `${Math.max(0,cur)}/${banco.length}`; }

  // ---- Mostrar pergunta (NÃO coloca resposta no DOM!) ----
  function mostrar(i){
    if (i<0 || i>=deck.length) return;
    cur = i;
    const item = banco[ deck[cur] ];
    el.pergunta.textContent = item.pergunta;
    answerAtual = item.resposta;   // guarda apenas
    hideAnswer();                  // garante oculto
    addToPool(item.resposta);      // incremental
    renderProgresso();

    // NOVO: destacar a resposta no pool quando exibimos a pergunta
    // highlight movido para showAnswer()
  }

  // ---- Controles ----
  function prev(){ if (cur>0){ mostrar(cur-1); } }
  function next(){ if (cur < deck.length-1){ mostrar(cur+1); } }
  function reveal(){ if (cur>=0){ showAnswer(); } }
  function shuffle(){
    // mantém deck e lógica originais; apenas muda o visual do pool
    buildDeck(false);
    renderPoolFull("muted-highlight"); // tudo cinza
  }
  function fullscreen(){
    const doc = document.documentElement;
    if (!document.fullscreenElement) doc.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  function editarBanco(){
    const atual = JSON.stringify(banco, null, 2);
    const novo = prompt("Edite o banco no formato JSON (lista de {pergunta, resposta})", atual);
    if (!novo) return;
    try{
      const parsed = JSON.parse(novo);
      if (!Array.isArray(parsed)) throw new Error();
      banco = parsed.map(x => ({pergunta: String(x.pergunta||"").trim(), resposta: String(x.resposta||"").trim()}))
                   .filter(x => x.pergunta && x.resposta);
      buildDeck(false);
    }catch(e){
      alert("JSON inválido. Tente novamente.");
    }
  }

  // ---- Eventos ----
  el.selectBanco.addEventListener("change", () => {
    if (el.selectBanco.value === "ti") banco = (window.BANCO_TI || []).slice();
    else editarBanco();
    buildDeck(false);
  });

  el.btnPrev.addEventListener("click", prev);
  el.btnNext.addEventListener("click", next);
  el.btnReveal.addEventListener("click", reveal);
  el.btnShuffle.addEventListener("click", shuffle);
  el.btnFull.addEventListener("click", fullscreen);
  el.btnTema.addEventListener("click", toggleTema);
  el.btnEditar.addEventListener("click", editarBanco);

  // Atalhos: seta esq/dir e "R" para revelar (barra de espaço DESATIVADA)
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key.toLowerCase() === "r") { e.preventDefault(); reveal(); }
  });

  setTema();
  buildDeck(false); // início: pool completo (comportamento anterior)
})();