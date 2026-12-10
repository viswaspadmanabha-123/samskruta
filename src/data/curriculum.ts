import type {CurriculumModule} from '../types/sanskrit';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  // TIER 1: BEGINNER
  {
    id: 'mod-1-imperatives',
    order: 1,
    level: 'beginner',
    title: 'Direct Commands & Simple Clauses',
    sanskritTopic: 'लोट् लकारः · कर्तृ-कर्म-सम्बन्धः',
    summary:
      'Start reading Upaniṣads directly with two-word Sanskrit sentences from Taittirīya and Kaṭha Upaniṣad: learn Devanāgarī endings, object markers (-म्), and direct imperatives.',
    sourceTextId: 'taittiriya',
    sourceVerseId: 'taittiriya-11',
    sourceRef: 'Taittirīya Upaniṣad 1.11.1',
    keyRuleTitle: 'Simple Subject-Object-Verb Pattern & Loṭ Lakāra',
    keyRuleExplanation:
      'In basic Sanskrit commands, the action verb appears in Loṭ Lakāra (Imperative), and the direct object takes Dvitīyā Vibhakti (usually ending in -म्). Notice how "सत्यं वद" (Speak truth) and "धर्मं चर" (Practice dharma) form complete grammatical sentences in just two words.',
    examples: [
      {
        devanagari: 'सत्यं वद',
        iast: 'satyaṃ vada',
        splitOrAnalysis: 'सत्यम् (Acc. Sg.) + वद (Loṭ 2nd Sg. of √वद्)',
        meaning: 'Speak the truth.',
      },
      {
        devanagari: 'धर्मं चर',
        iast: 'dharmaṃ cara',
        splitOrAnalysis: 'धर्मम् (Acc. Sg.) + चर (Loṭ 2nd Sg. of √चर्)',
        meaning: 'Practice righteousness.',
      },
      {
        devanagari: 'उत्तिष्ठत जाग्रत',
        iast: 'uttiṣṭhata jāgrata',
        splitOrAnalysis: 'Loṭ 2nd Pl. (-त without visarga)',
        meaning: 'Arise! Awake! (Kaṭha 1.3.14)',
      },
    ],
    checkQuestion: {
      prompt: 'In "सत्यं वद" (Taittirīya Upaniṣad 1.11.1), why does "सत्यम्" end with an anusvāra (-ं)?',
      options: [
        'It is Dvitīyā Vibhakti (direct object of "speak"), and म् becomes anusvāra before a consonant (व)',
        'It is a plural noun addressing many listeners',
        'It indicates past tense of the verb वद',
        'It is a feminine vocative ending',
      ],
      correctIndex: 0,
      explanation:
        'सत्यम् is the direct object (karma) of वद; by मोऽनुस्वारः (Pāṇini 8.3.23), final म् turns into anusvāra (ं) when followed by the consonant व.',
    },
    practiceTopic: 'Lakāra',
  },
  {
    id: 'mod-2-nominative-vs-accusative',
    order: 2,
    level: 'beginner',
    title: 'Recognizing Subjects, Questions & Negation',
    sanskritTopic: 'प्रथमा · अव्ययपदानि · मा प्रयोगः',
    summary:
      'Use Aṣṭāvakra Gītā 1.1 and Muṇḍaka Upaniṣad 3.1.6 to distinguish nominative subjects, interrogative indeclinables (कथम्), and prohibitive particles (न / मा).',
    sourceTextId: 'ashtavakra',
    sourceVerseId: 'ashtavakra-1',
    sourceRef: 'Aṣṭāvakra Gītā 1.1',
    keyRuleTitle: 'Indeclinables (Avyaya) & Case-Free Words',
    keyRuleExplanation:
      'Unlike nouns and verbs, Avyayas like कथम् (how?), च (and), एव (alone/indeed), न (not), and मा (do not) never change endings across genders or numbers. Recognizing Avyayas first lets beginners isolate the core nouns and verb in any verse.',
    examples: [
      {
        devanagari: 'कथं ज्ञानमवाप्नोति',
        iast: 'kathaṃ jñānam avāpnoti',
        splitOrAnalysis: 'कथम् (Avyaya) + ज्ञानम् (Acc.) + अवाप्नोति (Laṭ 3rd Sg.)',
        meaning: 'How does one attain knowledge?',
      },
      {
        devanagari: 'सत्यमेव जयते नानृतम्',
        iast: 'satyam eva jayate nānṛtam',
        splitOrAnalysis: 'सत्यम् + एव + जयते + न + अनृतम्',
        meaning: 'Truth alone triumphs, not falsehood. (Muṇḍaka 3.1.6)',
      },
      {
        devanagari: 'मा गृधः',
        iast: 'mā gṛdhaḥ',
        splitOrAnalysis: 'मा (prohibitive particle) + गृधः (injunctive)',
        meaning: 'Do not covet. (Īśāvāsya 1)',
      },
    ],
    checkQuestion: {
      prompt: 'Which word in "सत्यमेव जयते नानृतम्" is an Avyaya (indeclinable) meaning "alone / indeed"?',
      options: ['एव', 'सत्यम्', 'जयते', 'अनृतम्'],
      correctIndex: 0,
      explanation:
        'एव (eva) is an emphatic indeclinable meaning "only / indeed". सत्यम् and अनृतम् decline as neuter nouns, and जयते is a finite verb.',
    },
    practiceTopic: 'Vibhakti',
  },
  {
    id: 'mod-3-dative-namah',
    order: 3,
    level: 'beginner',
    title: 'Upapada Vibhakti: Why "Namaḥ" Takes Dative',
    sanskritTopic: 'चतुर्थी विभक्तिः · उपपदविभक्तिः',
    summary:
      'Learn how a single sacred word—नमः—unlocks Caturthī (Dative) endings across Śrī Rudram and Viṣṇu Sahasranāma.',
    sourceTextId: 'rudram_namakam',
    sourceVerseId: 'rudram_namakam-111',
    sourceRef: 'Śrī Rudram Anuvāka 8',
    keyRuleTitle: 'Dative Endings (-आय / -ए / -भ्याम्) with नमः',
    keyRuleExplanation:
      'Whenever you see नमः ("salutations"), the recipient appears in Caturthī Vibhakti (Dative): masculine -अ stems end in -आय (शिवाय, शङ्कराय), -उ stems end in -अवे (मन्यवे, इषवे), and duals end in -भ्याम् (बाहुभ्याम्).',
    examples: [
      {
        devanagari: 'नमः शिवाय च शिवतराय च',
        iast: 'namaḥ śivāya ca śivatarāya ca',
        splitOrAnalysis: 'शिव + आय (Caturthī Sg.) · -तर + आय (Comparative)',
        meaning: 'Salutations to Śiva and the Most Auspicious One.',
      },
      {
        devanagari: 'नमस्ते रुद्र मन्यवे',
        iast: 'namas te rudra manyave',
        splitOrAnalysis: 'ते (Dative enclitic) · रुद्र (Vocative) · मन्यवे (Caturthī of मन्यु)',
        meaning: 'Salutations to You, O Rudra, and to Your ardor.',
      },
    ],
    checkQuestion: {
      prompt: 'In "नमस्ते रुद्र मन्यवे", which word is in Sambodhana (Vocative, calling out) rather than Caturthī?',
      options: ['रुद्र', 'मन्यवे', 'ते', 'इषवे'],
      correctIndex: 0,
      explanation:
        'रुद्र is Sambodhana (O Rudra!), whereas मन्यवे, इषवे, and ते are governed in Caturthī (Dative) by नमः.',
    },
    practiceTopic: 'Vibhakti',
  },

  // TIER 2: INTERMEDIATE
  {
    id: 'mod-4-sandhi-decoding',
    order: 4,
    level: 'intermediate',
    title: 'Decoding Vowel & Visarga Sandhi',
    sanskritTopic: 'स्वरसन्धिः · विसर्गसन्धिः',
    summary:
      'Break apart fused lines in Kena Upaniṣad, Bhagavad Gītā, and Chamakam by mastering Guṇa, Vṛddhi, Yaṇ, and Visarga transformations.',
    sourceTextId: 'kena',
    sourceVerseId: 'kena-1',
    sourceRef: 'Kena Upaniṣad 1.1 & Chamakam 1.1',
    keyRuleTitle: 'Four High-Frequency Sandhi Patterns in Verse',
    keyRuleExplanation:
      'Most joined words in Upaniṣads and Gītā follow four rules: (1) Guṇa: अ/आ + इ → ए (केन + इषितम् = केनेषितम्); (2) Vṛddhi: अ/आ + ए → ऐ (प्र + एति = प्रैति); (3) Yaṇ: इ → य् before dissimilar vowel (कर्मणि + एव = कर्मण्येव); (4) Visarga before च → श् (वाजः + च = वाजश्च).',
    examples: [
      {
        devanagari: 'केनेषितम् ← केन + इषितम्',
        iast: 'keneṣitam ← kena + iṣitam',
        splitOrAnalysis: 'अ + इ → ए (Guṇa Sandhi, Pāṇini 6.1.87)',
        meaning: 'impelled by whom',
      },
      {
        devanagari: 'प्रैति ← प्र + एति',
        iast: 'praiti ← pra + eti',
        splitOrAnalysis: 'अ + ए → ऐ (Vṛddhi Sandhi, Pāṇini 6.1.88)',
        meaning: 'goes forth, proceeds',
      },
      {
        devanagari: 'वाजश्च ← वाजः + च',
        iast: 'vājaś ca ← vājaḥ + ca',
        splitOrAnalysis: 'ः → स् → श् before च (Visarga + Ścutva)',
        meaning: 'and nourishment / strength (Chamakam 1.1)',
      },
    ],
    checkQuestion: {
      prompt: 'How does "अधुना + एव" join in Aṣṭāvakra Gītā 1.4?',
      options: ['अधुनैव (Vṛddhi: आ + ए → ऐ)', 'अधुनेव (Guṇa)', 'अधुनायव (Yaṇ)', 'अधुनोव'],
      correctIndex: 0,
      explanation:
        'आ followed by ए undergoes Vṛddhi Sandhi (आ + ए → ऐ), yielding अधुनैव ("this very instant").',
    },
    practiceTopic: 'Sandhi',
  },
  {
    id: 'mod-5-gerunds-participles',
    order: 5,
    level: 'intermediate',
    title: 'Absolutive Gerunds (Ktvā & Lyap) for Action Chains',
    sanskritTopic: 'क्त्वा-ल्यप् प्रत्ययौ',
    summary:
      'See how Bhagavad Gītā, Aṣṭāvakra Gītā, and Kaṭha Upaniṣad chain multiple actions cleanly without subordinate clauses using -त्वा and -य.',
    sourceTextId: 'ashtavakra',
    sourceVerseId: 'ashtavakra-4',
    sourceRef: 'Aṣṭāvakra Gītā 1.4 & Gītā 18.66',
    keyRuleTitle: 'When -त्वा Becomes -य (Lyap)',
    keyRuleExplanation:
      'An unprefixed verbal root adds -त्वा ("having done X"): कृ → कृत्वा, त्यज् → त्यक्त्वा. Whenever an upasarga prefix (प्र-, परि-, वि-) or adverbial stem precedes the root, Sanskrit replaces -त्वा with -य (ल्यप्): प्र + आप् → प्राप्य, परि + त्यज् → परित्यज्य, वि + श्रम् → विश्राम्य.',
    examples: [
      {
        devanagari: 'प्राप्य (प्र + आप् + ल्यप्)',
        iast: 'prāpya',
        splitOrAnalysis: 'Prefix प्र + root आप् → "having approached/attained"',
        meaning: 'having approached (Kaṭha 1.3.14)',
      },
      {
        devanagari: 'परित्यज्य (परि + त्यज् + ल्यप्)',
        iast: 'parityajya',
        splitOrAnalysis: 'Prefix परि + root त्यज् → "having relinquished"',
        meaning: 'having completely given up (Gītā 18.66)',
      },
      {
        devanagari: 'पृथक्कृत्य · विश्राम्य',
        iast: 'pṛthak kṛtya · viśrāmya',
        splitOrAnalysis: 'Both express prior actions leading to main verb तिष्ठसि',
        meaning: 'having separated... having rested... you abide (Aṣṭāvakra 1.4)',
      },
    ],
    checkQuestion: {
      prompt: 'Which suffix is used in "प्राप्य" and "विश्राम्य" to express "having done..."?',
      options: ['ल्यप् (-य), because the verb has a prefix', 'क्त (-त), passive participle', 'तुमुन् (-तुम्), infinitive', 'शतृ (-अत्), present participle'],
      correctIndex: 0,
      explanation:
        'Both प्र + आप् and वि + श्रम् carry an upasarga prefix, so the absolutive gerund uses ल्यप् (-य) rather than क्त्वा (-त्वा).',
    },
    practiceTopic: 'Lakāra',
  },
  {
    id: 'mod-6-moods-voices',
    order: 6,
    level: 'intermediate',
    title: 'Optative (Vidhiliṅ), Injunctive & Ātmanepada',
    sanskritTopic: 'विधिलिङ् · लुङ् · आत्मनेपदम्',
    summary:
      'Master philosophical advice ("one should meditate", "may you enjoy", "do not grieve") in Īśāvāsya 1, Bhagavad Gītā 2.47, and Viṣṇu Sahasranāma.',
    sourceTextId: 'isha',
    sourceVerseId: 'isha-1',
    sourceRef: 'Īśāvāsya Upaniṣad 1',
    keyRuleTitle: 'Vidhiliṅ ("Should / May") & Prohibitive "मा" + Augmentless Aorist',
    keyRuleExplanation:
      'Vidhiliṅ conveys prescription or wise counsel: ध्यायेत् ("one should meditate", Parasmaipada 3rd Sg.) and भुञ्जीथाः ("may you enjoy", Ātmanepada 2nd Sg.). Meanwhile, the prohibitive particle मा combines with an augmentless Aorist (Luṅ) to express timeless injunctions: मा गृधः ("do not covet"), मा भूः ("do not become"), मा शुचः ("do not grieve").',
    examples: [
      {
        devanagari: 'भुञ्जीथाः',
        iast: 'bhuñjīthāḥ',
        splitOrAnalysis: '√भुज् (7A) · Vidhiliṅ Ātmanepada 2nd Sg.',
        meaning: 'may you enjoy / sustain yourself (Īśāvāsya 1)',
      },
      {
        devanagari: 'ध्यायेत्',
        iast: 'dhyāyet',
        splitOrAnalysis: '√ध्यै (1P) · Vidhiliṅ Parasmaipada 3rd Sg.',
        meaning: 'one should meditate upon (Viṣṇu Sahasranāma)',
      },
      {
        devanagari: 'मा भूः · मा शुचः',
        iast: 'mā bhūḥ · mā śucaḥ',
        splitOrAnalysis: 'मा + augmentless Luṅ 2nd Sg.',
        meaning: 'do not become (Gītā 2.47) · do not grieve (Gītā 18.66)',
      },
    ],
    checkQuestion: {
      prompt: 'In Viṣṇu Sahasranāma Dhyāna 1 ("प्रसन्नवदनं ध्यायेत्"), what mood is "ध्यायेत्"?',
      options: [
        'Vidhiliṅ (Optative: "one should meditate")',
        'Laṭ (Present indicative: "meditates")',
        'Lṛṭ (Future: "will meditate")',
        'Laṅ (Past imperfect: "meditated")',
      ],
      correctIndex: 0,
      explanation:
        'The ending -एत् (-et) on √ध्यै marks Vidhiliṅ (Optative) 3rd person singular, expressing meditative prescription.',
    },
    practiceTopic: 'Lakāra',
  },

  // TIER 3: ADVANCED
  {
    id: 'mod-7-samasa-compounds',
    order: 7,
    level: 'advanced',
    title: 'Unpacking Complex Samāsa Compounds',
    sanskritTopic: 'समासविग्रहः (तत्पुरुष-बहुव्रीहि-द्वन्द्वः)',
    summary:
      'Analyze multi-stem epithets from Viṣṇu Sahasranāma and Muṇḍaka Upaniṣad by writing their Vigraha-vākya (analytical dissolution).',
    sourceTextId: 'vishnu_sahasranama',
    sourceVerseId: 'vishnu_sahasranama-1',
    sourceRef: 'Viṣṇu Sahasranāma Śloka 1',
    keyRuleTitle: 'Determining Which Word Holds the Primary Meaning',
    keyRuleExplanation:
      'Identify a Samāsa by asking where the grammatical referent sits: (1) Tatpuruṣa: second member is primary (भूतानाम् आत्मा → भूतात्मा, "Self of beings"); (2) Upapada Tatpuruṣa: verb-root suffix at the end (भूतं करोति → भूतकृत्); (3) Bahuvrīhi: points outside to a possessor (आप्तः कामः येषां ते → आप्तकामाः, "those whose desires are fulfilled").',
    examples: [
      {
        devanagari: 'भूतभव्यभवत्प्रभुः',
        iast: 'bhūtabhavyabhavatprabhuḥ',
        splitOrAnalysis: 'भूतं च भव्यं च भवत् च (Dvandva) → तेषां प्रभुः (Ṣaṣṭhī Tatpuruṣa)',
        meaning: 'Lord of past, future, and present',
      },
      {
        devanagari: 'आप्तकामाः',
        iast: 'āptakāmāḥ',
        splitOrAnalysis: 'आप्ताः कामाः यैः / येषां ते (Bahuvrīhi)',
        meaning: 'seers whose desires are fulfilled (Muṇḍaka 3.1.6)',
      },
      {
        devanagari: 'शशिवर्णम् · चतुर्भुजम्',
        iast: 'śaśivarṇam · caturbhujam',
        splitOrAnalysis: 'Bahuvrīhi adjectives agreeing with विष्णुम् (Acc. Sg.)',
        meaning: 'moon-hued · four-armed',
      },
    ],
    checkQuestion: {
      prompt: 'How is "भूतकृत्" (Viṣṇu Sahasranāma 1) dissolved as a Vigraha-vākya?',
      options: [
        'भूतानि करोति इति (Upapada Tatpuruṣa: "Maker of beings")',
        'भूतानि च कृत् च (Dvandva)',
        'भूतेभ्यः परम् (Pañcamī Tatpuruṣa)',
        'भूतवत् (Avyayībhāva)',
      ],
      correctIndex: 0,
      explanation:
        'The verbal noun -कृत् (from √कृ + क्विप्) combines with the object भूत to form an Upapada Tatpuruṣa meaning "creator of all beings".',
    },
    practiceTopic: 'Samāsa',
  },
  {
    id: 'mod-8-anvaya-ellipsis',
    order: 8,
    level: 'advanced',
    title: 'Anvaya Reconstruction & Implied Verbs (Adhyāhāra)',
    sanskritTopic: 'अन्वयरचना · अध्याहारः',
    summary:
      'Read metrical poetry in Bhagavad Gītā 2.47 and Kena 1.1 at sight by restoring prose syntax (Anvaya) and supplying understood verbs.',
    sourceTextId: 'bhagavad_gita',
    sourceVerseId: 'bhagavad_gita-94',
    sourceRef: 'Bhagavad Gītā 2.47',
    keyRuleTitle: 'From Metrical Verse to Prose Meaning',
    keyRuleExplanation:
      'Sanskrit meter (Anuṣṭubh, Triṣṭubh) allows flexible word order and omits obvious copula verbs like अस्ति ("is") or अस्तु ("let there be"). To read any śloka fluently: (1) find finite verbs and imperatives; (2) pair subjects (Prathamā) and modifiers; (3) supply implied copulas in parentheses (Adhyāhāra).',
    examples: [
      {
        devanagari: 'ते अधिकारः कर्मणि एव (अस्ति), फलेषु कदाचन मा (अस्तु)',
        iast: 'te adhikāraḥ karmaṇi eva (asti), phaleṣu kadācana mā (astu)',
        splitOrAnalysis: 'Anvaya restores (अस्ति) and (अस्तु) for the two halves of the pāda',
        meaning: 'Your jurisdiction is in action alone, never in the fruits.',
      },
      {
        devanagari: 'तत् सत्यस्य परमं निधानम् (वर्तते)',
        iast: 'tat satyasya paramaṃ nidhānam (vartate)',
        splitOrAnalysis: 'Supplied copula वर्तते completes the relative clause यत्र... तत्...',
        meaning: 'where that supreme abode of Truth abides (Muṇḍaka 3.1.6)',
      },
    ],
    checkQuestion: {
      prompt: 'In the Anvaya of Bhagavad Gītā 2.47 ("कर्मण्येवाधिकारस्ते"), which word is the grammatical subject (Kartā / Prathamā) of the clause?',
      options: ['अधिकारः', 'कर्मणि', 'ते', 'फलेषु'],
      correctIndex: 0,
      explanation:
        'अधिकारः (jurisdiction/right) is in Prathamā Ekavacana; कर्मणि and फलेषु are in Saptamī (Locative), and ते is enclitic Ṣaṣṭhī ("your").',
    },
    practiceTopic: 'Vibhakti',
  },
  {
    id: 'mod-9-vedic-svara',
    order: 9,
    level: 'advanced',
    title: 'Vedic Svara Marks & Taittirīya Pitch Contours',
    sanskritTopic: 'वैदिकस्वराः (उदात्त-अनुदात्त-स्वरितः)',
    summary:
      'Understand pitch accent marks in Śrī Rudram and Chamakam (Taittirīya Kṛṣṇa Yajurveda) and archaic Vedic forms such as वाजेभिः.',
    sourceTextId: 'rudram_chamakam',
    sourceVerseId: 'rudram_chamakam-1',
    sourceRef: 'Chamakam Anuvāka 1.1',
    keyRuleTitle: 'Three Pitch Accents & Archaic Instrumental Plural -एभिः',
    keyRuleExplanation:
      'Taittirīya recitation marks Anudātta (low pitch) with a horizontal bar below (◌॒) and Svarita (falling pitch) with a vertical stroke above (◌॑), while Udātta remains unmarked between them. Vedic hymns also preserve archaic forms like वाजेभिः (Classical: वाजैः, Instrumental Plural) and dual dvandvas like अग्नाविष्णू.',
    examples: [
      {
        devanagari: 'ॐ नमो॑ भगवते रु॒द्राय॑',
        iast: 'oṃ namo bhagavate rudrāya',
        splitOrAnalysis: 'Vertical stroke (मो॑, य॑) = Svarita; underscore (द्र) = Anudātta',
        meaning: 'Chanted pitch contour in Śrī Rudram 1.1',
      },
      {
        devanagari: 'द्यु॒म्नैर्वाजे॑भि॒राग॑तम्',
        iast: 'dyumnair vājebhir āgatam',
        splitOrAnalysis: 'वाजेभिः = Vedic Tṛtīyā Bahuvacana (Classical: वाजैः)',
        meaning: 'Come with radiance and nourishing powers (Chamakam 1.1)',
      },
    ],
    checkQuestion: {
      prompt: 'In Chamakam 1.1 ("द्युम्नैर्वाजेभिरागतम्"), what classical form corresponds to the Vedic word "वाजेभिः"?',
      options: [
        'वाजैः (Instrumental Plural, Tṛtīyā Bahuvacana)',
        'वाजानाम् (Genitive Plural)',
        'वाजेभ्यः (Dative Plural)',
        'वाजौ (Locative Singular)',
      ],
      correctIndex: 0,
      explanation:
        'Vedic Sanskrit frequently uses -एभिः (-ebhiḥ) alongside -ऐः (-aiḥ) for Instrumental Plural of -a stem nouns (वाज → वाजेभिः / वाजैः).',
    },
    practiceTopic: 'Vibhakti',
  },
];
