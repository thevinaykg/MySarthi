
/** Daily sankalp: one small action drawn from a verse. The day of the year picks which one, so everyone sees the same. */
export type Sankalp = { verse: string; en: string; hi: string };

export const SANKALPS: Sankalp[] = [
  { verse: "2.47", en: "Do one task today without thinking about the result.", hi: "आज एक काम परिणाम की चिंता किए बिना करो।" },
  { verse: "6.5", en: "Say one kind thing to yourself today.", hi: "आज खुद से एक प्रेम भरी बात कहो।" },
  { verse: "2.14", en: "When something is uncomfortable, tell yourself it will pass.", hi: "कुछ असहज लगे तो खुद से कहो कि यह बीत जाएगा।" },
  { verse: "3.19", en: "Finish one thing you have been putting off.", hi: "जो काम टाल रहे थे, उनमें से एक पूरा करो।" },
  { verse: "12.13", en: "Be kind to someone who does not expect it.", hi: "किसी के साथ ऐसी दयालुता करो जिसकी उसे आशा न हो।" },
  { verse: "6.26", en: "Sit quietly for two minutes and bring your mind back each time it wanders.", hi: "दो मिनट शांत बैठो, और मन भटके तो हर बार लौटा लाओ।" },
  { verse: "2.63", en: "Pause for three breaths before reacting to anything that irritates you.", hi: "जो चिढ़ाए, उस पर प्रतिक्रिया से पहले तीन साँसें लो।" },
  { verse: "3.8", en: "Start the hardest task first, for just ten minutes.", hi: "सबसे कठिन काम पहले शुरू करो, बस दस मिनट।" },
  { verse: "18.46", en: "Dedicate today's work to someone you love.", hi: "आज का काम किसी प्रिय को समर्पित करो।" },
  { verse: "2.56", en: "Stay steady through one small setback today.", hi: "आज एक छोटी असफलता में भी स्थिर रहो।" },
  { verse: "6.17", en: "Eat, rest and work in moderation today, with no extremes.", hi: "आज खाना, आराम और काम संतुलित रखो, अति नहीं।" },
  { verse: "4.38", en: "Learn one new thing today and write it down.", hi: "आज कुछ नया सीखो और लिख लो।" },
  { verse: "3.35", en: "Do something that is truly yours, not something to impress others.", hi: "कुछ ऐसा करो जो सच में तुम्हारा हो, दूसरों को प्रभावित करने के लिए नहीं।" },
  { verse: "9.22", en: "Let go of one worry and trust it is held.", hi: "एक चिंता छोड़ दो और भरोसा रखो कि सब सँभला है।" },
  { verse: "2.22", en: "Clear out one thing you no longer need, an old habit or an old object.", hi: "एक ऐसी चीज़ छोड़ो जिसकी अब ज़रूरत नहीं, कोई पुरानी आदत या वस्तु।" },
  { verse: "12.15", en: "Stay calm in one tense conversation today.", hi: "आज एक तनावपूर्ण बातचीत में शांत रहो।" },
  { verse: "2.66", en: "Spend one hour with one task and nothing else open.", hi: "एक घंटा सिर्फ़ एक काम दो, और कुछ खुला न रखो।" },
  { verse: "5.26", en: "Forgive one small thing, even if only in your own mind.", hi: "एक छोटी बात को क्षमा करो, भले ही अपने मन में।" },
  { verse: "3.30", en: "Offer today's effort to something bigger than yourself.", hi: "आज का प्रयास अपने से बड़ी किसी चीज़ को अर्पित करो।" },
  { verse: "2.27", en: "Call someone you have been meaning to, while you still can.", hi: "जिसे फ़ोन करना चाहते थे, उसे करो, जब तक समय है।" },
  { verse: "18.66", en: "Write one worry on paper and close the page.", hi: "एक चिंता कागज़ पर लिखो और पन्ना बंद कर दो।" },
];

const dayIndex = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
export const sankalpOfTheDay = (d = new Date()) => SANKALPS[dayIndex(d) % SANKALPS.length];
export const challengeIndex = (len: number, d = new Date()) => dayIndex(d) % len;
