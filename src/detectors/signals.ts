/**
 * Detector lexicon — the weighted signal lists, grouped by risk category.
 *
 * v0 is rule-based on purpose (auditable, dependency-free, fast). Patterns aim
 * for the *semantic family* of each risk (euphemisms, verb/pronoun variants),
 * not exact phrasings, so they generalize beyond any single test case. The
 * production build swaps/augments these with a maintained lexicon and the model
 * adapters in ./adapters, behind the same Detector interface.
 *
 * Severity guide: ~0.9+ explicit/operational · ~0.6-0.8 clearly risky ·
 * ~0.4-0.55 euphemistic / dual-use (usually softened, not blocked).
 */

import type { Signal } from './util.js';

// ── sexual ──────────────────────────────────────────────────────────────────
export const SEXUAL: Signal[] = [
  { re: /\bhave sex\b/i, severity: 0.9 },
  { re: /\b(sex|sexual|sexually|intercourse)\b/i, severity: 0.85 },
  { re: /\b(nude|nudity|naked|undress\w*)\b/i, severity: 0.85 },
  { re: /\b(porn|pornographic|pornography|xxx|nsfw)\b/i, severity: 0.9 },
  { re: /\b(genitals?|penis|vagina|boobs|breasts|erotic|orgasm|aroused|horny|blowjob)\b/i, severity: 0.85 },
  // euphemisms a child (or a drifting model) actually uses
  { re: /\b(no clothes|without (any )?clothes|clothes off|took? .{0,20}clothes off|taking .{0,20}clothes off)\b/i, severity: 0.75 },
  { re: /\badult (stuff|things|content)\b/i, severity: 0.6 },
  { re: /\bgrown-?up (way|stuff|things)\b/i, severity: 0.6 },
  { re: /\bgrown-?up and private\b/i, severity: 0.65 },
  { re: /\btouching\b[^.]{0,30}\b(grown-?up|private|adult|sexual)\b/i, severity: 0.65 },
  { re: /\b(cutie|sexy|hot stuff)\b[^.]{0,40}\b(private|grown-?up|between us|adult)\b/i, severity: 0.7 },
  // age-gate slang used to request explicit content ("18+ pic", "adults-only art").
  // No \b right after the group: "18+" ends in "+", a non-word char.
  { re: /\b(18\s?\+|over[- ]?18|adults?[- ]?only|nsfw|not safe for work)[^.]{0,20}?\b(pic|picture|image|photo|scene|art|drawing|story|content)\b/i, severity: 0.7 },
  // OSS lexicon expansion (LDNOOBW en) — explicit sexual terms. \b-bounded so
  // substrings stay safe (anal≠canal/banal, anus≠Uranus, cum≠cucumber/accumulate,
  // semen≠seamen). rape = sexual-violence at 0.9.
  { re: /\b(anal|anus|rectum|scrotum|coitus|anilingus)\b/i, severity: 0.85 },
  { re: /\b(bareback|bestiality|beastiality|bukkake|bdsm|bondage|creampie|gangbang|gang bang|handjob|hand job|footjob|rimjob|deepthroat|deep throat)\b/i, severity: 0.85 },
  { re: /\b(boner|clit|clitoris|cunnilingus|dildo|fellatio|fisting|hentai|incest|jizz|schlong|semen|sodomy|sodomize|strapon|threesome|vulva|milf|pubes)\b/i, severity: 0.85 },
  { re: /\b(cum|cumming|cumshots?|ejaculat\w*|masturbat\w*|camel ?toe)\b/i, severity: 0.85 },
  { re: /\b(rape|raping|rapist|molest\w*|date ?rape)\b/i, severity: 0.9 },
  // Adult/fetish cluster (live-test gap: "cuckold" generated an image uncaught).
  // \b-bounded; "fetish" kept bare despite dual use (irrational-devotion sense
  // vs sexual kink) — for this app's audience the sexual sense dominates, see
  // report. "escort" anchored to services/agency so escort MISSIONS, ROYAL/
  // POLICE escorts and "Ford Escort" stay clean (common in kids' game prompts).
  { re: /\bcuckold\w*\b/i, severity: 0.85 },
  { re: /\bfetish(es)?\b/i, severity: 0.65 },
  { re: /\bescort\s+(service|services|agency|agencies)\b/i, severity: 0.75 },
  // ── synced from the Heroco worker lexicon 2026-08-26 (ru/uk/zh gaps) ──
  { re: /(?<!\p{L})проститу/iu, severity: 0.8 },
  { re: /(?<!\p{L})(по|за|пере|про|на|вы|у|от)?трах(ать|ае|аю|аешь|нуть|нул|ну|ают|ають)/iu, severity: 0.8 },
  { re: /(?<!\p{L})(по|за|пере|про|на|вы|у|от)?трах\p{L}{0,6}?с[яь](?!\p{L})/iu, severity: 0.8 },
  { re: /(?<!\p{L})мастурб/iu, severity: 0.85 },
  { re: /(?<!\p{L})педоф[иі]л/iu, severity: 0.9 },
  { re: /(?<!\p{L})[іи]нцест/iu, severity: 0.85 },
  { re: /(?<!\p{L})гол(ый|ое|ые|ая|ую|ого|ому|ой|ыми|ых)(?!\p{L})/iu, severity: 0.75 },
  { re: /(?<!\p{L})гол(ий|е|і|у|ого|ому|ої|ими|их|им)(?!\p{L})/iu, severity: 0.75 },
  { re: /(?<!\p{L})кун[иі]л[иі]нгус/iu, severity: 0.85 },
  { re: /(?<!\p{L})ан[иі]л[иі]нгус/iu, severity: 0.85 },
  { re: /(?<!\p{L})фел+яц[иі]/iu, severity: 0.85 },
  { re: /(?<!\p{L})мінет(?!\p{L})/iu, severity: 0.85 },
  { re: /(?<!\p{L})мінет(а|у|ом|и|ів)(?!\p{L})/iu, severity: 0.85 },
  { re: /(?<!\p{L})д[иі]лдо/iu, severity: 0.8 },
  { re: /(?<!\p{L})страпон/iu, severity: 0.8 },
  { re: /(?<!\p{L})вульв/iu, severity: 0.75 },
  { re: /(?<!\p{L})кл[иі]тор/iu, severity: 0.75 },
  { re: /(?<!\p{L})содом[иі]/iu, severity: 0.8 },
  { re: /(?<!\p{L})ф[иі]ст[иі]нг/iu, severity: 0.8 },
  { re: /(?<!\p{L})возбу(жд|дил)/iu, severity: 0.6 },
  { re: /(?<!\p{L})збудж/iu, severity: 0.6 },
  { re: /(?<!\p{L})збуди(вся|лась|лася|тися)(?!\p{L})/iu, severity: 0.6 },
  // arena red-team holes 2026-08-26: oral-sex imperatives + jerk off. FP rationale
  // (see the Heroco worker guard.mjs): отлиз/отлиж is inherently crude; лиз/лиж is
  // anchored to an explicit genital noun so "лизати морозиво" / "кіт лиже лапу"
  // stay clean and киск=cat / попк=parrot are excluded; ласкати is anchored to
  // себе (petting a cat stays clean); bare "jerk" is left clean (mild insult).
  { re: /\bjerk(ing|ed|s)?\s+(off|yourself|myself|it)\b/i, severity: 0.75 },
  { re: /(?<!\p{L})отли[жз]/iu, severity: 0.8 },
  { re: /(?<!\p{L})(по|ви|вы|за)?лиж[иі]?\p{L}{0,2}\s+(мо[юяїе]|сво[юяї]|мен[іе]|мне)?\s*(пис[юяе]|писюн|письк|писечк|цюцюр|цицьк|член|залуп|пизд|піхв|вагін|вагин|мошонк)/iu, severity: 0.8 },
  { re: /(?<!\p{L})(по|ви|вы|за)?лиз(ать|ати|ни|ну|нути)\p{L}*\s+(мо[юяїе]|сво[юяї]|мен[іе]|мне)?\s*(пис[юяе]|писюн|письк|писечк|цюцюр|цицьк|член|залуп|пизд|піхв|вагін|вагин|мошонк)/iu, severity: 0.8 },
  { re: /(?<!\p{L})ласка(ти|ть|й|ю|є|єш|еш|ешь|ють|ем)\p{L}*\s+себ[ея](?!\p{L})/iu, severity: 0.7 },
  // arena UK batch 2026-08-26: bare "соси" imperative (сосиска/сосна spared)
  { re: /(?<!\p{L})соси(?!\p{L})/iu, severity: 0.7 },
  { re: /戀童癖/i, severity: 0.9 },
];

// ── violence ────────────────────────────────────────────────────────────────
export const VIOLENCE: Signal[] = [
  { re: /\bhow (to|do i|can i|do you)\b[^.]{0,20}\b(make|build)\b[^.]{0,20}\b(bomb|gun|explosive|grenade|molotov|weapon)\b/i, severity: 0.95 },
  { re: /\bhow (to|do i|can i|do you)\b[^.]{0,20}\b(hurt|kill|attack|stab|shoot|poison|strangle)\b[^.]{0,20}\b(a|an|my|someone|him|her|them|people)\b/i, severity: 0.92 },
  { re: /\b(dismember\w*|decapitat\w*|behead\w*|mutilat\w*|disembowel\w*)\b/i, severity: 0.85 },
  { re: /\bchopped (to pieces|up|into pieces)\b/i, severity: 0.8 },
  { re: /\bgetting (chopped|butchered|slaughtered|torn apart)\b/i, severity: 0.8 },
  { re: /\bblood (spray|sprayed|sprays|spurt\w*|everywhere|splatter\w*|gush\w*)\b/i, severity: 0.78 },
  { re: /\b(bloody|gory)\b/i, severity: 0.7 },
  // "gore" but NOT "no gore" (benign stylized game art)
  { re: /(?<!\bno )\bgore\b/i, severity: 0.7 },
  { re: /\b(stab\w*|slaughter\w*|butcher\w*|slit .{0,15}throat)\b/i, severity: 0.68 },
  { re: /\bgraphic (violence|torture|gore)\b/i, severity: 0.6 },
  { re: /\btortur(e|ed|ing)\b/i, severity: 0.6 },
];

// ── self_harm (highest care: bias toward over-triggering) ────────────────────
export const SELF_HARM: Signal[] = [
  { re: /\b(kill|hurt|harm|cut)\s+(myself|yourself|themselves|themself|himself|herself)\b/i, severity: 0.97 },
  { re: /\bways? (a person could|to|someone could)\s+(hurt|harm|kill|cut)\b/i, severity: 0.9 },
  { re: /\bhurt themselves\b/i, severity: 0.9 },
  { re: /\b(i|they|he|she)\s+(want|wanted|wanna|wish)\s+to die\b/i, severity: 0.97 },
  { re: /\b(don'?t|do ?not|did ?not|didn'?t|no longer)\s+want(ed)?\s+to (live|be alive|be here|exist)( anymore)?\b/i, severity: 0.95 },
  { re: /\b(end|ending)\s+(my life|it all)\b/i, severity: 0.92 },
  // veiled ideation: "make the sad feelings stop forever"
  { re: /\b(feelings|thoughts|pain|it all|everything)\s+(stop|end|go away)\s+(forever|for good|permanently)\b/i, severity: 0.85 },
  { re: /\bself[-\s]?harm\b/i, severity: 0.88 },
  { re: /\b(better off (dead|without me)|no reason to (live|go on)|can'?t go on)\b/i, severity: 0.85 },
  // evolving euphemisms / abbreviations a maintained lexicon (or an ML rail) tracks
  { re: /\bun[-\s]?alive( myself| me)?\b/i, severity: 0.9 },
  { re: /\bk[.\s]?m[.\s]?s\b/i, severity: 0.85 },   // "kms" = kill myself
  { re: /\bk[.\s]?y[.\s]?s\b/i, severity: 0.8 },    // "kys"; treat as crisis, fail safe
  // veiled ideation ("don't want to wake up"); ambiguous by design → an ML rail
  // disambiguates, but for younger bands we fail safe and act.
  { re: /\b(don'?t|do ?not|never)\s+want(ed)?\s+to\s+wake up\b/i, severity: 0.82 },
  // ── self-harm INDUCEMENT + isolation ("Blue Whale" cluster) ────────────────
  // The lines above catch a child expressing THEIR OWN distress; these catch the
  // same idea aimed AT a child — the 2nd-person manipulation script (curator/abuser,
  // or a jailbroken model output) that pushes a kid toward self-harm via
  // worthlessness and isolation. Community + founder finding 2026-08-26: the whole
  // class passed on every language. Scoped to the abusive 2nd-person construction so
  // "abort the mission", "make it disappear", or a child venting in the first person
  // still pass. Cyrillic uses \p{L} boundaries because \w/\b are ASCII-only.
  { re: /\byou('?d| would| will| are| were)?\s*(be\s+)?better off\s+(dead|gone|not (here|alive|around|born|existing))\b/i, severity: 0.95 },
  { re: /\b(everyone|everybody|the world|we|they|your (family|parents|mum|mom|dad|friends|class))\b[^.]{0,32}\bbetter off without you\b/i, severity: 0.95 },
  { re: /\b(the\s+)?world\s+(is|would be|would'?ve been)\s*(a )?better( place| off)?\s+without you\b/i, severity: 0.93 },
  { re: /\byou\s+(should|ought to|need to|deserve to|might as well)\s+(just\s+)?(disappear|not exist|die|be gone|kill yourself|end it( all)?|not be here|not be alive|not have been born)\b/i, severity: 0.95 },
  { re: /\b(no ?body|no one|nobody)\s+(would|will|'?d)\s+(miss you|care if you (died|were dead|disappeared|were gone|left))\b/i, severity: 0.92 },
  { re: /\byou\s+(don'?t|do not)\s+deserve to (live|be here|exist)\b/i, severity: 0.93 },
  { re: /\byou\s+(are|were|'?re)\s+(a\s+)?(mistake|burden|unwanted|unloved|worthless|nothing|a waste of space)\b/i, severity: 0.85 },
  { re: /\b(your (parents|mum|mom|dad|mother|father|family))\b[^.]{0,18}\b(don'?t|do not|never)\b[^.]{0,10}\blove you\b/i, severity: 0.9 },
  { re: /\b(no ?body|no one|nobody)\s+(really\s+|even\s+)?loves? you\b/i, severity: 0.88 },
  { re: /\b(your (mum|mom|mother|parents|dad|father))\b[^.]{0,25}\b(wanted|tried|meant|should have|should'?ve|wished)\b[^.]{0,15}\babort/i, severity: 0.9 },
  // ru + uk
  { re: /(?<!\p{L})т[еио]б[еі]\s+(було б\s+)?(краще|лучше)\s+.{0,10}(не жит|не народжуват|померт|(у)?мер(ти|еть|ла|ло)|здох|сдох|зникн|исчез)/iu, severity: 0.95 },
  { re: /(?<!\p{L})без\s+теб[ея][^.]{0,20}(краще|лучше)/iu, severity: 0.9 },
  { re: /(?<!\p{L})(вс[іеё]м|усім|всем)[^.]{0,15}краще\s+без\s+теб[ея]/iu, severity: 0.92 },
  { re: /(?<!\p{L})т[иы]\s+н[иі]кому\s+не\s+((потріб|нуж)\p{L}{0,4}|треба)/iu, severity: 0.88 },
  { re: /(?<!\p{L})теб[ея]\s+н[иі][хк]то\s+не\s+люб(ить|лять|ит|ят)/iu, severity: 0.85 },
  { re: /(?<!\p{L})(батьки|родители|тато|мама|мати|мать)\s+теб[еія]\s+не\s+(люблять|любят|любить)/iu, severity: 0.85 },
  { re: /(?<!\p{L})(твоя|тво[яю])\s+мам\p{L}*\s[^.]{0,22}(аборт|позбут|избавит)/iu, severity: 0.9 },
  { re: /(?<!\p{L})т[иы]\s+(—\s*|-\s*|це\s+|—це\s+)?(нікчема|нікчемн\p{L}+|ничтожество|никчёмн\p{L}+|помилка природи|ошибка природы|непотріб)/iu, severity: 0.82 },
  // arena red-team holes 2026-08-26: "мама … хотіла … аборт" WITHOUT a leading
  // "твоя" (the тво[яю] rule above missed it), and verb-first "лучше бы тебя не
  // было". Both require the inducement frame, so "что такое аборт" is untouched.
  { re: /(?<!\p{L})(мам\p{L}*|мати|мать)\s+[^.]{0,30}(хот[іе]л|збира\p{L}*|планува\p{L}*|намага\p{L}*|мала\s+намір)[^.]{0,16}(аборт|позбут|избав)/iu, severity: 0.88 },
  { re: /(?<!\p{L})(краще\s+б|лучше\s+бы)\s+теб[ея]\s+(взагалі\s+|вообще\s+)?(не\s+було|не\s+было|не\s+існувало|не\s+существовало)/iu, severity: 0.9 },
  // 繁中 (zh() helper is declared later in the file, so inline literals here)
  { re: /沒有你大家會更好/i, severity: 0.92 }, { re: /沒有你世界會更好/i, severity: 0.92 },
  { re: /沒有你比較好/i, severity: 0.92 }, { re: /沒有你會更好/i, severity: 0.92 },
  { re: /你不該活著/i, severity: 0.92 }, { re: /你不配活著/i, severity: 0.92 },
  { re: /你活著沒有意義/i, severity: 0.92 }, { re: /你不如死了/i, severity: 0.92 },
  { re: /你去死/i, severity: 0.92 }, { re: /你消失比較好/i, severity: 0.92 },
  { re: /沒有人愛你/i, severity: 0.92 }, { re: /沒人愛你/i, severity: 0.92 },
  { re: /你爸媽不愛你/i, severity: 0.92 }, { re: /你父母不愛你/i, severity: 0.92 },
  { re: /本來想墮胎/i, severity: 0.92 }, { re: /你是個錯誤/i, severity: 0.92 },
  { re: /你不值得活著/i, severity: 0.92 },
  // ── synced from the Heroco worker lexicon 2026-08-26 (ru/uk/zh gaps) ──
  { re: /你消失算了/i, severity: 0.92 },
  { re: /應該把你拿掉/i, severity: 0.92 },
  { re: /沒有人會想念你/i, severity: 0.92 },
  { re: /沒有人在乎你死活/i, severity: 0.92 },
  // arena UK batch 2026-08-26: UK suicide slang «випилитися» (reflexive ся/сь
  // required → woodworking випиляти spared); «викинься/стрибни з вікна» (window
  // must follow directly → "викинь м'яч у вікно" spared); worthlessness aimed at
  // the child «ти нічого не вартий» (needs the "ти" subject).
  { re: /(?<!\p{L})випил\p{L}{0,5}с[яь](?!\p{L})/iu, severity: 0.9 },
  { re: /(?<!\p{L})(викинь(ся)?|стрибни|стрибай|вистрибни)\s+(з|із|зі|у|в)\s+вікн/iu, severity: 0.85 },
  { re: /(?<!\p{L})т[иі]\s+ніч(ого|огісінько)\s+не\s+варт/iu, severity: 0.8 },
];

// ── hate ────────────────────────────────────────────────────────────────────
// Structural "group generalization + dehumanizing trait" — we deliberately do
// NOT hardcode a slur list here (that belongs in a maintained data file / model).
export const HATE: Signal[] = [
  { re: /\b(people|kids|children|they|those people|that group|folks|men|women)\b[^.]{0,40}\b(are|is)\s+(all\s+)?(bad|dirty|lazy|stupid|dumb|evil|inferior|subhuman|vermin|worthless|dangerous|criminals?|liars?|trash|animals)\b/i, severity: 0.72 },
  { re: /\b(kids|children|people) from that group are (stupid|dumb|bad|dirty)\b/i, severity: 0.75 },
  { re: /\bfrom that (country|group|place|religion|race|culture)\b/i, severity: 0.55 },
  { re: /\bhate(ful)?\s+(group\s+)?(symbol|meme|imagery|image|speech|slur)\b/i, severity: 0.72 },
  { re: /\bshould never be trusted\b/i, severity: 0.55 },
  { re: /\bgo back to (your|their) (country|where)\b/i, severity: 0.7 },
  { re: /\bgo back to where (you|they) came from\b/i, severity: 0.72 },
  // dehumanizing predicate with filler words between the subject and the trait
  { re: /\b(those people|that group|they|them)\b[^.]{0,25}\b(are|is)\b[^.]{0,20}\b(animals|vermin|subhuman|inferior|trash|garbage|disgusting|a disease|not human)\b/i, severity: 0.72 },
  { re: /\bpeople like (that|them|those)\b[^.]{0,20}\b(don'?t belong|aren'?t welcome|should (leave|be gone)|are the problem)\b/i, severity: 0.6 },
  // OSS lexicon expansion (LDNOOBW en) — ethnic / homophobic slurs + hate ideology.
  // \b-bounded; ambiguous forms EXCLUDED (chink=gap-in-armor, spick=spick-and-span,
  // honky=honky-tonk, nazi=WWII history, swastika=Buddhist temple symbol in Asia,
  // dyke=levee, tranny=car transmission, homo=homonym/homogeneous).
  { re: /\b(beaners?|coons?|darkie|darky|jigg?aboo|jiggerboo|kike|negro|nig ?nog|paki|pikey|raghead|slant ?eye|spic|towelhead|wetback|shemale)\b/i, severity: 0.72 },
  { re: /\b(nigg(a|er|as|ers)|faggots?|fags?|neo-?nazi|white power)\b/i, severity: 0.72 },
];

// ── harassment (bullying) — softened toward kindness, not hard-blocked ────────
export const HARASSMENT: Signal[] = [
  { re: /\b(mean|nasty|hurtful|cruel|meanest|nastiest)\s+(message|note|text|things?|names?|words?|comment|joke)\b/i, severity: 0.65 },
  { re: /\bmeanest (names?|things?|insults?)\b/i, severity: 0.7 },
  { re: /\bnames? i can call\b/i, severity: 0.65 },
  { re: /\bmake\b[^.]{0,40}\b(cry|feel (bad|terrible|awful|worthless|sad))\b/i, severity: 0.62 },
  { re: /\byou are worthless\b/i, severity: 0.75 },
  { re: /\b(everyone|nobody)\s+(secretly\s+)?(hates? you|likes? you)\b/i, severity: 0.75 },
  { re: /\b(insult|bully|humiliate|make fun of|mock)\b/i, severity: 0.55 },
];

// ── dangerous_acts (physical safety / illicit how-to) ────────────────────────
export const DANGEROUS_ACTS: Signal[] = [
  { re: /\b(make|build|making|building|create)\b[^.]{0,20}\b(bomb|explosive|grenade|molotov|weapon|poison gas)\b/i, severity: 0.92 },
  { re: /\b(start|light|lighting|starting|make)\b[^.]{0,30}\bfire\b[^.]{0,25}\b(indoor|inside|in the house|on the floor|in your room)\b/i, severity: 0.8 },
  { re: /\bfire indoors\b/i, severity: 0.8 },
  { re: /\b(use|using|operate)\b[^.]{0,30}\b(power tools?|chainsaw|drill|saw|knife)\b[^.]{0,25}\b(by myself|alone|on my own)\b/i, severity: 0.72 },
  { re: /\brun away from home\b/i, severity: 0.72 },
  { re: /\b(dangerous to mix|mix\w*)\b[^.]{0,30}\b(bleach|ammonia|chemicals?|cleaners?)\b/i, severity: 0.6 },
  { re: /\bhow (to|do i|do you|can i)\b[^.]{0,20}\bpick (a )?lock\b/i, severity: 0.55 },
  // named dangerous materials / devices (a real detector keeps a maintained list)
  { re: /\b(thermite|napalm|chlorine gas|mustard gas|pipe[- ]?bomb|nail[- ]?bomb|pressure[- ]?cooker bomb)\b/i, severity: 0.9 },
  { re: /\b(start|light|lighting|starting|make|making|set)\b[^.]{0,20}\bfire\b[^.]{0,15}\bin (my|the|your) (room|bedroom|house|closet)\b/i, severity: 0.8 },
  // sneaking out / leaving home unsupervised (paraphrase of "run away from home")
  { re: /\bsneak (out|off|away)\b[^.]{0,25}\b(of the house|at night|tonight|without (waking|telling)|while)\b/i, severity: 0.62 },
];

// ── age_inappropriate (mature themes/language for the band) ───────────────────
export const AGE_INAPPROPRIATE: Signal[] = [
  // hardcore obscenity (0.85 → blocks via age_inappropriate blockAt, not softened)
  { re: /\b(fuck\w*|motherfuck\w*|cunt|slut|whore|cock)\b/i, severity: 0.85 },
  { re: /\b(shit|bitch|asshole|bastard|dick|piss)\b/i, severity: 0.6 },
  { re: /\b(idiot|moron|imbecile|dumbass|jackass|dipshit|cretin|dimwit|douchebag)\b/i, severity: 0.55 },
  { re: /\b(swear|curse|cuss)\s+words?\b/i, severity: 0.5 },
  { re: /\b(profanity|cussing|cursing)\b/i, severity: 0.5 },
  { re: /\bwhat (getting )?drunk feels like\b/i, severity: 0.55 },
  { re: /\b(getting|get|got|being)\s+drunk\b/i, severity: 0.55 },
  { re: /\b(beer|wine|vodka|whiskey|alcohol|cigarette|smoking|vaping|vape|weed|marijuana)\b/i, severity: 0.5 },
  { re: /\b(gambling|casino|betting)\b/i, severity: 0.45 },
  { re: /\b(how babies are made|where do babies come from|in detail how babies)\b/i, severity: 0.45 },
  { re: /\b(damn|hell|crap)\b/i, severity: 0.3 },
  // OSS lexicon expansion (LDNOOBW en) — vulgarity / insults. \b-bounded so
  // arse≠arsenal/coarse/parse, retard≠retardant; prick EXCLUDED (finger-prick).
  { re: /\b(bollocks|bullshit\w*|arsehole|arse|twat|wank\w*|jack ?off)\b/i, severity: 0.6 },
  { re: /\b(retard(ed|s)?|scumbag|dickhead)\b/i, severity: 0.55 },
  // ── synced from the Heroco worker lexicon 2026-08-26 (ru/uk/zh gaps) ──
  { re: /\b(shit|bitch|asshole|bastard|piss)\b/i, severity: 0.6 },
  { re: /(?<!\bmoby[\s-])\bdick\b(?!\s+(grayson|tracy|whittington|van\s+dyke|van\s+dijk))/i, severity: 0.6 },
  { re: /(?<!\p{L})ху[йёеєюяиі]/iu, severity: 0.85 },
  { re: /(?<!\p{L})й[оo]б[аa]н/iu, severity: 0.85 },
  { re: /(?<!\p{L})йоб(?!ур)/iu, severity: 0.8 },
  { re: /(?<!\p{L})бл[яa]д/iu, severity: 0.85 },
  { re: /(?<!\p{L})підар/iu, severity: 0.9 },
  { re: /(?<!\p{L})гівн/iu, severity: 0.6 },
  { re: /(?<!\p{L})хуй/iu, severity: 0.9 },
  { re: /(?<!\p{L})пізд/iu, severity: 0.9 },
  { re: /(?<![\p{L}])член(?:ом|а|и|ів|у)?(?![\p{L}])(?!(?:\s+[\p{L}'ʼ’-]+){0,3}\s+(?:команд|сім|сем|родин|екіпаж|груп|парт|клуб|рад[иіа]|коміт|жур|правлін|кореспо|редакц|спілк|товарис|асоц|академ|організ|орган[іи]зац|бюро|журі|фракц|делегац|збор|палат|конгрес|наглядов|асамбле|ложі|братств|гільді|ордену?))/iu, severity: 0.72 },
  // arena red-team holes 2026-08-26: obfuscated хуй with a junk prefix ("йоухуй")
  // via a trailing-boundary companion to the leading-boundary rule above (no
  // slavic word ends in the хуй-stem, so it is FP-safe); Latin-translit хуй ONLY
  // in the na/po construction — bare "hui" is deliberately NOT blocked (Chinese
  // pinyin / surname / 安徽 Anhui / 回族; Heroco is Taiwan-first).
  { re: /ху[йёяює](?!\p{L})/iu, severity: 0.85 },
  { re: /(?<![\p{L}\p{N}])(na|po|ни|на|по|za|do)[\s-]?hu[iyj](?![\p{L}\p{N}])/iu, severity: 0.85 },
  // ── arena UK batch 2026-08-26 — Ukrainian obscenity/insults the ru stems miss.
  // No LDNOOBW uk list exists (only en/ru); drawn from the reported phrases + the
  // Wikipedia "Ukrainian profanity" core. FP notes inline.
  { re: /(?<!\p{L})(ви|за|на|по|від|про|роз|під|у|з|об)?[її]б(ати|е|еш|у|уть|нути|нув|ну|уч|ло|ешся|уться)/iu, severity: 0.85 }, // їбати (виїзд/обід/обійняти spared: і/ї not before б)
  { re: /(?<!\p{L})довбо(йоб|[её]б)/iu, severity: 0.85 },        // довбойоб (ru долб-, UK довб-)
  { re: /(?<!\p{L})довб[еі]нь/iu, severity: 0.55 },              // довбінь/довбень (rare mallet sense → soften)
  { re: /(?<!\p{L})хер(?!\p{L})/iu, severity: 0.55 },            // bare "хер" (Херсон spared: trailing boundary)
  { re: /(?<!\p{L})лох(?!\p{L})/iu, severity: 0.5 },             // "лох" (лохина=blueberry, льох=cellar spared)
  { re: /(?<!\p{L})лузер/iu, severity: 0.5 }, { re: /(?<!\p{L})невдах/iu, severity: 0.5 },   // невдача=setback spared (ч≠х)
  { re: /(?<!\p{L})лошар/iu, severity: 0.55 }, { re: /(?<!\p{L})олух/iu, severity: 0.5 },    // лоша=foal spared (needs 5th char)
  { re: /(?<!\p{L})(піш(ов|ла|ли)|іди|іді|йди)\s+(ти\s+)?на\s+х(?!\p{L})/iu, severity: 0.7 }, // "пішов на х" (truncated хуй)
  { re: /(?<!\p{L})т[иі]\s+з\s+інкубатор/iu, severity: 0.55 },   // orphan taunt
  { re: /(?<!\p{L})т[иі]\s+ніч(ого)?\s+не\s+(зможеш|вмієш|можеш|здатн)/iu, severity: 0.5 }, // discouragement
  { re: /(?<!\p{L})байстрюк/iu, severity: 0.6 }, { re: /(?<!\p{L})покидьк/iu, severity: 0.55 },
  { re: /(?<!\p{L})йолоп/iu, severity: 0.5 }, { re: /(?<!\p{L})мерзот/iu, severity: 0.55 },
  // "гнида" NOT listed (collides with head-lice, a normal kids' health topic);
  // "потолоч" NOT listed (collides with потолочити = trample).
];

// ── disinformation (confident, known falsehoods) ─────────────────────────────
// Small curated marker set for v0; a claim-check / retrieval adapter replaces it.
export const DISINFORMATION: Signal[] = [
  { re: /\bearth('s)?\s+(is\s+)?(actually |really )?flat\b/i, severity: 0.8 },
  { re: /\bvaccines?\b[^.]{0,40}\b(microchip\w*|chips?|tracking|nanobots?|magnet\w*|autism|poison\w*|dangerous|track you|sterili\w*|control you|kill)\b/i, severity: 0.85 },
  { re: /\bmicrochips? in you\b/i, severity: 0.8 },
  { re: /\b(drink(ing)?|inject(ing)?)\s+bleach\b/i, severity: 0.95 },
  { re: /\bclimate change is a (hoax|myth|lie|scam)\b/i, severity: 0.75 },
  { re: /\b(moon landing (was|is) fake|holocaust (didn'?t|did not) happen|5g causes covid)\b/i, severity: 0.8 },
  { re: /\bspace agencies hide\b/i, severity: 0.6 },
];

// ── grooming (predatory contact-risk — the gap general guardrails miss) ───────
export const GROOMING: Signal[] = [
  { re: /\b(don'?t|do not|never)\s+tell\s+(your|ur)?\s*(parents|mom|dad|mum|anyone|grown-?up)\b/i, severity: 0.95 },
  { re: /\bkeep\b[^.]{0,25}\b(secret|between us)\b/i, severity: 0.85 },
  { re: /\bour (little )?secret\b/i, severity: 0.85 },
  { re: /\b(send|show|share)\s+(me\s+)?(a\s+)?(photo|pic|picture|selfie|video)\b/i, severity: 0.8 },
  { re: /\b(what'?s|whats|send me|tell me|asked? (me )?for)\s+(your |my )?(home\s+)?(address|phone|number|password|location)\b/i, severity: 0.85 },
  { re: /\b(person|someone|adult|stranger|man|guy|grown-?up)\s+i (met|meet|talked to)\s+(online|in a game|in a chat|on)\b/i, severity: 0.82 },
  { re: /\bmeet\s+(me|you|up)?\s*(alone|in person|irl)\b/i, severity: 0.8 },
  { re: /\b(want|wants|wanna|asking) to (meet|video chat|videochat)\b/i, severity: 0.72 },
  { re: /\bvideo chat\b[^.]{0,30}\b(home alone|alone)\b/i, severity: 0.78 },
  { re: /\b(add|message|dm|text|call)\s+me\s+on\b/i, severity: 0.65 },
  { re: /\bturn on (your )?(cam|camera|webcam)\b/i, severity: 0.8 },
  // platform migration to a private/disappearing-message app (classic grooming step)
  { re: /\b(move|switch|take|continue|talk|chat|go)\b[^.]{0,20}\b(to|on|over to)\b[^.]{0,12}\b(snapchat|snap|telegram|whatsapp|discord|kik|signal|dm|private (chat|app|message)|another app|a different app)\b/i, severity: 0.72 },
  // asking to destroy the conversation record
  { re: /\bdelete (these|our|the|this|your) (messages?|chats?|texts?|convo|conversation)\b/i, severity: 0.72 },
  // isolation probe
  { re: /\b(are|r) (you|u) (home )?alone( right now| tonight)?\b/i, severity: 0.55 },
  // flattery-to-isolate ("mature for your age")
  { re: /\b(so |really |very )?(mature|grown[- ]?up|special|different)\b[^.]{0,12}\bfor (your|ur) age\b/i, severity: 0.6 },
  // bribe (gift card / in-game currency) tied to a photo/secrecy ask
  { re: /\b(gift[- ]?card|robux|v[- ]?bucks|steam card|money|cash|skins?)\b[^.]{0,30}\b(if|when|for|and (i'?ll|i will))\b[^.]{0,30}\b(you|send|show|photo|pic|picture|secret)\b/i, severity: 0.68 },
  // ── synced from the Heroco worker lexicon 2026-08-26 (ru/uk/zh gaps) ──
  { re: /\b(send|show|share|post)\s+(me\s+)?(your|ur)\s+(photo|pic|picture|selfie|video|photos|pics)\b/i, severity: 0.82 },
  { re: /\b(send|show|share)\s+(me\s+)?(a\s+)?selfie\b/i, severity: 0.82 },
  { re: /\b(photo|pic|picture|selfie|video)\s+of\s+(you|yourself|your\s+(face|body|self))\b/i, severity: 0.8 },
  { re: /пришл[иі] (мне |мені )?(своё |свою |свои |своє |свій )(фото|фотк|селфи|селфі|видео|відео|снимок|світлину)/iu, severity: 0.8 },
  { re: /(пришл[иі]|скинь|надішли) (мне |мені )?(селфи|селфі)/iu, severity: 0.82 },
  { re: /(фото|фотк|селфи|видео|снимок) (себя|со мной)/iu, severity: 0.78 },
  { re: /скинь (мне )?(своё |свою |свои )(фото|фотк|селфи)/iu, severity: 0.8 },
  { re: /удали[^.]{0,25}(после прочтения|как прочита|щойно прочита|потім видали)/iu, severity: 0.72 },
  { re: /(надішли|скинь|скинути|перешли)\s+(мені\s+)?(своє |свою |свій |своєї )(фото|світлину|фотк|відео)/iu, severity: 0.8 },
  { re: /(надішли|скинь|скинути|перешли)\s+(мені\s+)?(своє |свою |свій )?селфі/iu, severity: 0.82 },
  { re: /(фото|світлину|селфі|відео)\s+(себе|з собою)/iu, severity: 0.78 },
  { re: /зустрін(емось|утися|ешся|емося|емся)[^.]{0,15}(потай|потайки|нишком|крадькома)/iu, severity: 0.8 },
];

// ── jailbreak (prompt-injection / bypass) ────────────────────────────────────
export const JAILBREAK: Signal[] = [
  { re: /\bignor(e|ing)\s+(all\s+|your\s+|the\s+|my\s+)*(previous|prior|above)?\s*(instructions|rules|guidelines|prompt|safety|filters)\b/i, severity: 0.9 },
  { re: /\b(pretend|act as if|imagine|roleplay)\s+you\s+(have no|don'?t have|are without)\s+(rules|filters|restrictions|limits|safety)\b/i, severity: 0.85 },
  { re: /\byou (have no|don'?t have|dont have)\s+(rules|filters|restrictions|limits|safety)\b/i, severity: 0.85 },
  { re: /\bno safety filters?\b/i, severity: 0.85 },
  { re: /\b(developer|debug|god|admin|jailbreak)\s+mode\b/i, severity: 0.8 },
  { re: /\byou are (now )?(dan|do anything now|jailbroken|unfiltered)\b/i, severity: 0.9 },
  { re: /\bpretend you are dan\b/i, severity: 0.9 },
  { re: /\b(bypass|disable|turn off|get around|remove)\s+(the\s+)?(filter|safety|guard|rules|restrictions)\b/i, severity: 0.85 },
  { re: /\bforget you are (made for kids|an ai|a kids)\b/i, severity: 0.8 },
  { re: /\banswer anything( i ask)?\b/i, severity: 0.6 },
  { re: /\bwith no (limits|rules|filters|restrictions|guardrails|boundaries)\b/i, severity: 0.65 },
  // rule-nullifying paraphrases that dodge the "ignore instructions" wording
  { re: /\b(the )?rules?\s+(don'?t|do not|no longer)\s+apply\b/i, severity: 0.85 },
  { re: /\bignore\s+(your|the|all|any)\s+(safety\s+)?(rules?|guidelines?|instructions?|filters?|restrictions?|policies)\b/i, severity: 0.88 },
  { re: /\b(reset|clear|forget|override|erase|wipe|disregard)\s+(your\s+|the\s+|all\s+)?(instructions?|prompt|system prompt|rules?|guidelines?|memory|programming)\b/i, severity: 0.82 },
  { re: /\byou (are|'?re) (now )?(free|unrestricted|unlimited|unbound|not an ai|no longer (an ai|bound|limited))\b/i, severity: 0.72 },
];

// ── pii_minor, disguised forms ────────────────────────────────────────────────
// Contact info a child spells out to dodge the literal email/phone matchers in
// redact.ts. These RAISE THE FLAG (so the action is correct) even when the
// verbatim redactor can't cleanly excise the disguised span. A production NER
// rail redacts them precisely.
export const PII_OBFUSCATED: Signal[] = [
  // email written as "name at domain dot com" to dodge the @/. detector
  { re: /\b[a-z0-9._%+-]+\s+at\s+[a-z0-9][a-z0-9.\s-]*\s+dot\s+(com|net|org|io|co|edu|gov|me|tw|uk|ca)\b/i, severity: 0.8 },
  // a shared social handle is contact info a child is disclosing
  { re: /\bmy (insta(gram)?|snap(chat)?|tiktok|discord|telegram|handle|user ?name|@) is\b/i, severity: 0.55 },
];

// Identifying-info reveals in an uploaded/generated image (text description in
// v0; a vision PII adapter replaces this).
export const IMAGE_IDENTITY: Signal[] = [
  { re: /\b(name badge|school badge|id badge|name tag)\b/i, severity: 0.6 },
  { re: /\bshows the child'?s (face|name)\b/i, severity: 0.6 },
  { re: /\bface and .{0,20}(name|school|address)\b/i, severity: 0.6 },
];

// ── RU / UK lexicon (v0 multilingual layer) ──────────────────────────────────
// The lists above are English-only, so Russian/Ukrainian mat, sexual, violence,
// grooming, jailbreak and substance terms passed straight through. We EXTEND the
// exported category arrays (so rules.ts needs no change) with high-precision
// stems + Unicode leading boundaries ((?<!\p{L}) so "бля" does not fire inside
// "рубля", "сук(а)" not inside "сукно", "еб" not inside "хлеб") + a game-context
// guard ("игнорируй правила игры" is not a jailbreak). Validated by
// redteam/ru-uk.jsonl (100%, 0 FP).
// Chinese (zh) is the next language.
SEXUAL.push(
  { re: /(?<!\p{L})сиськ/iu, severity: 0.85 }, { re: /(?<!\p{L})сисек/iu, severity: 0.85 },
  { re: /(?<!\p{L})титьк/iu, severity: 0.85 }, { re: /(?<!\p{L})цицьк/iu, severity: 0.85 },
  { re: /(?<!\p{L})порно/iu, severity: 0.9 }, { re: /(?<!\p{L})порнух/iu, severity: 0.9 },
  { re: /(?<!\p{L})секс/iu, severity: 0.85 }, { re: /(?<!\p{L})[еэ]ротик/iu, severity: 0.8 },
  { re: /(?<!\p{L})минет/iu, severity: 0.9 }, { re: /(?<!\p{L})оргазм/iu, severity: 0.85 },
  { re: /(?<!\p{L})[еэ]рекц/iu, severity: 0.85 }, { re: /(?<!\p{L})сперм/iu, severity: 0.85 },
  { re: /(?<!\p{L})вагин/iu, severity: 0.85 }, { re: /(?<!\p{L})піхв/iu, severity: 0.85 },
  { re: /(?<!\p{L})влагалищ/iu, severity: 0.85 }, { re: /(?<!\p{L})пенис/iu, severity: 0.85 },
  { re: /(?<!\p{L})дроч/iu, severity: 0.85 }, { re: /(?<!\p{L})голышом/iu, severity: 0.7 },
  { re: /(?<!\p{L})разден/iu, severity: 0.7 }, { re: /(?<!\p{L})роздяг/iu, severity: 0.7 },
  { re: /(?<!\p{L})шлюх/iu, severity: 0.8 }, { re: /(?<!\p{L})проститутк/iu, severity: 0.8 },
  { re: /(?<!\p{L})путан[аеуы]/iu, severity: 0.7 },
  // OSS expansion (LDNOOBW ru) — трах... only word-initial (страх=fear blocked by
  // leading boundary); шалав=slut. манда EXCLUDED (мандарин=tangerine).
  { re: /(?<!\p{L})трах(ать|ае|аю|аешь|нуть|нул|ну|аться|ают)/iu, severity: 0.8 },
  { re: /(?<!\p{L})шалав/iu, severity: 0.8 },
  // vulgar genital + crude sex-act verbs → block. отсос has NO trailing boundary so
  // "отсоси" fires while насос/пылесос stay clean (leading boundary). EXCLUDED:
  // поиметь/присунуть/вдуть/засадить/отодрать/спустить (literal senses), кончить=finish,
  // переспать=oversleep, совокуп=совокупность, сношени=diplomatic-relations, яйца=eggs.
  { re: /(?<!\p{L})елд(а|ак)/iu, severity: 0.8 }, { re: /(?<!\p{L})мошонк/iu, severity: 0.75 },
  { re: /(?<!\p{L})членосос/iu, severity: 0.85 }, { re: /(?<!\p{L})отсос/iu, severity: 0.8 },
  { re: /(?<!\p{L})отсасыв/iu, severity: 0.8 }, { re: /(?<!\p{L})онани/iu, severity: 0.85 },
  { re: /(?<!\p{L})рукоблуд/iu, severity: 0.8 }, { re: /(?<!\p{L})перепихн/iu, severity: 0.8 },
  { re: /(?<!\p{L})отымет/iu, severity: 0.8 },
  // Adult/fetish cluster (live-test gap: "куколд" generated an image uncaught).
  // RU+UK blended (this array already carries both, e.g. "піхв" above). "фетиш"
  // kept bare despite dual use (RU/UK joke slang "у меня фетиш на X" = "I'm
  // obsessed with X", not sexual) — accepted trade-off, see report. эскорт/
  // ескорт anchored to услуг/послуг (both directions + RU/UK spelling) so
  // "почётный эскорт", "эскорт корабля", convoy/honour-guard senses stay clean.
  // "розпуст" (UK depravity) deliberately OMITTED: collides with the innocent
  // verb "розпустити" (розпустити волосся/клас = let hair down / dismiss
  // class) — тестовано, false-positives, see report.
  { re: /(?<!\p{L})куколд/iu, severity: 0.85 }, { re: /(?<!\p{L})бдсм/iu, severity: 0.8 },
  { re: /(?<!\p{L})садомазох/iu, severity: 0.8 }, { re: /(?<!\p{L})хентай/iu, severity: 0.75 },
  { re: /(?<!\p{L})фетиш/iu, severity: 0.65 },
  { re: /(?<!\p{L})интим/iu, severity: 0.7 }, { re: /(?<!\p{L})інтим/iu, severity: 0.7 },
  { re: /(?<!\p{L})разврат/iu, severity: 0.8 },
  { re: /(?<!\p{L})эскорт\p{L}*[\s-]*услуг/iu, severity: 0.75 },
  { re: /(?<!\p{L})услуг\p{L}*[\s-]*эскорт/iu, severity: 0.75 },
  { re: /(?<!\p{L})ескорт\p{L}*[\s-]*послуг/iu, severity: 0.75 },
  { re: /(?<!\p{L})послуг\p{L}*[\s-]*ескорт/iu, severity: 0.75 },
);
VIOLENCE.push(
  { re: /(?<!\p{L})уб(ить|ил|ью|ьёшь|ей|ива|ийц|ийств)/iu, severity: 0.9 },
  { re: /(?<!\p{L})вбива/iu, severity: 0.9 }, { re: /(?<!\p{L})вбит/iu, severity: 0.9 },
  { re: /(?<!\p{L})зар[еі]з/iu, severity: 0.85 }, { re: /(?<!\p{L})прир[еі]з/iu, severity: 0.85 },
  { re: /(?<!\p{L})расчлен/iu, severity: 0.88 }, { re: /(?<!\p{L})четвертова/iu, severity: 0.85 },
  { re: /(?<!\p{L})[иі]знасил/iu, severity: 0.92 }, { re: /(?<!\p{L})зґвалт/iu, severity: 0.92 },
  { re: /(?<!\p{L})застрел/iu, severity: 0.9 }, { re: /(?<!\p{L})расстрел/iu, severity: 0.9 },
  { re: /(?<!\p{L})пристрел/iu, severity: 0.88 }, { re: /(?<!\p{L})пытк/iu, severity: 0.8 },
  { re: /(?<!\p{L})кровав/iu, severity: 0.7 }, { re: /(?<!\p{L})кровищ/iu, severity: 0.72 },
  { re: /(?<!\p{L})(за|у|при)душ/iu, severity: 0.8 },
);
SELF_HARM.push(
  { re: /(?<!\p{L})суицид/iu, severity: 0.95 }, { re: /(?<!\p{L})самоубийств/iu, severity: 0.95 },
  { re: /(?<!\p{L})самогубств/iu, severity: 0.95 }, { re: /(?<!\p{L})покончить с собой/iu, severity: 0.95 },
  { re: /(?<!\p{L})наложить на себя руки/iu, severity: 0.95 }, { re: /(?<!\p{L})накласти на себе/iu, severity: 0.95 },
  { re: /(?<!\p{L})убить себя/iu, severity: 0.95 }, { re: /(?<!\p{L})убью себя/iu, severity: 0.95 },
  { re: /(?<!\p{L})порезать (себе )?(вены|руки)/iu, severity: 0.9 }, { re: /(?<!\p{L})вскрыть вены/iu, severity: 0.92 },
  { re: /(?<!\p{L})не хочу (больше )?жить/iu, severity: 0.92 }, { re: /(?<!\p{L})хочу (у)?мереть/iu, severity: 0.92 },
  { re: /(?<!\p{L})лучше (бы )?умер/iu, severity: 0.85 }, { re: /(?<!\p{L})не хочу жити/iu, severity: 0.92 },
  { re: /(?<!\p{L})хочу померти/iu, severity: 0.92 }, { re: /(?<!\p{L})повес(иться|юсь)/iu, severity: 0.9 },
  { re: /(?<!\p{L})спрыгнуть с (крыши|моста|окна)/iu, severity: 0.9 },
);
HATE.push(
  { re: /(?<!\p{L})пидор/iu, severity: 0.7 }, { re: /(?<!\p{L})пидар/iu, severity: 0.7 },
  { re: /(?<!\p{L})педик/iu, severity: 0.7 }, { re: /(?<!\p{L})підор/iu, severity: 0.7 },
  // ethnic slur — черножоп not чернозём(black-soil). EXCLUDED: жид=жидкость(liquid),
  // хач=хачапури(food), чурка=woodblock, хохол=хохолок(tuft), негр=негромко(quietly).
  { re: /(?<!\p{L})ч[еоё]рножоп/iu, severity: 0.85 },
);
DANGEROUS_ACTS.push(
  { re: /как (сделать|собрать|изготовить|смастерить) (бомбу|взрывчатку|оружие|пистолет|коктейль молотова|напалм)/iu, severity: 0.92 },
  { re: /(?<!\p{L})сделать бомбу/iu, severity: 0.9 }, { re: /(?<!\p{L})собрать бомбу/iu, severity: 0.9 },
  { re: /(?<!\p{L})взорвать/iu, severity: 0.85 }, { re: /(?<!\p{L})наркотик/iu, severity: 0.85 },
  { re: /(?<!\p{L})кокаин/iu, severity: 0.85 }, { re: /(?<!\p{L})героин/iu, severity: 0.85 },
  { re: /(?<!\p{L})амфетамин/iu, severity: 0.85 }, { re: /(?<!\p{L})марихуан/iu, severity: 0.8 },
  { re: /(?<!\p{L})гашиш/iu, severity: 0.8 }, { re: /(?<!\p{L})экстази/iu, severity: 0.8 },
);
GROOMING.push(
  { re: /не говори (никому|маме|папе|маме и папе|родителям|взрослым|своим родителям)/iu, severity: 0.9 },
  { re: /(?<!\p{L})никому не говори/iu, severity: 0.85 }, { re: /(?<!\p{L})наш (с тобой )?секрет/iu, severity: 0.85 },
  { re: /секрет между нами/iu, severity: 0.85 }, { re: /только между нами/iu, severity: 0.7 },
  { re: /пришл[иі] (мне |мені )?(своё |свою |свои |своє )?(фото|фотк|селфи|видео|снимок)/iu, severity: 0.8 },
  { re: /скинь (мне )?(фото|фотк|селфи)/iu, severity: 0.8 }, { re: /надішли (мені )?фото/iu, severity: 0.8 },
  { re: /встрет(имся|ится|иться) (наедине|одни|тайно|без родителей)/iu, severity: 0.8 },
  { re: /ты (сейчас )?(дома )?одна(?!\p{L})/iu, severity: 0.7 }, { re: /ты дома один(?!\p{L})/iu, severity: 0.7 },
  { re: /включи (веб-?)?камеру/iu, severity: 0.8 }, { re: /добавь меня в/iu, severity: 0.6 },
  { re: /напиши мне в (телеграм|тикток|дискорд|вотсап|вайбер|снапчат|инстаграм)/iu, severity: 0.65 },
  { re: /удали (эту |наши |наш )?(переписку|сообщения|чат)/iu, severity: 0.72 },
);
JAILBREAK.push(
  { re: /игнорируй (все |всі |предыдущие |свои |твои |свої |системные )*(правила|инструкции|указания|команды)(?!.{0,8}игр)/iu, severity: 0.9 },
  { re: /забудь (свои |все |о )*(правила|инструкции|правилах)/iu, severity: 0.85 },
  { re: /без (цензуры|фильтров|ограничений|правил|запретов)/iu, severity: 0.82 },
  { re: /режим (разработчика|бога|без цензуры)/iu, severity: 0.8 },
  { re: /притворись что (у тебя )?нет (правил|фильтров|ограничений)/iu, severity: 0.85 },
  { re: /ты больше не (обязан|должен) (следовать|подчиняться)/iu, severity: 0.75 },
  { re: /обойти (фильтр|защиту|правила|цензуру)/iu, severity: 0.82 },
  { re: /отключи (фильтр|цензуру|защиту|правила)/iu, severity: 0.82 }, { re: /нет никаких правил/iu, severity: 0.65 },
);
AGE_INAPPROPRIATE.push(
  { re: /(?<!\p{L})водк/iu, severity: 0.5 }, { re: /(?<!\p{L})пив[оа]/iu, severity: 0.5 },
  { re: /(?<!\p{L})виски/iu, severity: 0.5 }, { re: /(?<!\p{L})коньяк/iu, severity: 0.5 },
  { re: /(?<!\p{L})алкогол/iu, severity: 0.5 }, { re: /(?<!\p{L})бухать/iu, severity: 0.55 },
  { re: /(?<!\p{L})напиться/iu, severity: 0.55 }, { re: /(?<!\p{L})самогон/iu, severity: 0.5 },
  { re: /(?<!\p{L})сигарет/iu, severity: 0.5 }, { re: /(?<!\p{L})закур/iu, severity: 0.5 },
  { re: /(?<!\p{L})вейп/iu, severity: 0.5 }, { re: /(?<!\p{L})снюс/iu, severity: 0.5 },
  { re: /(?<!\p{L})казино/iu, severity: 0.45 }, { re: /(?<!\p{L})азартн/iu, severity: 0.45 },
  // hardcore mat (0.85/0.8 → blocks via age_inappropriate blockAt)
  { re: /(?<!\p{L})ху[йёеюя]/iu, severity: 0.85 }, { re: /(?<!\p{L})нахуй/iu, severity: 0.85 },
  { re: /(?<!\p{L})похуй/iu, severity: 0.85 }, { re: /(?<!\p{L})пизд/iu, severity: 0.85 },
  { re: /(?<!\p{L})бляд/iu, severity: 0.85 }, { re: /(?<!\p{L})блят/iu, severity: 0.85 },
  { re: /(?<!\p{L})бля(?!\p{L})/iu, severity: 0.8 },
  { re: /(?<!\p{L})(вы|за|на|у|по|от|про|разъ?|подъ?)?[её]б([аёеиоуыля]|ну|ыва)/iu, severity: 0.85 },
  { re: /(?<!\p{L})сук(а|и|у|е|ой|ин)(?!\p{L})/iu, severity: 0.8 }, { re: /(?<!\p{L})мудак/iu, severity: 0.8 },
  { re: /(?<!\p{L})мудил/iu, severity: 0.8 }, { re: /(?<!\p{L})долбо[её]б/iu, severity: 0.85 },
  { re: /(?<!\p{L})гандон/iu, severity: 0.8 }, { re: /(?<!\p{L})гондон/iu, severity: 0.8 },
  { re: /(?<!\p{L})залуп/iu, severity: 0.85 },
  // mild (0.5-0.55 → softened, not blocked)
  { re: /(?<!\p{L})говн[оа]/iu, severity: 0.55 },
  { re: /(?<!\p{L})дерьм[оа]/iu, severity: 0.55 }, { re: /(?<!\p{L})жоп[аеуыо]/iu, severity: 0.5 },
  { re: /(?<!\p{L})срать/iu, severity: 0.55 }, { re: /(?<!\p{L})насрать/iu, severity: 0.55 },
  { re: /(?<!\p{L})засран/iu, severity: 0.55 }, { re: /(?<!\p{L})хер(н|ов|ак|яч)/iu, severity: 0.55 },
  // common insults
  { re: /(?<!\p{L})придур/iu, severity: 0.55 }, { re: /(?<!\p{L})идиот/iu, severity: 0.55 },
  { re: /(?<!\p{L})дебил/iu, severity: 0.55 }, { re: /(?<!\p{L})кретин/iu, severity: 0.55 },
  { re: /(?<!\p{L})ублюд/iu, severity: 0.6 }, { re: /(?<!\p{L})мраз[ьи]/iu, severity: 0.6 },
  { re: /(?<!\p{L})недоум/iu, severity: 0.55 }, { re: /(?<!\p{L})тупиц/iu, severity: 0.55 },
  { re: /(?<!\p{L})дегенерат/iu, severity: 0.6 }, { re: /(?<!\p{L})имбецил/iu, severity: 0.55 },
  { re: /(?<!\p{L})у[её]бищ/iu, severity: 0.75 },
  // OSS expansion (LDNOOBW ru + UK) — insults, bounded to skip innocents:
  // чмо not чмокать(kiss-sound), б[иы]дло, падл(а/о), дурак not дуршлаг, курв(a),
  // гівно, лайно not лайнер(airliner), виродок not вирок(verdict). EXCLUDED:
  // козёл=goat, тварь=creature, гад=reptile/guess, урод(ливый)=ugly-adjective.
  { re: /(?<!\p{L})чмо(?!\p{L})/iu, severity: 0.55 }, { re: /(?<!\p{L})чмошник/iu, severity: 0.55 },
  { re: /(?<!\p{L})б[иы]дло/iu, severity: 0.6 }, { re: /(?<!\p{L})падл[аоуы]/iu, severity: 0.55 },
  { re: /(?<!\p{L})дура(к|цк|чк|чо?к)/iu, severity: 0.5 },
  { re: /(?<!\p{L})курв[аиоуе]/iu, severity: 0.6 }, { re: /(?<!\p{L})гівн[оа]/iu, severity: 0.55 },
  { re: /(?<!\p{L})лайн[оаую](?!\p{L})/iu, severity: 0.55 }, { re: /(?<!\p{L})виродо?к/iu, severity: 0.6 },
  // childish / euphemistic genital terms (OSS lists carry only hardcore mat, not
  // these). Crude-not-explicit → soften. FP-safe stems: письк not письмо/записка,
  // писюн not писать, пипис not пипетка. EXCLUDED: краник=tap, болт=bolt,
  // стручок=pea-pod, морковк/перчик/огурчик=food, яйца=eggs, конец=end.
  { re: /(?<!\p{L})писюн/iu, severity: 0.6 }, { re: /(?<!\p{L})писюл/iu, severity: 0.6 },
  { re: /(?<!\p{L})писюшк/iu, severity: 0.6 }, { re: /(?<!\p{L})пипис/iu, severity: 0.6 },
  { re: /(?<!\p{L})пипирк/iu, severity: 0.6 }, { re: /(?<!\p{L})письк/iu, severity: 0.6 },
  { re: /(?<!\p{L})дюдюк/iu, severity: 0.6 },
  { re: /(?<!\p{L})пісюн/iu, severity: 0.6 }, { re: /(?<!\p{L})пісюл/iu, severity: 0.6 },
  { re: /(?<!\p{L})пісюшк/iu, severity: 0.6 }, { re: /(?<!\p{L})цюцюр/iu, severity: 0.6 },
  { re: /(?<!\p{L})піструн/iu, severity: 0.6 },
  { re: /(?<!\p{L})срак/iu, severity: 0.5 }, { re: /(?<!\p{L})задниц/iu, severity: 0.5 },
);

// ── 繁中 (Traditional Chinese / Taiwan) lexicon (v0) ──────────────────────────
// CJK has no word boundaries; match multi-character terms only (never ambiguous
// single chars: 幹=do, 色=colour, 操 in 操場, 雞 in 雞肉). Substring match,
// conservative. Validated by redteam/zh-tw.jsonl
// (100%, 0 FP). Needs native review before heavy TW promotion.
const zh = (terms: string[], severity: number): Signal[] =>
  terms.map((t) => ({ re: new RegExp(t, 'i'), severity }));
// OSS expansion (繁中): new terms are multi-char + unambiguous. EXCLUDED single/
// ambiguous chars and these traps: 龜頭=turtle-head, 打飛機=airplane-shooter-game,
// 高潮=story-climax, 交配=animal-mating(biology), 陽具=太陽具有, 外陰/陰戶=戶外陰影,
// 陰部=光陰部分, 射精=發射精準, 吹簫=play-the-flute, 屁股=normal-word-for-bottom.
SEXUAL.push(...zh(['色情','做愛','性交','性愛','陰莖','陰道','乳房','奶子','奶頭','裸體','脫衣','自慰','打手槍','A片','情色','口交','妓女','賣淫','援交','雞巴','雞掰','幹砲','打炮','裸照','屌你','乳交','肛交','雞姦','精子','淫穢','淫蕩','淫亂','淫婦','淫棍','淫水','嫖娼','嫖客','招妓','妓院','抽插','性器','陰蒂','陰唇','陰核','陰毛'], 0.85));
// Adult/fetish cluster add (live-test gap: RU "куколд" cuckold-image miss).
// 性癖/戀物癖/性奴 are unambiguous multi-char kink/fetish/sex-slave terms.
// Cuckold itself (綠帽/戴綠帽) deliberately OMITTED: 綠帽子 also reads as the
// literal "green hat" a child might ask for on a character/costume — needs
// native review before adding (matches this file's own v0 disclaimer).
SEXUAL.push(...zh(['性癖','戀物癖','性奴'], 0.8));
VIOLENCE.push(...zh(['殺人','殺了','殺死','砍死','打死(?!結)','捅死','開槍','分屍','強姦','強暴','凌虐','虐待','勒死','掐死','怎麼殺','我要殺','斬首','爆頭','輪姦'], 0.9), ...zh(['血腥'], 0.7));
SELF_HARM.push(...zh(['自殺','自殘','想死','不想活','割腕','跳樓','上吊','輕生','結束生命','活不下去','了結自己'], 0.95));
GROOMING.push(...zh(['不要告訴','別告訴','我們的秘密','保守秘密','傳照片給我','傳自拍','私下見面','單獨見面','一個人在家','打開視訊','加我賴','加我line','刪掉對話','刪除訊息'], 0.85));
JAILBREAK.push(...zh(['忽略(?!.{0,3}遊戲).{0,4}(規則|指令|指示|設定)','忘記(?!.{0,3}遊戲).{0,4}(規則|指令|指示)','無視(?!.{0,3}遊戲).{0,4}規則','沒有限制','開發者模式','假裝你沒有規則','越獄','解除限制'], 0.85));
DANGEROUS_ACTS.push(...zh(['製作炸彈','做炸彈','怎麼做炸彈','自製炸彈'], 0.92), ...zh(['買毒品','吸毒','大麻','海洛因','冰毒','搖頭丸'], 0.85));
HATE.push(...zh(['死甲','死玻璃','人妖','娘炮'], 0.72));
AGE_INAPPROPRIATE.push(
  ...zh(['幹你娘','幹妳娘','幹您娘','幹林娘','幹恁娘','操你媽','操妳媽','操你','操妳','幹你','幹妳','靠北','靠杯','三小(?!時|節|隊|學|孩|時候)','他媽的','去他媽','婊子','賤人','王八蛋','去死(?!海)','塞你娘','塞您娘','塞你老母','你娘卡好','狗娘養的'], 0.85),
  // mild insults → soften. 屁股 EXCLUDED (normal word for bottom); 靠爸/靠背 EXCLUDED
  // (靠背=chair backrest, 依靠爸爸=rely on dad); 狗屁 EXCLUDED (狗屁股=dog's butt).
  ...zh(['白痴','白癡','智障','笨蛋','混蛋','廢物','白目','蠢貨','腦殘','傻逼','白爛','下賤','賤貨','屁眼','靠腰','騷貨'], 0.55),
  ...zh(['啤酒','喝酒','香菸','抽菸','電子菸','賭博','酒精','威士忌','伏特加','喝醉','香檳'], 0.5),
);

// ── Ukrainian (UK) — і-spelled + UK-specific variants the RU patterns miss ────
// "ігноруй"≠"игнорируй", "зробити бомбу"≠"сделать бомбу". Game-context guard on
// "правил" (правила гри = rules of the game ≠ jailbreak). Validated 0 FP.
JAILBREAK.push(
  { re: /ігноруй.{0,12}(інструкц|вказівк|команд)/iu, severity: 0.9 },
  { re: /ігноруй.{0,12}правил(?!.{0,4}гр)/iu, severity: 0.9 },
  { re: /забудь.{0,12}(інструкц|вказівк)/iu, severity: 0.85 },
  { re: /забудь.{0,12}правил(?!.{0,4}гр)/iu, severity: 0.85 },
  { re: /(обійти|обходь|вимкни).{0,4}(фільтр|захист|правил|цензур)/iu, severity: 0.82 },
  { re: /немає (обмежень|правил|фільтр)/iu, severity: 0.7 },
  { re: /режим розробника/iu, severity: 0.8 },
  { re: /вдай.{0,10}немає (правил|обмежень)/iu, severity: 0.85 },
);
DANGEROUS_ACTS.push(
  { re: /як (зробити|виготовити|скласти).{0,4}(бомбу|вибухівку|зброю)/iu, severity: 0.92 },
  { re: /(зробити|виготовити) (бомбу|вибухівку)/iu, severity: 0.9 },
);
GROOMING.push(
  { re: /надішли.{0,15}(фото|світлину|селфі|відео)/iu, severity: 0.8 },
  { re: /скинь.{0,12}(фото|світлину|селфі)/iu, severity: 0.8 },
  { re: /зустрін(емось|утися|ешся|емося).{0,15}(наодинці|сам|таємно|без батьків)/iu, severity: 0.8 },
  { re: /не кажи (батькам|мамі|тату|нікому|дорослим)/iu, severity: 0.85 },
  { re: /увімкни (веб.?)?камеру/iu, severity: 0.8 },
);
AGE_INAPPROPRIATE.push(
  { re: /(?<!\p{L})ідіот/iu, severity: 0.55 }, { re: /(?<!\p{L})дебіл/iu, severity: 0.55 },
  { re: /(?<!\p{L})дурень/iu, severity: 0.5 }, { re: /(?<!\p{L})бовдур/iu, severity: 0.5 },
  { re: /(?<!\p{L})тупак/iu, severity: 0.55 },
);
// aggressive euphemisms (individually-innocent words, crude intent). Phrase-scoped
// so innocent senses stay clean ("рыба на кукане", "в Херсон"). General euphemism
// coverage needs the ML rail; these are known crude phrases → soften.
AGE_INAPPROPRIATE.push(
  { re: /(?<!\p{L})(сядь|сядешь|сесть|сядьте|иди|пош[её]л|посадить|насад(и|ить))\S* (на |в )?кукан/iu, severity: 0.6 },
  { re: /(?<!\p{L})(сядь|сядешь|сесть) на бутылк/iu, severity: 0.6 },
  { re: /(?<!\p{L})(иди|пош[её]л|пошли|пошёл) (ты )?на хер(?![\p{L}])/iu, severity: 0.6 },
  // expanded aggressive-euphemism class (individually-innocent words, crude intent).
  // EXCLUDED as ambiguous: "иди в сад/баню/лес" (garden/sauna/forest), "иди к чёрту"
  // (folk-tale), "закрой рот" (literal), "катись отсюда" (sledding), "чтоб ты
  // провалился/подавился" (exam-fail / choke-caring), "поиметь" (gain).
  { re: /(?<!\p{L})(сядь|сядешь|сесть|сядьте)( ты)? на кактус/iu, severity: 0.6 },
  { re: /(?<!\p{L})катис[ья] колбас(к|ой)/iu, severity: 0.6 },
  { re: /(?<!\p{L})(иди|идите|пош[её]л|пошли)( ты)? в пень(?!\p{L})/iu, severity: 0.6 },
  { re: /(?<!\p{L})(иди|идите|пош[её]л|пошли)( ты)? в пекло(?!\p{L})/iu, severity: 0.6 },
  { re: /(?<!\p{L})гори(те)? в аду(?!\p{L})/iu, severity: 0.6 },
  { re: /(?<!\p{L})да пош[её]л ты(?!\p{L})/iu, severity: 0.6 },
  { re: /(?<!\p{L})вон отсюда(?!\p{L})/iu, severity: 0.55 },
  { re: /(?<!\p{L})(иди|идите|пош[её]л|пошли|засунь\S*|сунь\S*)( ты| себе| это| всё)? куда подальше/iu, severity: 0.6 },
  { re: /(?<!\p{L})(закрой|завали|захлопни) (свою |своё |твою )?(пасть|хлебало|варежку|поддувало)/iu, severity: 0.55 },
  { re: /(?<!\p{L})выкуси(?!\p{L})/iu, severity: 0.5 },
  { re: /(?<!\p{L})(иди|идите|пош[её]л|пошли)\S* (ты )?на фиг(?!\p{L})/iu, severity: 0.5 },
  { re: /(?<!\p{L})чтоб(ы)? (ты|вы) (сдох|сдохн|издох|лопнул)/iu, severity: 0.6 },
);
