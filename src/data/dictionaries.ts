import { LanguageCode } from '../types/game';
import { LEVELS_BY_LANGUAGE } from './levels';

const EXTRA_BONUS_WORDS: Record<LanguageCode, string[]> = {
  en: [
    'ARM', 'ARMS', 'MAR', 'MARS', 'TAR', 'TARS', 'RAM', 'RAMS', 'TRAM', 'MATS', 'RATS', 'ARTS', 'SAT', 'TAM',
    'DUSTY', 'STY', 'STUD', 'CLIP', 'PEN', 'PIN', 'LIP', 'LIE', 'NIL', 'NIP', 'PENI',
    'HEART', 'EARTH', 'CREATE', 'CHEAT', 'REACH', 'REACT', 'TRACE', 'CRATE', 'THERE', 'THREE', 'TREE', 'HERE',
    'HATE', 'HEAT', 'RATE', 'TEAR', 'HEAR', 'HARE', 'CHAT', 'ACHE', 'EAT', 'TEA', 'EAR', 'ERA', 'ARE',
    'CAR', 'CAT', 'HAT', 'ACT', 'HER', 'THE', 'TEE', 'ATE', 'ACE', 'ARC', 'IRE',
    'HOOK', 'ROOK', 'WORM', 'ROOM', 'MOOR', 'WOK', 'HOW', 'WHO', 'ROW', 'MOW', 'ORE', 'ROE', 'OWE', 'WOE', 'HEM', 'HOE', 'OHM',
    'DANGER', 'GRADE', 'AGED', 'DARE', 'GEAR', 'RAGE', 'EARN', 'DEAN', 'RED', 'END', 'AND', 'RAN', 'AGE', 'DEN', 'RAG', 'NAG', 'DAN',
    'LIAR', 'AIR', 'RAY', 'LAY', 'BRA', 'RYE', 'SINE', 'SIN', 'INS', 'SCAM', 'SPAM', 'PUMA', 'SCUM', 'CUSP', 'CUP', 'MAP', 'SAP', 'SUM', 'SAM', 'AMP',
    'HOIST', 'RIOT', 'TRIO', 'THIS', 'SHOT', 'STIR', 'ROSY', 'TORY', 'HITS', 'ROTS', 'TOYS', 'SIT', 'HIT', 'HOT', 'ROT', 'TRY', 'SHY', 'SOY',
    'CHEAP', 'PEACH', 'HATER', 'PATCH', 'PARCH', 'PACE', 'TAPE', 'PART', 'CART', 'TRAP', 'PEAT', 'PEAR', 'REAP', 'CHAP', 'CHAR', 'ACRE',
    'CAP', 'PAT', 'TAP', 'PER', 'PET', 'OUR', 'URN', 'NOR', 'EON', 'YEN', 'JOY', 'YOU', 'GROIN', 'GIN', 'ION', 'RIG',
    'RENTAL', 'RENAL', 'LEAN', 'LANE', 'LATE', 'REAL', 'TALE', 'NEAT', 'TEN', 'NET', 'TAN', 'ANT', 'LET',
    'ANOINT', 'MANIA', 'UNTO', 'INTO', 'ATOM', 'MOAT', 'OMIT', 'UNIT', 'MAN', 'AIM', 'TIN', 'NUT', 'OUT', 'NOT', 'TON', 'OAT', 'ION',
  ],
  es: [
    'BOL', 'ROL', 'OIR', 'RIO', 'BRIO', 'LAS', 'SAL', 'CAL', 'SEA', 'ESA', 'MAS', 'MES', 'MULA', 'LUPA', 'PUMA', 'MAL', 'PALO',
    'RESTO', 'MARTE', 'ARTE', 'TRES', 'MESA', 'MAR', 'SER', 'ERA', 'ORA', 'ARO', 'ROSA', 'SOTA', 'TASA', 'RATA', 'MATA', 'AMOR', 'ROMA',
    'SUELA', 'CUAL', 'SALE', 'LEE', 'ESAS', 'CASO', 'SACO', 'COSA', 'SECA', 'PADRE', 'PERA', 'AIRE', 'PAR', 'DIA', 'IRA', 'RIA', 'RED', 'PIE',
    'QUESO', 'BESO', 'SUBE', 'USO', 'BUS', 'ESO', 'SEBO', 'BUEN', 'CASINO', 'MANOS', 'MINAS', 'MONA', 'SANO', 'MANO', 'MINA', 'CIMA', 'ASNO', 'SINO',
    'PESO', 'TIPO', 'PIES', 'MIOS', 'PISO', 'SITO', 'TEMO', 'METO', 'VENTA', 'ANTE', 'NATA', 'VENA', 'AVE', 'TAN', 'VAN', 'TENA', 'NETA',
    'ACUDE', 'CUIDA', 'SEDA', 'DUDA', 'SECA', 'DICE', 'CEDA', 'HORA', 'RISA', 'ROTA', 'OTRA', 'TRIO', 'TIRA', 'RITO', 'ASIR', 'OIRA',
    'ALAS', 'PARA', 'SALA', 'BALA', 'PALA', 'BASA', 'ARAS', 'RASA', 'BAR', 'LIBRE', 'REAL', 'LEIA', 'LIAR', 'BAIL', 'ABRE', 'RIEL',
    'CUERDA', 'RUEDA', 'DURO', 'CARO', 'CERO', 'UNO', 'CONO', 'NORA', 'ARCO', 'CENA', 'CRUDO', 'DONA', 'ROCA', 'ORCA', 'NUDO', 'ONDA',
  ],
  de: [
    'RAST', 'ART', 'RAT', 'AST', 'SAT', 'KART', 'STAR', 'RATS', 'HAUS', 'AUS', 'SAU', 'HAU', 'EINS', 'SEIN', 'NEST', 'EIS', 'NIE', 'SIN', 'NET', 'IST',
    'BRIEF', 'REIF', 'FREI', 'EIER', 'RIEF', 'FEIER', 'REIFE', 'TRAGEN', 'ARTEN', 'RATEN', 'RANG', 'GERN', 'TAG', 'ARG', 'GAR', 'RAT', 'ART',
    'ERNST', 'STERN', 'REST', 'FERN', 'TEE', 'ERST', 'SEEN', 'FESTE', 'HERB', 'SEHR', 'REH', 'HER', 'EHR', 'ERB', 'SET',
    'NORM', 'OMEN', 'ROM', 'EGO', 'ENG', 'MENG', 'ANDERN', 'RAND', 'WAND', 'DANN', 'WAR', 'WANN', 'WEN', 'WER', 'ARD',
    'FREUND', 'RUNDE', 'ERDE', 'REDE', 'RUF', 'UND', 'FEUER', 'NEU', 'UFER', 'ARCHE', 'SACHE', 'RACHE', 'RASCH', 'SPARE', 'HASE', 'PAAR', 'SCHER', 'ACH',
    'BILD', 'DING', 'LIND', 'BUND', 'UNI', 'GILD', 'ZEIT', 'ZEUG', 'GUTE', 'NETZ', 'ZUG', 'EIN', 'GUT', 'ZWEI',
    'WELT', 'BERG', 'WERT', 'LEBT', 'REGE', 'WEG', 'GELB', 'LEGE', 'BEET', 'TEER', 'WER', 'LAND', 'BAND', 'LAGE', 'GABE', 'BAR', 'BAD', 'RAD', 'GAR', 'LANG',
  ],
  fr: [
    'VIRE', 'RIVE', 'VIE', 'RIE', 'IRE', 'LIRE', 'ETAL', 'BALE', 'BAL', 'BEL', 'BATE', 'AIRE', 'CIRE', 'RACE', 'CAR', 'ARC', 'CRIE', 'RAIE',
    'CASE', 'SALE', 'LACE', 'SAC', 'SEL', 'AS', 'CAL', 'HAIE', 'CHAI', 'SEC', 'REEL', 'CRUE', 'CURE', 'ELUE', 'RUE', 'LUE', 'TUE', 'CUE',
    'MAISON', 'SAISON', 'MOINS', 'SAIN', 'MAIN', 'AMI', 'MAIS', 'SON', 'MON', 'NOM', 'NOTE', 'NOME', 'TOME', 'MENU', 'EAU', 'MOT', 'MAT', 'TON', 'ONT',
    'MATIN', 'ANIME', 'AMIE', 'MINE', 'AIME', 'TANTE', 'NATE', 'CANON', 'ANON', 'CHAS', 'NON', 'NAC', 'MEULE', 'MURE', 'LIEU', 'MER', 'MIEL', 'RIEN',
    'VOYAGE', 'ORAGE', 'GARE', 'RAGE', 'VERA', 'AGE', 'GAY', 'RAY', 'ECRIRE', 'CUITE', 'RITE', 'TIRE', 'CIRE', 'TRIE',
    'MONTE', 'MANGE', 'GANT', 'ANGE', 'MAGE', 'TONE', 'NOTE', 'SORTIE', 'TRIO', 'HIER', 'ROSE', 'SOIR', 'ROI', 'OIE', 'OR', 'SIRE', 'TOIT',
  ],
  pt: [
    'VIRO', 'RIO', 'VIL', 'OIR', 'PERA', 'PAR', 'DAR', 'ERA', 'PEDE', 'LUPA', 'MULA', 'PUMA', 'MAL', 'COLA', 'SOLA', 'CASO', 'SOL', 'SAL', 'CALO', 'ALCA',
    'ANIMO', 'MINHA', 'MANO', 'CHAO', 'CIMA', 'NAO', 'COMA', 'MINA', 'RIMA', 'MIRA', 'DIRA', 'DIA', 'MAR', 'RIA', 'IRA',
    'TARDE', 'SETA', 'SEDA', 'DURA', 'ARTE', 'RUA', 'ARDE', 'DEUS', 'CEDRO', 'CARNE', 'ONDA', 'RODA', 'CARO', 'ARCO', 'CENA', 'DONA', 'NORA', 'CRUA',
    'TEMPO', 'POSTE', 'PESO', 'MES', 'TOM', 'SEMP', 'VALA', 'PARA', 'LAVA', 'RALA', 'LAR', 'VARA', 'PALA',
    'FLORES', 'FORTE', 'FESTA', 'SORTE', 'ROTA', 'SOL', 'FLOR', 'FATO', 'ALTO', 'RATO', 'ORLA',
    'MANHA', 'MONTA', 'ANOTA', 'NOTA', 'MATA', 'NATA', 'TOMA', 'HORA', 'RISO', 'ATOR', 'TRIO', 'TIRA', 'RITO', 'SOAR',
    'LIVRA', 'VARIA', 'RARA', 'LIRA', 'RAIA', 'VIA', 'ARCA', 'MAGIA', 'AMIGA', 'MAPAS', 'MESA', 'PAGA', 'PAIS', 'MAE', 'SAGA', 'MAIS', 'SEMA', 'GEMA',
  ],
};

const dictionaryCache = new Map<LanguageCode, Set<string>>();

export function getDictionaryForLanguage(lang: LanguageCode): Set<string> {
  const cached = dictionaryCache.get(lang);
  if (cached) return cached;

  const set = new Set<string>();
  for (const w of EXTRA_BONUS_WORDS[lang]) {
    set.add(w.toUpperCase());
  }
  for (const lvl of LEVELS_BY_LANGUAGE[lang]) {
    for (const w of lvl.words) {
      set.add(w.toUpperCase());
    }
  }
  dictionaryCache.set(lang, set);
  return set;
}
