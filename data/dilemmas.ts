import type { Bilingual } from "@/types/verse";

/**
 * "Match the Shloka" rounds: a real-life dilemma and the Gita teaching that answers it.
 * `verse` is the id of the verse the teaching comes from (the game shows that verse's own Sanskrit and meaning).
 */
export type Dilemma = {
  id: string;
  verse: string;
  dilemma: Bilingual;
  /** Short statement of the teaching, shown as an answer tile. */
  teaching: Bilingual;
  /** Why this teaching fits the dilemma. */
  why: Bilingual;
};

export const DILEMMAS: Dilemma[] = [
  {
    id: "recognition",
    verse: "2.47",
    dilemma: { en: "I gave months to a project and I'm anxious that nobody will notice or reward it.", hi: "मैंने महीनों मेहनत की, पर डर है कि कोई ध्यान नहीं देगा और फल नहीं मिलेगा।" },
    teaching: { en: "Give full effort, and let go of clinging to the result.", hi: "पूरा प्रयास करो, फल की आसक्ति छोड़ दो।" },
    why: { en: "Your right is to the work itself. When you stop gripping the outcome, the work gets lighter and better.", hi: "अधिकार केवल कर्म पर है, फल पर नहीं। परिणाम की पकड़ छोड़ने पर कर्म सहज और श्रेष्ठ होता है।" },
  },
  {
    id: "restless",
    verse: "6.35",
    dilemma: { en: "My mind races at night and I can't sit still, even for five minutes.", hi: "रात को मेरा मन दौड़ता रहता है, मैं पाँच मिनट भी शांत नहीं बैठ पाता।" },
    teaching: { en: "The restless mind is tamed by steady practice and dispassion.", hi: "चंचल मन अभ्यास और वैराग्य से वश में होता है।" },
    why: { en: "Krishna admits the mind is hard to control, then gives the method: gentle, repeated practice.", hi: "कृष्ण मानते हैं कि मन को वश में करना कठिन है, फिर उपाय बताते हैं: निरंतर, कोमल अभ्यास।" },
  },
  {
    id: "procrastinate",
    verse: "6.5",
    dilemma: { en: "I keep procrastinating and then beat myself up about it.", hi: "मैं बार-बार काम टालता हूँ और फिर खुद को कोसता हूँ।" },
    teaching: { en: "Lift yourself by your own effort; be a friend to your own mind.", hi: "अपने द्वारा अपना उद्धार करो; अपने मन के मित्र बनो।" },
    why: { en: "The Self can be your friend or your enemy. Encouragement raises you; harsh self-blame pulls you down.", hi: "मन ही अपना मित्र है और शत्रु भी। प्रोत्साहन उठाता है, कठोर आत्म-निंदा गिराती है।" },
  },
  {
    id: "mood",
    verse: "2.14",
    dilemma: { en: "Praise lifts me up and one harsh comment crushes me. My mood swings all day.", hi: "प्रशंसा से मैं खिल उठता हूँ और एक कड़वी बात से टूट जाता हूँ। दिनभर मन डोलता है।" },
    teaching: { en: "Pleasure and pain come and go; learn to bear them steadily.", hi: "सुख-दुःख आते-जाते हैं; उन्हें धैर्य से सहना सीखो।" },
    why: { en: "Like heat and cold, these feelings have a beginning and an end. Patience lets them pass without shaking you.", hi: "सर्दी-गर्मी की तरह ये अनुभव आते और जाते हैं। धैर्य से वे आपको हिलाए बिना गुज़र जाते हैं।" },
  },
  {
    id: "own-path",
    verse: "3.35",
    dilemma: { en: "My friend's career looks easier and shinier. I'm tempted to copy it and drop my own path.", hi: "मेरे मित्र का करियर आसान और चमकदार दिखता है। मन करता है अपना रास्ता छोड़कर वही अपना लूँ।" },
    teaching: { en: "Your own duty, even imperfect, is better than another's done well.", hi: "अपना धर्म अधूरा भी हो तो दूसरे के भली-भाँति निभाए धर्म से श्रेष्ठ है।" },
    why: { en: "Borrowed paths don't fit your nature. Growth comes from walking your own, imperfectly at first.", hi: "उधार का मार्ग आपके स्वभाव के अनुकूल नहीं होता। अपना मार्ग, शुरू में अधूरा ही सही, आगे ले जाता है।" },
  },
  {
    id: "revenge",
    verse: "12.13",
    dilemma: { en: "A colleague took credit for my work. I want to get even.", hi: "एक सहकर्मी ने मेरे काम का श्रेय ले लिया। मैं बदला लेना चाहता हूँ।" },
    teaching: { en: "Live without hatred, with friendliness and compassion for all.", hi: "द्वेष रहित रहो; सबके प्रति मित्रता और करुणा रखो।" },
    why: { en: "Hatred mostly burns the one who carries it. Speak up clearly, but let go of the grudge.", hi: "द्वेष अक्सर उसी को जलाता है जो उसे ढोता है। अपनी बात साफ़ कहो, पर बैर छोड़ दो।" },
  },
  {
    id: "overwhelmed",
    verse: "18.66",
    dilemma: { en: "Everything feels like too much. I can't carry all my worries alone.", hi: "सब कुछ बहुत भारी लगता है। मैं अपनी सारी चिंताएँ अकेले नहीं उठा पा रहा।" },
    teaching: { en: "Surrender your burdens with trust, and do not grieve.", hi: "अपना बोझ श्रद्धा से समर्पित करो, शोक मत करो।" },
    why: { en: "Krishna's last promise: take refuge, and you will be freed. Trust is a way to put the weight down.", hi: "कृष्ण का अंतिम वचन: शरण में आओ, मैं मुक्त करूँगा। श्रद्धा बोझ उतारने का मार्ग है।" },
  },
  {
    id: "grief",
    verse: "2.22",
    dilemma: { en: "I'm grieving someone I loved. The loss feels final and unbearable.", hi: "मैं अपने किसी प्रिय के वियोग में दुखी हूँ। यह क्षति अंतिम और असहनीय लगती है।" },
    teaching: { en: "The Self is eternal; it changes bodies like worn-out clothes.", hi: "आत्मा शाश्वत है; वह पुराने वस्त्रों की तरह शरीर बदलती है।" },
    why: { en: "The verse doesn't deny sorrow. It offers a wider view in which loss is a change, not an ending.", hi: "श्लोक शोक को नकारता नहीं। वह व्यापक दृष्टि देता है जिसमें क्षति अंत नहीं, परिवर्तन है।" },
  },
  {
    id: "desire",
    verse: "2.70",
    dilemma: { en: "I keep chasing the next purchase and the next goal, and I never feel content.", hi: "मैं अगली चीज़ और अगले लक्ष्य के पीछे भागता रहता हूँ, संतोष कभी नहीं मिलता।" },
    teaching: { en: "Be like the ocean: desires flow in, yet you stay still and full.", hi: "समुद्र की तरह बनो: कामनाएँ आती रहें, पर तुम शांत और पूर्ण रहो।" },
    why: { en: "Peace belongs to the one who stays steady as desires arrive, not to the one who feeds each of them.", hi: "शांति उसे मिलती है जो कामनाओं के आने पर भी स्थिर रहता है, जो हर कामना को पोषता नहीं।" },
  },
  {
    id: "fear-failure",
    verse: "2.38",
    dilemma: { en: "I'm afraid to take the leap because I might fail and lose everything.", hi: "मुझे छलांग लगाने से डर लगता है, कहीं असफल होकर सब कुछ न खो दूँ।" },
    teaching: { en: "Treat gain and loss, victory and defeat alike, then act.", hi: "लाभ-हानि और जय-पराजय को समान मानकर कर्म करो।" },
    why: { en: "Fear feeds on the outcome. Steady equal-mindedness frees you to do what is right.", hi: "भय परिणाम से पलता है। समभाव आपको सही कर्म करने के लिए मुक्त करता है।" },
  },
];
