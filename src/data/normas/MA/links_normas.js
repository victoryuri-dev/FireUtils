// Endereços publicados em https://cbm.ssp.ma.gov.br/legislacao-tecnica/
// Conferidos em 12/10/2026. Fallback exclusivo do Maranhão.
const base = 'https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/'
const norma = (titulo, arquivo) => ({ titulo, url: base + arquivo })
const compart = norma('NT 09', 'NT_09-COMPARTIMENTACAO-HORIZONTAL-E-VERTICAL.pdf')
const deteccaoAlarme = norma('NT 19', 'NT_19-SISTEMA-DE-DETECCAO-E-ALARME-DE-INCENDIO.pdf')
export const LINKS_NORMAS_MA = {
  portal: 'https://cbm.ssp.ma.gov.br/legislacao-tecnica/',
  medidas: {
    acesso_viatura: [norma('NT 06', 'NT_06-ACESSO-DE-VIATURAS-NAS-EDIFICACOES-E-AREAS-DE-RISCO.pdf')],
    seg_estrutural: [norma('NT 08', 'NT_08-SEGURANCA-ESTRUTURAL-CONTRA-INCENDIO.pdf')],
    compart_horizontal: [compart], compart_vertical: [compart],
    controle_acabamento: [norma('NT 10', 'NT_10-CONTROLE-DE-MATERIAL-DE-ACABAMENTO-E-REVESTIMENTO.pdf')],
    saida_emergencia: [norma('NT 11', 'NT_11-SAIDA-DE-EMERGENCIA.pdf')],
    carga_incendio: [norma('NT 14', 'NT_14-CARGA-DE-INCENDIO.pdf')],
    controle_fumaca: [norma('NT 15 — Parte 1', 'NT_15-1-CONTROLE-DE-FUMACA-PARTE-1.pdf')],
    gerenciamento_risco: [norma('NT 16', 'NT_16-GERENCIAMENTO-DE-RISCO.pdf')],
    brigada: [{ titulo: 'NT 17 — Parte 1', url: 'https://cbm.ssp.ma.gov.br/wp-content/uploads/2023/05/NT_17-Brigada-de-Incendio-Parte-1-Brigada-de-Incendio-Organica-com-capa.pdf' }],
    iluminacao: [norma('NT 18', 'NT_18-ILUMINACAO-DE-EMERGENCIA.pdf')],
    alarme: [deteccaoAlarme], deteccao: [deteccaoAlarme],
    sinalizacao: [norma('NT 20', 'NT_20-SINALIZACAO-DE-EMERGENCIA.pdf')],
    extintores: [norma('NT 21', 'NT_21-SISTEMA-DE-PROTECAO-POR-EXTINTORES.pdf')],
    hidrantes: [norma('NT 22', 'NT_22-SISTEMA-DE-PROTECAO-POR-HIDRANTES-E-MANGOTINHOS.pdf')],
    sprinklers: [norma('NT 23', 'NT_23-SISTEMA-DE-PROTECAO-POR-CHUVEIROS-AUTOMATICOS.pdf')],
    central_gas: [norma('NT 28', 'NT_28-MANIPULACAO-ARMAZENAMENTO-COMERCIALIZACAO-E-UTILIZACAO-DE-GAS-LIQUEFEITO-DE-PETROLEO-GLP.pdf')],
  },  // Todas as normas do portal (lista "Normativas" do cabeçalho do projeto) — NT 25 e NT 35 não constam no portal.
  normas: [
    {
      "titulo": "NT 01 — Parte 1",
      "descricao": "Procedimentos administrativos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2024/08/NT_01-Parte-1-Procedimentos-Administrativos-2024__.pdf"
    },
    {
      "titulo": "NT 01 — Parte 2",
      "descricao": "Medidas de segurança contra incêndio e emergências",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2024/08/NT_01-PARTE-2-MEDIDAS-DE-SEGURANCA-CONTRA-INCENDIO-E-EMERGENCIAS.pdf"
    },
    {
      "titulo": "NT 02",
      "descricao": "Credenciamento",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2023/02/NORMA-TECNICA-No-02-2022-CREDENCIAMENTO-.pdf"
    },
    {
      "titulo": "NT 03",
      "descricao": "Terminologia de segurança contra incêndio e emergências",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_03-TERMINOLOGIA-DE-SEGURANCA-CONTRA-INCENDIO-E-EMERGENCIAS.pdf"
    },
    {
      "titulo": "NT 04",
      "descricao": "Símbolos gráficos para projetos de segurança contra incêndio e emergências",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_04-SIMBOLOS-GRAFICOS-PARA-PROJETOS-DE-SEGURANCA-CONTRA-INCENDIO-E-EMERGENCIAS.pdf"
    },
    {
      "titulo": "NT 05",
      "descricao": "Segurança contra incêndio e emergência urbanística",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_05-SEGURANCA-CONTRA-INCENDIO-E-EMERGENCIA-URBANISTICA.pdf"
    },
    {
      "titulo": "NT 06",
      "descricao": "Acesso de viaturas nas edificações e áreas de risco",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_06-ACESSO-DE-VIATURAS-NAS-EDIFICACOES-E-AREAS-DE-RISCO.pdf"
    },
    {
      "titulo": "NT 07",
      "descricao": "Isolamento de risco",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_07-ISOLAMENTO-DE-RISCO.pdf"
    },
    {
      "titulo": "NT 08",
      "descricao": "Segurança estrutural contra incêndio",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_08-SEGURANCA-ESTRUTURAL-CONTRA-INCENDIO.pdf"
    },
    {
      "titulo": "NT 09",
      "descricao": "Compartimentação horizontal e vertical",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_09-COMPARTIMENTACAO-HORIZONTAL-E-VERTICAL.pdf"
    },
    {
      "titulo": "NT 10",
      "descricao": "Controle de material de acabamento e revestimento",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_10-CONTROLE-DE-MATERIAL-DE-ACABAMENTO-E-REVESTIMENTO.pdf"
    },
    {
      "titulo": "NT 11",
      "descricao": "Saída de emergência",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_11-SAIDA-DE-EMERGENCIA.pdf"
    },
    {
      "titulo": "NT 12",
      "descricao": "Centros esportivos e de exibição",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_12-CENTROS-ESPORTIVOS-E-DE-EXIBICAO.pdf"
    },
    {
      "titulo": "NT 13",
      "descricao": "Pressurização de escada de segurança",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_13-PRESSURIZACAO-DE-ESCADA-DE-SEGURANCA.pdf"
    },
    {
      "titulo": "NT 14",
      "descricao": "Carga de incêndio",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_14-CARGA-DE-INCENDIO.pdf"
    },
    {
      "titulo": "NT 15 — Parte 1",
      "descricao": "Controle de fumaça: regras gerais",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-1-CONTROLE-DE-FUMACA-PARTE-1.pdf"
    },
    {
      "titulo": "NT 15 — Parte 2",
      "descricao": "Controle de fumaça: conceitos, definições e componentes do sistema",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-2-CONTROLE-DE-FUMACA-PARTE-2.pdf"
    },
    {
      "titulo": "NT 15 — Parte 3",
      "descricao": "Controle de fumaça: natural nas edificações comerciais, industriais e depósitos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-3-CONTROLE-DE-FUMACA-PARTE-3.pdf"
    },
    {
      "titulo": "NT 15 — Parte 4",
      "descricao": "Controle de fumaça: natural nas demais edificações",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-4-CONTROLE-DE-FUMACA-PARTE-4.pdf"
    },
    {
      "titulo": "NT 15 — Parte 5",
      "descricao": "Controle de fumaça: mecânico",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-5-CONTROLE-DE-FUMACA-PARTE-5.pdf"
    },
    {
      "titulo": "NT 15 — Parte 6",
      "descricao": "Controle de fumaça: rotas de fuga horizontais protegidas e subsolos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-6-CONTROLE-DE-FUMACA-PARTE-6.pdf"
    },
    {
      "titulo": "NT 15 — Parte 7",
      "descricao": "Controle de fumaça: átrios",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-7-CONTROLE-DE-FUMACA-PARTE-7.pdf"
    },
    {
      "titulo": "NT 15 — Parte 8",
      "descricao": "Controle de fumaça: aspectos de segurança",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_15-8-CONTROLE-DE-FUMACA-PARTE-8.pdf"
    },
    {
      "titulo": "NT 16",
      "descricao": "Gerenciamento de risco",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_16-GERENCIAMENTO-DE-RISCO.pdf"
    },
    {
      "titulo": "NT 17 — Parte 1",
      "descricao": "Brigada de incêndio orgânica",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2023/05/NT_17-Brigada-de-Incendio-Parte-1-Brigada-de-Incendio-Organica-com-capa.pdf"
    },
    {
      "titulo": "NT 17 — Parte 2",
      "descricao": "Bombeiro profissional civil",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2025/07/NT_17-Brigada-de-Incendio-Parte-2-Bombeiro-Profissional-Civil-atualizada-em-06.2025.pdf"
    },
    {
      "titulo": "NT 17 — Parte 3",
      "descricao": "Centros de formação",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2023/05/NT_17-Brigada-de-Incendio-Parte-3-Centros-de-Formacao-com-capa.pdf"
    },
    {
      "titulo": "NT 18",
      "descricao": "Iluminação de emergência",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_18-ILUMINACAO-DE-EMERGENCIA.pdf"
    },
    {
      "titulo": "NT 19",
      "descricao": "Sistema de detecção e alarme de incêndio",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_19-SISTEMA-DE-DETECCAO-E-ALARME-DE-INCENDIO.pdf"
    },
    {
      "titulo": "NT 20",
      "descricao": "Sinalização de emergência",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_20-SINALIZACAO-DE-EMERGENCIA.pdf"
    },
    {
      "titulo": "NT 21",
      "descricao": "Sistema de proteção por extintores",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_21-SISTEMA-DE-PROTECAO-POR-EXTINTORES.pdf"
    },
    {
      "titulo": "NT 22",
      "descricao": "Sistema de proteção por hidrantes e mangotinhos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_22-SISTEMA-DE-PROTECAO-POR-HIDRANTES-E-MANGOTINHOS.pdf"
    },
    {
      "titulo": "NT 23",
      "descricao": "Sistema de proteção por chuveiros automáticos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_23-SISTEMA-DE-PROTECAO-POR-CHUVEIROS-AUTOMATICOS.pdf"
    },
    {
      "titulo": "NT 24",
      "descricao": "Chuveiros automáticos para áreas de depósito",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_24-SISTEMA-DE-PROTECAO-POR-CHUVEIROS-AUTOMATICOS-PARA-AREAS-DE-DEPOSITO.pdf"
    },
    {
      "titulo": "NT 26",
      "descricao": "Sistemas de gases fixos para combate a incêndio",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_26-SISTEMAS-DE-GASES-FIXOS-PARA-COMBATE-A-INCENDIO.pdf"
    },
    {
      "titulo": "NT 27 — Parte 1",
      "descricao": "Unidades de armazenamento e/ou beneficiamento de produtos agrícolas e insumos: regras gerais",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_27-UNIDADES-DE-ARMAZENAMENTO-E-OU-BENEFICIAMENTO-DE-PRODUTOS-AGRICOLAS-E-INSUMOS-%E2%80%93-PARTE-1.pdf"
    },
    {
      "titulo": "NT 27 — Parte 2",
      "descricao": "Unidades de armazenamento e/ou beneficiamento de produtos agrícolas e insumos: grãos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_27-UNIDADES-DE-ARMAZENAMENTO-E-OU-BENEFICIAMENTO-DE-PRODUTOS-AGRICOLAS-E-INSUMOS-%E2%80%93-PARTE-2.pdf"
    },
    {
      "titulo": "NT 27 — Parte 3",
      "descricao": "Unidades de armazenamento e/ou beneficiamento de produtos agrícolas e insumos: insumos agrícolas",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_27-UNIDADES-DE-ARMAZENAMENTO-E-OU-BENEFICIAMENTO-DE-PRODUTOS-AGRICOLAS-E-INSUMOS-%E2%80%93-PARTE-3.pdf"
    },
    {
      "titulo": "NT 28",
      "descricao": "Manipulação, armazenamento, comercialização e utilização de GLP",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_28-MANIPULACAO-ARMAZENAMENTO-COMERCIALIZACAO-E-UTILIZACAO-DE-GAS-LIQUEFEITO-DE-PETROLEO-GLP.pdf"
    },
    {
      "titulo": "NT 29",
      "descricao": "Comercialização, distribuição e utilização de gás natural",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_29-COMERCIALIZACAO-DISTRIBUICAO-E-UTILIZACAO-DE-GAS-NATURAL.pdf"
    },
    {
      "titulo": "NT 30",
      "descricao": "Comércio de fogos de artifício",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_30-COMERCIO-DE-FOGOS-DE-ARTIFICIO.pdf"
    },
    {
      "titulo": "NT 31",
      "descricao": "Segurança contra incêndio para heliponto e heliporto",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_31-SEGURANCA-CONTRA-INCENDIO-PARA-HELIPONTO-E-HELIPORTO.pdf"
    },
    {
      "titulo": "NT 32",
      "descricao": "Produtos perigosos em edificações e áreas de risco",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_32-PRODUTOS-PERIGOSOS-EM-EDIFICACOES-E-AREAS-DE-RISCO.pdf"
    },
    {
      "titulo": "NT 33",
      "descricao": "Cobertura de sapé, piaçava e similares",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_33-COBERTURA-DE-SAPE-PIACAVA-E-SIMILARES.pdf"
    },
    {
      "titulo": "NT 34",
      "descricao": "Hidrantes urbanos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_34-HIDRANTES-URBANOS.pdf"
    },
    {
      "titulo": "NT 36",
      "descricao": "Pátio de containers",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_36-PATIO-DE-CONTAINERS.pdf"
    },
    {
      "titulo": "NT 37",
      "descricao": "Subestação elétrica",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_37-SUBESTACAO-ELETRICA.pdf"
    },
    {
      "titulo": "NT 38",
      "descricao": "Segurança contra incêndio em cozinhas profissionais",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/06/NT_38-SEGURANCA-CONTRA-INCENDIO-EM-COZINHAS-PROFISSIONAIS.pdf"
    },
    {
      "titulo": "NT 39",
      "descricao": "Estabelecimento destinado à restrição de liberdade",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_39-ESTABELECIMENTO-DESTINADO-A-RESTRICAO-DE-LIBERDADE.pdf"
    },
    {
      "titulo": "NT 40",
      "descricao": "Edificações históricas, museus e instituições culturais com acervos museológicos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_40-EDIFICACOES-HISTORICAS-MUSEUS-E-INSTITUICOES-CULTURAIS-COM-ACERVOS-MUSEOLOGICOS.pdf"
    },
    {
      "titulo": "NT 41",
      "descricao": "Inspeção visual em instalações elétricas de baixa tensão",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_41-INSPECAO-VISUAL-EM-INSTALACOES-ELETRICAS-DE-BAIXA-TENSAO.pdf"
    },
    {
      "titulo": "NT 42",
      "descricao": "Processo técnico simplificado",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_42-PROCESSO-TECNICO-SIMPLIFICADO.pdf"
    },
    {
      "titulo": "NT 43",
      "descricao": "Adaptação das edificações e áreas de risco às normas de segurança contra incêndio e emergências",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_43-ADAPTACAO-DAS-EDIFICACOES-E-AREAS-DE-RISCO-AS-NORMAS-DE-SEGURANCA-CONTRA-INCENDIO-E-EMERGENCIAS.pdf"
    },
    {
      "titulo": "NT 44",
      "descricao": "Posto de abastecimento de combustível",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_44-POSTO-DE-ABASTECIMENTO-DE-COMBUSTIVEL.pdf"
    },
    {
      "titulo": "NT 45",
      "descricao": "Segurança contra incêndio para sistemas de transporte sobre trilho",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_45-SEGURANCA-CONTRA-INCENDIO-PARA-SISTEMAS-DE-TRANSPORTE-SOBRE-TRILHO.pdf"
    },
    {
      "titulo": "NT 46",
      "descricao": "Eventos temporários",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2024/08/NT_46-EVENTOS-TEMPORARIOS__.pdf"
    },
    {
      "titulo": "NT 47",
      "descricao": "Espetáculos pirotécnicos",
      "url": "https://cbm.ssp.ma.gov.br/wp-content/uploads/2021/03/NT_47-ESPETACULOS-PIROTECNICOS.pdf"
    }
  ],
}
