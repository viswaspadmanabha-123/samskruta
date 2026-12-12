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
      'Start reading simple Pañcatantra and Hitopadeśa fables directly: learn Devanāgarī endings, direct object markers (-म्), and simple imperatives.',
    sourceTextId: 'panchatantra',
    sourceVerseId: 'pt-6',
    sourceRef: 'Pañcatantra · Kathāmukham & Stories',
    keyRuleTitle: 'Simple Subject-Object-Verb Pattern & Loṭ Lakāra',
    keyRuleExplanation:
      'In basic Sanskrit commands, the action verb appears in Loṭ Lakāra (Imperative), and the direct object takes Dvitīyā Vibhakti (usually ending in -म्). Notice how "कथं पश्य" (Look!) and "वचनं श‍ृणु" (Listen to the words) form clear sentences in animal fables.',
    examples: [
      {
        devanagari: 'वचनं श‍ृणु',
        iast: 'vacanaṃ śṛṇu',
        splitOrAnalysis: 'वचनम् (Acc. Sg.) + श‍ृणु (Loṭ 2nd Sg. of √श्रु)',
        meaning: 'Listen to the word / counsel.',
      },
      {
        devanagari: 'सुवर्णकङ्कणं गृहाण',
        iast: 'suvarṇakaṅkaṇaṃ gṛhāṇa',
        splitOrAnalysis: 'सुवर्णकङ्कणम् (Acc. Sg.) + गृहाण (Loṭ 2nd Sg. of √ग्रह्)',
        meaning: 'Accept the golden bracelet. (Hitopadeśa)',
      },
      {
        devanagari: 'सुखेन गच्छ',
        iast: 'sukhena gaccha',
        splitOrAnalysis: 'सुखेन (Tṛtīyā Sg., happily) + गच्छ (Loṭ 2nd Sg. of √गम्)',
        meaning: 'Go safely / happily. (Pañcatantra)',
      },
    ],
    checkQuestion: {
      prompt: 'In "वचनं श‍ृणु" (Listen to the words), why does "वचनम्" end with an anusvāra (-ं)?',
      options: [
        'It indicates past tense of the verb श‍ृणु',
        'It is a plural noun addressing many listeners',
        'It is Dvitīyā Vibhakti (direct object of "listen"), and म् turns into anusvāra before a consonant (श)',
        'It is a feminine vocative ending',
      ],
      correctIndex: 2,
      explanation:
        'वचनम् is the direct object (karma) of श‍ृणु; by मोऽनुस्वारः (Pāṇini 8.3.23), final म् becomes anusvāra (ं) when followed by a consonant.',
    },
    practiceTopic: 'Lakāra',
  },
  {
    id: 'mod-2-nominative-vs-accusative',
    order: 2,
    level: 'beginner',
    title: 'Recognizing Subjects, Questions & Negation',
    sanskritTopic: 'प्रथमा · अव्ययपदानि · न प्रयोगः',
    summary:
      'Use Pañcatantra dialogues to distinguish nominative subjects, interrogative indeclinables (कथम्, किम्), and negation (न / मा).',
    sourceTextId: 'panchatantra',
    sourceVerseId: 'pt-10',
    sourceRef: 'Pañcatantra · Mitrabheda',
    keyRuleTitle: 'Indeclinables (Avyaya) & Case-Free Words',
    keyRuleExplanation:
      'Unlike nouns and verbs, Avyayas like कथम् (how?), च (and), एव (indeed), न (not), and मा (do not) never change endings across genders or numbers. Recognizing Avyayas first lets beginners isolate the core nouns and verb in any fable sentence.',
    examples: [
      {
        devanagari: 'कथम् एतत्',
        iast: 'katham etat',
        splitOrAnalysis: 'कथम् (Avyaya: how?) + एतत् (Nom. Sg. N.: this)',
        meaning: 'How is this? / How did that happen?',
      },
      {
        devanagari: 'तत्र एकः सिंहः प्रतिवसति स्म',
        iast: 'tatra ekaḥ siṃhaḥ prativasati sma',
        splitOrAnalysis: 'तत्र (Avyaya) + सिंहः (Nom. Sg. M.) + प्रतिवसति स्म (habitual past)',
        meaning: 'There a lion used to live.',
      },
      {
        devanagari: 'भयं न कार्यम्',
        iast: 'bhayaṃ na kāryam',
        splitOrAnalysis: 'भयम् (fear) + न (not) + कार्यम् (should be done)',
        meaning: 'One should not fear. (Pañcatantra)',
      },
    ],
    checkQuestion: {
      prompt: 'Which word in "अस्ति तत्र एकः सिंहः" is an Avyaya (indeclinable) meaning "there"?',
      options: ['सिंहः', 'तत्र', 'एकः', 'अस्ति'],
      correctIndex: 1,
      explanation:
        'तत्र (tatra) is a locative indeclinable meaning "there". सिंहः and एकः decline in Prathamā, and अस्ति is a finite verb.',
    },
    practiceTopic: 'Vibhakti',
  },
  {
    id: 'mod-3-dative-namah',
    order: 3,
    level: 'beginner',
    title: 'Upapada Vibhakti: Why "Namaḥ" & "Saha" Govern Cases',
    sanskritTopic: 'चतुर्थी विभक्तिः · तृतीया · उपपदविभक्तिः',
    summary:
      'Learn how common words—नमः (salutations) and सह (with)—predictably govern Caturthī (Dative) and Tṛtīyā (Instrumental) endings in Pañcatantra.',
    sourceTextId: 'panchatantra',
    sourceVerseId: 'pt-1',
    sourceRef: 'Pañcatantra · Kathāmukham 0.1',
    keyRuleTitle: 'Dative Endings (-आय / -ए) with नमः & Instrumental with सह',
    keyRuleExplanation:
      'Whenever you see नमः ("salutations"), the recipient appears in Caturthī Vibhakti (Dative): masculine -अ stems end in -आय (शुक्राय, नृपाय) and plural -अ stems end in -एभ्यः (गुरुभ्यः). Likewise, सह ("together with") always pairs with Tṛtīyā (Instrumental), as in मित्रेण सह ("with a friend").',
    examples: [
      {
        devanagari: 'श्री-शारदा-गणपति-गुरुभ्यः नमः',
        iast: 'śrī-śāradā-gaṇapati-gurubhyaḥ namaḥ',
        splitOrAnalysis: 'गुरुभ्यः (Caturthī Pl.) governed by नमः',
        meaning: 'Salutations to Śāradā, Gaṇapati, and the teachers. (Pañcatantra 0.1)',
      },
      {
        devanagari: 'मित्रेण सह वसति',
        iast: 'mitreṇa saha vasati',
        splitOrAnalysis: 'मित्रेण (Tṛtīyā Sg.) + सह (with) + वसति (lives)',
        meaning: 'Lives together with a friend.',
      },
    ],
    checkQuestion: {
      prompt: 'In "गुरुभ्यः नमः", why does "गुरुभ्यः" take the Caturthī (Dative) plural ending?',
      options: [
        'Because it is the direct object of a transitive verb',
        'Because it means "from the teachers"',
        'Because it is in Sambodhana (Vocative)',
        'Because the indeclinable नमः always governs Caturthī Vibhakti',
      ],
      correctIndex: 3,
      explanation:
        'By Upapada Vibhakti (नमःस्वस्तिस्वाहास्वधालंवषड्योगाच्च, Pāṇini 2.3.16), नमः governs the Caturthī (Dative) case.',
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
      options: ['अधुनेव (Guṇa)', 'अधुनायव (Yaṇ)', 'अधुनैव (Vṛddhi: आ + ए → ऐ)', 'अधुनोव'],
      correctIndex: 2,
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
      options: ['क्त (-त), passive participle', 'ल्यप् (-य), because the verb has a prefix', 'तुमुन् (-तुम्), infinitive', 'शतृ (-अत्), present participle'],
      correctIndex: 1,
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
        'Laṭ (Present indicative: "meditates")',
        'Lṛṭ (Future: "will meditate")',
        'Laṅ (Past imperfect: "meditated")',
        'Vidhiliṅ (Optative: "one should meditate")',
      ],
      correctIndex: 3,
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
        'भूतानि च कृत् च (Dvandva)',
        'भूतानि करोति इति (Upapada Tatpuruṣa: "Maker of beings")',
        'भूतेभ्यः परम् (Pañcamī Tatpuruṣa)',
        'भूतवत् (Avyayībhāva)',
      ],
      correctIndex: 1,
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
      options: ['कर्मणि', 'ते', 'अधिकारः', 'फलेषु'],
      correctIndex: 2,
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
        'वाजानाम् (Genitive Plural)',
        'वाजेभ्यः (Dative Plural)',
        'वाजौ (Locative Singular)',
        'वाजैः (Instrumental Plural, Tṛtīyā Bahuvacana)',
      ],
      correctIndex: 3,
      explanation:
        'Vedic Sanskrit frequently uses -एभिः (-ebhiḥ) alongside -ऐः (-aiḥ) for Instrumental Plural of -a stem nouns (वाज → वाजेभिः / वाजैः).',
    },
    practiceTopic: 'Vibhakti',
  },
];
