import { LanguageCode, LevelDefinition } from '../types/game';

export const LEVELS_BY_LANGUAGE: Record<LanguageCode, LevelDefinition[]> = {
  en: [
    // Chapter 1: Cozy Classroom
    { levelNumber: 1, chapterId: 1, letters: ['S', 'M', 'A', 'R', 'T'], words: ['SMART', 'STAR', 'ART', 'MAT', 'RAT'] },
    { levelNumber: 2, chapterId: 1, letters: ['S', 'T', 'U', 'D', 'Y'], words: ['STUDY', 'DUST', 'DUTY', 'STUD'] },
    { levelNumber: 3, chapterId: 1, letters: ['P', 'E', 'N', 'C', 'I', 'L'], words: ['PENCIL', 'PINE', 'LINE', 'NICE', 'ICE', 'PIE'] },
    // Chapter 2: Sunny Courtyard
    { levelNumber: 4, chapterId: 2, letters: ['T', 'E', 'A', 'C', 'H', 'E', 'R'], words: ['TEACHER', 'CHART', 'ARCH', 'CARE', 'RACE', 'EACH', 'TEACH'] },
    { levelNumber: 5, chapterId: 2, letters: ['H', 'O', 'M', 'E', 'W', 'O', 'R', 'K'], words: ['HOMEWORK', 'HOME', 'WORK', 'MORE', 'WORE', 'HERO', 'HER'] },
    { levelNumber: 6, chapterId: 2, letters: ['G', 'A', 'R', 'D', 'E', 'N'], words: ['GARDEN', 'RANGE', 'GRAND', 'ANGER', 'DEAR', 'READ', 'NEAR'] },
    // Chapter 3: Autumn Grove
    { levelNumber: 7, chapterId: 3, letters: ['L', 'I', 'B', 'R', 'A', 'R', 'Y'], words: ['LIBRARY', 'BRIAR', 'RAIL', 'LAIR', 'BAIL', 'BAR', 'BAY'] },
    { levelNumber: 8, chapterId: 3, letters: ['S', 'C', 'I', 'E', 'N', 'C', 'E'], words: ['SCIENCE', 'SCENE', 'SINCE', 'NIECE', 'NICE', 'SEEN', 'ICE'] },
    { levelNumber: 9, chapterId: 3, letters: ['C', 'A', 'M', 'P', 'U', 'S'], words: ['CAMPUS', 'SCAMP', 'CAMP', 'MAPS', 'CAPS', 'SUMP', 'CAP'] },
    // Chapter 4: Alpine Lake
    { levelNumber: 10, chapterId: 4, letters: ['H', 'I', 'S', 'T', 'O', 'R', 'Y'], words: ['HISTORY', 'STORY', 'SHORT', 'SHIRT', 'HOST', 'SORT', 'TOY'] },
    { levelNumber: 11, chapterId: 4, letters: ['C', 'H', 'A', 'P', 'T', 'E', 'R'], words: ['CHAPTER', 'CARPET', 'HEART', 'CHART', 'EARTH', 'TRACE', 'CHAT'] },
    { levelNumber: 12, chapterId: 4, letters: ['J', 'O', 'U', 'R', 'N', 'E', 'Y'], words: ['JOURNEY', 'ENJOY', 'YOUR', 'JUNE', 'YORE', 'ONE', 'RUN'] },
    // Chapter 5: Coastal Twilight
    { levelNumber: 13, chapterId: 5, letters: ['M', 'O', 'R', 'N', 'I', 'N', 'G'], words: ['MORNING', 'MINOR', 'GRIN', 'IRON', 'RING', 'NORM', 'INN'] },
    { levelNumber: 14, chapterId: 5, letters: ['L', 'A', 'N', 'T', 'E', 'R', 'N'], words: ['LANTERN', 'ANTLER', 'LEARN', 'LATER', 'ALERT', 'ALTER', 'RENT', 'NEAR'] },
    { levelNumber: 15, chapterId: 5, letters: ['M', 'O', 'U', 'N', 'T', 'A', 'I', 'N'], words: ['MOUNTAIN', 'AMOUNT', 'NATION', 'MOUNT', 'UNION', 'AUNT', 'MINT', 'MAIN'] },
  ],
  es: [
    // Chapter 1
    { levelNumber: 1, chapterId: 1, letters: ['L', 'I', 'B', 'R', 'O'], words: ['LIBRO', 'BRIO', 'RIO', 'ROL', 'OIR'] },
    { levelNumber: 2, chapterId: 1, letters: ['C', 'L', 'A', 'S', 'E'], words: ['CLASE', 'SAL', 'CAL', 'SEA'] },
    { levelNumber: 3, chapterId: 1, letters: ['P', 'L', 'U', 'M', 'A'], words: ['PLUMA', 'LUPA', 'MULA', 'PUMA', 'MAL'] },
    // Chapter 2
    { levelNumber: 4, chapterId: 2, letters: ['M', 'A', 'E', 'S', 'T', 'R', 'O'], words: ['MAESTRO', 'RESTO', 'MARTE', 'ARTE', 'MESA', 'TRES', 'MAR'] },
    { levelNumber: 5, chapterId: 2, letters: ['E', 'S', 'C', 'U', 'E', 'L', 'A'], words: ['ESCUELA', 'SUELA', 'CLASE', 'CUAL', 'SALE', 'LEE'] },
    { levelNumber: 6, chapterId: 2, letters: ['P', 'I', 'E', 'D', 'R', 'A'], words: ['PIEDRA', 'PADRE', 'PERA', 'AIRE', 'PAR', 'DIA'] },
    // Chapter 3
    { levelNumber: 7, chapterId: 3, letters: ['B', 'O', 'S', 'Q', 'U', 'E', 'S'], words: ['BOSQUES', 'BOSQUE', 'QUESO', 'BESO', 'SUBE', 'USO', 'BUS'] },
    { levelNumber: 8, chapterId: 3, letters: ['C', 'A', 'M', 'I', 'N', 'O', 'S'], words: ['CAMINOS', 'CAMINO', 'CASINO', 'MANOS', 'MINAS', 'MONA', 'SANO'] },
    { levelNumber: 9, chapterId: 3, letters: ['T', 'I', 'E', 'M', 'P', 'O', 'S'], words: ['TIEMPOS', 'TIEMPO', 'PESO', 'TIPO', 'PIES', 'MIOS', 'MES'] },
    // Chapter 4
    { levelNumber: 10, chapterId: 4, letters: ['V', 'E', 'N', 'T', 'A', 'N', 'A'], words: ['VENTANA', 'VENTA', 'ANTE', 'NATA', 'VENA', 'AVE', 'TAN'] },
    { levelNumber: 11, chapterId: 4, letters: ['C', 'I', 'U', 'D', 'A', 'D', 'E', 'S'], words: ['CIUDADES', 'CIUDAD', 'ACUDE', 'CUIDA', 'SEDA', 'DUDA', 'DIA'] },
    { levelNumber: 12, chapterId: 4, letters: ['H', 'I', 'S', 'T', 'O', 'R', 'I', 'A'], words: ['HISTORIA', 'HORA', 'RISA', 'ROTA', 'OTRA', 'TRIO', 'IRA'] },
    // Chapter 5
    { levelNumber: 13, chapterId: 5, letters: ['P', 'A', 'L', 'A', 'B', 'R', 'A', 'S'], words: ['PALABRAS', 'PALABRA', 'ALAS', 'PARA', 'SALA', 'BALA', 'PAR'] },
    { levelNumber: 14, chapterId: 5, letters: ['L', 'I', 'B', 'R', 'E', 'R', 'I', 'A'], words: ['LIBRERIA', 'LIBRE', 'AIRE', 'REAL', 'LEIA', 'BAR', 'RIA'] },
    { levelNumber: 15, chapterId: 5, letters: ['C', 'U', 'A', 'D', 'E', 'R', 'N', 'O'], words: ['CUADERNO', 'CUERDA', 'ACUERDO', 'RUEDA', 'DURO', 'CARO', 'CERO', 'UNO'] },
  ],
  de: [
    // Chapter 1
    { levelNumber: 1, chapterId: 1, letters: ['S', 'T', 'A', 'R', 'K'], words: ['STARK', 'RAST', 'ART', 'RAT', 'AST'] },
    { levelNumber: 2, chapterId: 1, letters: ['H', 'A', 'U', 'S', 'E'], words: ['HAUSE', 'HAUS', 'AUS', 'SAU', 'HAU'] },
    { levelNumber: 3, chapterId: 1, letters: ['S', 'T', 'E', 'I', 'N'], words: ['STEIN', 'EINS', 'SEIN', 'NEST', 'EIS', 'NIE'] },
    // Chapter 2
    { levelNumber: 4, chapterId: 2, letters: ['B', 'R', 'I', 'E', 'F', 'E'], words: ['BRIEFE', 'BRIEF', 'REIF', 'FREI', 'EIER', 'RIEF'] },
    { levelNumber: 5, chapterId: 2, letters: ['G', 'A', 'R', 'T', 'E', 'N'], words: ['GARTEN', 'TRAGEN', 'ARTEN', 'RATEN', 'RANG', 'GERN', 'TAG'] },
    { levelNumber: 6, chapterId: 2, letters: ['F', 'E', 'N', 'S', 'T', 'E', 'R'], words: ['FENSTER', 'ERNST', 'STERN', 'REST', 'FERN', 'NEST', 'TEE'] },
    // Chapter 3
    { levelNumber: 7, chapterId: 3, letters: ['H', 'E', 'R', 'B', 'S', 'T'], words: ['HERBST', 'ERST', 'REST', 'HERB', 'SEHR', 'REH', 'HER'] },
    { levelNumber: 8, chapterId: 3, letters: ['M', 'O', 'R', 'G', 'E', 'N'], words: ['MORGEN', 'NORM', 'GERN', 'OMEN', 'ROM', 'EGO'] },
    { levelNumber: 9, chapterId: 3, letters: ['W', 'A', 'N', 'D', 'E', 'R', 'N'], words: ['WANDERN', 'ANDERN', 'RAND', 'WAND', 'DANN', 'WAR'] },
    // Chapter 4
    { levelNumber: 10, chapterId: 4, letters: ['F', 'R', 'E', 'U', 'N', 'D', 'E'], words: ['FREUNDE', 'FREUND', 'RUNDE', 'ERDE', 'REDE', 'RUF', 'UND'] },
    { levelNumber: 11, chapterId: 4, letters: ['S', 'P', 'R', 'A', 'C', 'H', 'E'], words: ['SPRACHE', 'ARCHE', 'SACHE', 'RACHE', 'RASCH', 'SPARE', 'HASE'] },
    { levelNumber: 12, chapterId: 4, letters: ['B', 'I', 'L', 'D', 'U', 'N', 'G'], words: ['BILDUNG', 'BILD', 'DING', 'LIND', 'BUND', 'UND', 'UNI'] },
    // Chapter 5
    { levelNumber: 13, chapterId: 5, letters: ['Z', 'E', 'I', 'T', 'U', 'N', 'G'], words: ['ZEITUNG', 'ZEIT', 'ZEUG', 'GUTE', 'NETZ', 'ZUG', 'EIN'] },
    { levelNumber: 14, chapterId: 5, letters: ['B', 'E', 'R', 'G', 'W', 'E', 'L', 'T'], words: ['BERGWELT', 'WELT', 'BERG', 'WERT', 'LEBT', 'REGE', 'WEG'] },
    { levelNumber: 15, chapterId: 5, letters: ['B', 'E', 'R', 'G', 'L', 'A', 'N', 'D'], words: ['BERGLAND', 'LAND', 'BAND', 'RAND', 'BERG', 'LAGE', 'GABE', 'BAR'] },
  ],
  fr: [
    // Chapter 1
    { levelNumber: 1, chapterId: 1, letters: ['L', 'I', 'V', 'R', 'E'], words: ['LIVRE', 'VIRE', 'RIVE', 'VIE', 'RIE'] },
    { levelNumber: 2, chapterId: 1, letters: ['T', 'A', 'B', 'L', 'E'], words: ['TABLE', 'ETAL', 'BALE', 'BAL', 'BEL'] },
    { levelNumber: 3, chapterId: 1, letters: ['C', 'R', 'A', 'I', 'E'], words: ['CRAIE', 'AIRE', 'CIRE', 'RACE', 'CAR', 'ARC'] },
    // Chapter 2
    { levelNumber: 4, chapterId: 2, letters: ['C', 'L', 'A', 'S', 'S', 'E'], words: ['CLASSE', 'CASE', 'SALE', 'LACE', 'SAC', 'SEL'] },
    { levelNumber: 5, chapterId: 2, letters: ['C', 'H', 'A', 'I', 'S', 'E'], words: ['CHAISE', 'HAIE', 'CASE', 'CHAI', 'SEC', 'SAC'] },
    { levelNumber: 6, chapterId: 2, letters: ['L', 'E', 'C', 'T', 'U', 'R', 'E'], words: ['LECTURE', 'REEL', 'CRUE', 'CURE', 'ELUE', 'RUE', 'LUE'] },
    // Chapter 3
    { levelNumber: 7, chapterId: 3, letters: ['M', 'A', 'I', 'S', 'O', 'N', 'S'], words: ['MAISONS', 'MAISON', 'SAISON', 'MOINS', 'SAIN', 'MAIN', 'AMI'] },
    { levelNumber: 8, chapterId: 3, letters: ['A', 'U', 'T', 'O', 'M', 'N', 'E'], words: ['AUTOMNE', 'NOTE', 'NOME', 'TOME', 'MENU', 'EAU', 'MOT'] },
    { levelNumber: 9, chapterId: 3, letters: ['M', 'A', 'T', 'I', 'N', 'E', 'E'], words: ['MATINEE', 'MATIN', 'ANIME', 'AMIE', 'MINE', 'MAIN', 'AMI'] },
    // Chapter 4
    { levelNumber: 10, chapterId: 4, letters: ['C', 'H', 'A', 'N', 'S', 'O', 'N'], words: ['CHANSON', 'CANON', 'ANON', 'CHAS', 'SON', 'NON', 'SAC'] },
    { levelNumber: 11, chapterId: 4, letters: ['L', 'U', 'M', 'I', 'E', 'R', 'E'], words: ['LUMIERE', 'MEULE', 'MURE', 'LIRE', 'LIEU', 'MER', 'RUE'] },
    { levelNumber: 12, chapterId: 4, letters: ['V', 'O', 'Y', 'A', 'G', 'E', 'R'], words: ['VOYAGER', 'VOYAGE', 'ORAGE', 'GARE', 'RAGE', 'VERA', 'AGE'] },
    // Chapter 5
    { levelNumber: 13, chapterId: 5, letters: ['E', 'C', 'R', 'I', 'T', 'U', 'R', 'E'], words: ['ECRITURE', 'ECRIRE', 'CUITE', 'CURE', 'CRIE', 'RITE', 'RUE'] },
    { levelNumber: 14, chapterId: 5, letters: ['M', 'O', 'N', 'T', 'A', 'G', 'N', 'E'], words: ['MONTAGNE', 'MONTE', 'MANGE', 'GANT', 'ANGE', 'NOME', 'MOT'] },
    { levelNumber: 15, chapterId: 5, letters: ['H', 'I', 'S', 'T', 'O', 'I', 'R', 'E'], words: ['HISTOIRE', 'SORTIE', 'TRIO', 'HIER', 'ROSE', 'RITE', 'SOIR', 'ROI'] },
  ],
  pt: [
    // Chapter 1
    { levelNumber: 1, chapterId: 1, letters: ['L', 'I', 'V', 'R', 'O'], words: ['LIVRO', 'VIRO', 'RIO', 'VIL'] },
    { levelNumber: 2, chapterId: 1, letters: ['P', 'E', 'D', 'R', 'A'], words: ['PEDRA', 'PERA', 'PAR', 'DAR', 'ERA'] },
    { levelNumber: 3, chapterId: 1, letters: ['P', 'L', 'U', 'M', 'A'], words: ['PLUMA', 'LUPA', 'MULA', 'PUMA', 'MAL'] },
    // Chapter 2
    { levelNumber: 4, chapterId: 2, letters: ['E', 'S', 'C', 'O', 'L', 'A'], words: ['ESCOLA', 'COLA', 'SOLA', 'CASO', 'SOL', 'SAL'] },
    { levelNumber: 5, chapterId: 2, letters: ['C', 'A', 'M', 'I', 'N', 'H', 'O'], words: ['CAMINHO', 'ANIMO', 'MINHA', 'MANO', 'CHAO', 'CIMA', 'NAO'] },
    { levelNumber: 6, chapterId: 2, letters: ['J', 'A', 'R', 'D', 'I', 'M'], words: ['JARDIM', 'RIMA', 'MIRA', 'DIRA', 'DIA', 'MAR'] },
    // Chapter 3
    { levelNumber: 7, chapterId: 3, letters: ['E', 'S', 'T', 'U', 'D', 'A', 'R'], words: ['ESTUDAR', 'TARDE', 'SETA', 'SEDA', 'DURA', 'ARTE', 'RUA'] },
    { levelNumber: 8, chapterId: 3, letters: ['C', 'A', 'D', 'E', 'R', 'N', 'O'], words: ['CADERNO', 'CEDRO', 'CARNE', 'ONDA', 'RODA', 'CARO', 'ARCO'] },
    { levelNumber: 9, chapterId: 3, letters: ['T', 'E', 'M', 'P', 'O', 'S'], words: ['TEMPOS', 'TEMPO', 'POSTE', 'PESO', 'MES', 'TOM'] },
    // Chapter 4
    { levelNumber: 10, chapterId: 4, letters: ['P', 'A', 'L', 'A', 'V', 'R', 'A'], words: ['PALAVRA', 'VALA', 'PARA', 'LAVA', 'RALA', 'PAR', 'LAR'] },
    { levelNumber: 11, chapterId: 4, letters: ['F', 'L', 'O', 'R', 'E', 'S', 'T', 'A'], words: ['FLORESTA', 'FLORES', 'FORTE', 'FESTA', 'SORTE', 'ROTA', 'SOL'] },
    { levelNumber: 12, chapterId: 4, letters: ['M', 'O', 'N', 'T', 'A', 'N', 'H', 'A'], words: ['MONTANHA', 'MANHA', 'MONTA', 'ANOTA', 'NOTA', 'MANO', 'MATA'] },
    // Chapter 5
    { levelNumber: 13, chapterId: 5, letters: ['H', 'I', 'S', 'T', 'O', 'R', 'I', 'A'], words: ['HISTORIA', 'HORA', 'RISO', 'ROTA', 'ATOR', 'TRIO', 'IRA'] },
    { levelNumber: 14, chapterId: 5, letters: ['L', 'I', 'V', 'R', 'A', 'R', 'I', 'A'], words: ['LIVRARIA', 'LIVRA', 'VARIA', 'RARA', 'LIRA', 'RAIA', 'VIA'] },
    { levelNumber: 15, chapterId: 5, letters: ['P', 'A', 'I', 'S', 'A', 'G', 'E', 'M'], words: ['PAISAGEM', 'MAGIA', 'AMIGA', 'MAPAS', 'MESA', 'PAGA', 'PAIS', 'MAE'] },
  ],
};
