/* Planes de Desarrollo Departamental (PDD) y Municipal y Ordenamiento Territorial (PDM-OT):
   detecta los territorios del AP/AID/AII, genera búsquedas en línea dirigidas, lee el PDF del plan
   en el navegador (pdf.js), extrae fragmentos relevantes para el B2 y los integra al capítulo 75 y al Word. */
window.PLANES = (() => {
  const esc = GEO.esc, LS = "b2saga_planes";
  const DEPTOS = { 1: "Guatemala", 2: "El Progreso", 3: "Sacatepéquez", 4: "Chimaltenango", 5: "Escuintla", 6: "Santa Rosa", 7: "Sololá", 8: "Totonicapán", 9: "Quetzaltenango", 10: "Suchitepéquez", 11: "Retalhuleu", 12: "San Marcos", 13: "Huehuetenango", 14: "Quiché", 15: "Baja Verapaz", 16: "Alta Verapaz", 17: "Petén", 18: "Izabal", 19: "Zacapa", 20: "Chiquimula", 21: "Jalapa", 22: "Jutiapa" };
  const COMPAT = ["Por verificar", "Compatible", "Compatible con condiciones", "No compatible", "El plan no regula el sitio", "Sin plan vigente localizado"];
  // Temas de búsqueda dentro del plan, orientados a los TdR B2
  const TEMAS = [
    { k: "gen", cap: 64, t: "Información general del territorio", re: /poblaci[óo]n (?:total|proyectada|estimada)?|habitantes|extensi[óo]n territorial|km2|km²|altitud|msnm|metros sobre el nivel del mar|colinda|aldeas?|caser[ií]os?|lugares poblados|cabecera (?:municipal|departamental)|idiomas?|comunidad(?:es)? ling[üu][ií]stica|pueblo maya|kiche|k'iche'|kaqchikel|mam\b|q'eqchi'|xinka|gar[ií]funa/gi },
    { k: "soc", cap: 64, t: "Economía, pobreza y servicios", re: /pobreza|empleo|poblaci[óo]n econ[óo]micamente activa|PEA\b|actividades? econ[óo]micas?|agricultura|comercio|turismo|educaci[óo]n|analfabetismo|salud|centros? de salud|energ[ií]a el[ée]ctrica|servicios b[áa]sicos|migraci[óo]n|remesas/gi },
    { k: "ot", cap: 75, t: "Ordenamiento territorial y uso del suelo", re: /ordenamiento territorial|categor[ií]as? de (?:uso|ordenamiento)|subcategor[ií]a|uso (?:actual |potencial )?del suelo|zonificaci[óo]n|directri(?:z|ces)|modelo de desarrollo territorial futuro|MDTF|[áa]rea urbana|expansi[óo]n urbana|centralidad/gi },
    { k: "des", cap: 75, t: "Prioridades y metas de desarrollo", re: /prioridades? (?:nacionales? )?de desarrollo|metas? estrat[ée]gicas?|resultados? estrat[ée]gicos?|K.?at[uú]n|potencialidad(?:es)?|vocaci[óo]n|industria|vivienda|infraestructura vial/gi },
    { k: "clima", cap: 62, t: "Clima, suelos y relieve", re: /clima|precipitaci[óo]n|temperatura|zonas? de vida|suelos?\b|relieve|topograf[ií]a|pendientes?|fisiograf[ií]a|hidrograf[ií]a/gi },
    { k: "agua", cap: 62, t: "Agua, saneamiento y cuencas", re: /agua potable|saneamiento|aguas? residual(?:es)?|alcantarillado|drenajes?|planta de tratamiento|recarga h[ií]drica|nacimientos? de agua|cuencas?|r[ií]os?\b/gi },
    { k: "res", cap: 64, t: "Residuos sólidos", re: /residuos s[óo]lidos|desechos s[óo]lidos|basureros?|vertederos?|relleno sanitario|recolecci[óo]n de (?:basura|desechos|residuos)/gi },
    { k: "rn", cap: 63, t: "Recursos naturales y ambiente", re: /bosques?|cobertura forestal|deforestaci[óo]n|[áa]reas? protegidas?|biodiversidad|flora|fauna|contaminaci[óo]n|degradaci[óo]n|problem[áa]tica ambiental|medio ambiente/gi },
    { k: "riesgo", cap: 66, t: "Gestión de riesgo y cambio climático", re: /gesti[óo]n (?:integral )?(?:del |de )?riesgo|amenazas?|inundaci[óo]n(?:es)?|deslizamientos?|derrumbes?|vulnerabilidad|cambio clim[áa]tico|sequ[ií]a|heladas?|sismos?|volc[áa]n/gi }
  ];
  const CAPN = { 62: "elementos abióticos", 63: "elementos bióticos", 64: "elementos socioeconómicos y culturales", 66: "amenazas naturales", 75: "ubicación del proyecto" };
  const temaDe = e => TEMAS.find(x => x.k === e.k) || TEMAS.find(x => x.t === e.tema) || { k: "lugar", cap: 75, t: e.tema || "Lugar del proyecto" };

  let CAT = null, TERR = [], DOCS = {};       // DOCS: clave → {pages:[texto]}
  const load = () => { try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) { return {}; } };
  let S = load();
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } };
  const catalogo = () => CAT || (CAT = fetch("data/planes.json").then(r => r.ok ? r.json() : {}).catch(() => ({})));

  // ---------- territorios del AP/AID/AII ----------
  async function territorios(Z) {
    const fc = await GEO.vec("municipios"), bb = turf.bbox(Z.AII), out = [];
    for (const f of fc.features) {
      const p = f.properties; if (!p.Codigo || p.Codigo >= 2000) continue;
      const fb = turf.bbox(f); if (fb[0] > bb[2] || fb[2] < bb[0] || fb[1] > bb[3] || fb[3] < bb[1]) continue;
      const zonas = ["AP", "AID", "AII"].filter(k => { try { return turf.booleanIntersects(f, Z[k]); } catch (e) { return false; } });
      if (zonas.length) out.push({ cod: +p.Codigo, muni: p.Municipio, depto: p.Departamen, zonas });
    }
    out.sort((a, b) => (b.zonas.includes("AP") - a.zonas.includes("AP")) || a.cod - b.cod);
    const munis = out.map(m => ({ key: "M" + m.cod, tipo: "PDM-OT", nombre: `${m.muni}, ${m.depto}`, muni: m.muni, depto: m.depto, zonas: m.zonas }));
    const dset = new Map(); for (const m of out) { const dc = Math.floor(m.cod / 100), k = "D" + String(dc).padStart(2, "0"); const d = dset.get(k) || { key: k, tipo: "PDD", nombre: m.depto || DEPTOS[dc], depto: m.depto || DEPTOS[dc], zonas: [] }; d.zonas = [...new Set([...d.zonas, ...m.zonas])]; dset.set(k, d); }
    TERR = [...dset.values(), ...munis];
    const cat = await catalogo();
    for (const t of TERR) { const c = cat[t.key]; S[t.key] = S[t.key] || { compat: "Por verificar", extractos: [] }; if (c) for (const f of ["url", "titulo", "periodo"]) if (!S[t.key][f]) S[t.key][f] = c[f]; }
    save(); return TERR;
  }

  // ---------- búsquedas en línea ----------
  const g = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
  function busquedas(t) {
    if (t.tipo === "PDD") return [
      ["PDD en PDF", g(`"Plan de Desarrollo Departamental" "${t.depto}" Guatemala filetype:pdf`)],
      ["PDD en SEGEPLAN", g(`site:segeplan.gob.gt "Plan de Desarrollo Departamental" ${t.depto}`)],
      ["Agenda / plan departamental en sitios .gob.gt", g(`site:gob.gt ("Plan de Desarrollo Departamental" OR "Agenda Estratégica de Desarrollo Departamental") "${t.depto}"`)],
      ["CODEDE " + t.depto, g(`CODEDE "${t.depto}" plan de desarrollo departamental`)]];
    return [
      ["PDM-OT en PDF", g(`"Plan de Desarrollo Municipal y Ordenamiento Territorial" "${t.muni}" "${t.depto}" filetype:pdf`)],
      ["PDM / PDM-OT (cualquier versión)", g(`("PDM-OT" OR "Plan de Desarrollo Municipal") "${t.muni}" ${t.depto} filetype:pdf`)],
      ["En SEGEPLAN", g(`site:segeplan.gob.gt "${t.muni}" plan de desarrollo municipal`)],
      ["En sitios .gob.gt (municipalidad, SIINSAN…)", g(`site:gob.gt "Plan de Desarrollo Municipal" "${t.muni}"`)],
      ["Plan de ordenamiento territorial (POT)", g(`"Plan de Ordenamiento Territorial" "${t.muni}" ${t.depto}`)]];
  }

  // ---------- lectura del PDF ----------
  async function leerPDF(buf) {
    const lib = window.pdfjsLib; if (!lib) throw new Error("No se cargó el lector de PDF.");
    lib.GlobalWorkerOptions.workerSrc = "lib/pdfjs/pdf.worker.min.js";
    const pdf = await lib.getDocument({ data: buf }).promise, pages = [];
    for (let i = 1; i <= pdf.numPages; i++) { const tc = await (await pdf.getPage(i)).getTextContent(); pages.push(tc.items.map(x => x.str).join(" ").replace(/\s+/g, " ").trim()); }
    return pages;
  }
  const kwRe = s => { const w = String(s || "").split(/[,;\n]/).map(x => x.trim()).filter(x => x.length > 2); return w.length ? new RegExp(w.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "gi") : null; };
  function extraer(pages, claves) {
    const temas = [...TEMAS]; const kr = kwRe(claves); if (kr) temas.unshift({ k: "lugar", cap: 75, t: "Lugar del proyecto (palabras clave)", re: kr });
    const res = {};
    for (const T of temas) {
      const hits = [];
      pages.forEach((txt, pi) => {
        if (txt.length < 80 || /\.{6,}/.test(txt.slice(0, 400)) && /índice|contenido/i.test(txt.slice(0, 300))) return; // omite índices
        T.re.lastIndex = 0; let m, last = -1e9;
        while ((m = T.re.exec(txt))) {
          if (m.index - last < 300) continue; last = m.index;
          let a = Math.max(0, m.index - 260), b = Math.min(txt.length, m.index + 340);
          const pa = txt.lastIndexOf(". ", m.index); if (pa > a - 120 && pa >= 0 && pa < m.index) a = pa + 2;
          const pb = txt.indexOf(". ", m.index + 40); if (pb > 0 && pb < b + 160) b = pb + 1;
          const t = txt.slice(a, b).trim(); if (/\.{5,}/.test(t)) continue;
          T.re.lastIndex = 0; const n = new Set((t.match(T.re) || []).map(x => x.toLowerCase())).size; T.re.lastIndex = m.index + 1;
          hits.push({ p: pi + 1, t: (a > 0 ? "…" : "") + t + (b < txt.length && !/[.;:]$/.test(t) ? "…" : ""), n });
        }
      });
      hits.sort((x, y) => y.n - x.n || x.p - y.p);
      res[T.k] = { k: T.k, cap: T.cap, t: T.t, hits: hits.slice(0, 10).sort((x, y) => x.p - y.p) };
    }
    const all = pages.slice(0, 4).join(" ");
    const per = all.match(/\b(19|20)\d{2}\s*[-–—]\s*20\d{2}\b/);
    return { res, periodo: per ? per[0].replace(/\s/g, "").replace(/[–—]/, "-") : "" };
  }

  // ---------- interfaz ----------
  let ROOT = null, CTXZ = null;
  async function mount(root, Z) {
    ROOT = root; CTXZ = Z;
    if (!Z) { root.innerHTML = `<div class="msg">Primero cargue el polígono del proyecto (paso 2).</div>`; return; }
    root.innerHTML = `<div class="msg">Identificando municipios y departamentos del AP, AID y AII…</div>`;
    await territorios(Z); render();
  }
  const zonaTxt = z => z.includes("AP") ? "AP" + (z.length > 1 ? ", " + z.filter(x => x !== "AP").join(", ") : "") : z.join(", ");
  function render() {
    ROOT.innerHTML = `<div class="msg">El proyecto y sus áreas de influencia abarcan ${TERR.filter(t => t.tipo === "PDD").length} departamento(s) y ${TERR.filter(t => t.tipo !== "PDD").length} municipio(s). Para cada uno: 1) busque el plan en línea, 2) registre el enlace y cargue el PDF, 3) marque los fragmentos que se integrarán al capítulo 75 y al informe Word, y 4) indique la compatibilidad del proyecto.</div>` +
      TERR.map(t => card(t)).join("");
    ROOT.querySelectorAll("details[data-k]").forEach(bind);
  }
  function card(t) {
    const s = S[t.key] || {}, k = t.key, sel = (s.extractos || []).length;
    return `<details class="cap" data-k="${k}"${t.zonas.includes("AP") ? " open" : ""}><summary>${t.tipo === "PDD" ? "PDD" : "PDM-OT"} — ${esc(t.nombre)} <span class="note">(${zonaTxt(t.zonas)}${s.url ? " · enlace registrado" : ""}${sel ? ` · ${sel} fragmento(s)` : ""})</span></summary><div class="in">
      <h4>1. Búsqueda en línea</h4><div class="row">${busquedas(t).map(([l, u]) => `<a class="btn sec" href="${u}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join("")}</div>
      <h4>2. Documento del plan</h4><div class="grid">
        <label class="wide">Enlace (URL) del documento<input data-f="url" value="${esc(s.url || "")}" placeholder="https://…pdf"></label>
        <label class="wide">Título<input data-f="titulo" value="${esc(s.titulo || "")}" placeholder="${t.tipo === "PDD" ? "Plan de Desarrollo Departamental de " + esc(t.depto) : "Plan de Desarrollo Municipal y Ordenamiento Territorial de " + esc(t.muni)}"></label>
        <label>Período de vigencia<input data-f="periodo" value="${esc(s.periodo || "")}" placeholder="2019-2032"></label>
        <label>Entidad / autor<input data-f="autor" value="${esc(s.autor || "")}" placeholder="${t.tipo === "PDD" ? "CODEDE " + esc(t.depto) + " / SEGEPLAN" : "Concejo Municipal de " + esc(t.muni) + " / SEGEPLAN"}"></label>
        <label class="wide">Palabras clave del lugar (aldea, zona, colonia, finca; separadas por coma)<input data-f="claves" value="${esc(s.claves || "")}"></label>
      </div>
      <div class="row" style="margin-top:10px">${s.url ? `<a class="btn sec" href="${esc(s.url)}" target="_blank" rel="noopener">Abrir documento ↗</a>` : ""}<button class="btn sec" type="button" data-a="url">Leer desde el enlace</button><label class="btn sec" style="flex-direction:row;color:var(--co)">Cargar PDF descargado<input type="file" accept=".pdf" data-a="file" hidden></label><span class="note" data-m></span></div>
      <div data-ex></div>
      <h4>3. Integración al análisis (capítulos 62, 63, 64, 66 y 75)</h4><div class="grid">
        <label>Compatibilidad del proyecto con el plan<select data-f="compat">${COMPAT.map(c => `<option${c === (s.compat || "Por verificar") ? " selected" : ""}>${c}</option>`).join("")}</select></label>
        <label class="wide">${t.tipo === "PDD" ? "Ejes, lineamientos o prioridades del PDD aplicables al proyecto" : "Categoría o directriz de ordenamiento territorial del sitio (según el PDM-OT)"}<textarea data-f="directriz">${esc(s.directriz || "")}</textarea></label>
        <label class="wide">Información general del ${t.tipo === "PDD" ? "departamento" : "municipio"} (se integra al capítulo 64)<textarea data-f="general" placeholder="Resumen propio: población, extensión, altitud, idiomas, actividades económicas, servicios… según el plan.">${esc(s.general || "")}</textarea></label>
        <label class="wide">Análisis de congruencia (redacción del consultor)<textarea data-f="notas" placeholder="Explique por qué el proyecto es o no compatible con el plan y qué condiciones o medidas se derivan.">${esc(s.notas || "")}</textarea></label>
      </div>
      ${sel ? `<p class="note">Fragmentos seleccionados para el informe: ${sel}. <button class="btn sec" type="button" data-a="clear" style="min-height:32px;padding:4px 10px">Quitar todos</button></p>` : ""}
    </div></details>`;
  }
  function bind(el) {
    const k = el.dataset.k, s = S[k], m = el.querySelector("[data-m]"), t = TERR.find(x => x.key === k);
    el.querySelectorAll("[data-f]").forEach(i => i.addEventListener("input", () => { s[i.dataset.f] = i.value; save(); }));
    const proc = async buf => {
      m.textContent = "Leyendo el PDF…";
      try { const pages = await leerPDF(buf); DOCS[k] = pages; const r = extraer(pages, s.claves); if (!s.periodo && r.periodo) { s.periodo = r.periodo; el.querySelector('[data-f="periodo"]').value = r.periodo; save(); } showEx(el, k, r.res); m.textContent = `PDF leído: ${pages.length} páginas. Marque los fragmentos que desea integrar.`; }
      catch (e) { console.error(e); m.textContent = "No se pudo leer el PDF: " + e.message; }
    };
    el.querySelector('[data-a="file"]').addEventListener("change", async e => { const f = e.target.files[0]; if (f) await proc(await f.arrayBuffer()); });
    el.querySelector('[data-a="url"]').addEventListener("click", async () => {
      if (!s.url) { m.textContent = "Registre primero el enlace del documento."; return; }
      m.textContent = "Descargando…";
      try { const r = await fetch(s.url); if (!r.ok) throw new Error("HTTP " + r.status); await proc(await r.arrayBuffer()); }
      catch (e) { m.textContent = "El servidor del documento no permite leerlo directamente desde el navegador. Ábralo con «Abrir documento», descárguelo y use «Cargar PDF descargado»."; }
    });
    el.querySelector('[data-a="clear"]')?.addEventListener("click", () => { s.extractos = []; save(); const o = el.open; el.outerHTML = card(t); const n = ROOT.querySelector(`[data-k="${k}"]`); n.open = o; bind(n); });
  }
  function showEx(el, k, res) {
    const s = S[k], box = el.querySelector("[data-ex]"), on = new Set((s.extractos || []).map(x => (x.k || temaDe(x).k) + "|" + x.t));
    box.innerHTML = Object.values(res).map(r => `<h4>${esc(r.t)} <span class="note">(${r.hits.length} · se integra al capítulo ${r.cap})</span></h4>${r.hits.length ? r.hits.map(h => `<label style="flex-direction:row;gap:10px;align-items:flex-start;color:var(--ink);font-weight:400;margin:0 0 8px"><input type="checkbox" style="width:auto;min-height:0;margin-top:4px" data-p="${h.p}" data-tk="${r.k}" data-tema="${esc(r.t)}"${on.has(r.k + "|" + h.t) ? " checked" : ""}><span><b>p. ${h.p}.</b> ${esc(h.t)}</span></label>`).join("") : `<p class="note">Sin coincidencias.</p>`}`).join("");
    box.querySelectorAll("input[type=checkbox]").forEach(c => c.addEventListener("change", () => {
      const txt = c.nextElementSibling.textContent.replace(/^p\. \d+\.\s*/, "");
      s.extractos = (s.extractos || []).filter(x => !(x.t === txt && (x.k || temaDe(x).k) === c.dataset.tk));
      if (c.checked) s.extractos.push({ p: +c.dataset.p, k: c.dataset.tk, tema: c.dataset.tema, t: txt });
      save(); el.querySelector("summary .note").textContent = `(${zonaTxt(TERR.find(x => x.key === k).zonas)}${s.url ? " · enlace registrado" : ""}${s.extractos.length ? ` · ${s.extractos.length} fragmento(s)` : ""})`;
    }));
  }

  // ---------- integración al análisis y al Word ----------
  const hoy = () => new Date().toLocaleDateString("es-GT", { day: "numeric", month: "long", year: "numeric" });
  function cita(t, s) {
    const autor = s.autor || (t.tipo === "PDD" ? `Consejo Departamental de Desarrollo de ${t.depto} y SEGEPLAN` : `Concejo Municipal de ${t.muni} y SEGEPLAN`);
    const anio = (s.periodo || "").match(/\d{4}/)?.[0] || "s. f.";
    const tit = s.titulo || (t.tipo === "PDD" ? `Plan de Desarrollo Departamental de ${t.depto}` : `Plan de Desarrollo Municipal y Ordenamiento Territorial de ${t.muni}, ${t.depto}`);
    return `${autor}. (${anio}). ${tit}${s.periodo ? " " + s.periodo : ""}. Guatemala.${s.url ? " Recuperado de " + s.url : ""}`;
  }
  function secciones() {
    if (!TERR.length) return null;
    const P = TERR.map(t => ({ t, s: S[t.key] || {} }));
    const ap = P.filter(x => x.t.zonas.includes("AP"));
    const secs = [{
      h: "Planes de desarrollo departamental y municipal (SEGEPLAN)",
      p: [
        "El Sistema Nacional de Planificación vincula el Plan Nacional de Desarrollo K'atun: Nuestra Guatemala 2032 con los planes de los departamentos y de los municipios. El Código Municipal (Decreto 12-2002 y sus reformas, artículos 142 a 144) obliga a cada municipalidad a formular y ejecutar planes de ordenamiento territorial y de desarrollo integral, que en la metodología de SEGEPLAN toman la forma del Plan de Desarrollo Municipal y Ordenamiento Territorial (PDM-OT). El ordenamiento territorial municipal es de observancia obligatoria; el plan departamental orienta las prioridades de inversión del Consejo Departamental de Desarrollo.",
        `El área del proyecto se ubica en ${ap.filter(x => x.t.tipo !== "PDD").map(x => x.t.nombre).join(" y ") || "—"}. ${P.length > ap.length ? `Las áreas de influencia alcanzan además: ${P.filter(x => !x.t.zonas.includes("AP")).map(x => `${x.t.tipo === "PDD" ? "departamento de " : ""}${x.t.nombre} (${x.t.zonas.join(", ")})`).join("; ")}.` : ""} Se revisaron los planes vigentes de estos territorios para establecer la congruencia del proyecto con sus directrices.`
      ],
      tabla: { cab: ["Plan", "Territorio", "Zona", "Período", "Compatibilidad del proyecto"], filas: P.map(({ t, s }) => [t.tipo, t.nombre, zonaTxt(t.zonas), s.periodo || "—", s.url || s.extractos?.length || s.directriz ? (s.compat || "Por verificar") : "Sin plan vigente localizado"]) }
    }];
    for (const { t, s } of P) {
      const ex75 = (s.extractos || []).filter(e => temaDe(e).cap === 75); const hay = s.directriz || s.notas || ex75.length; if (!hay) continue;
      const nom = s.titulo || (t.tipo === "PDD" ? `Plan de Desarrollo Departamental de ${t.depto}` : `PDM-OT de ${t.muni}`);
      const p = [`${nom}${s.periodo ? ` (${s.periodo})` : ""}. Relación con el proyecto: ${zonaTxt(t.zonas)}. Compatibilidad: ${(s.compat || "por verificar").toLowerCase()}.`];
      if (s.directriz) p.push((t.tipo === "PDD" ? "Lineamientos aplicables: " : "Categoría o directriz de ordenamiento territorial del sitio: ") + s.directriz);
      const ex = [...ex75].sort((a, b) => a.p - b.p);
      const temas = [...new Set(ex.map(e => temaDe(e).t))];
      for (const tm of temas) p.push(`${tm} — el plan establece: ` + ex.filter(e => temaDe(e).t === tm).map(e => `«${e.t.replace(/^…|…$/g, "").trim()}» (p. ${e.p})`).join(" "));
      if (s.notas) p.push(s.notas);
      secs.push({ h: nom, p });
    }
    const falt = P.filter(({ s }) => !s.url && !(s.extractos || []).length && !s.directriz && !s.general);
    if (falt.length) secs.push({ h: "Planes no localizados", p: [`No se localizó en línea un plan vigente para: ${falt.map(x => x.t.nombre).join("; ")} (consulta del ${hoy()}). Se recomienda solicitarlo a la Dirección Municipal de Planificación o a la delegación departamental de SEGEPLAN y adjuntar la constancia de uso del suelo emitida por la Municipalidad.`] });
    return { secs, fuentes: P.filter(({ s }) => s.url || (s.extractos || []).length || s.directriz || s.general).map(({ t, s }) => cita(t, s)) };
  }
  // Información de los planes para otros capítulos: departamento primero, luego municipio del AP y demás municipios
  function porCapitulo(n) {
    const P = TERR.map(t => ({ t, s: S[t.key] || {} })), secs = [], fuentes = [];
    for (const { t, s } of P) {
      const ex = (s.extractos || []).filter(e => temaDe(e).cap === n).sort((a, b) => a.p - b.p);
      const gen = n === 64 && s.general;
      if (!ex.length && !gen) continue;
      const nom = s.titulo || (t.tipo === "PDD" ? `Plan de Desarrollo Departamental de ${t.depto}` : `PDM-OT de ${t.muni}`);
      const amb = t.tipo === "PDD" ? `departamento de ${t.depto}` : `municipio de ${t.muni}, ${t.depto}`;
      const p = [`Información del ${amb} (abarca el ${zonaTxt(t.zonas)} del proyecto), tomada del ${nom}${s.periodo ? ` (${s.periodo})` : ""}, que amplía el análisis de ${CAPN[n]} con la caracterización oficial del territorio.`];
      if (gen) p.push(s.general);
      const temas = [...new Set(ex.map(e => temaDe(e).t))];
      for (const tm of temas) p.push(`${tm}: ` + ex.filter(e => temaDe(e).t === tm).map(e => `«${e.t.replace(/^…|…$/g, "").trim()}» (p. ${e.p})`).join(" "));
      secs.push({ h: `${n === 64 ? "Información general" : "Información"} del ${amb} según su plan de desarrollo`, p });
      fuentes.push(cita(t, s));
    }
    return { secs, fuentes };
  }
  // Devuelve una copia del análisis con los capítulos ampliados (sin alterar el original)
  function integrar(A) {
    if (!A || !TERR.length) return A;
    const R = { ...A.R };
    const add = (n, x) => { const c = R[n]; if (!c || !x || !x.secs.length) return; R[n] = { ...c, secs: [...c.secs, ...x.secs], fuentes: [...c.fuentes, ...x.fuentes] }; };
    add(75, secciones());
    for (const n of [62, 63, 64, 66]) add(n, porCapitulo(n));
    return { ...A, R };
  }
  return { mount, integrar, territorios, extraer, busquedas, get territoriosActuales() { return TERR; } };
})();
