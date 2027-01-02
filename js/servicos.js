// Pacotes de serviços da SUA MARCA AQUI: uma fonte só para os cards, os popups e o HUD.
// Troque nomes, textos e itens pelos serviços reais da sua empresa.

export const SERVICOS = Object.freeze([
  {
    id: "diagnostico",
    numero: "01",
    titulo: "Diagnóstico e Consultoria",
    chamada: "Entender o ponto de partida antes de propor qualquer mudança.",
    descricao: "Um levantamento da situação atual do negócio: como o trabalho acontece, onde estão os gargalos e quais são as prioridades. O resultado é um plano de ação claro, com etapas, responsáveis e prazos.",
    itens: ["Entrevistas e visita técnica", "Mapa da situação atual", "Lista de prioridades", "Plano de ação com prazos"],
    tags: ["Análise", "Prioridades", "Plano"]
  },
  {
    id: "processos",
    numero: "02",
    titulo: "Gestão de Processos",
    chamada: "Cada tarefa com dono, caminho e padrão.",
    descricao: "Organização das rotinas do dia a dia em processos simples de seguir: quem faz, em que ordem, com quais materiais e como se confere o resultado. Menos retrabalho e mais previsibilidade.",
    itens: ["Desenho dos processos principais", "Padrões e instruções de trabalho", "Papéis e responsabilidades", "Treinamento da equipe"],
    tags: ["Rotinas", "Padrões", "Equipe"]
  },
  {
    id: "indicadores",
    numero: "03",
    titulo: "Produtividade e Indicadores",
    chamada: "Medir o que importa para decidir melhor.",
    descricao: "Definição de poucos indicadores que mostram a saúde da operação, com uma rotina de acompanhamento e metas realistas. Números que ajudam a equipe, não que a sobrecarregam.",
    itens: ["Seleção de indicadores", "Painel de acompanhamento", "Metas e reuniões de resultado", "Ações de melhoria"],
    tags: ["Metas", "Painel", "Melhoria"]
  },
  {
    id: "digital",
    numero: "04",
    titulo: "Presença Digital",
    chamada: "Uma vitrine profissional para a sua marca.",
    descricao: "Site institucional, loja simples e materiais de apresentação com a identidade da sua marca. Estrutura leve, rápida e fácil de manter, pronta para crescer junto com o negócio.",
    itens: ["Site institucional", "Loja com pedido pelo WhatsApp", "Materiais de apresentação", "Orientação para redes sociais"],
    tags: ["Site", "Loja", "Marca"]
  }
]);

export const LOJA = Object.freeze({
  id: "loja",
  titulo: "LOJA · SUA MARCA AQUI",
  chamada: "Catálogo com filtros, ficha de cada produto e pedido pelo WhatsApp.",
  tags: ["Catálogo", "Carrinho", "WhatsApp"]
});
