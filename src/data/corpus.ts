import type {ScriptureText} from '../types/sanskrit';

export const CORPUS_TEXTS: ScriptureText[] = [
  {
    id: 'mukhyopanishads',
    title: 'Mukhyopaniṣads',
    sanskritTitle: 'मुख्योपनिषदः',
    category: 'Upaniṣad',
    subTitle: 'Īśāvāsya · Kena · Kaṭha · Muṇḍaka · Māṇḍūkya · Taittirīya',
    description:
      'Foundational principal Upaniṣads presented with pada-ccheda word separation, prose anvaya order, and precise grammatical parsing.',
    hasVedicAccents: true,
    verses: [
      {
        id: 'isha-1',
        ref: 'Īśāvāsya 1',
        sectionTitle: 'Īśāvāsya Upaniṣad — Pervasion of the Supreme',
        devanagari:
          'ई॒शा वा॒स्य॑मि॒दग्ं सर्वं॒ यत्किं च॒ जग॑त्यां॒ जग॑त् ।\nतेन॑ त्य॒क्तेन॑ भुञ्जीथा॒ मा गृ॑धः॒ कस्य॑ स्वि॒द्धनम्᳚ ॥ १ ॥',
        iast: 'īśā vāsyam idaṃ sarvaṃ yat kiñca jagatyāṃ jagat |\ntena tyaktena bhuñjīthā mā gṛdhaḥ kasya svid dhanam || 1 ||',
        padaccheda:
          'ईशा । वास्यम् । इदम् । सर्वम् । यत् । किञ्च । जगत्याम् । जगत् । तेन । त्यक्तेन । भुञ्जीथाः । मा । गृधः । कस्य । स्वित् । धनम् ॥',
        anvaya: 'जगत्यां यत् किञ्च जगत् (तत्) सर्वम् ईशा वास्यम् । तेन त्यक्तेन भुञ्जीथाः । कस्य स्वित् धनं मा गृधः ।',
        meter: 'Anuṣṭubh (Vedic)',
        translation:
          'All this—whatsoever moves in this moving world—is enveloped by the Lord. Therefore enjoy through renunciation; do not covet anyone’s wealth.',
        philologicalNote:
          'Notice "भुञ्जीथाः" drops its visarga before "मा" (Sandhi); "कस्यस्विद्धनम्" combines kasya + svit + dhanam (jaśtva sandhi t → d).',
        words: [
          {
            word: 'ईशा',
            iast: 'īśā',
            rootOrStem: 'ईश् (īś)',
            grammarTag: 'Tṛtīyā Ekavacana (Instr. Sg.)',
            meaning: 'by the Lord / Supreme Ruler',
          },
          {
            word: 'वास्यम्',
            iast: 'vāsyam',
            rootOrStem: 'वस् + ण्यत् (vas + ṇyat)',
            grammarTag: 'Kṛtya Participle, Nom. Sg. N.',
            meaning: 'to be enveloped / pervaded',
          },
          {
            word: 'इदम्',
            iast: 'idam',
            rootOrStem: 'इदम् (idam)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'this',
          },
          {
            word: 'सर्वम्',
            iast: 'sarvam',
            rootOrStem: 'सर्व (sarva)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'all, everything',
          },
          {
            word: 'जगत्याम्',
            iast: 'jagatyām',
            rootOrStem: 'जगती (jagatī)',
            grammarTag: 'Saptamī Ekavacana, F.',
            meaning: 'in the moving earth / universe',
          },
          {
            word: 'जगत्',
            iast: 'jagat',
            rootOrStem: 'जगत् (jagat)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'that which moves / living & changing world',
          },
          {
            word: 'त्यक्तेन',
            iast: 'tyaktena',
            rootOrStem: 'त्यज् + क्त (tyaj + kta)',
            grammarTag: 'Tṛtīyā Ekavacana, N.',
            meaning: 'through renunciation / detachment',
          },
          {
            word: 'भुञ्जीथाः',
            iast: 'bhuñjīthāḥ',
            rootOrStem: 'भुज् (bhuj, 7P/A)',
            grammarTag: 'Vidhiliṅ Ātmanepada, 2nd Sg.',
            meaning: 'may you enjoy / partake / sustain yourself',
          },
          {
            word: 'मा गृधः',
            iast: 'mā gṛdhaḥ',
            rootOrStem: 'मा + गृध् (mā + gṛdh)',
            grammarTag: 'Luṅ (Aorist Injunctive), 2nd Sg.',
            meaning: 'do not covet / do not be greedy',
          },
          {
            word: 'धनम्',
            iast: 'dhanam',
            rootOrStem: 'धन (dhana)',
            grammarTag: 'Dvitīyā Ekavacana, N.',
            meaning: 'wealth, possession',
          },
        ],
      },
      {
        id: 'kena-1-1',
        ref: 'Kena 1.1',
        sectionTitle: 'Kena Upaniṣad — Inquiry into the Impeller of Mind',
        devanagari:
          'केनेषितं पतति प्रेषितं मनः केन प्राणः प्रथमः प्रैति युक्तः ।\nकेनेषितां वाचमिमां वदन्ति चक्षुः श्रोत्रं क उ देवो युनक्ति ॥ १ ॥',
        iast: 'keneṣitaṃ patati preṣitaṃ manaḥ kena prāṇaḥ prathamaḥ praiti yuktaḥ |\nkeneṣitāṃ vācam imāṃ vadanti cakṣuḥ śrotraṃ ka u devo yunakti || 1 ||',
        padaccheda:
          'केन । इषितम् । पतति । प्रेषितम् । मनः । केन । प्राणः । प्रथमः । प्रैति । युक्तः । केन । इषिताम् । वाचम् । इमाम् । वदन्ति । चक्षुः । श्रोत्रम् । कः । उ । देवः । युनक्ति ॥',
        anvaya:
          'मनः केन इषितं प्रेषितं (सत्) पतति ? प्रथमः प्राणः केन युक्तः (सन्) प्रैति ? केन इषिताम् इमां वाचं वदन्ति ? कः उ देवः चक्षुः श्रोत्रं (च) युनक्ति ?',
        meter: 'Triṣṭubh (Vedic)',
        translation:
          'Willed and directed by whom does the mind alight on its objects? Impelled by whom does the foremost vital breath proceed? Directed by whom do people utter this speech? Which radiant power yokes the eye and the ear?',
        philologicalNote: 'केनेषितम् = केन + इषितम् (Guṇa Sandhi: a + i → e). प्रैति = प्र + एति (Vṛddhi Sandhi: a + e → ai).',
        words: [
          {
            word: 'केन',
            iast: 'kena',
            rootOrStem: 'किम् (kim)',
            grammarTag: 'Tṛtīyā Ekavacana, M./N.',
            meaning: 'by whom',
          },
          {
            word: 'इषितम्',
            iast: 'iṣitam',
            rootOrStem: 'इष् + क्त (iṣ + kta)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'willed, impelled, desired',
          },
          {
            word: 'पतति',
            iast: 'patati',
            rootOrStem: 'पत् (pat, 1P)',
            grammarTag: 'Laṭ (Present), 3rd Sg.',
            meaning: 'falls upon, flies toward',
          },
          {
            word: 'मनः',
            iast: 'manaḥ',
            rootOrStem: 'मनस् (manas)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'the mind',
          },
          {
            word: 'प्राणः',
            iast: 'prāṇaḥ',
            rootOrStem: 'प्राण (prāṇa)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'vital breath / life-force',
          },
          {
            word: 'प्रैति',
            iast: 'praiti',
            rootOrStem: 'प्र + इ (pra + i, 2P)',
            grammarTag: 'Laṭ (Present), 3rd Sg.',
            meaning: 'goes forth, proceeds',
            sandhiNote: 'प्र + एति → प्रैति (Vṛddhi)',
          },
          {
            word: 'वाचम्',
            iast: 'vācam',
            rootOrStem: 'वाच् (vāc)',
            grammarTag: 'Dvitīyā Ekavacana, F.',
            meaning: 'speech, word',
          },
          {
            word: 'युनक्ति',
            iast: 'yunakti',
            rootOrStem: 'युज् (yuj, 7P)',
            grammarTag: 'Laṭ (Present), 3rd Sg.',
            meaning: 'yokes, directs, connects',
          },
        ],
      },
      {
        id: 'katha-1-3-14',
        ref: 'Kaṭha 1.3.14',
        sectionTitle: 'Kaṭha Upaniṣad — Arise, Awake',
        devanagari:
          'उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत ।\nक्षुरस्य धारा निशिता दुरत्यया दुर्गं पथस्तत्कवयो वदन्ति ॥ १४ ॥',
        iast: 'uttiṣṭhata jāgrata prāpya varān nibodhata |\nkṣurasya dhārā niśitā duratyayā durgaṃ pathas tat kavayo vadanti || 14 ||',
        padaccheda:
          'उत्तिष्ठत । जाग्रत । प्राप्य । वरान् । निबोधत । क्षुरस्य । धारा । निशिता । दुरत्यया । दुर्गम् । पथः । तत् । कवयः । वदन्ति ॥',
        anvaya: 'उत्तिष्ठत, जाग्रत, वरान् प्राप्य निबोधत । निशिता क्षुरस्य धारा दुरत्यया (यथा), तत् पथः दुर्गम् (इति) कवयः वदन्ति ।',
        translation:
          'Arise! Awake! Having approached the great teachers, realize the Truth. The sages declare that path to be impassable and hard to tread, like the sharpened edge of a razor.',
        words: [
          {
            word: 'उत्तिष्ठत',
            iast: 'uttiṣṭhata',
            rootOrStem: 'उद् + स्था (ud + sthā)',
            grammarTag: 'Loṭ (Imperative), 2nd Pl. P.',
            meaning: 'arise! stand up!',
          },
          {
            word: 'जाग्रत',
            iast: 'jāgrata',
            rootOrStem: 'जागृ (jāgṛ, 2P)',
            grammarTag: 'Loṭ (Imperative), 2nd Pl. P.',
            meaning: 'awake! be vigilant!',
          },
          {
            word: 'प्राप्य',
            iast: 'prāpya',
            rootOrStem: 'प्र + आप् + ल्यप् (pra + āp + lyap)',
            grammarTag: 'Avyaya (Absolutive Gerund)',
            meaning: 'having attained / approached',
          },
          {
            word: 'वरान्',
            iast: 'varān',
            rootOrStem: 'वर (vara)',
            grammarTag: 'Dvitīyā Bahuvacana, M.',
            meaning: 'the excellent ones / great preceptors',
          },
          {
            word: 'निबोधत',
            iast: 'nibodhata',
            rootOrStem: 'नि + बुध् (ni + budh)',
            grammarTag: 'Loṭ (Imperative), 2nd Pl. P.',
            meaning: 'understand deeply! realize!',
          },
          {
            word: 'क्षुरस्य',
            iast: 'kṣurasya',
            rootOrStem: 'क्षुर (kṣura)',
            grammarTag: 'Ṣaṣṭhī Ekavacana, M.',
            meaning: 'of a razor',
          },
          {
            word: 'दुरत्यया',
            iast: 'duratyayā',
            rootOrStem: 'दुरत्यय (duratyaya)',
            grammarTag: 'Prathamā Ekavacana, F.',
            meaning: 'difficult to cross',
          },
          {
            word: 'कवयः',
            iast: 'kavayaḥ',
            rootOrStem: 'कवि (kavi)',
            grammarTag: 'Prathamā Bahuvacana, M.',
            meaning: 'seers, wise sages',
          },
        ],
      },
      {
        id: 'mundaka-3-1-6',
        ref: 'Muṇḍaka 3.1.6',
        sectionTitle: 'Muṇḍaka Upaniṣad — Truth Alone Triumphs',
        devanagari:
          'सत्यमेव जयते नानृतं सत्येन पन्था विततो देवयानः ।\nयेनाक्रमन्त्यृषयो ह्याप्तकामा यत्र तत्सत्यस्य परमं निधानम् ॥ ६ ॥',
        iast: 'satyam eva jayate nānṛtaṃ satyena panthā vitato devayānaḥ |\nyenākramanty ṛṣayo hy āptakāmā yatra tat satyasya paramaṃ nidhānam || 6 ||',
        padaccheda:
          'सत्यम् । एव । जयते । न । अनृतम् । सत्येन । पन्थाः । विततः । देवयानः । येन । आक्रमन्ति । ऋषयः । हि । आप्तकामाः । यत्र । तत् । सत्यस्य । परमम् । निधानम् ॥',
        anvaya:
          'सत्यम् एव जयते, अनृतं न । सत्येन देवयानः पन्थाः विततः, येन हि आप्तकामाः ऋषयः आक्रमन्ति, यत्र तत् सत्यस्य परमं निधानम् (वर्तते) ।',
        translation:
          'Truth alone triumphs, never falsehood. By truth is laid out the divine path by which the seers whose desires are fulfilled ascend to where that supreme treasure of Truth abides.',
        words: [
          {
            word: 'सत्यम्',
            iast: 'satyam',
            rootOrStem: 'सत्य (satya)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'Truth, Reality',
          },
          {
            word: 'जयते',
            iast: 'jayate',
            rootOrStem: 'जि (ji, 1A)',
            grammarTag: 'Laṭ (Present) Ātmanepada, 3rd Sg.',
            meaning: 'prevails, triumphs',
          },
          {
            word: 'अनृतम्',
            iast: 'anṛtam',
            rootOrStem: 'अनृत (anṛta)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'falsehood, untruth',
            sandhiNote: 'न + अनृतम् → नानृतम् (Savarnadīrgha)',
          },
          {
            word: 'पन्थाः',
            iast: 'panthāḥ',
            rootOrStem: 'पथिन् (pathin)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'path, road',
          },
          {
            word: 'आप्तकामाः',
            iast: 'āptakāmāḥ',
            rootOrStem: 'आप्तकाम (āptakāma)',
            grammarTag: 'Bahuvrīhi Samāsa, Nom. Pl. M.',
            meaning: 'those whose desires are attained/fulfilled',
          },
          {
            word: 'निधानम्',
            iast: 'nidhānam',
            rootOrStem: 'निधान (nidhāna)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'abode, treasury, resting place',
          },
        ],
      },
      {
        id: 'taittiriya-1-11-1',
        ref: 'Taittirīya 1.11.1',
        sectionTitle: 'Taittirīya Upaniṣad — Śikṣāvallī Convocation',
        devanagari: 'सत्यं॒ वद । धर्मं॒ चर । स्वाध्याया᳚न्मा प्र॒मदः ।',
        iast: 'satyaṃ vada | dharmaṃ cara | svādhyāyān mā pramadaḥ |',
        padaccheda: 'सत्यम् । वद । धर्मम् । चर । स्वाध्यायात् । मा । प्रमदः ।',
        anvaya: 'सत्यं वद । धर्मं चर । स्वाध्यायात् मा प्रमदः ।',
        translation:
          'Speak the truth. Practice righteousness (dharma). Do not neglect self-study of sacred wisdom.',
        words: [
          {
            word: 'सत्यम्',
            iast: 'satyam',
            rootOrStem: 'सत्य (satya)',
            grammarTag: 'Dvitīyā Ekavacana, N.',
            meaning: 'truth',
          },
          {
            word: 'वद',
            iast: 'vada',
            rootOrStem: 'वद् (vad, 1P)',
            grammarTag: 'Loṭ (Imperative), 2nd Sg. P.',
            meaning: 'speak!',
          },
          {
            word: 'धर्मम्',
            iast: 'dharmam',
            rootOrStem: 'धर्म (dharma)',
            grammarTag: 'Dvitīyā Ekavacana, M.',
            meaning: 'righteous duty, dharma',
          },
          {
            word: 'चर',
            iast: 'cara',
            rootOrStem: 'चर् (car, 1P)',
            grammarTag: 'Loṭ (Imperative), 2nd Sg. P.',
            meaning: 'practice, walk in',
          },
          {
            word: 'स्वाध्यायात्',
            iast: 'svādhyāyāt',
            rootOrStem: 'स्वाध्याय (svādhyāya)',
            grammarTag: 'Pañcamī Ekavacana, M.',
            meaning: 'from daily study / recitation',
            sandhiNote: 'स्वाध्यायात् + मा → स्वाध्यायान्मा (Anunāsika Sandhi)',
          },
          {
            word: 'मा प्रमदः',
            iast: 'mā pramadaḥ',
            rootOrStem: 'प्र + मद् (pra + mad)',
            grammarTag: 'Aorist Injunctive, 2nd Sg.',
            meaning: 'do not swerve / be negligent',
          },
        ],
      },
    ],
  },
  {
    id: 'bhagavad-gita',
    title: 'Bhagavad Gītā',
    sanskritTitle: 'श्रीमद्भगवद्गीता',
    category: 'Itihāsa / Gītā',
    subTitle: 'Chapter 2 · Chapter 4 · Chapter 12 · Chapter 18',
    description:
      'Classical Anuṣṭubh and Triṣṭubh verses with complete pada-ccheda, sandhi annotations, and Kāraka-aware word meanings.',
    verses: [
      {
        id: 'bg-2-47',
        ref: 'Bhagavad Gītā 2.47',
        sectionTitle: 'Chapter 2 — Sāṅkhya Yoga (Karma-Adhikāra)',
        devanagari:
          'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥ ४७ ॥',
        iast: 'karmaṇy evādhikāras te mā phaleṣu kadācana |\nmā karmaphalahetur bhūr mā te saṅgo ’stv akarmaṇi || 47 ||',
        padaccheda:
          'कर्मणि । एव । अधिकारः । ते । मा । फलेषु । कदाचन । मा । कर्मफलहेतुः । भूः । मा । ते । सङ्गः । अस्तु । अकर्मणि ॥',
        anvaya:
          'ते अधिकारः कर्मणि एव (अस्ति), फलेषु कदाचन मा (अस्तु) । (त्वं) कर्मफलहेतुः मा भूः । अकर्मणि ते सङ्गः मा अस्तु ।',
        meter: 'Anuṣṭubh (Śloka)',
        translation:
          'Your right is to action alone, never to its fruits. Let not the fruit of action be your motive, nor let your attachment be toward inaction.',
        philologicalNote:
          'कर्मण्येव = कर्मणि + एव (Yaṇ Sandhi: i → y). सङ्गोऽस्त्वकर्मणि = सङ्गः + अस्तु + अकर्मणि (Visarga Utva + Pūrvarūpa + Yaṇ).',
        words: [
          {
            word: 'कर्मणि',
            iast: 'karmaṇi',
            rootOrStem: 'कर्मन् (karman)',
            grammarTag: 'Saptamī Ekavacana, N.',
            meaning: 'in action, toward duty',
          },
          {
            word: 'अधिकारः',
            iast: 'adhikāraḥ',
            rootOrStem: 'अधिकार (adhikāra)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'right, jurisdiction, eligibility',
          },
          {
            word: 'ते',
            iast: 'te',
            rootOrStem: 'युष्मद् (yuṣmad)',
            grammarTag: 'Ṣaṣṭhī Ekavacana (Enclitic)',
            meaning: 'your, of you',
          },
          {
            word: 'फलेषु',
            iast: 'phaleṣu',
            rootOrStem: 'फल (phala)',
            grammarTag: 'Saptamī Bahuvacana, N.',
            meaning: 'in the fruits / results',
          },
          {
            word: 'कर्मफलहेतुः',
            iast: 'karmaphalahetuḥ',
            rootOrStem: 'कर्मफलहेतु',
            grammarTag: 'Ṣaṣṭhī Tatpuruṣa, Nom. Sg. M.',
            meaning: 'motivated by the fruit of action',
          },
          {
            word: 'मा भूः',
            iast: 'mā bhūḥ',
            rootOrStem: 'भू (bhū, 1P)',
            grammarTag: 'Luṅ (Aorist Injunctive), 2nd Sg.',
            meaning: 'do not become',
          },
          {
            word: 'अकर्मणि',
            iast: 'akarmaṇi',
            rootOrStem: 'अकर्मन् (akarman)',
            grammarTag: 'Saptamī Ekavacana, N.',
            meaning: 'in inaction / abstention from duty',
          },
        ],
      },
      {
        id: 'bg-4-7',
        ref: 'Bhagavad Gītā 4.7',
        sectionTitle: 'Chapter 4 — Jñāna-Karma-Saṃnyāsa Yoga',
        devanagari:
          'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥ ७ ॥',
        iast: 'yadā yadā hi dharmasya glānir bhavati bhārata |\nabhyutthānam adharmasya tadātmānaṃ sṛjāmy aham || 7 ||',
        padaccheda:
          'यदा । यदा । हि । धर्मस्य । ग्लानिः । भवति । भारत । अभ्युत्थानम् । अधर्मस्य । तदा । आत्मानम् । सृजामि । अहम् ॥',
        anvaya:
          'भारत ! यदा यदा हि धर्मस्य ग्लानिः अधर्मस्य अभ्युत्थानं (च) भवति, तदा अहम् आत्मानं सृजामि ।',
        meter: 'Anuṣṭubh (Śloka)',
        translation:
          'Whenever there is a decline of dharma, O Bhārata, and a rise of adharma, then I manifest Myself.',
        words: [
          {
            word: 'यदा यदा',
            iast: 'yadā yadā',
            rootOrStem: 'यदा (yadā)',
            grammarTag: 'Avyaya (Correlative Adverb)',
            meaning: 'whenever',
          },
          {
            word: 'धर्मस्य',
            iast: 'dharmasya',
            rootOrStem: 'धर्म (dharma)',
            grammarTag: 'Ṣaṣṭhī Ekavacana, M.',
            meaning: 'of righteousness / dharma',
          },
          {
            word: 'ग्लानिः',
            iast: 'glāniḥ',
            rootOrStem: 'ग्लानि (glāni)',
            grammarTag: 'Prathamā Ekavacana, F.',
            meaning: 'decline, waning, exhaustion',
          },
          {
            word: 'अभ्युत्थानम्',
            iast: 'abhyutthānam',
            rootOrStem: 'अभि + उद् + स्था + ल्युट्',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'ascendancy, uprising',
          },
          {
            word: 'आत्मानम्',
            iast: 'ātmānam',
            rootOrStem: 'आत्मन् (ātman)',
            grammarTag: 'Dvitīyā Ekavacana, M.',
            meaning: 'Myself',
          },
          {
            word: 'सृजामि',
            iast: 'sṛjāmi',
            rootOrStem: 'सृज् (sṛj, 6P)',
            grammarTag: 'Laṭ (Present), 1st Sg. P.',
            meaning: 'I manifest / project forth',
          },
        ],
      },
      {
        id: 'bg-18-66',
        ref: 'Bhagavad Gītā 18.66',
        sectionTitle: 'Chapter 18 — Mokṣa-Saṃnyāsa Yoga',
        devanagari:
          'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज ।\nअहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥ ६६ ॥',
        iast: 'sarvadharmān parityajya mām ekaṃ śaraṇaṃ vraja |\nahaṃ tvāṃ sarvapāpebhyo mokṣayiṣyāmi mā śucaḥ || 66 ||',
        padaccheda:
          'सर्वधर्मान् । परित्यज्य । माम् । एकम् । शरणम् । व्रज । अहम् । त्वाम् । सर्वपापेभ्यः । मोक्षयिष्यामि । मा । शुचः ॥',
        anvaya:
          'सर्वधर्मान् परित्यज्य माम् एकं शरणं व्रज । अहं त्वां सर्वपापेभ्यः मोक्षयिष्यामि, मा शुचः ।',
        meter: 'Anuṣṭubh (Śloka)',
        translation:
          'Relinquishing all dharmas, take refuge in Me alone. I shall liberate you from all sins; do not grieve.',
        words: [
          {
            word: 'सर्वधर्मान्',
            iast: 'sarvadharmān',
            rootOrStem: 'सर्वधर्म (sarvadharma)',
            grammarTag: 'Karmadhāraya Samāsa, Acc. Pl. M.',
            meaning: 'all duties / religious prescriptions',
          },
          {
            word: 'परित्यज्य',
            iast: 'parityajya',
            rootOrStem: 'परि + त्यज् + ल्यप्',
            grammarTag: 'Avyaya (Absolutive Gerund)',
            meaning: 'having completely relinquished',
          },
          {
            word: 'शरणम्',
            iast: 'śaraṇam',
            rootOrStem: 'शरण (śaraṇa)',
            grammarTag: 'Dvitīyā Ekavacana, N.',
            meaning: 'refuge, shelter',
          },
          {
            word: 'व्रज',
            iast: 'vraja',
            rootOrStem: 'व्रज् (vraj, 1P)',
            grammarTag: 'Loṭ (Imperative), 2nd Sg. P.',
            meaning: 'go! take refuge!',
          },
          {
            word: 'सर्वपापेभ्यः',
            iast: 'sarvapāpebhyaḥ',
            rootOrStem: 'सर्वपाप (sarvapāpa)',
            grammarTag: 'Pañcamī Bahuvacana, N.',
            meaning: 'from all sins / blemishes',
          },
          {
            word: 'मोक्षयिष्यामि',
            iast: 'mokṣayiṣyāmi',
            rootOrStem: 'मुच् + णिच् (muc + ṇic)',
            grammarTag: 'Lṛṭ (Future Causative), 1st Sg.',
            meaning: 'I shall liberate',
          },
          {
            word: 'मा शुचः',
            iast: 'mā śucaḥ',
            rootOrStem: 'शुच् (śuc, 1P)',
            grammarTag: 'Luṅ (Aorist Injunctive), 2nd Sg.',
            meaning: 'do not grieve',
          },
        ],
      },
    ],
  },
  {
    id: 'ashtavakra-gita',
    title: 'Aṣṭāvakra Gītā',
    sanskritTitle: 'अष्टावक्रगीता',
    category: 'Advaita',
    subTitle: 'Prakaraṇa 1 (Ātma-Prakāśa) · Prakaraṇa 2',
    description:
      'Direct non-dual Advaita dialogue between King Janaka and Sage Aṣṭāvakra, ideal for studying predicate nominatives and abstract nouns.',
    verses: [
      {
        id: 'ag-1-1',
        ref: 'Aṣṭāvakra Gītā 1.1',
        sectionTitle: 'Chapter 1 — Janaka’s Three Questions',
        devanagari:
          'कथं ज्ञानमवाप्नोति कथं मुक्तिर्भविष्यति ।\nवैराग्यं च कथं प्राप्तमेतद्ब्रूहि मम प्रभो ॥ १ ॥',
        iast: 'kathaṃ jñānam avāpnoti kathaṃ muktir bhaviṣyati |\nvairāgyaṃ ca kathaṃ prāptam etad brūhi mama prabho || 1 ||',
        padaccheda:
          'कथम् । ज्ञानम् । अवाप्नोति । कथम् । मुक्तिः । भविष्यति । वैराग्यम् । च । कथम् । प्राप्तम् । एतत् । ब्रूहि । मम । प्रभो ॥',
        anvaya:
          'प्रभो ! (जनः) कथं ज्ञानम् अवाप्नोति ? कथं मुक्तिः भविष्यति ? कथं च वैराग्यं प्राप्तम् (भवति) ? एतत् मम ब्रूहि ।',
        meter: 'Anuṣṭubh (Śloka)',
        translation:
          'O Master, how does one attain knowledge? How will liberation come about? And how is dispassion achieved? Tell me this.',
        words: [
          {
            word: 'कथम्',
            iast: 'katham',
            rootOrStem: 'कथम् (katham)',
            grammarTag: 'Avyaya (Interrogative Adverb)',
            meaning: 'how, in what manner',
          },
          {
            word: 'ज्ञानम्',
            iast: 'jñānam',
            rootOrStem: 'ज्ञान (jñāna)',
            grammarTag: 'Dvitīyā Ekavacana, N.',
            meaning: 'knowledge, wisdom',
          },
          {
            word: 'अवाप्नोति',
            iast: 'avāpnoti',
            rootOrStem: 'अव + आप् (ava + āp, 5P)',
            grammarTag: 'Laṭ (Present), 3rd Sg. P.',
            meaning: 'attains, obtains',
          },
          {
            word: 'मुक्तिः',
            iast: 'muktiḥ',
            rootOrStem: 'मुक्ति (mukti)',
            grammarTag: 'Prathamā Ekavacana, F.',
            meaning: 'liberation, freedom',
          },
          {
            word: 'वैराग्यम्',
            iast: 'vairāgyam',
            rootOrStem: 'वैराग्य (vairāgya)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'dispassion, non-attachment',
          },
          {
            word: 'ब्रूहि',
            iast: 'brūhi',
            rootOrStem: 'ब्रू (brū, 2P)',
            grammarTag: 'Loṭ (Imperative), 2nd Sg. P.',
            meaning: 'speak! tell!',
          },
          {
            word: 'प्रभो',
            iast: 'prabho',
            rootOrStem: 'प्रभु (prabhu)',
            grammarTag: 'Sambodhana Ekavacana, M.',
            meaning: 'O Lord / O Master',
          },
        ],
      },
      {
        id: 'ag-1-4',
        ref: 'Aṣṭāvakra Gītā 1.4',
        sectionTitle: 'Chapter 1 — Beyond the Four Stages',
        devanagari:
          'यदि देहं पृथक्कृत्य चिति विश्राम्य तिष्ठसि ।\nअधुनैव सुखी शान्तो बन्धमुक्तो भविष्यसि ॥ ४ ॥',
        iast: 'yadi dehaṃ pṛthak kṛtya citi viśrāmya tiṣṭhasi |\nadhunaiva sukhī śānto bandhamukto bhaviṣyasi || 4 ||',
        padaccheda:
          'यदि । देहम् । पृथक् । कृत्वा । चिति । विश्राम्य । तिष्ठसि । अधुना । एव । सुखी । शान्तः । बन्धमुक्तः । भविष्यसि ॥',
        anvaya:
          'यदि देहं पृथक् कृत्य चिति विश्राम्य तिष्ठसि, (तर्हि) अधुना एव सुखी शान्तः बन्धमुक्तः (च) भविष्यसि ।',
        meter: 'Anuṣṭubh (Śloka)',
        translation:
          'If, separating yourself from the body, you rest in pure Consciousness, then right now you will become happy, peaceful, and free from bondage.',
        philologicalNote:
          'Notice "पृथक्कृत्य" uses the compound-forming suffix क्त्वा/ल्यप् (kṛtya) with the indeclinable pṛthak; "चिति" is Saptamī singular of "चित्" (Consciousness).',
        words: [
          {
            word: 'देहम्',
            iast: 'deham',
            rootOrStem: 'देह (deha)',
            grammarTag: 'Dvitīyā Ekavacana, M./N.',
            meaning: 'the body',
          },
          {
            word: 'पृथक्कृत्य',
            iast: 'pṛthak kṛtya',
            rootOrStem: 'पृथक् + कृ + ल्यप्',
            grammarTag: 'Avyaya (Gerund)',
            meaning: 'having set apart / detached',
          },
          {
            word: 'चिति',
            iast: 'citi',
            rootOrStem: 'चित् (cit)',
            grammarTag: 'Saptamī Ekavacana, F.',
            meaning: 'in pure Consciousness',
          },
          {
            word: 'विश्राम्य',
            iast: 'viśrāmya',
            rootOrStem: 'वि + श्रम् + ल्यप्',
            grammarTag: 'Avyaya (Gerund)',
            meaning: 'having rested / abiding at ease',
          },
          {
            word: 'अधुनैव',
            iast: 'adhunaiva',
            rootOrStem: 'अधुना + एव',
            grammarTag: 'Avyaya (Vṛddhi Sandhi)',
            meaning: 'right now, this very instant',
          },
          {
            word: 'बन्धमुक्तः',
            iast: 'bandhamuktaḥ',
            rootOrStem: 'बन्धमुक्त (bandhamukta)',
            grammarTag: 'Pañcamī Tatpuruṣa, Nom. Sg. M.',
            meaning: 'freed from bondage',
          },
        ],
      },
    ],
  },
  {
    id: 'vishnu-sahasranama',
    title: 'Viṣṇu Sahasranāma',
    sanskritTitle: 'श्रीविष्णुसहस्रनामस्तोत्रम्',
    category: 'Stotra',
    subTitle: 'Dhyāna Śloka · Opening Stotra Verses',
    description:
      'Mahābhārata (Anuśāsana Parva) hymn rich in Bahuvrīhi, Tatpuruṣa, and Karmadhāraya compounds—a goldmine for learning Sanskrit samāsa.',
    verses: [
      {
        id: 'vsn-dhyana-1',
        ref: 'Dhyāna Śloka 1',
        sectionTitle: 'Dhyāna — Meditation on Śrī Viṣṇu',
        devanagari:
          'शुक्लाम्बरधरं विष्णुं शशिवर्णं चतुर्भुजम् ।\nप्रसन्नवदनं ध्यायेत्सर्वविघ्नोपशान्तये ॥ १ ॥',
        iast: 'śuklāmbaradharaṃ viṣṇuṃ śaśivarṇaṃ caturbhujam |\nprasannavadanaṃ dhyāyet sarvavighnopaśāntaye || 1 ||',
        padaccheda:
          'शुक्लाम्बरधरम् । विष्णुम् । शशिवर्णम् । चतुर्भुजम् । प्रसन्नवदनम् । ध्यायेत् । सर्वविघ्नोपशान्तये ॥',
        anvaya:
          'सर्वविघ्नोपशान्तये शुक्लाम्बरधरं शशिवर्णं चतुर्भुजं प्रसन्नवदनं विष्णुं ध्यायेत् ।',
        meter: 'Anuṣṭubh (Śloka)',
        translation:
          'For the pacification of all obstacles, one should meditate upon Viṣṇu, who wears white garments, is luminous as the moon, four-armed, and serene-faced.',
        words: [
          {
            word: 'शुक्लाम्बरधरम्',
            iast: 'śuklāmbaradharam',
            rootOrStem: 'शुक्ल + अम्बर + धर',
            grammarTag: 'Upapada Tatpuruṣa, Acc. Sg. M.',
            meaning: 'wearer of white garments',
          },
          {
            word: 'शशिवर्णम्',
            iast: 'śaśivarṇam',
            rootOrStem: 'शशिन् + वर्ण',
            grammarTag: 'Bahuvrīhi Samāsa, Acc. Sg. M.',
            meaning: 'moon-complexioned / lustrous like the moon',
          },
          {
            word: 'चतुर्भुजम्',
            iast: 'caturbhujam',
            rootOrStem: 'चतुर् + भुज',
            grammarTag: 'Bahuvrīhi Samāsa, Acc. Sg. M.',
            meaning: 'having four arms',
          },
          {
            word: 'प्रसन्नवदनम्',
            iast: 'prasannavadanam',
            rootOrStem: 'प्रसन्न + वदन',
            grammarTag: 'Bahuvrīhi Samāsa, Acc. Sg. M.',
            meaning: 'having a gracious, serene countenance',
          },
          {
            word: 'ध्यायेत्',
            iast: 'dhyāyet',
            rootOrStem: 'ध्यै (dhyai, 1P)',
            grammarTag: 'Vidhiliṅ (Optative), 3rd Sg. P.',
            meaning: 'one should meditate upon',
          },
          {
            word: 'सर्वविघ्नोपशान्तये',
            iast: 'sarvavighnopaśāntaye',
            rootOrStem: 'सर्वविघ्न + उपशान्ति',
            grammarTag: 'Caturthī Ekavacana, F.',
            meaning: 'for the complete quieting of all obstacles',
          },
        ],
      },
      {
        id: 'vsn-1',
        ref: 'Stotra Śloka 1 (Names 1–9)',
        sectionTitle: 'Opening Nāma Sequence',
        devanagari:
          'विश्वं विष्णुर्वषट्कारो भूतभव्यभवत्प्रभुः ।\nभूतकृद्भूतभृद्भावो भूतात्मा भूतभावनः ॥ १ ॥',
        iast: 'viśvaṃ viṣṇur vaṣaṭkāro bhūtabhavyabhavatprabhuḥ |\nbhūtakṛd bhūtabhṛd bhāvo bhūtātmā bhūtabhāvanaḥ || 1 ||',
        padaccheda:
          'विश्वम् । विष्णुः । वषट्कारः । भूतभव्यभवत्प्रभुः । भूतकृत् । भूतभृत् । भावः । भूतात्मा । भूतभावनः ॥',
        anvaya: 'विश्वम्, विष्णुः, वषट्कारः, भूतभव्यभवत्प्रभुः, भूतकृत्, भूतभृत्, भावः, भूतात्मा, भूतभावनः (इति नामानि) ।',
        meter: 'Anuṣṭubh (Śloka)',
        translation:
          'The Universe itself (Viśvam), All-Pervading (Viṣṇuḥ), Invocation of sacrifice (Vaṣaṭkāraḥ), Lord of past, future, and present (Bhūtabhavyabhavatprabhuḥ), Creator of beings (Bhūtakṛt), Sustainer of beings (Bhūtabhṛt), Pure Existence (Bhāvaḥ), Inner Self of all beings (Bhūtātmā), and Nourisher of beings (Bhūtabhāvanaḥ).',
        words: [
          {
            word: 'विश्वम्',
            iast: 'viśvam',
            rootOrStem: 'विश्व (viśva)',
            grammarTag: 'Prathamā Ekavacana, N.',
            meaning: 'the entirety of the cosmos (root viś, to enter/pervade)',
          },
          {
            word: 'विष्णुः',
            iast: 'viṣṇuḥ',
            rootOrStem: 'विष् + नु (viṣ + nu)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'the All-Pervader',
          },
          {
            word: 'भूतभव्यभवत्प्रभुः',
            iast: 'bhūtabhavyabhavatprabhuḥ',
            rootOrStem: 'भूत + भव्य + भवत् + प्रभु',
            grammarTag: 'Dvandva-garbha Tatpuruṣa, Nom. Sg. M.',
            meaning: 'Lord of past, future, and present',
          },
          {
            word: 'भूतकृत्',
            iast: 'bhūtakṛt',
            rootOrStem: 'भूत + कृ + क्विप्',
            grammarTag: 'Upapada Tatpuruṣa, Nom. Sg. M.',
            meaning: 'creator of all beings',
          },
          {
            word: 'भूतभृत्',
            iast: 'bhūtabhṛt',
            rootOrStem: 'भूत + भृ + क्विप्',
            grammarTag: 'Upapada Tatpuruṣa, Nom. Sg. M.',
            meaning: 'bearer/sustainer of all beings',
          },
          {
            word: 'भूतात्मा',
            iast: 'bhūtātmā',
            rootOrStem: 'भूत + आत्मन्',
            grammarTag: 'Ṣaṣṭhī Tatpuruṣa, Nom. Sg. M.',
            meaning: 'the Self of all beings',
          },
        ],
      },
    ],
  },
  {
    id: 'sri-rudram',
    title: 'Śrī Rudram (Namakam)',
    sanskritTitle: 'श्रीरुद्रप्रश्नः (नमकम्)',
    category: 'Veda (Yajurveda)',
    subTitle: 'Kṛṣṇa Yajurveda Taittirīya Saṃhitā 4.5',
    description:
      'Vedic prose-mantra homage with toggleable Taittirīya svara marks (udātta, anudātta, svarita) and pada-level analysis.',
    hasVedicAccents: true,
    verses: [
      {
        id: 'rudram-1-1',
        ref: 'Namakam Anuvāka 1.1',
        sectionTitle: 'Anuvāka 1 — Appeasing Rudra’s Wrath',
        devanagari:
          'ॐ नमो॑ भगवते रु॒द्राय॑ ॥\nनम॑स्ते रुद्र म॒न्यव॑ उ॒तोत॒ इष॑वे॒ नमः॑ ।\nनम॑स्ते अस्तु॒ धन्व॑ने बा॒हुभ्या॑मु॒त ते॒ नमः॑ ॥',
        iast: 'oṃ namo bhagavate rudrāya ||\nnamas te rudra manyava utota iṣave namaḥ |\nnamas te astu dhanvane bāhubhyām uta te namaḥ ||',
        padaccheda:
          'नमः । ते । रुद्र । मन्यवे । उत । उत । इषवे । नमः । नमः । ते । अस्तु । धन्वने । बाहुभ्याम् । उत । ते । नमः ॥',
        anvaya:
          'हे रुद्र ! ते मन्यवे नमः । उत उत (ते) इषवे नमः । ते धन्वने नमः अस्तु । उत ते बाहुभ्याम् (अपि) नमः ।',
        meter: 'Vedic Anuṣṭubh',
        translation:
          'Salutations to the Revered Rudra. Salutations to Your righteous fury, O Rudra, and salutations to Your arrow! Salutations be to Your bow, and salutations also to Your two arms.',
        philologicalNote:
          'Notice "नमः" governs Caturthī Vibhakti (Dative case: रुद्राय, मन्यवे, इषवे, धन्वने, बाहुभ्याम्) by Pāṇini 2.3.16 नमःस्वस्तिस्वाहास्वधालंवषड्योगाच्च.',
        words: [
          {
            word: 'नमः',
            iast: 'namaḥ',
            rootOrStem: 'नमस् (namas)',
            grammarTag: 'Avyaya (governs Caturthī)',
            meaning: 'salutation, reverence',
          },
          {
            word: 'ते',
            iast: 'te',
            rootOrStem: 'युष्मद् (yuṣmad)',
            grammarTag: 'Caturthī / Ṣaṣṭhī Sg.',
            meaning: 'to You / Your',
          },
          {
            word: 'रुद्र',
            iast: 'rudra',
            rootOrStem: 'रुद्र (rudra)',
            grammarTag: 'Sambodhana Ekavacana, M.',
            meaning: 'O Rudra',
          },
          {
            word: 'मन्यवे',
            iast: 'manyave',
            rootOrStem: 'मन्यु (manyu)',
            grammarTag: 'Caturthī Ekavacana, M.',
            meaning: 'to (Your) righteous wrath / ardor',
          },
          {
            word: 'इषवे',
            iast: 'iṣave',
            rootOrStem: 'इषु (iṣu)',
            grammarTag: 'Caturthī Ekavacana, M./F.',
            meaning: 'to (Your) arrow',
          },
          {
            word: 'धन्वने',
            iast: 'dhanvane',
            rootOrStem: 'धन्वन् (dhanvan)',
            grammarTag: 'Caturthī Ekavacana, N.',
            meaning: 'to (Your) bow',
          },
          {
            word: 'बाहुभ्याम्',
            iast: 'bāhubhyām',
            rootOrStem: 'बाहु (bāhu)',
            grammarTag: 'Caturthī Dvivacana, M.',
            meaning: 'to (Your) two arms',
          },
        ],
      },
      {
        id: 'rudram-8-1',
        ref: 'Namakam Anuvāka 8 (Pañcākṣarī)',
        sectionTitle: 'Anuvāka 8 — Heart of Śrī Rudram',
        devanagari:
          'नमः॑ श॒म्भवाय॑ च मयोभ॒वाय॑ च॒\nनमः॑ शङ्क॒राय॑ च मयस्क॒राय॑ च॒\nनमः॑ शि॒वाय॑ च शि॒वत॑राय च ॥',
        iast: 'namaḥ śambhavāya ca mayobhavāya ca\nnamaḥ śaṅkarāya ca mayaskarāya ca\nnamaḥ śivāya ca śivatarāya ca ||',
        padaccheda:
          'नमः । शम्भवाय । च । मयोभवाय । च । नमः । शङ्कराय । च । मयस्कराय । च । नमः । शिवाय । च । शिवतराय । च ॥',
        anvaya:
          'शम्भवाय च मयोभवाय च नमः । शङ्कराय च मयस्कराय च नमः । शिवाय च शिवतराय च नमः ।',
        translation:
          'Salutations to Him who is the source of peace/happiness here and of bliss hereafter; salutations to the maker of peace and the maker of spiritual joy; salutations to the Auspicious One (Śiva) and the Most Auspicious One (Śivatara).',
        words: [
          {
            word: 'शम्भवाय',
            iast: 'śambhavāya',
            rootOrStem: 'शम् + भव (śam + bhava)',
            grammarTag: 'Caturthī Ekavacana, M.',
            meaning: 'to the source of peace & well-being',
          },
          {
            word: 'मयोभवाय',
            iast: 'mayobhavāya',
            rootOrStem: 'मयस् + भव (mayas + bhava)',
            grammarTag: 'Caturthī Ekavacana, M.',
            meaning: 'to the source of transcendental bliss',
          },
          {
            word: 'शङ्कराय',
            iast: 'śaṅkarāya',
            rootOrStem: 'शम् + कर (śam + kara)',
            grammarTag: 'Caturthī Ekavacana, M.',
            meaning: 'to the bestower of peace',
          },
          {
            word: 'मयस्कराय',
            iast: 'mayaskarāya',
            rootOrStem: 'मयस् + कर (mayas + kara)',
            grammarTag: 'Caturthī Ekavacana, M.',
            meaning: 'to the creator of supreme delight',
          },
          {
            word: 'शिवाय',
            iast: 'śivāya',
            rootOrStem: 'शिव (śiva)',
            grammarTag: 'Caturthī Ekavacana, M.',
            meaning: 'to the Auspicious One',
          },
          {
            word: 'शिवतराय',
            iast: 'śivatarāya',
            rootOrStem: 'शिव + तरप् (śiva + tarap)',
            grammarTag: 'Comparative Caturthī Sg. M.',
            meaning: 'to the Exceedingly Auspicious One',
          },
        ],
      },
    ],
  },
  {
    id: 'chamakam',
    title: 'Chamakam',
    sanskritTitle: 'चमकप्रश्नः',
    category: 'Veda (Yajurveda)',
    subTitle: 'Kṛṣṇa Yajurveda Taittirīya Saṃhitā 4.7',
    description:
      'Litany of Vedic aspirations paired with "ca me" (may these be granted unto me), featuring systematic accusative/nominative pairs.',
    hasVedicAccents: true,
    verses: [
      {
        id: 'chamakam-1-1',
        ref: 'Chamakam Anuvāka 1.1',
        sectionTitle: 'Anuvāka 1 — Vitality, Speech & Harmony',
        devanagari:
          'अग्ना॑विष्णू स॒जोष॑से॒मा व॑र्धन्तु वां॒ गिरः॑ ।\nद्यु॒म्नैर्वाजे॑भि॒राग॑तम् ॥\nवाज॑श्च मे प्रस॒वश्च॑ मे॒ प्रय॑तिश्च मे॒ प्रसि॑तिश्च मे\nधी॒तिश्च॑ मे॒ क्रतु॑श्च मे॒ स्वर॑श्च मे॒ श्लोक॑श्च मे ॥',
        iast: 'agnāviṣṇū sajoṣasemā vardhantu vāṃ giraḥ |\ndyumnair vājebhir āgatam ||\nvājaś ca me prasavaś ca me prayatiś ca me prasitiś ca me\ndhītiś ca me kratuś ca me svaraś ca me ślokaś ca me ||',
        padaccheda:
          'अग्नाविष्णू । सजोषसा । इमाः । वर्धन्तु । वाम् । गिरः । द्युम्नैः । वाजेभिः । आगतम् । वाजः । च । मे । प्रसवः । च । मे । प्रयतिः । च । मे । प्रसितिः । च । मे । धीतिः । च । मे । क्रतुः । च । मे । स्वरः । च । मे । श्लोकः । च । मे ॥',
        anvaya:
          'हे अग्नाविष्णू ! सजोषसा (युवाम्) इमाः गिरः वां वर्धन्तु । द्युम्नैः वाजेभिः आगतम् । मे वाजः च, मे प्रसवः च, मे प्रयतिः च, मे प्रसितिः च, मे धीतिः च, मे क्रतुः च, मे स्वरः च, मे श्लोकः च (कल्पताम्) ।',
        translation:
          'O Agni and Viṣṇu, united in harmony, may these hymns magnify You both; come unto us with radiance and strength. May nourishment and vitality, endeavor and accomplishment, contemplative insight and resolute will, musical resonance and Vedic praise be mine.',
        philologicalNote:
          'Notice how visarga before "च" systematically turns into "श्" (Ścutva Visarga Sandhi): वाजः + च → वाजश्च, स्वरः + च → स्वरश्च.',
        words: [
          {
            word: 'अग्नाविष्णू',
            iast: 'agnāviṣṇū',
            rootOrStem: 'अग्नि + विष्णु',
            grammarTag: 'Devatā-Dvandva, Voc. Dual M.',
            meaning: 'O Agni and Viṣṇu together',
          },
          {
            word: 'वाजः',
            iast: 'vājaḥ',
            rootOrStem: 'वाज (vāja)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'nourishment, vigor, strength',
          },
          {
            word: 'प्रसवः',
            iast: 'prasavaḥ',
            rootOrStem: 'प्रसव (prasava)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'vital impulse / generative power',
          },
          {
            word: 'धीतिः',
            iast: 'dhītiḥ',
            rootOrStem: 'धीति (dhīti)',
            grammarTag: 'Prathamā Ekavacana, F.',
            meaning: 'contemplative thought, insight',
          },
          {
            word: 'क्रतुः',
            iast: 'kratuḥ',
            rootOrStem: 'क्रतु (kratu)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'sacrificial resolve, purposeful will',
          },
          {
            word: 'स्वरः',
            iast: 'svaraḥ',
            rootOrStem: 'स्वर (svara)',
            grammarTag: 'Prathamā Ekavacana, M.',
            meaning: 'sacred intonation, pitch',
          },
          {
            word: 'मे',
            iast: 'me',
            rootOrStem: 'अस्मद् (asmad)',
            grammarTag: 'Ṣaṣṭhī / Caturthī Sg. (Enclitic)',
            meaning: 'unto me / mine',
          },
        ],
      },
    ],
  },
  {
    id: 'panchatantra-mitrabheda',
    title: 'Pañcatantra (Mitrabheda)',
    sanskritTitle: 'पञ्चतन्त्रम् (मित्रभेदः)',
    category: 'Fables & Stories / Niti Shastra',
    subTitle: 'The Tale of the Monkey and the Wedge (वानरकीलप्रसङ्गः)',
    description:
      'Classic Sanskrit animal fable prose from Viṣṇuśarman illustrating practical statecraft, cause-and-effect thinking, and unwise interference.',
    verses: [
      {
        id: 'pt-1-para-1',
        ref: 'Mitrabheda Kathā 1',
        sectionTitle: 'Paragraph 1 — The Carpenter and the Wedge',
        devanagari:
          'कस्मिंश्चिद्वने कश्चित् काष्ठकारः स्वगृहनिर्माणार्थं महन्तं वृक्षं करपत्रेण द्विधा छिनत्ति स्म।\nतदा तस्य मध्याह्ने भोजनवेला अभवत्। स च काष्ठस्य मध्ये खण्डितं काष्ठं स्थापयित्वा भोजनार्थं गृहं गतः।',
        iast: 'kasmiṃścid vane kaścit kāṣṭhakāraḥ svagṛhanirmānārthaṃ mahantaṃ vṛkṣaṃ karapatreṇa dvidhā chinatti sma |\ntadā tasya madhyāhne bhojanavelā abhavat | sa ca kāṣṭhasya madhye khaṇḍitaṃ kāṣṭhaṃ sthāpayitvā bhojanārthaṃ gṛhaṃ gataḥ ||',
        padaccheda: 'कस्मिन् । चित् । वने । कः । चित् । काष्ठकारः । स्वगृहनिर्माणार्थम् । महन्तम् । वृक्षम् । करपत्रेण । द्विधा । छिनत्ति । स्म । तदा । तस्य । मध्याह्ने । भोजनवेला । अभवत् । सः । च । काष्ठस्य । मध्ये । खण्डितम् । काष्ठम् । स्थापयित्वा । भोजनार्थम् । गृहम् । गतः ॥',
        anvaya: 'कस्मिंश्चिद् वने कश्चित् काष्ठकारः स्वगृहनिर्माणार्थं करपत्रेण महन्तं वृक्षं द्विधा छिनत्ति स्म । तदा तस्य मध्याह्ने भोजनवेला अभवत् । स च काष्ठस्य मध्ये खण्डितं काष्ठं (कीलम्) स्थापयित्वा भोजनार्थं गृहं गतः ।',
        translation:
          'In a certain forest, a carpenter was cutting a large tree in two with a saw for building his house. Then midday mealtime arrived for him. He placed a wooden wedge into the middle of the cut log and went home for his meal.',
        words: [
          { word: 'काष्ठकारः', iast: 'kāṣṭhakāraḥ', rootOrStem: 'काष्ठकार (kāṣṭhakāra)', grammarTag: 'Prathamā Ekavacana, M.', meaning: 'carpenter' },
          { word: 'करपत्रेण', iast: 'karapatreṇa', rootOrStem: 'करपत्र (karapatra)', grammarTag: 'Tṛtīyā Ekavacana, N.', meaning: 'with a saw (hand-leaf)' },
          { word: 'छिनत्ति', iast: 'chinatti', rootOrStem: 'छिद् (chid, 7P)', grammarTag: 'Laṭ (Present), 3rd Sg.', meaning: 'cuts, splits' },
          { word: 'स्थापयित्वा', iast: 'sthāpayitvā', rootOrStem: 'स्था + णिच् + क्त्वा', grammarTag: 'Avyaya (Gerund)', meaning: 'having placed / inserted' }
        ]
      },
      {
        id: 'pt-1-para-2',
        ref: 'Mitrabheda Kathā 2',
        sectionTitle: 'Paragraph 2 — The Intrusion of the Monkeys',
        devanagari:
          'तस्मिन्नन्तरे वानराणां यूथं तत्र समागतम्।\nतस्मिन् यूथे एको मर्कटः अतिचपलः आसीत्। स च तस्य वृक्षस्योपरि उपविश्य तं काष्ठकीलम् करेण अकर्षत्।',
        iast: 'tasminnantare vānarāṇāṃ yūthaṃ tatra samāgatam |\ntasmin yūthe eko markaṭaḥ aticapalaḥ āsīt | sa ca tasya vṛkṣasyopari upaviśya taṃ kāṣṭhakīlam kareṇa akarṣat ||',
        padaccheda: 'तस्मिन् । अन्तरे । वानराणाम् । यूथम् । तत्र । समागतम् । तस्मिन् । यूथे । एकः । मर्कटः । अतिचपलः । आसीत् । सः । च । तस्य । वृक्षस्य । उपरि । उपविश्य । तम् । काष्ठकीलम् । करेण । अकर्षत् ॥',
        anvaya: 'तस्मिन्नन्तरे वानराणां यूथं तत्र समागतम् । तस्मिन् यूथे एको मर्कटः अतिचपल आसीत् । स च तस्य वृक्षस्योपरि उपविश्य तं काष्ठकीलम् करेण अकर्षत् ।',
        translation:
          'In the meantime, a troop of monkeys arrived there. In that troop, one monkey was extremely restless. He sat upon that tree and pulled out the wooden wedge with his hand.',
        words: [
          { word: 'वानराणाम्', iast: 'vānarāṇām', rootOrStem: 'वानर (vānara)', grammarTag: 'Ṣaṣṭhī Bahuvacana, M.', meaning: 'of the monkeys' },
          { word: 'अतिचपलः', iast: 'aticapalaḥ', rootOrStem: 'अतिचपल (aticapala)', grammarTag: 'Prathamā Ekavacana, M.', meaning: 'extremely restless / fickle' },
          { word: 'अकर्षत्', iast: 'akarṣat', rootOrStem: 'कृष् (kṛṣ, 1P)', grammarTag: 'Laṅ (Imperfect), 3rd Sg.', meaning: 'pulled, dragged' }
        ]
      },
      {
        id: 'pt-1-para-3',
        ref: 'Mitrabheda Kathā 3',
        sectionTitle: 'Paragraph 3 — The Foolish Intermeddling and Result',
        devanagari:
          'कीलके कृष्टे सति काष्ठखण्डद्वयं सम्यक् संलग्नि अभवत्। तेन वानरस्य पुच्छं तन्मध्ये पीडितम् अभवत्।\nस च मर्कटः वेदनया मूर्च्छितो जातः। अतोऽनधिकृतचेष्टा न कर्तव्या इति नीतिः।',
        iast: 'kīlake kṛṣṭe sati kāṣṭhakhaṇḍadvayaṃ samyak saṃlagni abhavat | tena vānarasya pucchaṃ tanmadhye pīḍitam abhavat |\nsa ca markaṭaḥ vedanayā mūrcchito jātaḥ | ato ’nadhikṛtaceṣṭā na kartavyā iti nītiḥ ||',
        padaccheda: 'कीले । कृष्टे । सति । काष्ठखण्डद्वयम् । सम्यक् । संलग्नि । अभवत् । तेन । वानरस्य । पुच्छम् । तत् । मध्ये । पीडितम् । अभवत् । सः । च । मर्कटः । वेदनया । मूर्च्छितः । जातः । अतः । अनधिकृतचेष्टा । न । कर्तव्या । इति । नीतिः ॥',
        anvaya: 'कीले कृष्टे सति काष्ठखण्डद्वयं संलग्ग्मम् अभवत् । तेन वानरस्य पुच्छं तन्मध्ये पीडितम् अभवत् । स च मर्कटः वेदनया मूर्च्छितो जातः । अतः अनधिकृतचेष्टा न कर्तव्या इति नीतिः ।',
        translation:
          'When the wedge was pulled out, the two pieces of wood snapped back together tightly. Thereby the tail of the monkey was crushed in the middle. That monkey fainted from the pain. Hence the moral: one should not meddle in matters where one has no authority or business.',
        words: [
          { word: 'कृष्टे सति', iast: 'kṛṣṭe sati', rootOrStem: 'कृष् + सति (Sati Saptamī)', grammarTag: 'Locative Absolute', meaning: 'when pulled / extracted' },
          { word: 'वेदनया', iast: 'vedanayā', rootOrStem: 'वेदना (vedanā)', grammarTag: 'Tṛtīyā Ekavacana, F.', meaning: 'by pain / agony' },
          { word: 'कर्तव्या', iast: 'kartavyā', rootOrStem: 'कृ + तव्यत्', grammarTag: 'Kṛtya Participle, Nom. Sg. F.', meaning: 'to be done / undertaken' }
        ]
      }
    ]
  },
  {
    id: 'hitopadesha-suvarna',
    title: 'Hitopadeśa (Suvarṇa-Haṃsa)',
    sanskritTitle: 'हितोपदेशः (सुवर्णहंस कथा)',
    category: 'Fables & Stories / Niti Shastra',
    subTitle: 'The Golden-Feathered Swan and the Poor Brāhmaṇa',
    description:
      'Classic Sanskrit moral fable prose on gratitude, contentment, and the danger of greed.',
    verses: [
      {
        id: 'hit-1-para-1',
        ref: 'Hitopadeśa Kathā 1',
        sectionTitle: 'Paragraph 1 — The Impoverished Brāhmaṇa',
        devanagari:
          'कस्मिंश्चिद् अधिष्ठाने एको दरिद्रो ब्राह्मणो वसति स्म।\nतस्य कुटुम्बभारोऽतीव काठिन्येनाभवत्। एकदा स ब्राह्मणः प्रातर्काले देवपूजां कृत्वा सरसस्तटे चिन्तान्वितो उपविष्टः।',
        iast: 'kasmiṃścid adhiṣṭhāne eko daridro brāhmaṇo vasati sma |\ntasya kuṭumbabhāro ’tīva kāṭhinyenābhavat | ekadā sa brāhmaṇaḥ prātarkāle devapūjāṃ kṛtvā sarasastaṭe cintānvito upaviṣṭaḥ ||',
        padaccheda: 'कस्मिन् । चित् । अधिष्ठाने । एकः । दरिद्रः । ब्राह्मणः । वसति । स्म । तस्य । कुटुम्बभारः । अतिव । काठिन्येनाभवत् । एकदा । सः । ब्राह्मणः । प्रातर्काले । देवपूजाम् । कृत्वा । सरसः । तटे । चिन्तान्वितः । उपविष्टः ॥',
        anvaya: 'कस्मिंश्चिद् अधिष्ठाने एको दरिद्रो ब्राह्मणो वसति स्म । तस्य कुटुम्बभारोऽतीव काठिन्येनाभवत् । एकदा स ब्राह्मणः प्रातर्काले देवपूजां कृत्वा सरसस्तटे चिन्तान्वित उपविष्टः ।',
        translation:
          'In a certain town, a poor Brāhmaṇa lived. The burden of supporting his family became extremely difficult. Once that Brāhmaṇa, after performing morning worship, sat full of anxiety on the bank of a lake.',
        words: [
          { word: 'दरिद्रः', iast: 'daridraḥ', rootOrStem: 'दरिद्र (daridra)', grammarTag: 'Prathamā Ekavacana, M.', meaning: 'poor, impoverished' },
          { word: 'कुटुम्बभारः', iast: 'kuṭumbabhāraḥ', rootOrStem: 'कुटुम्ब + भार', grammarTag: 'Ṣaṣṭhī Tatpuruṣa, Nom. Sg. M.', meaning: 'burden of family maintenance' },
          { word: 'चिन्तान्वितः', iast: 'cintānvitaḥ', rootOrStem: 'चिन्ता + अन्वित', grammarTag: 'Prathamā Ekavacana, M.', meaning: 'filled with worry / anxiety' }
        ]
      },
      {
        id: 'hit-1-para-2',
        ref: 'Hitopadeśa Kathā 2',
        sectionTitle: 'Paragraph 2 — The Golden Swan’s Gift',
        devanagari:
          'तत्र सरसि एकः सुवर्णहंसः समागत्य अवदत्—"भो ब्राह्मण! अहं तव दुःलं दृष्ट्वा प्रसीदामि। मदीयपक्षाणां स्वर्णैकं पिण्डं गृह्णित्वा स्वकुटुम्बं पोषय।"',
        iast: 'tatra sarasi ekaḥ suvarṇahaṃsaḥ samāgatya avadat — "bho brāhmaṇa! ahaṃ tava duḥkhaṃ dṛṣṭvā prasīdāmi | madīyapakṣāṇaṃ svarṇaikaṃ piṇḍaṃ gṛhṇitvā svakuṭumbaṃ poṣaya" ||',
        padaccheda: 'तत्र । सरसि । एकः । सुवर्णहंसः । समागत्य । अवदत् । भोः । ब्राह्मण । अहम् । तव । दुःखम् । दृष्ट्वा । प्रसीदामि । मदीयपक्षाणाम् । स्वर्णैकम् । पिण्डम् । गृह्णित्वा । स्वकुटुम्बम् । पोषय ॥',
        anvaya: 'तत्र सरसि एकः सुवर्णहंसः समागत्य अवदत् — "भो ब्राह्मण ! अहं तव दुःखं दृष्ट्वा प्रसीदामि । मदीयपक्षाणां स्वर्णैकं पिण्डं गृह्णित्वा स्वकुटुम्बं पोषय।"',
        translation:
          'In that lake, a golden swan arrived and said: "O Brāhmaṇa! Seeing your sorrow, I am pleased. Taking a golden feather from my wings, nourish your family."',
        words: [
          { word: 'सुवर्णहंसः', iast: 'suvarṇahaṃsaḥ', rootOrStem: 'सुवर्ण + हंस', grammarTag: 'Prathamā Ekavacana, M.', meaning: 'golden swan' },
          { word: 'समागत्य', iast: 'samāgatya', rootOrStem: 'सम् + आ + गम् + ल्यप्', grammarTag: 'Avyaya (Gerund)', meaning: 'having arrived' },
          { word: 'पोषय', iast: 'poṣaya', rootOrStem: 'पुष् + णिच् (poṣay)', grammarTag: 'Loṭ (Imperative), 2nd Sg.', meaning: 'nourish! sustain!' }
        ]
      }
    ]
  }
];

export function stripVedicAccents(text: string): string {
  return text.replace(/[\u0951-\u0954\u1CD0-\u1CFF]/g, '');
}
