(function () {
  'use strict';

  var KCAL_POR_G = 3.6;
  var FATORES = {
    'cao-adulto': { mer: 1.6, nome: 'Cão adulto' },
    'cao-filhote': { mer: 2.2, nome: 'Cão filhote' },
    'cao-idoso': { mer: 1.3, nome: 'Cão idoso/castrado' },
    'gato-adulto': { mer: 1.2, nome: 'Gato adulto' },
    'gato-filhote': { mer: 2.0, nome: 'Gato filhote' }
  };

  function $(id) { return document.getElementById(id); }

  function num(el, fallback) {
    if (!el) return fallback || 0;
    var s = String(el.value == null ? '' : el.value).trim();
    if (!s) return fallback || 0;
    s = s.replace(/[R$\s%]/g, '');
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : (fallback || 0);
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function dec(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  var mode = 'dose';
  var lastText = '';

  function setMode(next) {
    mode = next === 'comp' ? 'comp' : 'dose';
    var pD = $('panel-dose');
    var pC = $('panel-comp');
    if (pD) pD.hidden = mode !== 'dose';
    if (pC) pC.hidden = mode !== 'comp';
    calc();
  }

  function calcDose() {
    var faseEl = $('r-fase');
    var faseKey = faseEl && FATORES[faseEl.value] ? faseEl.value : 'cao-adulto';
    var fase = FATORES[faseKey];
    var peso = Math.max(0.5, num($('r-peso'), 12));
    var sacoKg = Math.max(0.5, num($('r-saco'), 15));
    var preco = Math.max(0, num($('r-preco'), 189));
    var ref = Math.max(1, Math.round(num($('r-ref'), 2)));

    var rer = 70 * Math.pow(peso, 0.75);
    var kcalDia = rer * fase.mer;
    var gramasDia = kcalDia / KCAL_POR_G;
    var porRef = gramasDia / ref;
    var kgMes = (gramasDia * 30) / 1000;
    var diasSaco = (sacoKg * 1000) / gramasDia;
    var precoKg = preco / sacoKg;
    var custoDia = (gramasDia / 1000) * precoKg;
    var custoMes = custoDia * 30;

    $('res-kicker').textContent = 'Porção diária estimada (' + fase.nome + ')';
    $('res-hero').textContent = Math.round(gramasDia) + ' g/dia';
    $('res-sub').textContent = Math.round(porRef) + ' g por refeição (' + ref + 'x ao dia) · Energia estimada: ' + Math.round(kcalDia) + ' kcal/dia.';

    $('m1-k').textContent = 'Duração do saco (' + dec(sacoKg, 1) + ' kg)';
    $('m1-v').textContent = Math.round(diasSaco) + ' dias';
    $('m1-s').textContent = 'Cerca de ' + dec(diasSaco / 30, 1) + ' meses';

    $('m2-k').textContent = 'Custo mensal estimado';
    $('m2-v').textContent = brl(custoMes);
    $('m2-s').textContent = brl(custoDia) + '/dia · ' + brl(precoKg) + '/kg';

    $('m3-k').textContent = 'Consumo mensal';
    $('m3-v').textContent = dec(kgMes, 2) + ' kg/mês';
    $('m3-s').textContent = dec(kgMes * 12, 1) + ' kg/ano';

    $('m4-k').textContent = 'Por refeição (' + ref + 'x/dia)';
    $('m4-v').textContent = Math.round(porRef) + ' g';
    $('m4-s').textContent = 'Base ração padrão (~3.600 kcal/kg)';

    $('res-note').textContent = 'Estimativa baseada na fórmula veterinária RER (70 × peso^0,75) × fator da fase de vida para ração seca padrão (~3.600 kcal/kg). Ajuste conforme a tabela calórica do rótulo e a orientação do médico-veterinário.';

    var svg = $('fig');
    if (svg && window.RacaoVisual) {
      window.RacaoVisual.drawDose(svg, {
        gramasDia: gramasDia, porRef: porRef, ref: ref,
        sacoKg: sacoKg, diasSaco: diasSaco, custoMes: custoMes
      });
    }

    lastText = [
      'Ração Clara — Resumo do Pet',
      fase.nome + ' (' + dec(peso, 1) + ' kg): ' + Math.round(gramasDia) + ' g/dia (' + Math.round(porRef) + ' g × ' + ref + ' refeições)',
      'Saco de ' + dec(sacoKg, 1) + ' kg (' + brl(preco) + '): dura ' + Math.round(diasSaco) + ' dias (' + brl(precoKg) + '/kg)',
      'Consumo mensal: ' + dec(kgMes, 2) + ' kg | Custo mensal: ' + brl(custoMes)
    ].join('\n');
  }

  function calcComp() {
    var pesoA = Math.max(0.5, num($('c-pa'), 3));
    var precoA = Math.max(0, num($('c-va'), 65));
    var pesoB = Math.max(0.5, num($('c-pb'), 15));
    var precoB = Math.max(0, num($('c-vb'), 189));
    var gDia = Math.max(10, num($('c-gdia'), 200));

    var kgA = precoA / pesoA;
    var kgB = precoB / pesoB;
    var kgAno = (gDia * 365) / 1000;
    var econKg = Math.abs(kgA - kgB);
    var econPct = Math.max(kgA, kgB) > 0 ? (econKg / Math.max(kgA, kgB)) * 100 : 0;
    var econAno = econKg * kgAno;
    var diasB = (pesoB * 1000) / gDia;

    var vence = kgB < kgA ? 'Saco B' : (kgA < kgB ? 'Saco A' : 'Empate');

    $('res-kicker').textContent = vence === 'Empate' ? 'Mesmo custo por kg' : vence + ' compensa mais';
    $('res-hero').textContent = '-' + dec(econPct, 1) + '% por kg';
    $('res-sub').textContent = 'Economia de ' + brl(econKg) + '/kg (' + brl(econAno) + '/ano para consumo de ' + Math.round(gDia) + ' g/dia).';

    $('m1-k').textContent = 'Preço por kg — Saco A';
    $('m1-v').textContent = brl(kgA) + '/kg';
    $('m1-s').textContent = dec(pesoA, 1) + ' kg por ' + brl(precoA);

    $('m2-k').textContent = 'Preço por kg — Saco B';
    $('m2-v').textContent = brl(kgB) + '/kg';
    $('m2-s').textContent = dec(pesoB, 1) + ' kg por ' + brl(precoB);

    $('m3-k').textContent = 'Economia em 12 meses';
    $('m3-v').textContent = brl(econAno);
    $('m3-s').textContent = 'Consumo anual: ' + dec(kgAno, 1) + ' kg';

    $('m4-k').textContent = 'Duração do Saco B';
    $('m4-v').textContent = Math.round(diasB) + ' dias';
    $('m4-s').textContent = diasB <= 90 ? 'Dentro do prazo ideal (≤ 90 dias)' : 'Acima de 90 dias — vede bem';

    $('res-note').textContent = 'Pacotes grandes quase sempre custam menos por kg, mas ração seca aberta perde aroma e oxida gorduras após 60–90 dias se ficar mal vedada. Prefira o maior pacote que seu pet consuma em até 3 meses.';

    var svg = $('fig');
    if (svg && window.RacaoVisual) {
      window.RacaoVisual.drawComp(svg, {
        pesoA: pesoA, pesoB: pesoB, kgA: kgA, kgB: kgB, econAno: econAno
      });
    }

    lastText = [
      'Ração Clara — Comparativo de Pacotes',
      'Saco A (' + pesoA + ' kg): ' + brl(kgA) + '/kg | Saco B (' + pesoB + ' kg): ' + brl(kgB) + '/kg',
      vence + ' economiza ' + dec(econPct, 1) + '% (' + brl(econAno) + '/ano)',
      'Duração do Saco B: ' + Math.round(diasB) + ' dias'
    ].join('\n');
  }

  function calc() {
    if (mode === 'comp') calcComp();
    else calcDose();
  }

  function init() {
    var seg = $('modo-seg');
    if (seg) {
      seg.addEventListener('change', function () { setMode(seg.value); });
      seg.addEventListener('input', function () { setMode(seg.value); });
    }
    ['r-fase', 'r-peso', 'r-saco', 'r-preco', 'r-ref', 'c-pa', 'c-va', 'c-pb', 'c-vb', 'c-gdia'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', calc);
      el.addEventListener('change', calc);
    });

    var btnCopy = $('btn-copiar');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        if (!lastText) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastText).then(function () {
            var old = btnCopy.textContent;
            btnCopy.textContent = 'Resumo copiado';
            setTimeout(function () { btnCopy.textContent = old; }, 1800);
          });
        }
      });
    }

    var btnReset = $('btn-limpar');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        if (mode === 'dose') {
          $('r-fase').value = 'cao-adulto';
          $('r-peso').value = '12';
          $('r-saco').value = '15';
          $('r-preco').value = '189';
          $('r-ref').value = '2';
        } else {
          $('c-pa').value = '3';
          $('c-va').value = '65';
          $('c-pb').value = '15';
          $('c-vb').value = '189';
          $('c-gdia').value = '200';
        }
        calc();
      });
    }

    if (location.hash === '#comparar' && seg) {
      seg.value = 'comp';
      setMode('comp');
    } else {
      calc();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
