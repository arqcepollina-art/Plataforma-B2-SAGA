/* Paso 6: guía de los 27 TdR del Portal MARN — cobertura de la plataforma, información del proponente, fuentes en línea y carpeta de mapas. */
window.GUIA = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const COB = { "Sí": "La plataforma lo desarrolla con mapas y análisis", "Parcial": "La plataforma genera el mapa y los puntos; las tablas se completan con el proponente", "No": "Se redacta con información del proponente y las fuentes indicadas" };
  const color = s => s === true ? "var(--ok)" : s === false ? "#c0392b" : "var(--mut)";

  function textoPendientes(P, Z) {
    const rows = TDR.pendientes(P, Z).filter(r => r.s !== true);
    const by = {}; for (const r of rows) (by[r.n] = by[r.n] || []).push(r);
    const L = [`Información pendiente para el Diagnóstico Ambiental B2 de ${P.nombre || "el proyecto"}:`, ""];
    for (const [n, rs] of Object.entries(by)) { L.push(`TdR ${n}. ${rs[0].t}`); for (const r of rs) L.push(`  - ${r.dato}${r.s === false ? "" : " (verificar)"}`); }
    return L.join("\n");
  }

  function render(el, P, Z) {
    const rows = TDR.pendientes(P, Z);
    const nP = rows.filter(r => r.s === false).length, nE = rows.filter(r => r.s === true).length, nV = rows.filter(r => r.s == null).length;
    const cob = { "Sí": 0, "Parcial": 0, "No": 0 }; TDR.L.forEach(d => cob[d.cob]++);
    el.innerHTML = `<div class="stat" style="margin-bottom:12px"><div><b>${cob["Sí"]} + ${cob["Parcial"]}</b><span>TdR con análisis de la plataforma (completo + parcial)</span></div><div><b style="color:#c0392b">${nP}</b><span>datos pendientes del proponente</span></div><div><b>${nE} / ${nV}</b><span>entregados / por verificar en documentos</span></div></div>
      <div class="row" style="margin-bottom:14px"><button class="btn sec" type="button" id="gCopy">Copiar lista de pendientes para el proponente</button><span class="note" id="gMsg"></span></div>` +
      TDR.L.map(d => {
        const pr = rows.filter(r => r.n === d.n);
        const pend = pr.filter(r => r.s === false).length;
        const fu = d.f.map(k => TDR.F[k]).filter(Boolean);
        return `<details class="cap"><summary>TdR ${d.n}. ${esc(d.t)} <span class="note">· plataforma: ${d.cob}${d.ant ? ` (antes cap. ${d.ant})` : ""}${pend ? ` · <span style="color:#c0392b">${pend} pendiente(s)</span>` : ""}</span></summary><div class="in">
          <p class="tdr">${esc(d.tdr)}</p>
          <p><b>Plataforma:</b> ${esc(COB[d.cob])}${d.ant ? ` — sección «TdR ${d.n}» del paso 3 y del informe Word.` : "."}</p>
          ${pr.length ? `<h4>Información del proponente</h4><div class="scroll"><table><thead><tr><th>Dato</th><th>Estado</th></tr></thead><tbody>${pr.map(r => `<tr><td>${esc(r.dato)}</td><td style="color:${color(r.s)};font-weight:600">${TDR.estado(r.s)}</td></tr>`).join("")}</tbody></table></div>` : ""}
          <h4>Fuentes en línea</h4>${fu.length ? `<ul>${fu.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>` : `<p class="note">Sin fuente en línea: información del proponente.</p>`}
          <h4>Carpeta de trabajo</h4><p>FUENTES TDR B2 SAGA / ${esc(TDR.CARPETA[d.n])}${TDR.MAPAS.has(d.n) ? " — contiene «Mapas B2 SAGA» y «Mapas MARN»." : " — solo accesos directos (sin mapas)."}</p>
        </div></details>`;
      }).join("");
    el.querySelector("#gCopy").addEventListener("click", async () => {
      const t = textoPendientes(P, Z), m = el.querySelector("#gMsg");
      try { await navigator.clipboard.writeText(t); m.textContent = "Lista copiada al portapapeles."; }
      catch (e) { m.textContent = "No se pudo copiar; seleccione el texto del cuadro."; const ta = document.createElement("textarea"); ta.value = t; ta.rows = 10; el.prepend(ta); }
    });
  }
  return { render, textoPendientes };
})();
