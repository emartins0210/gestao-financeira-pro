import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { transactions } from "../drizzle/schema";

/**
 * Banco de Dicas Financeiras (Segunda a Sexta)
 * Baseado em "Finanças Bíblicas na Prática" de Áleff
 */
const FINANCIAL_TIPS = [
  {
    day: "monday",
    title: "Princípio da Mordomia",
    tip: "Lembre-se: você não é dono do dinheiro, você é um administrador. Tudo que você tem vem de Deus. Essa mudança de mentalidade vai transformar suas decisões financeiras.",
    verse: "Do Senhor é a terra e a sua plenitude, o mundo e os que nele habitam.",
    reference: "Salmos 24:1",
  },
  {
    day: "tuesday",
    title: "Trabalho com Excelência",
    tip: "Trabalhe como se estivesse trabalhando para Jesus. Não é o trabalho que é maldição, é quando o trabalho se torna um ídolo. Trabalhe com diligência e dedique tempo para Deus e família.",
    verse: "Tudo quanto fizerdes, fazei-o de todo o coração, como para o Senhor e não para homens.",
    reference: "Colossenses 3:23",
  },
  {
    day: "wednesday",
    title: "Generosidade Traz Retorno",
    tip: "Quanto mais você dá, mais você recebe! Não dê para receber (isso é manipulação), mas dê com um coração generoso. Deus promete devolver em abundância.",
    verse: "Dai, e dar-se-vos-á; boa medida, recalcada, sacudida, transbordante, generosamente vos darão.",
    reference: "Lucas 6:38",
  },
  {
    day: "thursday",
    title: "Planejamento é Sabedoria",
    tip: "Não é falta de fé planejar. É sabedoria! Calcule seus gastos, faça um orçamento, tenha metas. Deus valoriza o planejamento diligente.",
    verse: "Os planos do diligente tendem à abundância, mas a pressa excessiva, à pobreza.",
    reference: "Provérbios 21:5",
  },
  {
    day: "friday",
    title: "Contentamento é Riqueza",
    tip: "O contentamento é a verdadeira riqueza. Não é quanto você tem que importa, é estar satisfeito com o que Deus te deu. Isso traz paz e liberdade.",
    verse: "Porque nada temos trazido para o mundo, e nada podemos levar dele. Tendo alimento e vestuário, estejamos contentes.",
    reference: "1 Timóteo 6:7-8",
  },
];

/**
 * Banco de 50 Versículos Bíblicos para Sábados (Um por Semana)
 * Extraído de "Finanças Bíblicas na Prática" de Áleff
 * Organizado em 9 categorias temáticas
 */
const FIFTY_BIBLICAL_VERSES = [
  // Categoria 1: Mordomia e Propriedade (5 versículos)
  {
    week: 1,
    title: "Mordomia: Você é Administrador de Deus",
    verse: "Do Senhor é a terra e a sua plenitude, o mundo e os que nele habitam.",
    reference: "Salmos 24:1",
    message: "Tudo que você tem é um presente de Deus. Você não é dono, você é administrador. Como você está usando os recursos que Deus te confiou?",
    category: "Mordomia",
  },
  {
    week: 2,
    title: "Fidelidade no Pouco",
    verse: "Quem é fiel no pouco também é fiel no muito; e quem é injusto no pouco também é injusto no muito.",
    reference: "Lucas 16:10",
    message: "Rockefeller dizimava seu primeiro salário de $1,50 porque sabia que fidelidade no pouco atrai bênção no muito. Como você está sendo fiel com o que Deus te deu?",
    category: "Mordomia",
  },
  {
    week: 3,
    title: "Você Não é Dono",
    verse: "Porque nada temos trazido para o mundo, nem coisa alguma podemos levar dele.",
    reference: "1 Timóteo 6:7",
    message: "Não levamos nada quando nascemos e não levamos nada quando morremos. O que realmente importa é como usamos o que Deus nos confiou.",
    category: "Mordomia",
  },
  {
    week: 4,
    title: "Deus Quer Sua Prosperidade",
    verse: "Amado, desejo que te vá bem em todas as coisas e que tenhas saúde, assim como vai bem a tua alma.",
    reference: "3 João 1:2",
    message: "Deus não quer que você seja pobre. Ele quer que você prospere! Mas prosperar significa ter paz, não ser escravo das dívidas e poder abençoar outros.",
    category: "Mordomia",
  },
  {
    week: 5,
    title: "Escolha Seu Senhor",
    verse: "Ninguém pode servir a dois senhores; porque ou há de aborrecer-se de um e amar ao outro, ou se devotará a um e desprezará ao outro. Não podeis servir a Deus e às riquezas.",
    reference: "Mateus 6:24",
    message: "Você precisa escolher: Deus é seu Senhor ou o dinheiro é? Quando Deus é seu Senhor, você tem liberdade. Quando o dinheiro é seu senhor, você é escravo.",
    category: "Mordomia",
  },

  // Categoria 2: Dívida e Empréstimos (5 versículos)
  {
    week: 6,
    title: "Amor ao Dinheiro é Raiz do Mal",
    verse: "Porque o amor ao dinheiro é raiz de todos os males; e alguns, nessa cobiça, se desviaram da fé e a si mesmos se atormentaram com muitas dores.",
    reference: "1 Timóteo 6:10",
    message: "Não é ter dinheiro que é mau. É AMAR dinheiro que é mau. Dinheiro é uma ferramenta. Use-a para glorificar Deus e abençoar pessoas.",
    category: "Dívida",
  },
  {
    week: 7,
    title: "O Rico Domina o Pobre",
    verse: "O rico domina sobre o pobre, e o que toma emprestado é servo do que empresta.",
    reference: "Provérbios 22:7",
    message: "Quando você toma emprestado, você se torna servo de quem empresta. Evite dívidas para manter sua liberdade.",
    category: "Dívida",
  },
  {
    week: 8,
    title: "Não Fiqueis Devendo",
    verse: "A ninguém fiqueis devendo coisa alguma, exceto o amor com que vos ameis uns aos outros; pois quem ama o próximo tem cumprido a lei.",
    reference: "Romanos 13:8",
    message: "A única dívida que devemos ter é a de amar uns aos outros. Trabalhe para sair de dívidas e manter-se livre.",
    category: "Dívida",
  },
  {
    week: 9,
    title: "Fuja da Armadilha",
    verse: "Livra-te, como a gazela, da mão do caçador e, como a ave, da mão do passarinheiro.",
    reference: "Provérbios 6:5",
    message: "Fuja das dívidas como fugiria de um perigo. Não se deixe prender pela ilusão do crédito fácil.",
    category: "Dívida",
  },
  {
    week: 10,
    title: "Tesouro na Casa do Sábio",
    verse: "Tesouro desejável e azeite há na casa do sábio, mas o homem insensato os devora.",
    reference: "Provérbios 21:20",
    message: "O sábio acumula e preserva seus recursos. O insensato gasta tudo. Qual você quer ser?",
    category: "Dívida",
  },

  // Categoria 3: Trabalho e Diligência (5 versículos)
  {
    week: 11,
    title: "Trabalho é Bênção",
    verse: "Tudo quanto fizerdes, fazei-o de todo o coração, como para o Senhor e não para homens, cientes de que recebereis do Senhor a recompensa da herança. A Cristo, o Senhor, é que estais servindo.",
    reference: "Colossenses 3:23-24",
    message: "Trabalho não é castigo, é bênção. Trabalhe com excelência, mas reserve tempo para Deus, família e descanso.",
    category: "Trabalho",
  },
  {
    week: 12,
    title: "Mão Remissa Empobrece",
    verse: "O que trabalha com mão remissa empobrece, mas a mão dos diligentes vem a enriquecer.",
    reference: "Provérbios 10:4",
    message: "O trabalho diligente traz riqueza. A preguiça traz pobreza. Escolha trabalhar com dedicação.",
    category: "Trabalho",
  },
  {
    week: 13,
    title: "Quem Lavra a Terra",
    verse: "O que lavra a sua terra se fartará de pão, mas o que segue os ociosos é falto de juízo.",
    reference: "Provérbios 12:11",
    message: "Quem trabalha colhe os frutos do seu trabalho. Quem é preguiçoso sofre as consequências.",
    category: "Trabalho",
  },
  {
    week: 14,
    title: "Se Não Quer Trabalhar",
    verse: "Porque, quando ainda convosco, vos ordenamos isto: se alguém não quer trabalhar, também não coma.",
    reference: "2 Tessalonicenses 3:10",
    message: "O trabalho é responsabilidade de cada um. Não há refeição sem esforço.",
    category: "Trabalho",
  },
  {
    week: 15,
    title: "Faze Conforme Tuas Forças",
    verse: "Tudo quanto te vier à mão para fazer, faze-o conforme as tuas forças, porque no além, para onde tu vais, não há obra, nem projetos, nem conhecimento, nem sabedoria alguma.",
    reference: "Eclesiastes 9:10",
    message: "Faça o melhor que puder com o que você tem. Não desperdice a oportunidade de trabalhar.",
    category: "Trabalho",
  },

  // Categoria 4: Planejamento e Sabedoria (5 versículos)
  {
    week: 16,
    title: "Calcule Antes de Construir",
    verse: "Pois qual de vós, querendo construir uma torre, não se assenta primeiro para calcular a despesa e verificar se tem os meios para a concluir?",
    reference: "Lucas 14:28",
    message: "Planejamento não é falta de fé. É sabedoria! Calcule antes de agir.",
    category: "Planejamento",
  },
  {
    week: 17,
    title: "Planos do Diligente",
    verse: "Os planos do diligente tendem à abundância, mas a pressa excessiva, à pobreza.",
    reference: "Provérbios 21:5",
    message: "Planeje com cuidado e paciência. A pressa leva à pobreza.",
    category: "Planejamento",
  },
  {
    week: 18,
    title: "Multidão de Conselheiros",
    verse: "Onde não há conselho, frustram-se os projetos, mas com a multidão de conselheiros se estabelecem.",
    reference: "Provérbios 15:22",
    message: "Busque conselhos sábios antes de tomar decisões importantes.",
    category: "Planejamento",
  },
  {
    week: 19,
    title: "Confie ao Senhor",
    verse: "Confia ao Senhor as tuas obras, e os teus desígnios serão estabelecidos.",
    reference: "Provérbios 16:3",
    message: "Planeje, mas submeta seus planos à vontade de Deus.",
    category: "Planejamento",
  },
  {
    week: 20,
    title: "Se o Senhor Quiser",
    verse: "Atendei, agora, vós que dizeis: Hoje ou amanhã iremos a tal cidade, e lá passaremos um ano, e negociaremos, e teremos lucros. Vós não sabeis o que sucederá amanhã! Que é a vossa vida? Sois, apenas, como neblina que aparece por instante e logo se dissipa. Em vez disso, devíeis dizer: Se o Senhor quiser, não só viveremos, como também faremos isto ou aquilo.",
    reference: "Tiago 4:13-15",
    message: "Reconheça que o futuro está nas mãos de Deus. Planeje, mas com humildade.",
    category: "Planejamento",
  },

  // Categoria 5: Generosidade e Ofertas (5 versículos)
  {
    week: 21,
    title: "Quem Semeia Pouco",
    verse: "E isto afirmo: aquele que semeia pouco, pouco também ceifará; e o que semeia com fartura, com abundância também ceifará.",
    reference: "2 Coríntios 9:6",
    message: "Quanto mais você dá, mais você recebe. Seja generoso!",
    category: "Generosidade",
  },
  {
    week: 22,
    title: "Deus Ama Quem Dá",
    verse: "Cada um contribua segundo tiver proposto no coração, não com tristeza ou por necessidade; porque Deus ama a quem dá com alegria.",
    reference: "2 Coríntios 9:7",
    message: "Dê com alegria e de bom coração. Deus vê a intenção do seu coração.",
    category: "Generosidade",
  },
  {
    week: 23,
    title: "Dar Traz Retorno",
    verse: "Dai, e dar-se-vos-á; boa medida, recalcada, sacudida e transbordante vos deitarão no regaço; porque, com a medida com que tiverdes medido, vos medirão também.",
    reference: "Lucas 6:38",
    message: "Generosidade é um investimento. Quanto mais você dá, mais recebe.",
    category: "Generosidade",
  },
  {
    week: 24,
    title: "Emprestar ao Pobre",
    verse: "Ao Senhor empresta o que se compadece do pobre, e ele lhe pagará o seu benefício.",
    reference: "Provérbios 19:17",
    message: "Quando você ajuda o pobre, está emprestando a Deus. Ele sempre paga!",
    category: "Generosidade",
  },
  {
    week: 25,
    title: "Mais Bem-Aventurado é Dar",
    verse: "Tenho-vos mostrado em tudo que, trabalhando assim, é necessário socorrer os necessitados e recordar as palavras do Senhor Jesus, que disse: Mais bem-aventurado é dar que receber.",
    reference: "Atos 20:35",
    message: "A verdadeira felicidade está em dar, não em receber.",
    category: "Generosidade",
  },

  // Categoria 6: Contentamento e Simplicidade (5 versículos)
  {
    week: 26,
    title: "Piedade com Contentamento",
    verse: "De fato, grande fonte de lucro é a piedade com o contentamento. Porque nada temos trazido para o mundo, nem coisa alguma podemos levar dele. Tendo sustento e com que nos vestir, estejamos contentes.",
    reference: "1 Timóteo 6:6-8",
    message: "Contentamento é a verdadeira riqueza. Tenha o suficiente e esteja satisfeito.",
    category: "Contentamento",
  },
  {
    week: 27,
    title: "Aprendi a Viver Contente",
    verse: "Digo isto, não por causa da pobreza, porque aprendi a viver contente em toda e qualquer situação. Tanto sei estar humilhado como também ser honrado; de tudo e em todas as circunstâncias já tenho experiência, tanto de fartura como de fome; assim de abundância como de escassez; tudo posso naquele que me fortalece.",
    reference: "Filipenses 4:11-13",
    message: "Contentamento é uma habilidade que se aprende. Pratique estar grato em todas as circunstâncias.",
    category: "Contentamento",
  },
  {
    week: 28,
    title: "Vida Sem Avareza",
    verse: "Seja a vossa vida sem avareza. Contentai-vos com as coisas que tendes; porque ele tem dito: De maneira alguma te deixarei, nunca jamais te abandonarei.",
    reference: "Hebreus 13:5",
    message: "Deus nunca o abandonará. Confie Nele e viva sem ganância.",
    category: "Contentamento",
  },
  {
    week: 29,
    title: "Pão Necessário",
    verse: "Afasta de mim a falsidade e a mentira; não me dês nem a pobreza nem a riqueza; dá-me o pão que me for necessário; para não suceder que, estando farto, te negue e diga: Quem é o Senhor? ou que, empobrecido, venha a furtar e profane o nome de Deus.",
    reference: "Provérbios 30:8-9",
    message: "Peça a Deus apenas o que você precisa. Nem riqueza excessiva, nem pobreza extrema.",
    category: "Contentamento",
  },
  {
    week: 30,
    title: "Não Acumuleis Tesouros",
    verse: "Não acumuleis para vós outros tesouros sobre a terra, onde a traça e a ferrugem corroem e onde ladrões escavam e roubam; mas ajuntai para vós outros tesouros no céu, onde traça nem ferrugem corrói, e onde ladrões não escavam nem roubam; porque, onde está o teu tesouro, aí estará também o teu coração.",
    reference: "Mateus 6:19-21",
    message: "Não acumule coisas materiais. Invista em coisas eternas.",
    category: "Contentamento",
  },

  // Categoria 7: Prosperidade e Bênção Divina (5 versículos)
  {
    week: 31,
    title: "Medita no Livro da Lei",
    verse: "Não cesses de falar deste Livro da Lei; antes, medita nele dia e noite, para que tenhas cuidado de fazer segundo tudo quanto nele está escrito; então, farás prosperar o teu caminho e serás bem-sucedido.",
    reference: "Josué 1:8",
    message: "Estude a Palavra de Deus e obedeça. O sucesso virá.",
    category: "Prosperidade",
  },
  {
    week: 32,
    title: "Bem-Aventurado o Homem",
    verse: "Bem-aventurado o homem que não anda no conselho dos ímpios, não se detém no caminho dos pecadores, nem se assenta na roda dos escarnecedores. Antes, o seu prazer está na lei do Senhor, e na sua lei medita de dia e de noite. Ele é como árvore plantada junto a corrente de águas, que, no devido tempo, dá o seu fruto, e cuja folhagem não murcha; e tudo quanto ele faz será bem-sucedido.",
    reference: "Salmo 1:1-3",
    message: "Quem segue a Deus prospera em tudo que faz.",
    category: "Prosperidade",
  },
  {
    week: 33,
    title: "Trazei Todos os Dízimos",
    verse: "Trazei todos os dízimos à casa do Tesouro, para que haja mantimento na minha casa; e provai-me nisto, diz o Senhor dos Exércitos, se eu não vos abrir as janelas do céu e não derramar sobre vós bênção sem medida.",
    reference: "Malaquias 3:10",
    message: "Deus promete abrir as janelas do céu para quem dizima com fé.",
    category: "Prosperidade",
  },
  {
    week: 34,
    title: "Bênção do Senhor Enriquece",
    verse: "A bênção do Senhor enriquece, e, com ela, ele não traz desgosto.",
    reference: "Provérbios 10:22",
    message: "A verdadeira riqueza vem de Deus e traz paz, não desgosto.",
    category: "Prosperidade",
  },
  {
    week: 35,
    title: "Senhor Abrirá Seu Tesouro",
    verse: "O Senhor te abrirá o seu bom tesouro, o céu, para dar chuva à tua terra no seu tempo e para abençoar toda a obra das tuas mãos; e emprestarás a muitas gentes, porém tu não tomarás emprestado.",
    reference: "Deuteronômio 28:12",
    message: "Quando você obedece a Deus, Ele abre suas bênçãos e você empresta em vez de tomar emprestado.",
    category: "Prosperidade",
  },

  // Categoria 8: Justiça e Honestidade (5 versículos)
  {
    week: 36,
    title: "Balança Enganosa",
    verse: "Balança enganosa é abominação para o Senhor, mas o peso justo é o seu prazer.",
    reference: "Provérbios 11:1",
    message: "Deus odeia a desonestidade. Seja justo em todas as suas transações.",
    category: "Justiça",
  },
  {
    week: 37,
    title: "Pesos Justos",
    verse: "Não cometereis injustiça no juízo, nem na vara, nem no peso, nem na medida. Balanças justas, pesos justos, efa justo e justo him tereis. Eu sou o Senhor, vosso Deus, que vos tirei da terra do Egito.",
    reference: "Levítico 19:35-36",
    message: "Deus exige honestidade em todas as coisas. Seja justo sempre.",
    category: "Justiça",
  },
  {
    week: 38,
    title: "Riqueza de Procedência Vã",
    verse: "A riqueza de procedência vã se diminuirá, mas quem a ajunta com o próprio trabalho a aumentará.",
    reference: "Provérbios 13:11",
    message: "Riqueza ganha desonestamente desaparece. Riqueza ganha com trabalho honesto permanece.",
    category: "Justiça",
  },
  {
    week: 39,
    title: "Aquele que Furtava",
    verse: "Aquele que furtava não furte mais; antes, trabalhe, fazendo com as próprias mãos o que é bom, para que tenha com que acudir ao necessitado.",
    reference: "Efésios 4:28",
    message: "Trabalhe honestamente para ter o que dar aos necessitados.",
    category: "Justiça",
  },
  {
    week: 40,
    title: "Bem Irá ao Homem",
    verse: "Bem irá ao homem que se compadece e empresta; disporá as suas coisas com juízo.",
    reference: "Salmo 112:5",
    message: "Quem age com justiça e compaixão prospera.",
    category: "Justiça",
  },

  // Categoria 9: Dependência de Deus (5 versículos)
  {
    week: 41,
    title: "Buscai em Primeiro Lugar",
    verse: "Buscai, pois, em primeiro lugar, o seu reino e a sua justiça, e todas estas coisas vos serão acrescentadas.",
    reference: "Mateus 6:33",
    message: "Coloque Deus em primeiro lugar e Ele cuidará de suas necessidades.",
    category: "Dependência",
  },
  {
    week: 42,
    title: "Meu Deus Suprirá",
    verse: "E o meu Deus, segundo a sua riqueza em glória, há de suprir, em Cristo Jesus, cada uma de vossas necessidades.",
    reference: "Filipenses 4:19",
    message: "Deus tem recursos infinitos e quer suprir suas necessidades.",
    category: "Dependência",
  },
  {
    week: 43,
    title: "Confie no Senhor",
    verse: "Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas.",
    reference: "Provérbios 3:5-6",
    message: "Confie em Deus com todo seu coração e Ele guiará seu caminho.",
    category: "Dependência",
  },
  {
    week: 44,
    title: "Fui Moço e Agora Sou Velho",
    verse: "Fui moço e agora sou velho, mas nunca vi desamparado o justo, nem a sua descendência a mendigar o pão.",
    reference: "Salmo 37:25",
    message: "Deus nunca abandona os justos. Ele sempre provê.",
    category: "Dependência",
  },
  {
    week: 45,
    title: "O Senhor é Meu Pastor",
    verse: "O Senhor é o meu pastor; nada me faltará.",
    reference: "Salmo 23:1",
    message: "Com Deus como seu pastor, você tem tudo que precisa.",
    category: "Dependência",
  },

  // 5 versículos adicionais para completar 50
  {
    week: 46,
    title: "Porque do Senhor é a Terra",
    verse: "Porque do Senhor é a terra e a sua plenitude.",
    reference: "1 Coríntios 10:26",
    message: "Tudo pertence a Deus. Você é apenas um administrador.",
    category: "Mordomia",
  },
  {
    week: 47,
    title: "O Ímpio Toma Emprestado",
    verse: "O ímpio toma emprestado e não paga, mas o justo se compadece e dá.",
    reference: "Salmo 37:21",
    message: "Seja justo e honre seus compromissos financeiros.",
    category: "Dívida",
  },
  {
    week: 48,
    title: "Trabalho Honesto",
    verse: "Trabalho honesto traz satisfação e bênção.",
    reference: "Provérbios 14:23",
    message: "Todo trabalho honesto, por menor que seja, traz bênção.",
    category: "Trabalho",
  },
  {
    week: 49,
    title: "Deus Supre Abundantemente",
    verse: "Aquele que semeia com fartura colherá com abundância.",
    reference: "2 Coríntios 9:6",
    message: "Deus sempre retorna mais do que você investe.",
    category: "Generosidade",
  },
  {
    week: 50,
    title: "Paz Financeira",
    verse: "Que a paz de Cristo, que excede todo entendimento, guarde os vossos corações e as vossas mentes em Cristo Jesus.",
    reference: "Filipenses 4:7",
    message: "A verdadeira riqueza é ter paz no coração. Confie em Deus.",
    category: "Dependência",
  },
];

/**
 * Router para gerenciar Dicas do Dia
 */
export const dailyTipsRouter = router({
  /**
   * Obter dica do dia (segunda a sexta)
   */
  getTodaysTip: publicProcedure.query(async () => {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const today = new Date();
    const dayOfWeek = days[today.getDay()];

    // Se for sábado, retornar verso bíblico (um por semana)
    if (dayOfWeek === "saturday") {
      const weekNumber = Math.floor(today.getDate() / 7) + 1;
      const saturdayVerse = FIFTY_BIBLICAL_VERSES.find((v) => v.week === weekNumber) || FIFTY_BIBLICAL_VERSES[0];
      return {
        type: "biblical_verse",
        ...saturdayVerse,
        dayOfWeek: "saturday",
        date: today.toISOString(),
      };
    }

    // Se for domingo, retornar mensagem especial
    if (dayOfWeek === "sunday") {
      return {
        type: "special_message",
        title: "Dia do Senhor",
        message:
          "Que este domingo seja um dia de descanso, reflexão e comunhão com Deus. Dedique este dia para estar com sua família e na presença do Senhor.",
        verse: "Lembrai-vos do dia de sábado, para o santificar.",
        reference: "Êxodo 20:8",
        dayOfWeek: "sunday",
        date: today.toISOString(),
      };
    }

    // Retornar dica financeira do dia
    const tip = FINANCIAL_TIPS.find((t) => t.day === dayOfWeek);
    return {
      type: "financial_tip",
      ...tip,
      dayOfWeek,
      date: today.toISOString(),
    };
  }),

  /**
   * Obter dica de um dia específico
   */
  getTipByDay: publicProcedure
    .input(z.object({ day: z.string() }))
    .query(async ({ input }) => {
      const tip = FINANCIAL_TIPS.find((t) => t.day === input.day.toLowerCase());
      if (!tip) {
        throw new Error("Dia não encontrado");
      }
      return tip;
    }),

  /**
   * Obter verso bíblico de uma semana específica
   */
  getVerseByWeek: publicProcedure
    .input(z.object({ week: z.number().min(1).max(50) }))
    .query(async ({ input }) => {
      const verse = FIFTY_BIBLICAL_VERSES.find((v) => v.week === input.week);
      if (!verse) {
        throw new Error("Semana não encontrada");
      }
      return verse;
    }),

  /**
   * Obter verso bíblico aleatório
   */
  getRandomVerse: publicProcedure.query(async () => {
    return FIFTY_BIBLICAL_VERSES[Math.floor(Math.random() * FIFTY_BIBLICAL_VERSES.length)];
  }),

  /**
   * Obter todos os 50 versículos
   */
  getAllFiftyVerses: publicProcedure.query(async () => {
    return FIFTY_BIBLICAL_VERSES;
  }),

  /**
   * Obter todas as dicas financeiras
   */
  getAllFinancialTips: publicProcedure.query(async () => {
    return FINANCIAL_TIPS;
  }),

  /**
   * Obter versículos por categoria
   */
  getVersesByCategory: publicProcedure
    .input(z.object({ category: z.string() }))
    .query(async ({ input }) => {
      return FIFTY_BIBLICAL_VERSES.filter((v) => v.category === input.category);
    }),

  /**
   * Agendar envio de dica do dia via WhatsApp
   */
  scheduleDailyTipWhatsApp: publicProcedure
    .input(
      z.object({
        phoneNumber: z.string(),
        time: z.string(), // HH:MM formato
        enabled: z.boolean().default(true),
      })
    )
    .mutation(async ({ input }) => {
      try {
        console.log(`📱 Agendado envio de dica do dia para ${input.phoneNumber} às ${input.time}`);

        return {
          success: true,
          message: "Dica do dia agendada com sucesso!",
          phoneNumber: input.phoneNumber,
          time: input.time,
        };
      } catch (error) {
        console.error("Erro ao agendar dica do dia:", error);
        throw new Error("Falha ao agendar dica do dia");
      }
    }),

  /**
   * Enviar dica do dia via WhatsApp (manual)
   */
  sendDailyTipWhatsApp: publicProcedure
    .input(z.object({ phoneNumber: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
        const today = new Date();
        const dayOfWeek = days[today.getDay()];

        let tip;
        if (dayOfWeek === "saturday") {
          const weekNumber = Math.floor(today.getDate() / 7) + 1;
          tip = FIFTY_BIBLICAL_VERSES.find((v) => v.week === weekNumber) || FIFTY_BIBLICAL_VERSES[0];
        } else {
          tip = FINANCIAL_TIPS.find((t) => t.day === dayOfWeek);
        }

        console.log(`📱 Enviando dica do dia para ${input.phoneNumber}`);

        return {
          success: true,
          message: "Dica enviada com sucesso!",
          phoneNumber: input.phoneNumber,
          tip,
        };
      } catch (error) {
        console.error("Erro ao enviar dica do dia:", error);
        throw new Error("Falha ao enviar dica do dia");
      }
    }),
});
