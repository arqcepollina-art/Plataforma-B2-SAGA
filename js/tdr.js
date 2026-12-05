/* Términos de referencia del Diagnóstico Ambiental B2 tal como aparecen en el Portal MARN (paso TDR, 27 requisitos, dic. 2026):
   texto oficial, capítulo de la plataforma que lo desarrolla, información que debe entregar el proponente,
   fuentes en línea y carpeta de mapas en «FUENTES TDR B2 SAGA». */
window.TDR = (() => {
  // numeración anterior (SAGA) → numeración del Portal MARN
  const NUEVO = { 11: 27, 59: 8, 60: 9, 62: 11, 63: 12, 64: 13, 65: 14, 66: 15, 71: 20, 75: 24, 76: 25, 77: 26 };
  const ANT = Object.fromEntries(Object.entries(NUEVO).map(([a, n]) => [n, +a]));
  const lab = n => `TdR ${NUEVO[n] ?? n}`;

  // Fuentes en línea (verificadas el 5 de diciembre de 2026)
  const F = {
    congreso: ["Congreso de la República – leyes", "https://www.congreso.gob.gt"],
    faolex: ["FAOLEX – legislación de Guatemala", "https://www.fao.org/faolex/country-profiles/general-profile/en/?iso3=GTM"],
    ag137: ["AG 137-2016, Reglamento de Evaluación, Control y Seguimiento Ambiental", "https://faolex.fao.org/docs/pdf/gua172491.pdf"],
    ag121: ["AG 121-2018, reforma al AG 137-2016", "https://faolex.fao.org/docs/pdf/gua207041.pdf"],
    ag254: ["AG 254-2019, reforma de plazos del AG 236-2006", "https://faolex.fao.org/docs/pdf/gua207028.pdf"],
    ag164: ["AG 164-2021, residuos y desechos sólidos comunes (reformado por AG 184-2023)", "https://faolex.fao.org/docs/pdf/gua207000.pdf"],
    ag194: ["AG 194-2018, Reglamento de PCB", "https://gt.vlex.com/vid/reglamento-gestion-integral-bifenilos-751469797"],
    marn: ["MARN – portal institucional", "https://www.marn.gob.gt"],
    conred: ["CONRED – normas NRD", "https://conred.gob.gt"],
    ppc: ["MARN – estudio de caracterización, PPC 0.50 kg/hab/día (AGN)", "https://agn.gt/comparten-resultados-de-estudios-de-caracterizacion-de-desechos-solidos"],
    am500: ["AM 500-2022, guía de estudios de caracterización de residuos", "https://leap.unep.org/en/countries/gt/national-legislation/acuerdo-ministerial-numero-500-2022-aprueba-la-guia-para-elaborar"],
    mem: ["MEM – Dirección General de Energía (radiaciones)", "https://www.mem.gob.gt"],
    insiclima: ["INSIVUMEH – datos climáticos", "https://insivumeh.gob.gt/?p=69325"],
    iri: ["IRI Data Library – estaciones SMNH", "https://iridl.ldeo.columbia.edu/SOURCES/.SMNH/.SdC/overview.html"],
    ipcc: ["IPCC EFDB – factores de emisión", "https://www.ipcc-nggip.iges.or.jp/EFDB/main.php"],
    openaq: ["OpenAQ – calidad del aire (contexto regional)", "https://openaq.org"],
    atlas: ["MAGA – Atlas temático de Guatemala", "https://www.maga.gob.gt/download/atlas-tematico.pdf"],
    suelos: ["MAGA – Clasificación de suelos", "https://www.maga.gob.gt/download/clasificacion-suelo.pdf"],
    aguasub: ["MAGA – Potencial de aguas subterráneas", "https://www.maga.gob.gt/download/aguas-subt.pdf"],
    cobusot: ["MAGA – Cobertura vegetal y uso de la tierra 2010", "https://www.maga.gob.gt/download/cobusot2010.pdf"],
    inab: ["INAB – Mapa de cobertura forestal 2020", "https://www.inab.gob.gt/images/boletines/2023/octubre/Mapa_de_cobertura_forestal.pdf"],
    lea: ["CONAP – Lista de Especies Amenazadas (LEA 2022)", "https://conap.gob.gt/wp-content/uploads/2022/12/Lista-de-Especies-Amenazadas-en-Guatemala-LEA-2.pdf"],
    gbif: ["GBIF – registros de biodiversidad", "https://www.gbif.org"],
    inat: ["iNaturalist", "https://www.inaturalist.org"],
    ebird: ["eBird", "https://ebird.org"],
    censo: ["INE – Censo 2018", "https://www.censopoblacion.gt"],
    pdmot: ["SEGEPLAN – guía metodológica PDM-OT", "https://portalgl.minfin.gob.gt/wp-content/uploads/2024/10/B.-GUIA-METODOLOGICA-PARA-ELABORACION-DEL-PDM-OT.pdf"],
    mcd: ["Ministerio de Cultura y Deportes – patrimonio cultural", "https://mcd.gob.gt/patrimonio-cultural/"],
    gearth: ["Google Earth", "https://earth.google.com/web/"],
    nse2: ["AGIES NSE 2-2024 (índice de sismicidad)", "https://conred.gob.gt/wp-content/uploads/2026/02/NSE-2-2024-Demandas-estructurales-y-condiciones-de-carga-.pdf"],
    nse21: ["AGIES NSE 2.1-2024, estudios geotécnicos", "https://conred.gob.gt/wp-content/uploads/2026/02/NSE-2.1-2024-Estudios-geotecnicos-1-5.pdf"],
    usgs: ["USGS – catálogo de sismos", "https://earthquake.usgs.gov/earthquakes/search/"],
    lluvias: ["CONRED – escenarios de lluvias 2025 (deslizamientos e inundaciones)", "https://conred.gob.gt/wp-content/uploads/Analisis_escenarios_lluvias_2025.pdf"],
    noaa: ["NOAA – Historical Hurricane Tracks", "https://coast.noaa.gov/hurricanes/"],
    dem: ["Copernicus DEM (modelo de elevación)", "https://dataspace.copernicus.eu"],
    utexas: ["Hojas topográficas 1:50 000 (UT Austin, GeoPDF)", "https://maps.lib.utexas.edu/maps/topo/guatemala/"],
    rgp: ["Registro General de la Propiedad", "https://www.rgp.org.gt"],
    conap: ["CONAP – SIGAP", "https://conap.gob.gt"],
    wdpa: ["Protected Planet – áreas protegidas de Guatemala", "https://www.protectedplanet.net/country/GTM"]
  };

  // e: estado del dato en el formulario. Devuelve true (entregado), false (pendiente) o null (no aplica).
  const v = (P, k) => P[k] != null && String(P[k]).trim() !== "";
  const L = [
    { n: 1, t: "Marco jurídico", tdr: "En un máximo de dos hojas, identificar toda la normativa existente y vigente que se relaciona con el tema y que deberá cumplirse, indicar únicamente los artículos aplicables de cada Ley, Decreto o Acuerdo.",
      cob: "No", f: ["congreso", "faolex", "ag137", "ag121", "ag254", "ag164", "ag194", "marn", "conred"],
      prop: [["Licencias y expedientes ambientales previos, licencia municipal de construcción", null], ["Ordenanzas o reglamentos municipales aplicables", null]] },
    { n: 2, t: "Diagramas de proceso", tdr: "Presentar un diagrama de proceso por cada fase a considerarse en el Proyecto, indicando en el mismo aquellos insumos más importantes y necesarios para cada actividad y por consiguiente, los productos y/o residuos, los cuales deberán estar relacionados en la identificación de impactos ambientales.",
      cob: "No", f: [], prop: [["Actividad y descripción de procesos", P => v(P, "actividad")], ["Insumos, materias primas, maquinaria y equipo por fase", P => v(P, "insumos")], ["Fecha de inicio de operaciones (confirma que el instrumento es correctivo)", P => v(P, "fecha_inicio")]] },
    { n: 3, t: "Gestión integral de residuos y desechos sólidos comunes", tdr: "Determinar la cantidad de residuos y desechos comunes en kilogramos al día (Acuerdo Ministerial 7-2019), manejo interno, sistemas de clasificación (Acuerdo Ministerial 6-2019), almacenamiento, identificación de sitios para su tratamiento y/o disposición final. Incluir medidas para la reducción y reúso, incluyendo cantidad de residuos valorizados para reciclaje.",
      cob: "No", f: ["ag164", "ppc", "am500"], prop: [["Colaboradores y visitantes (base del cálculo en kg/día)", P => v(P, "empleados_op")], ["Recolector y sitio de disposición final", P => v(P, "recolector")], ["Material reciclado o valorizado (tipo y cantidad)", null]] },
    { n: 4, t: "Manejo de residuos y desechos peligrosos", tdr: "Indicar un estimado de la cantidad, características y calidad esperada de los desechos peligrosos (corrosivo, reactivo, explosivo, tóxico, inflamable, biológico-infeccioso), manejo interno, almacenamiento y sitios especializados para su tratamiento o disposición final. Incluye los RAEE.",
      cob: "No", f: ["marn", "ag164"], prop: [["Tipos y cantidades de residuos peligrosos y RAEE", P => v(P, "peligrosos")], ["Gestor autorizado y manifiestos de disposición", P => v(P, "gestor")]] },
    { n: 5, t: "Gestión de PCB", tdr: "Manejo de los PCB con base en el Acuerdo Gubernativo 194-2018 si se utilizan transformadores, condensadores, capacitores o inductores u otro equipo con aceite dieléctrico: compra, inventario, análisis químico y etiquetado, operación y mantenimiento, almacenamiento temporal y disposición final, con plazos.",
      cob: "No", f: ["ag194", "marn"], prop: [["Transformadores o equipos con aceite dieléctrico (propios o de la distribuidora)", P => v(P, "transformador")]] },
    { n: 6, t: "Manejo de residuos y desechos especiales", tdr: "Estimado de la cantidad, características y manejo de los desechos especiales (que requieren manejo específico por su tamaño, volumen, complejidad o riesgo de sus componentes), almacenamiento y sitios de tratamiento o disposición final.",
      cob: "No", f: ["ag164"], prop: [["Llantas, chatarra, voluminosos u otros especiales y su destino", null]] },
    { n: 7, t: "Manejo de residuos y desechos radiactivos", tdr: "Para la fase de operación, explicar el manejo de los residuos que contienen o están contaminados con radionucleidos, de conformidad con la legislación vigente.",
      cob: "No", f: ["mem"], prop: [["Constancia de que no hay fuentes radiactivas, o su licencia", null]] },
    { n: 8, t: "Manejo de las aguas residuales de tipo ordinario y/o especial", tdr: "Estimado de la cantidad y calidad de las aguas residuales, recolección (alcantarillados del proyecto), tratamiento e identificación del lugar de descarga, adjuntando un mapa. Explicar el manejo conforme al Acuerdo Gubernativo 236-2006 y sus reformas.",
      cob: "Sí", ant: 59, f: ["ag254", "faolex", "marn"], prop: [["Consumo o demanda de agua (m³/día)", P => v(P, "agua_demanda") || v(P, "ar_caudal")], ["Sistema de tratamiento", P => v(P, "ar_tratamiento")], ["Coordenada del punto de descarga", P => v(P, "descarga_lat") && v(P, "descarga_lon")], ["Estudio técnico AG 236-2006 y análisis de laboratorio", null]] },
    { n: 9, t: "Manejo de las aguas pluviales", tdr: "Descripción del manejo de las aguas pluviales, identificando los lugares de descarga y las medidas de mitigación para no afectar las variables ambientales.",
      cob: "Sí", ant: 60, f: ["insiclima", "iri"], prop: [["Área impermeabilizada (m²)", P => v(P, "area_impermeable")], ["Sistema pluvial y punto de descarga", P => v(P, "pluvial")]] },
    { n: 10, t: "Manejo de emisiones gaseosas", tdr: "Estimado de la cantidad, características y calidad de las emisiones de fuentes fijas y no estacionarias (gases contaminantes y de efecto invernadero) y su tratamiento. Para la operación, describir la infraestructura para prevenir la emisión de radiación. Justificar lo que no aplique.",
      cob: "No", f: ["ipcc", "openaq"], prop: [["Fuentes de emisión (generadores, calderas, vehículos)", P => v(P, "emisiones")], ["Consumo mensual de combustibles y energía", P => v(P, "combustibles")]] },
    { n: 11, t: "Elementos abióticos", tdr: "Condiciones generales de los elementos abióticos que puedan ser afectados: clima, calidad de aire, ruido y vibraciones, suelo, aguas superficiales y subterráneas, como línea base comparable con mediciones posteriores. Justificar lo que no aplique.",
      cob: "Sí", ant: 62, f: ["insiclima", "iri", "atlas", "suelos", "aguasub", "openaq"], prop: [["Fuentes de ruido y vibraciones", P => v(P, "ruido")], ["Mediciones de ruido o calidad de aire, si existen", null]] },
    { n: 12, t: "Elementos bióticos", tdr: "Condiciones generales de los elementos bióticos del área de estudio: flora (estado de las asociaciones vegetales) y fauna (especies, abundancia y distribución local), como línea base. Justificar lo que no aplique.",
      cob: "Sí", ant: 63, f: ["inab", "cobusot", "lea", "gbif", "inat", "ebird"], prop: [["Árboles y vegetación en el AP; talas realizadas o previstas", null]] },
    { n: 13, t: "Elementos socioeconómicos y culturales", tdr: "Generalidades culturales y socioeconómicas de las comunidades del AI, su potencial de verse afectadas o beneficiadas, y los factores vinculados con el patrimonio cultural en el AI.",
      cob: "Sí", ant: 64, f: ["censo", "pdmot", "mcd"], prop: [["Relación con la comunidad y empleo local", null]] },
    { n: 14, t: "Elementos estéticos", tdr: "Análisis de los atributos paisajísticos del AI y la valoración que les dan los seres humanos según la costumbre, la tradición y su uso, con fotografías de las condiciones existentes.",
      cob: "Sí", ant: 65, f: ["gearth"], prop: [["Registro fotográfico actual del sitio y su entorno", null]] },
    { n: 15, t: "Amenazas naturales", tdr: "Actividad sísmica y tectónica (fuentes cercanas, sismicidad histórica, recurrencia), movimientos gravitacionales en masa (pendientes mayores de 15 %), erosión, susceptibilidad a inundaciones y, en zonas costeras, huracanes.",
      cob: "Sí", ant: 66, f: ["nse2", "usgs", "lluvias", "noaa", "atlas"], prop: [["Historial de daños por sismo, inundación o deslizamiento", null]] },
    { n: 16, t: "Identificación, caracterización y valoración de impactos ambientales", tdr: "Explicar y aplicar una metodología convencional que confronte las actividades del proyecto con los factores ambientales y sociales, caracterizando y valorando los impactos en cada fase (construcción, operación y abandono).",
      cob: "No", f: [], prop: [["Actividades por fase (resultan del TdR 2)", P => v(P, "actividad")]] },
    { n: 17, t: "Resumen de impactos ambientales", tdr: "Resultados y jerarquización de los impactos ambientales y sociales en el área de estudio y de influencia, por fase, incluidos los acumulativos.",
      cob: "No", f: [], prop: [] },
    { n: 18, t: "Medidas de mitigación", tdr: "Tablas por fase con: variables afectadas, fuente generadora, impacto, medida, responsable y costo; y resumen anual de costos por fase.",
      cob: "No", f: [], prop: [["Medidas ya implementadas y su costo anual", null], ["Responsable ambiental interno", P => v(P, "responsable")]] },
    { n: 19, t: "Plan de contingencias", tdr: "Medidas de contingencia o contención ante emergencias del proyecto y desastres naturales (sismo, explosión, incendio, inundación u otra eventualidad).",
      cob: "No", f: ["conred"], prop: [["Plan de emergencias, brigadas y equipo contra incendios", null], ["Almacenamiento de combustibles o inflamables", P => v(P, "combustibles")]] },
    { n: 20, t: "Plan de monitoreo", tdr: "Tablas por fase con variable, impacto, medida, indicador, frecuencia, método y responsable; mapas con AP, AID y AII y los puntos de monitoreo en coordenadas WGS84.",
      cob: "Parcial", ant: 71, f: ["ag254", "ag164", "ag194"], prop: [["Monitoreos que ya realiza y su frecuencia", null]] },
    { n: 21, t: "Anexos", tdr: "Información relevante: planes de manejo o subprogramas complementarios a las medidas de mitigación, estudios, información legal, entre otros.",
      cob: "No", f: ["rgp"], prop: [["Papelería legal, planos y estudios", null]] },
    { n: 22, t: "Alternativas consideradas", tdr: "Síntesis de las alternativas consideradas en el diseño preliminar y su comparación, con los pasos y la metodología que condujeron a la alternativa seleccionada.",
      cob: "No", f: [], prop: [["Criterios con que se eligió el sitio y el diseño", null]] },
    { n: 23, t: "Alternativa seleccionada", tdr: "Descripción técnica de la alternativa seleccionada.",
      cob: "No", f: [], prop: [["Descripción técnica de la instalación existente", P => v(P, "actividad")]] },
    { n: 24, t: "Ubicación del proyecto", tdr: "Ubicación según planos de localización y ubicación, coordenadas WGS84, ciudad, departamento, municipio, aldea o caserío; áreas ambientalmente frágiles; planificación territorial (planes maestros, reguladores); mapa.",
      cob: "Sí", ant: 75, f: ["utexas", "pdmot", "conap", "inab"], prop: [["Dirección completa", P => v(P, "direccion")], ["Colindancias", P => v(P, "col_n") && v(P, "col_s") && v(P, "col_e") && v(P, "col_o")]] },
    { n: 25, t: "Área del proyecto (AP)", tdr: "Área del terreno según el registro de la propiedad, área de ocupación y de construcción (SI); plano del polígono con grids en unidades geográficas; polígono digital KML o KMZ en WGS84.",
      cob: "Sí", ant: 76, f: ["rgp", "gearth"], prop: [["Área del terreno según registro", P => v(P, "area_terreno")], ["Área de ocupación y de construcción", P => v(P, "area_ocupacion") && v(P, "area_construccion")], ["Polígono del AP (KML, KMZ o vértices)", (P, Z) => !!Z]] },
    { n: 26, t: "Área de influencia (AI) del proyecto", tdr: "Metodología de delimitación del AID y AII, mapas con sus variables ambientales, áreas en SI, descripción detallada de cada una, áreas protegidas (categoría o distancia a las más cercanas) y polígono KML o KMZ.",
      cob: "Sí", ant: 77, f: ["conap", "wdpa", "censo", "inab"], prop: [["Criterio del AID y del AII (alcance real de los impactos)", P => v(P, "criterio_aid")]] },
    { n: 27, t: "Movimientos en masa", tdr: "Señalar las probabilidades de los movimientos gravitacionales en masa (deslizamientos, desprendimientos, derrumbes, reptación, etc.). Obligatorio en terrenos con pendientes mayores de 15 %.",
      cob: "Sí", ant: 11, f: ["dem", "nse21", "lluvias"], prop: [["Pendiente máxima del terreno (%)", P => v(P, "pend_max")], ["Volúmenes de corte y relleno", P => v(P, "corte") || v(P, "relleno")]] }
  ];
  const CARPETA = { 1: "01 Marco juridico", 2: "02 Diagramas de proceso", 3: "03 Residuos solidos comunes", 4: "04 Residuos peligrosos", 5: "05 Gestion de PCB", 6: "06 Residuos especiales", 7: "07 Residuos radiactivos", 8: "08 Aguas residuales", 9: "09 Aguas pluviales", 10: "10 Emisiones gaseosas", 11: "11 Elementos abioticos", 12: "12 Elementos bioticos", 13: "13 Elementos socioeconomicos y culturales", 14: "14 Elementos esteticos", 15: "15 Amenazas naturales", 16: "16 Identificacion y valoracion de impactos", 17: "17 Resumen de impactos", 18: "18 Medidas de mitigacion", 19: "19 Plan de contingencias", 20: "20 Plan de monitoreo", 21: "21 Anexos", 22: "22 Alternativas consideradas", 23: "23 Alternativa seleccionada", 24: "24 Ubicacion del proyecto", 25: "25 Area del proyecto AP", 26: "26 Area de influencia AI", 27: "27 Movimientos en masa" };
  const MAPAS = new Set([8, 9, 11, 12, 13, 14, 15, 24, 25, 26, 27]);

  // Estado de la información del proponente para un proyecto: filas [TdR, dato, estado]
  function pendientes(P, Z) {
    const rows = [];
    for (const d of L) for (const [txt, fn] of d.prop) { const s = fn ? !!fn(P || {}, Z) : null; rows.push({ n: d.n, t: d.t, dato: txt, s }); }
    return rows;
  }
  const estado = s => s === true ? "Entregado" : s === false ? "Pendiente" : "Verificar en documentos";
  return { L, F, NUEVO, ANT, CARPETA, MAPAS, lab, pendientes, estado };
})();
