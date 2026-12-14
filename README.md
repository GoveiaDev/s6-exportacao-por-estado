# Em 15 dos 27 estados, um único produto é pelo menos um terço da exportação

**De janeiro a novembro de 2026, o Brasil exportou US$ 356,7 bilhões, 12,3% a mais que no
mesmo período de 2025. Em 15 dos 27 estados, um único produto respondeu por um terço ou mais
do valor; em 5, por mais da metade. No Piauí, a soja é 87%; no Rio de Janeiro, o petróleo
bruto é 83%; em São Paulo, o produto nº 1 (açúcar) é 9%.**

**[→ Abrir o painel](https://goveiadev.github.io/s6-exportacao-por-estado/painel/)**.
Um mapa 3D do Brasil com o contorno real dos estados (malha do IBGE): o relevo é o valor
exportado, a cor é o setor do produto nº 1 e as torres são os cinco maiores produtos. Escolha
estado, produto e período, ou clique no mapa, na lista e na tabela.

![Capa do projeto](capa.png)

## A pergunta

**Do que vive a exportação de cada estado, e quanto ela depende de um produto só?** Quem vende
equipamento, insumo ou serviço para quem exporta precisa saber o que puxa cada região. Num
estado de um produto só, o preço desse produto mexe com a conta do estado inteiro.

## Os dados

- **[Comex Stat, MDIC](https://comexstat.mdic.gov.br/)**, pela
  [API pública](https://api-comexstat.mdic.gov.br/docs): exportação mensal em valor FOB (US$),
  de janeiro de 2015 ao último mês publicado, em três cortes: total do país; estado × país de
  destino; estado × produto.
- **Produto** é a posição de 4 dígitos da nomenclatura internacional (SH4). Os nomes curtos do
  painel são meus; o oficial aparece ao passar o mouse na tabela.
- São 1,03 milhão de linhas de produto e 322 mil de país de destino.

## O que eu fiz

1. **Conferi a base:** a soma dos produtos bate com o total oficial do país em cada um dos 143
   meses, com diferença máxima de US$ 4,8 mil por mês. Um teste repete a conferência do total a cada atualização.
2. **Janela igual:** janeiro a novembro de 2026 contra janeiro a novembro de 2025.
3. **Peso do produto nº 1:** valor do maior produto ÷ exportação total do estado.
4. **Setores:** agrupei os capítulos da nomenclatura em seis setores, para colorir o mapa.
5. **O painel:** React 19, TypeScript e Three.js (pasta `app/`), compilado com Vite para
   `painel/`. Tela única no computador, sem rolagem.

| Estado (jan–nov 2026) | US$ bi | Contra 2025 | Produto nº 1 | Peso |
|---|---|---|---|---|
| São Paulo | 69,8 | +6,8% | Açúcar | 9% |
| Rio de Janeiro | 61,4 | +38,1% | Petróleo bruto | 83% |
| Minas Gerais | 40,1 | −3,9% | Minério de ferro | 23% |
| Mato Grosso | 32,0 | +16,0% | Soja | 43% |
| Pará | 23,4 | +6,7% | Minério de ferro | 40% |

## O que isso significa

**O crescimento do ano tem um dono.** O petróleo bruto passou de US$ 40,8 bi para US$ 59,6 bi e
equivale a 48% do aumento da exportação do país. Sem olhar o produto, os 12,3% parecem um
avanço espalhado.

**A soja lidera em 10 estados; a China é o maior destino de 16.** São duas dependências
diferentes que se somam nos mesmos lugares.

**Pará e Minas Gerais quase empatam em minério de ferro** (US$ 9,4 bi cada), mas ele é 40% da
exportação do Pará e 23% da de Minas. O mesmo preço pesa diferente em cada um.

## Limitações

- **Valor, não volume.** Dólares correntes, sem descontar inflação: uma alta pode ser preço, e
  não mais carga embarcada. Este painel não separa os dois.
- **Exportação não é a economia do estado.** O que é vendido dentro do Brasil não aparece.
- **O corte SH4 muda a resposta.** Carne bovina fresca e congelada são códigos separados; somadas, a
  dependência de carne em estados como Rondônia seria maior.
- **1,6% do valor não tem estado.** A base não o atribui a nenhum dos 27; ele entra no total do
  Brasil e fica fora do mapa.
- **Destinos são de todos os produtos**, mesmo com um produto escolhido no filtro.
- **Relevo e torres em escala de raiz quadrada**, para os estados menores aparecerem. Compare
  valores pela lista, não pela altura.
- **Revisões.** O MDIC revisa meses passados; por isso a atualização baixa a série inteira.

## Atualização

Toda segunda-feira, um GitHub Actions (`.github/workflows/atualizar.yml`) pergunta ao Comex Stat
qual é o último mês, baixa a série de novo, gera `painel/dados.json`, confere as somas contra o
total oficial (`tests/`) e publica só se algo mudou e a conferência passou.

## Como rodar

```bash
python -m venv .venv
.venv/Scripts/pip install -r requirements.txt matplotlib jupyter
.venv/Scripts/python baixar_dados.py dados      # cerca de 25 minutos
.venv/Scripts/python exportar.py
.venv/Scripts/python -m unittest discover -s tests -v
.venv/Scripts/jupyter nbconvert --to notebook --execute --inplace analise.ipynb
.venv/Scripts/python capa.py
cd app && npm install && npm run build          # recompila o painel em ../painel
```

O painel compilado é estático: rode `python -m http.server` na pasta e abra `painel/`.

---
Ramon Goveia · [linkedin.com/in/ramon-goveia-92266443](https://www.linkedin.com/in/ramon-goveia-92266443) · projeto S6 · dados aplicados ao mercado da indústria pesada
