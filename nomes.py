"""Nomes curtos dos produtos (posição SH4) e dos países. O nome oficial continua no painel, na dica da tabela."""

# Códigos que a nomenclatura trocou em 2017/2022: a série antiga é somada à nova.
JUNTAR = {'8803': '8807', '6908': '6907'}

CURTO = dict(x.split('=') for x in '''
0102=Bovinos vivos|0201=Carne bovina fresca|0202=Carne bovina congelada|0203=Carne suína|0206=Miúdos de carne|0207=Carne de frango
0210=Carnes salgadas|0302=Peixe fresco|0303=Peixe congelado|0304=Filé de peixe|0305=Peixe salgado|0306=Crustáceos|0407=Ovos|0409=Mel
0504=Tripas|0511=Outros de origem animal|0713=Feijão e leguminosas|0714=Mandioca e raízes|0801=Castanhas|0803=Banana|0804=Manga e abacate|0805=Frutas cítricas|0806=Uva
0807=Melão, melancia e mamão|0810=Outras frutas|0811=Frutas congeladas|0813=Frutas secas|0901=Café|0904=Pimenta|0910=Gengibre e especiarias|1001=Trigo|1005=Milho|1006=Arroz
1007=Sorgo|1208=Farinha de oleaginosas|2525=Mica|2611=Minério de tungstênio|2716=Energia elétrica|3917=Tubos de plástico|8443=Impressoras
1101=Farinha de trigo|1102=Farinha de cereais|1104=Grãos trabalhados|1106=Farinha de leguminosas|1108=Amidos e féculas|1201=Soja|1202=Amendoim|1207=Gergelim e sementes|1209=Sementes|1302=Extratos vegetais
1507=Óleo de soja|1508=Óleo de amendoim|1511=Óleo de palma|1513=Óleo de coco e dendê|1515=Óleos vegetais|1517=Margarina|1518=Óleos modificados|1520=Glicerina|1521=Cera vegetal|1502=Sebo bovino
1601=Embutidos|1602=Carnes preparadas|1604=Conservas de peixe|1701=Açúcar|1702=Outros açúcares|1703=Melaço|1704=Balas e doces|1801=Cacau em grão|1803=Pasta de cacau|1804=Manteiga de cacau|1805=Cacau em pó|1806=Chocolate
1901=Massas e misturas|1905=Biscoitos e pães|2008=Frutas em conserva|2009=Suco de frutas|2101=Café solúvel|2105=Sorvete|2106=Preparações alimentícias|2201=Água mineral
2202=Bebidas sem álcool|2203=Cerveja|2207=Etanol|2208=Cachaça e destilados|2301=Farinha de carne e peixe|2302=Farelo de cereais|2303=Resíduos de milho|2304=Farelo de soja|2306=Outros farelos|2309=Ração animal|2401=Tabaco|2402=Cigarros|2403=Tabaco processado
2501=Sal|2506=Quartzo|2507=Caulim|2516=Granito bruto|2519=Magnesita|2523=Cimento|2530=Outros minerais|2601=Minério de ferro|2602=Minério de manganês|2603=Minério de cobre
2604=Minério de níquel|2606=Bauxita|2608=Minério de zinco|2609=Minério de estanho|2610=Minério de cromo|2614=Minério de titânio|2615=Minério de nióbio e zircônio|2616=Minério de metais preciosos|2620=Cinzas e resíduos metálicos
2701=Carvão mineral|2709=Petróleo bruto|2710=Combustíveis|2711=Gás de petróleo|2713=Coque de petróleo|2804=Silício|2815=Soda cáustica|2818=Alumina|2825=Óxidos e hidróxidos|2843=Compostos de metais preciosos
2836=Carbonatos (lítio e outros)|2844=Elementos radioativos|2901=Hidrocarbonetos acíclicos|2902=Benzeno e aromáticos|2903=Hidrocarbonetos clorados|2905=Álcoois industriais|2909=Éteres|2917=Ácidos policarboxílicos|2922=Aminoácidos|2932=Compostos heterocíclicos|2933=Compostos nitrogenados|2939=Alcaloides
3002=Vacinas e sangue|3004=Medicamentos|3102=Fertilizante nitrogenado|3105=Fertilizante composto|3301=Óleos essenciais|3302=Essências para bebidas|3304=Cosméticos|3305=Produtos para cabelo|3401=Sabão|3402=Detergentes|3503=Gelatina|3504=Proteínas|3808=Defensivos agrícolas|3816=Cimento refratário|3824=Produtos químicos diversos
3901=Polietileno|3902=Polipropileno|3904=PVC|3907=PET e poliésteres|3916=Perfis de plástico|3920=Filmes plásticos|3921=Chapas plásticas|3923=Embalagens plásticas|3924=Utensílios de plástico|3926=Outros de plástico|4011=Pneus
4101=Couro bruto|4104=Couro curtido|4105=Pele de ovino curtida|4106=Outras peles curtidas|4107=Couro acabado|4112=Couro de ovino acabado|4113=Outros couros acabados|4401=Cavaco de madeira|4403=Madeira em tora|4407=Madeira serrada|4408=Folhas de madeira
4409=Pisos e molduras|4411=Painel MDF|4410=Painel aglomerado|4412=Compensado|4417=Cabos de madeira|4418=Portas e esquadrias|4421=Outros de madeira|4702=Celulose solúvel|4703=Celulose|4802=Papel de imprimir|4804=Papel kraft|4810=Papel revestido|4811=Papel e cartão tratado
5201=Algodão|5205=Fio de algodão|5208=Tecido leve de algodão|5209=Tecido de algodão|5305=Fibra de sisal|5308=Fios vegetais|5603=Não tecidos|5607=Cordas e cabos|6104=Roupa feminina|6112=Moda praia|6302=Cama, mesa e banho|6304=Artigos de decoração têxtil
6402=Calçado de plástico|6403=Calçado de couro|6404=Calçado de tecido|6802=Rochas trabalhadas|6804=Rebolos e abrasivos|6907=Revestimento cerâmico|6910=Louça sanitária|7102=Diamante|7103=Pedras preciosas|7108=Ouro|7112=Sucata de metais preciosos|7113=Joias|7117=Bijuteria
7201=Ferro-gusa|7202=Ferroligas|7203=Ferro reduzido|7204=Sucata de aço|7207=Aço semiacabado|7208=Aço laminado a quente|7209=Aço laminado a frio|7210=Aço revestido|7213=Fio-máquina|7214=Barras de aço|7216=Perfis de aço|7219=Aço inoxidável|7224=Semiacabado de aço-liga|7225=Laminado de aço-liga|7304=Tubos de aço sem costura|7305=Tubos de aço com costura
7308=Estruturas metálicas|7309=Tanques de aço|7310=Latas e tambores|7311=Cilindros de gás|7320=Molas|7326=Outros de aço|7402=Cobre não refinado|7403=Cobre refinado|7404=Sucata de cobre|7408=Fio de cobre|7501=Mate de níquel|7502=Níquel bruto
7601=Alumínio bruto|7602=Sucata de alumínio|7606=Chapas de alumínio|7607=Folha de alumínio|7612=Latas de alumínio|7616=Outros de alumínio|7901=Zinco bruto|8001=Estanho bruto|8103=Tântalo|8112=Metais raros|8205=Ferramentas manuais|8207=Ferramentas de máquina|8212=Lâminas de barbear|8302=Ferragens|8309=Tampas metálicas
8407=Motores a gasolina|8408=Motores a diesel|8409=Peças de motor|8411=Turbinas|8412=Outros motores|8413=Bombas|8414=Compressores|8419=Trocadores de calor|8421=Filtros e centrífugas|8426=Guindastes|8427=Empilhadeiras|8429=Máquinas de terraplenagem|8430=Máquinas de perfuração|8431=Peças de máquinas pesadas|8433=Colheitadeiras|8437=Máquinas para grãos|8446=Teares
8470=Maquininhas e calculadoras|8471=Computadores|8472=Máquinas de escritório|8473=Peças de computador|8474=Máquinas para minério|8479=Outras máquinas|8480=Moldes|8481=Válvulas|8483=Eixos e engrenagens|8501=Motores elétricos|8502=Geradores|8503=Peças de motor elétrico|8504=Transformadores|8507=Baterias|8516=Aquecedores elétricos
8517=Telefones e redes|8523=Mídias e cartões|8525=Câmeras e transmissores|8527=Rádios|8528=Televisores|8529=Peças de TV e rádio|8536=Disjuntores e conectores|8539=Lâmpadas|8541=Semicondutores|8542=Circuitos integrados|8543=Aparelhos elétricos|8544=Fios e cabos elétricos|8607=Peças ferroviárias
8701=Tratores|8703=Automóveis|8704=Caminhões e picapes|8705=Veículos especiais|8708=Autopeças|8711=Motocicletas|8714=Peças de moto|8716=Reboques|8802=Aviões|8805=Simuladores de voo|8807=Peças de avião|8901=Navios|8903=Barcos de lazer|8905=Plataformas e dragas|8906=Outras embarcações
9018=Instrumentos médicos|9030=Instrumentos de medição elétrica|9031=Aparelhos de medição|9032=Aparelhos de controle|9401=Assentos|9403=Móveis|9404=Colchões|9608=Canetas|9613=Isqueiros|9701=Quadros e pinturas|9998=Combustível para navios e aviões
'''.strip().replace('\n', '|').split('|'))

PAIS = {'Países Baixos (Holanda)': 'Países Baixos', 'Taiwan (Formosa)': 'Taiwan', 'Marshall, Ilhas': 'Ilhas Marshall',
        'Virgens, Ilhas (Americanas)': 'Ilhas Virgens (EUA)', 'Provisão de Navios e Aeronaves': 'Navios e aviões em trânsito',
        'Emirados Árabes Unidos': 'Emirados Árabes'}
