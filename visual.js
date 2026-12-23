(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function drawDose(svg, d) {
    var W = 520, H = 162;
    var barX = 16, barW = W - 32;
    var n = Math.max(1, Math.min(4, d.ref));
    var gap = 8;
    var segW = Math.floor((barW - gap * (n - 1)) / n);

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="24" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Divisão diária: ' + Math.round(d.gramasDia) + ' g/dia em ' + n + (n === 1 ? ' refeição' : ' refeições') + ' (' + Math.round(d.porRef) + ' g cada)</text>'
    ];
    for (var i = 0; i < n; i++) {
      var x = barX + i * (segW + gap);
      parts.push('<rect x="' + x + '" y="36" width="' + segW + '" height="26" rx="7" fill="var(--k, #B45309)" opacity="' + (i % 2 === 0 ? '0.92' : '0.72') + '"/>');
      parts.push('<text x="' + (x + segW / 2) + '" y="53" text-anchor="middle" font-size="11.5" font-weight="600" fill="#FFFFFF">' + (i + 1) + 'ª: ' + Math.round(d.porRef) + ' g</text>');
    }

    var durPct = Math.min(1, d.diasSaco / 90);
    var wDur = Math.max(12, Math.round(durPct * barW));
    var durColor = d.diasSaco <= 90 ? 'var(--k2, #0F766E)' : '#D97706';
    parts.push(
      '<text x="16" y="92" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Duração do saco (' + d.sacoKg.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' kg): ' + Math.round(d.diasSaco) + ' dias · Custo ' + esc(brl(d.custoMes)) + '/mês</text>',
      '<rect x="' + barX + '" y="104" width="' + barW + '" height="22" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      '<rect x="' + barX + '" y="104" width="' + wDur + '" height="22" rx="6" fill="' + durColor + '"/>',
      '<text x="16" y="144" font-size="11.5" fill="var(--ct-fg-muted, #525866)">' + (d.diasSaco <= 90 ? 'Ideal: pacote consumido dentro de 90 dias (frescor preservado).' : 'Atenção: dura mais de 90 dias — guarde em pote hermético.') + '</text>'
    );

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  function drawComp(svg, d) {
    var W = 520, H = 158;
    var barX = 16, barW = W - 32;
    var maxKg = Math.max(d.kgA, d.kgB, 1);
    var wA = Math.max(12, Math.round((d.kgA / maxKg) * barW));
    var wB = Math.max(12, Math.round((d.kgB / maxKg) * barW));
    var cA = d.kgA <= d.kgB ? 'var(--k2, #0F766E)' : '#94A3B8';
    var cB = d.kgB < d.kgA ? 'var(--k2, #0F766E)' : '#94A3B8';

    var parts = [
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="14" fill="var(--ct-surface-2, #F4F5F7)"/>',
      '<text x="16" y="26" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Saco A (' + d.pesoA + ' kg): ' + esc(brl(d.kgA)) + '/kg</text>',
      '<rect x="' + barX + '" y="36" width="' + barW + '" height="22" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      '<rect x="' + barX + '" y="36" width="' + wA + '" height="22" rx="6" fill="' + cA + '"/>',
      '<text x="16" y="84" font-size="12" font-weight="600" fill="var(--ct-fg, #181A1F)">Saco B (' + d.pesoB + ' kg): ' + esc(brl(d.kgB)) + '/kg</text>',
      '<rect x="' + barX + '" y="94" width="' + barW + '" height="22" rx="6" fill="var(--ct-border, #E2E5EC)"/>',
      '<rect x="' + barX + '" y="94" width="' + wB + '" height="22" rx="6" fill="' + cB + '"/>',
      '<text x="16" y="140" font-size="11.5" fill="var(--ct-fg-muted, #525866)">Economia anual estimada na opção mais barata: ' + esc(brl(d.econAno)) + '</text>'
    ];
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = parts.join('');
  }

  window.RacaoVisual = { drawDose: drawDose, drawComp: drawComp };
})();
