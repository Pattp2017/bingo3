(() => {
  'use strict';

  const $ = (s, c=document)=>c.querySelector(s);

  const el = {
    pool: $("#pool"),
    cells: Array.from(document.querySelectorAll(".cell")),
    sortear9: $("#btnSortear9"),
    limpar: $("#btnLimpar"),
    imprimir: $("#btnImprimir"),
    tema: $("#btnTema"),
    editar: $("#btnEditar"),
    selectBanco: $("#selectBanco"),
    aluno: $("#aluno")
  };

  let banco = (window.BANCO_TI || []).slice();

  function setTema(){
    const isLight = document.body.classList.toggle('light', localStorage.getItem('bingo_tema')==='light');
    el.tema.textContent = isLight ? "🌞" : "🌙";
  }
  function toggleTema(){ 
    const newVal = localStorage.getItem('bingo_tema')==='light' ? 'dark' : 'light';
    localStorage.setItem('bingo_tema', newVal);
    setTema();
  }

  function renderPool(){
    el.pool.innerHTML = "";
    const frag = document.createDocumentFragment();
    banco.forEach(item => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = item.resposta;
      chip.addEventListener('click', () => inserir(item.resposta));
      frag.appendChild(chip);
    });
    el.pool.appendChild(frag);
  }

  function inserir(texto){
    const alvo = el.cells.find(c => c.textContent.trim()==="");
    if (alvo){ alvo.textContent = texto; alvo.focus(); }
  }

  function sortear9(){
    const idx = [...banco.keys()];
    for (let i = idx.length-1; i>0; i--){
      const j = Math.floor(Math.random()*(i+1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    const nove = idx.slice(0,9).map(i => banco[i].resposta);
    el.cells.forEach((c,i)=> c.textContent = (nove[i]||""));
  }

  function limpar(){ el.cells.forEach(c => c.textContent = ""); }
  function imprimir(){ window.print(); }

  function editarBanco(){
    const atual = JSON.stringify(banco, null, 2);
    const novo = prompt("Edite o banco no formato JSON (lista de {pergunta, resposta})", atual);
    if (!novo) return;
    try{
      const parsed = JSON.parse(novo);
      if (!Array.isArray(parsed)) throw new Error();
      banco = parsed.map(x => ({pergunta: String(x.pergunta||"").trim(), resposta: String(x.resposta||"").trim()}))
                   .filter(x => x.pergunta && x.resposta);
      renderPool();
    }catch{ alert("JSON inválido. Tente novamente."); }
  }

  el.selectBanco.addEventListener("change", () => {
    if (el.selectBanco.value === "ti") banco = (window.BANCO_TI || []).slice();
    else editarBanco();
    renderPool();
  });

  el.sortear9.addEventListener("click", sortear9);
  el.limpar.addEventListener("click", limpar);
  el.imprimir.addEventListener("click", imprimir);
  el.tema.addEventListener("click", toggleTema);
  el.editar.addEventListener("click", editarBanco);

  setTema();
  renderPool();
})();