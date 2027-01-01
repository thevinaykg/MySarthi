import type { Bilingual } from "@/types/verse";

/** A short guided path: one verse, one reflection and one small action per day. Verses are hand-chosen. */
export type JourneyDay = { verse: string; reflect: Bilingual; act: Bilingual };
export type Journey = { id: string; title: string; hi: string; blurb: Bilingual; days: JourneyDay[] };

export const JOURNEYS: Journey[] = [
  {
    id: "calm-mind",
    title: "Calm an anxious mind",
    hi: "चिंतित मन को शांत करें",
    blurb: { en: "Seven verses for a racing mind, each with one small practice.", hi: "दौड़ते मन के लिए सात श्लोक, हर दिन एक छोटा अभ्यास।" },
    days: [
      { verse: "2.14", reflect: { en: "What worry today will feel small a month from now?", hi: "आज की कौन-सी चिंता एक महीने बाद छोटी लगेगी?" }, act: { en: "When discomfort comes today, say \"this will pass\" once and carry on.", hi: "आज जब बेचैनी आए, एक बार कहो \"यह बीत जाएगा\" और आगे बढ़ो।" } },
      { verse: "6.17", reflect: { en: "Where are you overdoing it: sleep, screens, work or rest?", hi: "कहाँ अति हो रही है: नींद, स्क्रीन, काम या आराम?" }, act: { en: "Put your phone away 30 minutes before bed tonight.", hi: "आज रात सोने से 30 मिनट पहले फ़ोन दूर रख दो।" } },
      { verse: "6.26", reflect: { en: "When does your mind wander most? What is it running from?", hi: "तुम्हारा मन सबसे ज़्यादा कब भटकता है? वह किससे भाग रहा है?" }, act: { en: "Sit for two minutes. Each time the mind drifts, bring it back without scolding.", hi: "दो मिनट बैठो। मन भटके तो बिना डाँटे उसे लौटा लाओ।" } },
      { verse: "6.35", reflect: { en: "Which small practice could you repeat daily, even for five minutes?", hi: "कौन-सा छोटा अभ्यास तुम रोज़ पाँच मिनट भी दोहरा सकते हो?" }, act: { en: "Do the one-minute breathing practice in the app.", hi: "ऐप में एक मिनट का श्वास-अभ्यास करो।" } },
      { verse: "2.66", reflect: { en: "What would peace need from you today: less noise, less rush, less comparison?", hi: "आज शांति तुमसे क्या माँगती है: कम शोर, कम जल्दबाज़ी, कम तुलना?" }, act: { en: "Do one thing at a time for an hour, with nothing else open.", hi: "एक घंटे तक एक समय में एक ही काम करो, और कुछ खुला न रखो।" } },
      { verse: "12.15", reflect: { en: "Can you stay steady when others around you are agitated?", hi: "जब आसपास सब बेचैन हों, क्या तुम स्थिर रह सकते हो?" }, act: { en: "Before replying to anything tense today, pause for three breaths.", hi: "आज किसी तनावपूर्ण बात का जवाब देने से पहले तीन साँसें लो।" } },
      { verse: "18.66", reflect: { en: "What can you hand over today and trust will be held?", hi: "आज क्या सौंपकर तुम निश्चिंत हो सकते हो?" }, act: { en: "Write down one worry and close the page on it.", hi: "एक चिंता लिखो और पन्ना बंद कर दो।" } },
    ],
  },
  {
    id: "purpose",
    title: "Find your purpose",
    hi: "अपना उद्देश्य खोजें",
    blurb: { en: "Seven verses on work, duty and doing what is yours to do.", hi: "कर्म, कर्तव्य और अपने हिस्से का काम पहचानने के सात श्लोक।" },
    days: [
      { verse: "6.5", reflect: { en: "Are you a friend or a critic to yourself right now?", hi: "अभी तुम अपने मित्र हो या आलोचक?" }, act: { en: "Speak to yourself today the way you would to a friend you believe in.", hi: "आज खुद से वैसे बात करो जैसे किसी प्रिय मित्र से करते हो।" } },
      { verse: "3.35", reflect: { en: "Whose path are you envying? What is yours that you overlook?", hi: "तुम किसके रास्ते से ईर्ष्या करते हो? तुम्हारा अपना क्या है जिसे तुम अनदेखा करते हो?" }, act: { en: "Name one thing you do naturally well, and do it on purpose today.", hi: "एक चीज़ चुनो जो तुम स्वाभाविक रूप से अच्छा करते हो, और आज जानबूझकर करो।" } },
      { verse: "2.47", reflect: { en: "What would you do differently if no one would ever notice?", hi: "अगर कोई कभी न देखे, तो तुम क्या अलग करोगे?" }, act: { en: "Do one task today with full care and tell no one about it.", hi: "आज एक काम पूरे मन से करो और किसी को बताओ नहीं।" } },
      { verse: "3.8", reflect: { en: "What are you putting off because it is uncomfortable?", hi: "असुविधा के कारण तुम क्या टाल रहे हो?" }, act: { en: "Spend ten minutes on the task you have been avoiding.", hi: "जिस काम से बच रहे हो, उस पर दस मिनट लगाओ।" } },
      { verse: "4.18", reflect: { en: "Where is there quiet stillness inside your busiest moments?", hi: "तुम्हारे सबसे व्यस्त क्षणों में शांति कहाँ है?" }, act: { en: "In the middle of your busiest hour, stop for one slow breath.", hi: "अपने सबसे व्यस्त घंटे के बीच एक धीमी साँस के लिए रुको।" } },
      { verse: "3.19", reflect: { en: "What is the next thing that simply should be done?", hi: "अगला ऐसा कौन-सा काम है जो बस करने योग्य है?" }, act: { en: "Do that one thing without negotiating with yourself.", hi: "वह एक काम खुद से बहस किए बिना कर डालो।" } },
      { verse: "18.46", reflect: { en: "How could your daily work become an offering, something bigger than a task?", hi: "तुम्हारा रोज़ का काम एक अर्पण, कार्य से बड़ी चीज़, कैसे बन सकता है?" }, act: { en: "Dedicate today's work to someone you care about, silently.", hi: "आज का काम मन ही मन किसी प्रिय को समर्पित करो।" } },
    ],
  },
  {
    id: "anger",
    title: "Cool the fire of anger",
    hi: "क्रोध की अग्नि शांत करें",
    blurb: { en: "Seven verses on where anger begins and how to loosen it.", hi: "क्रोध कहाँ से शुरू होता है और उसे कैसे ढीला करें, इस पर सात श्लोक।" },
    days: [
      { verse: "2.62", reflect: { en: "What desire or attachment sits underneath your last flare of anger?", hi: "तुम्हारे पिछले क्रोध के नीचे कौन-सी इच्छा या आसक्ति थी?" }, act: { en: "Next time you feel irritation, ask yourself what you wanted.", hi: "अगली बार चिढ़ हो तो खुद से पूछो कि तुम क्या चाहते थे।" } },
      { verse: "2.63", reflect: { en: "What did anger make you forget the last time it took over?", hi: "पिछली बार क्रोध ने तुम्हें क्या भुला दिया था?" }, act: { en: "When anger rises, count to ten before speaking or typing.", hi: "क्रोध उठे तो बोलने या लिखने से पहले दस तक गिनो।" } },
      { verse: "3.37", reflect: { en: "Anger and desire are called the foe. What do they cost you?", hi: "क्रोध और कामना को शत्रु कहा गया है। ये तुम्हें क्या खर्च कराते हैं?" }, act: { en: "Notice one moment today when you wanted something too fiercely.", hi: "आज एक ऐसा क्षण पहचानो जब तुमने कुछ बहुत तीव्रता से चाहा।" } },
      { verse: "16.21", reflect: { en: "Which of the three gates (lust, anger, greed) is most open in you?", hi: "तीन द्वारों (काम, क्रोध, लोभ) में से तुम्हारा कौन-सा सबसे खुला है?" }, act: { en: "Close that gate once today by choosing less of it.", hi: "आज एक बार उस द्वार को बंद करो, यानी उसकी कम मात्रा चुनो।" } },
      { verse: "2.56", reflect: { en: "What would it feel like to stay steady when things go badly?", hi: "जब सब बिगड़े तब स्थिर रहना कैसा लगेगा?" }, act: { en: "When something goes wrong today, take one breath before reacting.", hi: "आज कुछ बिगड़े तो प्रतिक्रिया से पहले एक साँस लो।" } },
      { verse: "12.13", reflect: { en: "Who is hard for you to feel friendly toward? Why?", hi: "किसके प्रति मित्रता रखना तुम्हारे लिए कठिन है? क्यों?" }, act: { en: "Wish that person well silently, just once.", hi: "उस व्यक्ति के लिए चुपचाप, बस एक बार, शुभकामना करो।" } },
      { verse: "5.26", reflect: { en: "What freedom might be waiting on the other side of this anger?", hi: "इस क्रोध के उस पार कौन-सी मुक्ति तुम्हारी राह देख रही है?" }, act: { en: "Forgive one small thing today, even if only privately.", hi: "आज एक छोटी बात को क्षमा करो, भले ही मन ही मन।" } },
    ],
  },
];

export const getJourney = (id: string) => JOURNEYS.find((j) => j.id === id);
