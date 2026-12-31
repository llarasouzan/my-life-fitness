// My Life Fitness: conteúdo (exercícios, programas, alimentos, refeições)
const rows = t => t.trim().split('\n').map(l => l.split('|').map(x => x.trim()));

// id | nome | grupo | equipamento | como fazer
const EX = Object.fromEntries(rows(`
flexao|Flexão de braço|Peito|Peso do corpo|Mãos um pouco além dos ombros, corpo reto da cabeça aos calcanhares. Desça até o peito quase tocar o chão. Se pesar, apoie os joelhos.
flexinc|Flexão inclinada|Peito|Peso do corpo|Mãos em um banco ou mesa firme. Quanto mais alto o apoio, mais fácil. Mantenha o abdômen contraído.
supino|Supino reto com barra|Peito|Barra|Escápulas juntas e pés firmes. Desça a barra até o meio do peito e empurre. Peça ajuda ou use travas quando a carga for alta.
suphal|Supino com halteres|Peito|Halteres|Desça os halteres ao lado do peito com cotovelos a uns 45 graus do tronco e suba sem bater um no outro.
supincl|Supino inclinado com halteres|Peito|Halteres|Banco entre 30 e 45 graus. Trabalha mais a parte de cima do peito. Desça com controle.
crucifixo|Crucifixo na máquina|Peito|Máquina|Cotovelos levemente dobrados o tempo todo. Junte os braços à frente e volte devagar.
crossover|Crossover na polia|Peito|Máquina|Um pé à frente, tronco levemente inclinado. Traga as mãos para a frente do quadril e segure um segundo.
puxada|Puxada frontal|Costas|Máquina|Puxe a barra até a parte alta do peito levando os cotovelos para baixo. Não balance o tronco.
remcurv|Remada curvada|Costas|Barra|Quadril para trás, coluna neutra. Puxe a barra em direção ao umbigo e desça devagar.
remhal|Remada unilateral com halter|Costas|Halteres|Apoie mão e joelho no banco. Puxe o halter em direção ao quadril sem girar o tronco.
rembaixa|Remada baixa|Costas|Máquina|Peito aberto, puxe até o abdômen juntando as escápulas. Estenda os braços sem arredondar as costas.
remelast|Remada com elástico|Costas|Elástico|Prenda o elástico em um ponto firme na altura do peito. Puxe juntando as escápulas.
barrafixa|Barra fixa|Costas|Peso do corpo|Comece com as escápulas para baixo e suba até o queixo passar da barra. Use elástico ou máquina para ajudar.
superman|Super-homem|Costas|Peso do corpo|De bruços, eleve braços e pernas um pouco e segure um segundo. Olhe para o chão.
agacha|Agachamento livre|Pernas|Peso do corpo|Pés na largura dos ombros. Sente para trás e para baixo com os joelhos na direção dos pés e calcanhares no chão.
agabarra|Agachamento com barra|Pernas|Barra|Barra apoiada no trapézio, abdômen firme. Desça até onde a coluna continuar neutra. Use as travas de segurança.
goblet|Agachamento goblet|Pernas|Halteres|Segure o halter junto ao peito. Desça entre os joelhos com o tronco alto.
legpress|Leg press 45°|Pernas|Máquina|Pés no meio da plataforma. Desça sem tirar o quadril do banco e não trave os joelhos em cima.
extensora|Cadeira extensora|Pernas|Máquina|Alinhe o joelho com o eixo da máquina. Estenda, segure um segundo e volte devagar.
flexora|Cadeira flexora|Pernas|Máquina|Quadril firme no banco. Puxe os calcanhares para trás e controle a volta.
stiff|Stiff com halteres|Pernas|Halteres|Joelhos levemente dobrados. Leve o quadril para trás com a coluna neutra até sentir alongar atrás da coxa.
terra|Levantamento terra|Pernas|Barra|Barra perto da canela, coluna neutra. Empurre o chão e termine com o quadril estendido. Comece leve para aprender a técnica.
avanco|Avanço alternado|Pernas|Peso do corpo|Dê um passo à frente e desça até os dois joelhos ficarem perto de 90 graus. Volte e troque.
bulgaro|Agachamento búlgaro|Pernas|Halteres|Pé de trás apoiado no banco. Desça na vertical com o peso no pé da frente.
panturrilha|Elevação de panturrilha|Pernas|Peso do corpo|Suba na ponta dos pés, segure um segundo e desça até alongar bem.
ponte|Ponte de glúteos|Glúteos|Peso do corpo|Deitado, pés no chão perto do quadril. Suba o quadril contraindo os glúteos sem arquear a lombar.
hipthrust|Elevação pélvica com barra|Glúteos|Barra|Costas apoiadas no banco, barra com proteção sobre o quadril. Suba até o tronco ficar reto e segure um segundo.
abdutora|Cadeira abdutora|Glúteos|Máquina|Abra as pernas com controle, segure e volte devagar sem bater os pesos.
coice|Coice na polia|Glúteos|Máquina|Tronco firme. Leve a perna para trás até contrair o glúteo, sem arquear as costas.
quatroap|Coice em quatro apoios|Glúteos|Peso do corpo|Joelho dobrado, empurre o pé em direção ao teto. Quadril parado.
desenv|Desenvolvimento com halteres|Ombros|Halteres|Empurre os halteres para cima a partir da altura das orelhas. Costelas para baixo.
lateral|Elevação lateral|Ombros|Halteres|Eleve os braços até a linha dos ombros com cotovelos levemente dobrados. Sem impulso.
facepull|Face pull|Ombros|Máquina|Puxe a corda em direção ao rosto abrindo os cotovelos. Ótimo para a postura.
pike|Flexão pike|Ombros|Peso do corpo|Quadril alto, corpo em V invertido. Desça a cabeça em direção ao chão e empurre.
rosca|Rosca direta|Braços|Halteres|Cotovelos parados ao lado do corpo. Suba sem balançar e desça em 2 a 3 segundos.
martelo|Rosca martelo|Braços|Halteres|Igual à rosca direta, com as palmas viradas uma para a outra.
triccorda|Tríceps na corda|Braços|Máquina|Cotovelos junto ao corpo. Estenda e abra a corda no final.
trictesta|Tríceps francês|Braços|Halteres|Halter acima da cabeça, cotovelos apontando para a frente. Desça atrás da cabeça e estenda.
mergulho|Mergulho no banco|Braços|Peso do corpo|Mãos na borda de um banco firme. Desça até uns 90 graus de cotovelo. Pare se incomodar o ombro.
prancha|Prancha|Core|Peso do corpo|Antebraços no chão, corpo em linha reta. Contraia abdômen e glúteos e respire normalmente.
pranchalat|Prancha lateral|Core|Peso do corpo|Apoie um antebraço e eleve o quadril em linha reta. Troque de lado.
abdominal|Abdominal curto|Core|Peso do corpo|Tire só as escápulas do chão, soltando o ar na subida. Não puxe o pescoço.
infra|Elevação de pernas|Core|Peso do corpo|Lombar colada no chão. Desça as pernas até onde ela não descolar.
inseto|Inseto morto|Core|Peso do corpo|Deitado, estenda braço e perna opostos devagar mantendo a lombar no chão.
escalador|Escalador|Cardio|Peso do corpo|Posição de prancha alta. Traga os joelhos ao peito alternando, com o quadril baixo.
polichinelo|Polichinelo|Cardio|Peso do corpo|Abra pernas e braços juntos em ritmo constante. Para não ter impacto, abra uma perna por vez.
burpee|Burpee|Cardio|Peso do corpo|Agache, vá para a prancha, volte e suba. Troque o salto por um passo para reduzir o impacto.
caminhada|Caminhada rápida|Cardio|Livre|Ritmo em que ainda dá para conversar, mas não para cantar.
corrida|Corrida leve|Cardio|Livre|Passos curtos e ritmo confortável. Se faltar fôlego para falar, desacelere.
bike|Bicicleta|Cardio|Máquina|Banco na altura do quadril. Mantenha cadência constante.
`).map(([id, n, g, e, h]) => [id, { id, n, g, e, h }]));

// treinos: ex:séries x repetições:descanso
const W = (n, s) => ({ n, items: s.split(',').map(x => { const [ex, sr, rest] = x.trim().split(':'), i = sr.indexOf('x'); return { ex, sets: +sr.slice(0, i), reps: sr.slice(i + 1), rest: +rest } }) });
const PROG = [
  { id: 'casa', n: 'Em casa sem equipamento', lv: 'Iniciante', pl: 'Casa', d: 'Corpo inteiro só com o peso do corpo. Bom para começar ou voltar.', wd: [1, 3, 5], w: [
    W('Corpo inteiro A', 'agacha:3x12:60,flexinc:3x8-12:60,ponte:3x15:45,superman:3x12:45,prancha:3x30s:45,polichinelo:3x40s:30'),
    W('Corpo inteiro B', 'avanco:3x10 cada:60,pike:3x6-10:60,quatroap:3x15 cada:45,mergulho:3x8-12:60,inseto:3x10 cada:45,escalador:3x30s:30'),
    W('Corpo inteiro C', 'agacha:4x15:60,flexao:3x6-12:60,ponte:4x15:45,pranchalat:3x20s cada:45,panturrilha:3x20:30,burpee:3x8:60')] },
  { id: 'halteres', n: 'Em casa com halteres', lv: 'Todos os níveis', pl: 'Halteres', d: 'Três treinos de corpo inteiro com um par de halteres.', wd: [1, 3, 5], w: [
    W('Halteres A', 'goblet:4x10:75,suphal:3x10:75,remhal:3x10 cada:60,lateral:3x12:45,rosca:3x12:45,prancha:3x40s:45'),
    W('Halteres B', 'stiff:4x10:75,desenv:3x10:75,avanco:3x10 cada:60,remhal:3x12 cada:60,trictesta:3x12:45,infra:3x12:45'),
    W('Halteres C', 'bulgaro:3x8 cada:90,flexao:3x10:60,ponte:3x15:45,martelo:3x12:45,lateral:3x15:45,pranchalat:3x30s cada:45')] },
  { id: 'full', n: 'Academia corpo inteiro', lv: 'Iniciante', pl: 'Academia', d: 'Máquinas e halteres, três vezes por semana. Cada músculo trabalha em todos os treinos.', wd: [1, 3, 5], w: [
    W('Academia A', 'legpress:3x12:90,suphal:3x10:75,puxada:3x12:75,flexora:3x12:60,lateral:3x12:45,prancha:3x30s:45'),
    W('Academia B', 'goblet:3x10:90,rembaixa:3x12:75,desenv:3x10:75,abdutora:3x15:60,triccorda:3x12:45,abdominal:3x15:45'),
    W('Academia C', 'stiff:3x10:90,extensora:3x12:60,crucifixo:3x12:60,puxada:3x12:75,rosca:3x12:45,inseto:3x10 cada:45')] },
  { id: 'abc', n: 'ABC clássico', lv: 'Intermediário', pl: 'Academia', d: 'Peito e tríceps, costas e bíceps, pernas e ombros.', wd: [1, 3, 5], w: [
    W('A: peito e tríceps', 'supino:4x8-10:90,supincl:3x10:75,crossover:3x12:60,triccorda:3x12:60,trictesta:3x12:60,prancha:3x45s:45'),
    W('B: costas e bíceps', 'puxada:4x8-10:90,remcurv:3x10:90,rembaixa:3x12:75,facepull:3x15:60,rosca:3x10:60,martelo:3x12:60'),
    W('C: pernas e ombros', 'agabarra:4x8-10:120,legpress:3x12:90,flexora:3x12:60,panturrilha:4x15:45,desenv:3x10:75,lateral:3x15:45')] },
  { id: 'supinf', n: 'Superior e inferior', lv: 'Intermediário', pl: 'Academia', d: 'Quatro dias, cada músculo duas vezes por semana.', wd: [1, 2, 4, 5], w: [
    W('Superior 1', 'supino:4x6-8:120,remcurv:4x6-8:120,desenv:3x8-10:90,puxada:3x10:75,rosca:3x10:60,triccorda:3x10:60'),
    W('Inferior 1', 'agabarra:4x6-8:150,stiff:3x8-10:90,legpress:3x12:90,flexora:3x12:60,panturrilha:4x12:45,infra:3x12:45'),
    W('Superior 2', 'supincl:4x10:90,rembaixa:4x10:90,lateral:4x12:45,facepull:3x15:45,martelo:3x12:60,trictesta:3x12:60'),
    W('Inferior 2', 'hipthrust:4x8-10:120,bulgaro:3x10 cada:90,extensora:3x12:60,flexora:3x12:60,panturrilha:4x15:45,prancha:3x45s:45')] },
  { id: 'gluteos', n: 'Ênfase em glúteos e pernas', lv: 'Intermediário', pl: 'Academia', d: 'Três dias de inferiores com focos diferentes e um de superiores.', wd: [1, 2, 4, 5], w: [
    W('Glúteos', 'hipthrust:4x8-10:120,bulgaro:3x10 cada:90,coice:3x12 cada:60,abdutora:4x15:60,prancha:3x40s:45'),
    W('Superiores', 'puxada:3x10:75,suphal:3x10:75,rembaixa:3x12:75,lateral:3x12:45,triccorda:3x12:45,rosca:3x12:45'),
    W('Quadríceps', 'agabarra:4x8-10:120,legpress:3x12:90,extensora:3x15:60,avanco:3x12 cada:60,panturrilha:4x15:45'),
    W('Posterior e glúteos', 'stiff:4x8-10:120,flexora:4x12:60,hipthrust:3x12:90,abdutora:3x20:45,infra:3x12:45')] },
  { id: 'ppl', n: 'Empurrar, puxar e pernas', lv: 'Avançado', pl: 'Academia', d: 'Cinco dias, volume alto. Para quem já treina com regularidade.', wd: [1, 2, 3, 5, 6], w: [
    W('Empurrar', 'supino:4x6-8:120,desenv:3x8-10:90,supincl:3x10:75,lateral:4x12:45,triccorda:4x12:60'),
    W('Puxar', 'barrafixa:4x6-10:120,remcurv:4x8:120,puxada:3x10:75,facepull:3x15:45,rosca:4x10:60'),
    W('Pernas', 'agabarra:4x6-8:150,stiff:4x8:120,legpress:3x12:90,flexora:3x12:60,panturrilha:5x12:45'),
    W('Superior completo', 'suphal:4x10:90,rembaixa:4x10:90,crossover:3x15:60,remhal:3x10 cada:75,martelo:3x12:60,trictesta:3x12:60'),
    W('Inferior completo', 'terra:4x5:180,hipthrust:3x10:120,extensora:3x15:60,abdutora:3x15:60,prancha:3x60s:45')] },
  { id: 'cardio', n: 'Da caminhada à corrida', lv: 'Iniciante', pl: 'Cardio', d: 'Intervalos leves para ganhar fôlego. Repita a semana até ficar confortável.', wd: [2, 4, 6], w: [
    W('Caminhada contínua', 'caminhada:1x30min:0,panturrilha:2x15:45'),
    W('Intervalos leves', 'caminhada:1x5min:0,corrida:6x1min:120,caminhada:1x5min:0'),
    W('Intervalos longos', 'caminhada:1x5min:0,corrida:4x3min:120,caminhada:1x5min:0,prancha:3x30s:45')] }
];

// id | nome | kcal | prot | carb | gord (por 100 g) | gramas da medida | medida | categoria | marcas
// marcas: m carne/peixe, d leite, e ovo/mel, g glúten, u só unidades inteiras no cardápio
const FOOD = Object.fromEntries(rows(`
arroz|Arroz branco cozido|128|2.5|28.1|0.2|100|4 colheres de sopa|Grãos e massas|
arrozint|Arroz integral cozido|124|2.6|25.8|1|100|4 colheres de sopa|Grãos e massas|
feijao|Feijão carioca cozido|76|4.8|13.6|0.5|100|1 concha|Grãos e massas|
feijaopr|Feijão preto cozido|77|4.5|14|0.5|100|1 concha|Grãos e massas|
lentilha|Lentilha cozida|93|6.3|16.3|0.5|100|1 concha|Grãos e massas|
graobico|Grão-de-bico cozido|164|8.9|27.4|2.6|80|4 colheres de sopa|Grãos e massas|
macarrao|Macarrão cozido|158|5.8|30.9|0.9|120|1 pegador cheio|Grãos e massas|g
quinoa|Quinoa cozida|120|4.4|21.3|1.9|100|4 colheres de sopa|Grãos e massas|
aveia|Aveia em flocos|394|13.9|66.6|8.5|15|1 colher de sopa|Grãos e massas|g
granola|Granola|420|10|66|12|40|1/2 xícara|Grãos e massas|g
tapioca|Goma de tapioca|240|0|60|0|60|3 colheres de sopa|Grãos e massas|
cuscuz|Cuscuz de milho cozido|113|2.2|25.3|0.7|100|1 fatia|Grãos e massas|
farofa|Farofa pronta|406|2.1|80|9|20|1 colher de sopa|Grãos e massas|
batata|Batata inglesa cozida|52|1.2|11.9|0|100|1 unidade média|Grãos e massas|
batdoce|Batata-doce cozida|77|0.6|18.4|0.1|100|3 rodelas|Grãos e massas|
mandioca|Mandioca cozida|125|0.6|30.1|0.3|100|1 pedaço|Grãos e massas|
paofr|Pão francês|300|8|58.6|3.1|50|1 unidade|Padaria|gu
paoint|Pão integral|253|9.4|49.9|3.7|25|1 fatia|Padaria|gu
paoqueijo|Pão de queijo|363|5.1|34.2|24.6|40|1 unidade|Padaria|deu
frango|Peito de frango grelhado|159|32|0|2.5|100|1 filé médio|Proteínas|m
sobrecoxa|Sobrecoxa de frango assada sem pele|233|29|0|12|100|1 unidade|Proteínas|m
patinho|Patinho moído refogado|219|35.9|0|7.3|100|4 colheres de sopa|Proteínas|m
contrafile|Contrafilé grelhado|278|32.4|0|15.5|100|1 bife|Proteínas|m
tilapia|Tilápia grelhada|128|26|0|2.7|100|1 filé|Proteínas|m
salmao|Salmão grelhado|206|22|0|12|100|1 posta|Proteínas|m
atum|Atum em água escorrido|116|26|0|1|120|1 lata|Proteínas|m
sardinha|Sardinha em lata|285|15.9|0|24|84|1 lata escorrida|Proteínas|m
lombo|Lombo de porco assado|210|35.7|0|6.4|100|1 fatia|Proteínas|m
ovo|Ovo cozido|146|13.3|0.6|9.5|50|1 unidade|Proteínas|eu
clara|Clara de ovo|52|10.9|0.7|0.2|33|1 unidade|Proteínas|eu
tofu|Tofu|76|8|2|4.8|100|1 fatia grossa|Proteínas|
soja|Proteína de soja hidratada|115|17|11|0.4|100|1/2 xícara|Proteínas|
whey|Whey protein em pó|390|78|8|6|30|1 dose|Proteínas|d
provegana|Proteína vegetal em pó|380|75|8|6|30|1 dose|Proteínas|
leite|Leite integral|61|3.2|4.7|3.3|200|1 copo|Laticínios e bebidas|d
leitedes|Leite desnatado|35|3.4|4.9|0.2|200|1 copo|Laticínios e bebidas|d
iogurte|Iogurte natural|61|3.5|4.7|3.3|170|1 pote|Laticínios e bebidas|d
iogskyr|Iogurte proteico natural|62|10|4|0.5|160|1 pote|Laticínios e bebidas|d
bebsoja|Bebida de soja sem açúcar|39|3.2|1.6|2|200|1 copo|Laticínios e bebidas|
minas|Queijo minas frescal|264|17.4|3.2|20.2|30|1 fatia|Laticínios e bebidas|d
mussarela|Queijo muçarela|330|22.6|3|25.2|20|1 fatia|Laticínios e bebidas|d
requeijao|Requeijão|257|9.6|2.4|23.4|30|1 colher de sopa|Laticínios e bebidas|d
cafe|Café sem açúcar|2|0.1|0.3|0|100|1 xícara|Laticínios e bebidas|
refri|Refrigerante de cola|42|0|10.6|0|350|1 lata|Laticínios e bebidas|
sucolar|Suco de laranja|45|0.7|10.4|0.2|200|1 copo|Laticínios e bebidas|
cerveja|Cerveja|43|0.5|3.6|0|350|1 lata|Laticínios e bebidas|g
banana|Banana|92|1.3|23.8|0.1|90|1 unidade|Frutas|u
maca|Maçã|56|0.3|15.2|0|130|1 unidade|Frutas|u
mamao|Mamão|43|0.5|10.9|0.1|150|1 fatia|Frutas|
laranja|Laranja|45|1|11.5|0.1|150|1 unidade|Frutas|u
morango|Morango|30|0.9|6.8|0.3|100|8 unidades|Frutas|
manga|Manga|64|0.4|16.7|0.3|140|1 fatia grande|Frutas|
abacate|Abacate|96|1.2|6|8.4|60|2 colheres de sopa|Frutas|
melancia|Melancia|33|0.9|8.1|0|200|1 fatia|Frutas|
uva|Uva|53|0.7|13.6|0.2|100|1 cacho pequeno|Frutas|
acai|Açaí com xarope|110|0.7|21.5|3.7|200|1 tigela pequena|Frutas|
alface|Alface|11|1.3|1.7|0.2|40|4 folhas|Verduras e legumes|
tomate|Tomate|15|1.1|3.1|0.2|80|1 unidade|Verduras e legumes|
brocolis|Brócolis cozido|25|2.1|4.4|0.5|80|4 ramos|Verduras e legumes|
cenoura|Cenoura cozida|30|0.8|6.7|0.2|60|3 colheres de sopa|Verduras e legumes|
couve|Couve refogada|90|1.7|8.7|6.6|40|2 colheres de sopa|Verduras e legumes|
abobrinha|Abobrinha cozida|15|1.1|3|0.2|80|3 colheres de sopa|Verduras e legumes|
abobora|Abóbora cozida|48|1.4|10.8|0.7|100|3 colheres de sopa|Verduras e legumes|
azeite|Azeite de oliva|884|0|0|100|8|1 colher de sopa|Gorduras e extras|
manteiga|Manteiga|726|0.4|0.1|82.4|5|1 colher de chá|Gorduras e extras|d
pastaam|Pasta de amendoim|600|25|20|49|15|1 colher de sopa|Gorduras e extras|
castanha|Castanha-do-pará|643|14.5|15.1|63.5|5|1 unidade|Gorduras e extras|
amendoim|Amendoim torrado|606|22.5|18.7|54|30|1 punhado|Gorduras e extras|
chia|Semente de chia|486|16.5|42|30.7|10|1 colher de sopa|Gorduras e extras|
mel|Mel|309|0|84|0|15|1 colher de sopa|Gorduras e extras|e
chocolate|Chocolate 70%|580|8|40|42|25|1 tira|Gorduras e extras|
pizza|Pizza de muçarela|280|12|33|11|110|1 fatia|Gorduras e extras|dg
hamburguer|Hambúrguer artesanal com pão|260|14|22|13|220|1 unidade|Gorduras e extras|mdg
brigadeiro|Brigadeiro|370|5|60|12|20|1 unidade|Gorduras e extras|d
`).map(([id, n, k, p, c, f, u, ul, cat, fl]) => [id, { id, n, k: +k, p: +p, c: +c, f: +f, u: +u, ul, cat, fl: fl || '' }]));

const SLOTS = [['cafe', 'Café da manhã', .25], ['almoco', 'Almoço', .35], ['lanche', 'Lanche', .15], ['jantar', 'Jantar', .25]];
const M = (s, n, it, how) => ({ s, n, it: it.split(',').map(x => { const [f, g] = x.trim().split(' '); return { f, g: +g } }), how });
const MEALS = [
  M('cafe', 'Pão com ovos e mamão', 'paofr 50,ovo 100,mamao 150,cafe 100', 'Faça os ovos mexidos em fogo baixo, sem óleo, em frigideira antiaderente.'),
  M('cafe', 'Mingau de aveia com banana', 'aveia 45,leite 200,banana 90,chia 10', 'Cozinhe a aveia no leite por 5 minutos e cubra com banana e chia.'),
  M('cafe', 'Tapioca com ovo e queijo', 'tapioca 60,ovo 50,minas 30,laranja 150', 'Espalhe a goma na frigideira quente, vire e recheie com o ovo mexido e o queijo.'),
  M('cafe', 'Iogurte com granola e morango', 'iogskyr 160,granola 40,morango 100,castanha 10', 'Monte em camadas na hora de comer para a granola ficar crocante.'),
  M('cafe', 'Cuscuz com ovos', 'cuscuz 150,ovo 100,mamao 150', 'Hidrate o flocão, cozinhe no vapor por 10 minutos e sirva com os ovos.'),
  M('cafe', 'Vitamina de banana e aveia vegana', 'bebsoja 300,banana 90,aveia 30,pastaam 15,provegana 20', 'Bata tudo no liquidificador com gelo.'),
  M('cafe', 'Tapioca com pasta de amendoim e banana', 'tapioca 60,pastaam 20,banana 90,bebsoja 200', 'Recheie a tapioca quente com a pasta e a banana em rodelas.'),
  M('cafe', 'Cuscuz com tofu mexido', 'cuscuz 150,tofu 120,tomate 80,azeite 5,laranja 150', 'Amasse o tofu e refogue com tomate, cúrcuma e sal.'),
  M('almoco', 'Arroz, feijão e frango grelhado', 'arroz 120,feijao 100,frango 120,alface 40,tomate 80,azeite 5', 'Tempere o frango com limão, alho e sal por 20 minutos antes de grelhar.'),
  M('almoco', 'Carne moída com purê e legumes', 'patinho 110,batata 200,cenoura 60,brocolis 80,azeite 8', 'Amasse a batata com o azeite e um pouco da água do cozimento.'),
  M('almoco', 'Tilápia com arroz integral e abóbora', 'tilapia 140,arrozint 130,abobora 100,feijao 80,alface 40,azeite 8', 'Grelhe a tilápia 3 minutos de cada lado e termine com limão.'),
  M('almoco', 'Macarrão ao molho de carne', 'macarrao 170,patinho 90,tomate 120,abobrinha 80,azeite 5', 'Refogue a carne, junte o tomate picado e cozinhe até encorpar.'),
  M('almoco', 'Lombo com feijão preto e couve', 'lombo 110,arroz 120,feijaopr 100,couve 40,laranja 150', 'Asse o lombo com alho e ervas e sirva com laranja em rodelas.'),
  M('almoco', 'Omelete com arroz e feijão', 'ovo 150,arroz 120,feijao 100,tomate 80,alface 40', 'Bata os ovos com cheiro-verde e cozinhe em fogo baixo com tampa.'),
  M('almoco', 'Strogonoff de grão-de-bico', 'graobico 130,arroz 120,bebsoja 60,tomate 80,brocolis 80,azeite 5', 'Refogue o grão-de-bico com tomate e finalize com a bebida de soja.'),
  M('almoco', 'Bolonhesa de soja com arroz integral', 'soja 150,arrozint 140,feijao 100,tomate 100,cenoura 60,azeite 8', 'Esprema bem a soja hidratada e doure antes de juntar o tomate.'),
  M('almoco', 'Tofu grelhado com quinoa', 'tofu 180,quinoa 150,lentilha 100,brocolis 80,azeite 8', 'Seque o tofu com papel, corte em cubos e doure de todos os lados.'),
  M('lanche', 'Iogurte com banana e aveia', 'iogurte 170,banana 90,aveia 15', 'Amasse a banana e misture com o iogurte e a aveia.'),
  M('lanche', 'Sanduíche de queijo minas', 'paoint 50,minas 40,tomate 80', 'Leve à sanduicheira até dourar.'),
  M('lanche', 'Shake de whey com fruta', 'whey 30,leitedes 200,banana 90', 'Bata com gelo.'),
  M('lanche', 'Maçã com pasta de amendoim', 'maca 130,pastaam 20', 'Corte a maçã em fatias e passe a pasta por cima.'),
  M('lanche', 'Ovos cozidos e fruta', 'ovo 100,laranja 150', 'Cozinhe os ovos por 9 minutos e guarde na geladeira.'),
  M('lanche', 'Shake vegano de morango', 'provegana 30,bebsoja 200,morango 100', 'Bata com gelo até ficar cremoso.'),
  M('lanche', 'Mix de castanhas e fruta', 'amendoim 20,castanha 5,maca 130', 'Separe em potinhos para levar.'),
  M('jantar', 'Frango com batata-doce e brócolis', 'frango 120,batdoce 160,brocolis 80,azeite 8', 'Asse a batata-doce em cubos por 30 minutos a 200 °C.'),
  M('jantar', 'Omelete de legumes com pão integral', 'ovo 150,abobrinha 80,tomate 80,paoint 50', 'Refogue os legumes antes de juntar os ovos batidos.'),
  M('jantar', 'Salada de atum com grão-de-bico', 'atum 120,graobico 80,tomate 80,alface 40,azeite 8', 'Misture tudo com limão e cebola roxa. Vai bem na marmita.'),
  M('jantar', 'Sopa de lentilha com carne', 'lentilha 200,patinho 60,cenoura 60,batata 100', 'Cozinhe tudo junto na pressão por 15 minutos.'),
  M('jantar', 'Salmão com mandioca e salada', 'salmao 110,mandioca 100,alface 40,tomate 80', 'Asse o salmão por 12 a 15 minutos a 200 °C.'),
  M('jantar', 'Wrap de frango na tapioca', 'tapioca 60,frango 90,alface 40,tomate 80,abacate 60', 'Desfie o frango e use o abacate amassado como creme.'),
  M('jantar', 'Bowl vegano de lentilha', 'lentilha 180,arrozint 80,tofu 100,abobora 100,azeite 8', 'Monte com a lentilha e o arroz embaixo e os legumes por cima.'),
  M('jantar', 'Escondidinho de soja', 'soja 150,mandioca 130,tomate 80,couve 40,azeite 5', 'Cubra a soja refogada com purê de mandioca e gratine por 15 minutos.'),
  M('jantar', 'Sopa de legumes com grão-de-bico', 'graobico 130,batata 120,cenoura 60,abobrinha 80,azeite 8', 'Bata metade da sopa para engrossar sem creme de leite.')
];
const DIETS = { tudo: ['Como de tudo', ''], veg: ['Vegetariana', 'm'], vegana: ['Vegana', 'mde'], semlac: ['Sem leite e derivados', 'd'], semglu: ['Sem glúten', 'g'] };

// ---- cálculos puros ----
const r5 = x => Math.max(5, Math.round(x / 5) * 5);
const macro = (f, g) => ({ k: f.k * g / 100, p: f.p * g / 100, c: f.c * g / 100, f: f.f * g / 100 });
const sum = a => a.reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p, c: t.c + x.c, f: t.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });
const dens = m => { const t = sum(m.it.map(i => macro(FOOD[i.f], i.g))); return t.p / t.k };
const mealsFor = (slot, diet) => MEALS.filter(m => m.s === slot && !m.it.some(i => [...DIETS[diet][1]].some(ch => FOOD[i.f].fl.includes(ch)))).sort((a, b) => dens(b) - dens(a));
function scaleMeal(m, kcal) {
  const fixed = i => FOOD[i.f].k < 40 && FOOD[i.f].cat !== 'Laticínios e bebidas' || i.f === 'cafe';
  const kk = i => FOOD[i.f].k * i.g / 100;
  const fx = m.it.filter(fixed).reduce((t, i) => t + kk(i), 0), mv = m.it.filter(i => !fixed(i)).reduce((t, i) => t + kk(i), 0);
  const s = Math.min(2.6, Math.max(.5, (kcal - fx) / mv));
  const it = m.it.map(i => { const f = FOOD[i.f]; return { f: i.f, g: fixed(i) ? i.g : f.fl.includes('u') ? Math.max(1, Math.round(i.g * s / f.u)) * f.u : r5(i.g * s) } });
  return { ...m, it, t: sum(it.map(i => macro(FOOD[i.f], i.g))) };
}
function targets(p, kg) {
  const base = 10 * kg + 6.25 * p.height - 5 * p.age, sexAdj = { f: -161, m: 5, x: -78 }[p.sex];
  const bmr = base + sexAdj, tdee = bmr * +p.activity, bmi = kg / (p.height / 100) ** 2;
  let goal = p.goal, note = '';
  if (p.age < 18) { if (goal === 'perder') goal = 'manter'; note = 'Antes dos 18 anos o app não sugere restrição de calorias. Converse com um pediatra ou nutricionista sobre alimentação.' }
  else if (p.special) { goal = 'manter'; note = 'Na gravidez, na amamentação ou com condição de saúde, estes números são só uma referência geral. Siga a orientação de quem acompanha você.' }
  else if (goal === 'perder' && bmi < 18.5) { goal = 'manter'; note = 'Seu peso já está abaixo da faixa de referência para a altura, então a meta foi ajustada para manter. Vale conversar com um profissional de saúde.' }
  let k = tdee * { perder: .85, manter: 1, ganhar: 1.1 }[goal];
  k = Math.max(k, bmr, 1200);
  if (p.kcal >= 1200 && p.age >= 18 && !p.special) k = +p.kcal;
  k = Math.round(k / 10) * 10;
  const ref = Math.min(kg, 27 * (p.height / 100) ** 2);
  const prot = Math.round(ref * (goal === 'manter' ? 1.5 : 1.8)), fat = Math.round(k * .28 / 9), carb = Math.max(0, Math.round((k - prot * 4 - fat * 9) / 4));
  return { k, p: prot, c: carb, f: fat, bmr: Math.round(bmr), tdee: Math.round(tdee), bmi, goal, note, water: Math.min(3500, Math.round(kg * 35 / 250) * 250) };
}
if (typeof module !== 'undefined') module.exports = { EX, PROG, FOOD, MEALS, SLOTS, DIETS, mealsFor, scaleMeal, targets, sum };
