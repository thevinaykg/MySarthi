import type { Bilingual } from "@/types/verse";

/**
 * "How are you feeling?" picks. The verse lists are hand-chosen by reading the verses, not by the keyword tags
 * (which were generated and never reviewed). Ids are "<chapter>.<verse>". The first verse is shown first.
 */
export type Feeling = {
  id: string;
  label: string;
  hi: string;
  /** What Krishna says before the verse. */
  lead: Bilingual;
  verses: string[];
  /** Offer the one-minute breathing practice with this feeling. */
  breathe?: boolean;
};

export const FEELINGS: Feeling[] = [
  {
    id: "anxious",
    label: "Anxious",
    hi: "चिंतित",
    lead: { en: "Breathe. The storm in the mind is real, but it is not who you are.", hi: "साँस लो। मन का तूफ़ान सच है, पर वही तुम नहीं हो।" },
    verses: ["2.14", "6.35", "6.26", "2.47"],
    breathe: true,
  },
  {
    id: "angry",
    label: "Angry",
    hi: "क्रोधित",
    lead: { en: "Anger is a fire that starts small. See where it began and it loses its grip.", hi: "क्रोध छोटी चिंगारी से शुरू होता है। उसका मूल देख लो, उसकी पकड़ ढीली पड़ जाएगी।" },
    verses: ["2.63", "2.62", "16.21", "2.56"],
    breathe: true,
  },
  {
    id: "confused",
    label: "Confused",
    hi: "उलझन में",
    lead: { en: "Even Arjuna stood exactly here. Asking honestly is where clarity begins.", hi: "अर्जुन भी ठीक यहीं खड़े थे। ईमानदारी से पूछना ही स्पष्टता की शुरुआत है।" },
    verses: ["2.7", "4.34", "4.38", "18.63"],
  },
  {
    id: "grieving",
    label: "Grieving",
    hi: "शोक में",
    lead: { en: "Your sorrow shows how deeply you loved. Listen gently to what I tell you about what never ends.", hi: "तुम्हारा शोक बताता है कि तुमने कितना प्रेम किया। जो कभी समाप्त नहीं होता, उसके बारे में शांति से सुनो।" },
    verses: ["2.13", "2.22", "2.20", "2.27"],
  },
  {
    id: "unmotivated",
    label: "Unmotivated",
    hi: "निरुत्साहित",
    lead: { en: "You do not have to feel ready. Stand up, and let the first small action carry you.", hi: "तैयार महसूस करना ज़रूरी नहीं। उठो, और पहला छोटा कदम तुम्हें आगे ले जाएगा।" },
    verses: ["6.5", "2.3", "3.8", "3.19"],
  },
  {
    id: "afraid",
    label: "Afraid or alone",
    hi: "भयभीत या अकेले",
    lead: { en: "You are not walking alone. Lean on Me and let go of the weight you are carrying.", hi: "तुम अकेले नहीं चल रहे। मुझ पर भरोसा रखो और बोझ उतार दो।" },
    verses: ["9.22", "18.66", "9.31", "18.58"],
  },
];
