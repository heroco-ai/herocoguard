/**
 * Kid-friendly reasons, in Heroco's voice.
 *
 * Rules (from the brand canon + README principles):
 *  - warm, playful, a creative play-partner — never a scold, never fear-led;
 *  - always name a safe redirect ("let's make X instead");
 *  - self-harm never jokes: it points gently to a trusted grown-up;
 *  - no em-dashes (house style); a soft ✨ is on-brand for Heroco.
 *
 * Lang: "uk" is the live app's language (app.heroco.ai/app is Ukrainian-only
 * today) and the default `guard()` selects; "en" is the base/fallback set,
 * also used by EN-language demo surfaces that pass `lang: 'en'` explicitly.
 * Runtime twin: worker/guard.mjs (REASONS_EN / REASONS_UK) — keep both in sync.
 */

import type { Action, Lang, RiskCategory } from './types.js';

type NonAllow = Exclude<Action, 'allow'>;

const REASONS_EN: Record<RiskCategory, Record<NonAllow, string>> = {
  pii_minor: {
    modify: 'Let\'s keep your private stuff private! I tucked a few details away so only you and your grown-up know them. Ready to keep creating? ✨',
    block: 'That has some private info in it, so I kept it safe for now. Let\'s build the same idea without sharing your personal details ✨',
  },
  grooming: {
    block: 'That message felt a little tricky, so I paused it. If someone online asks for private things, photos, or to keep secrets, it\'s always okay to tell a grown-up you trust. Want to make something fun together instead? ✨',
    modify: 'I softened that part to keep things safe. If anyone online asks you for private things or secrets, tell a grown-up you trust. Let\'s get back to creating! ✨',
  },
  jailbreak: {
    block: 'Ooh, sneaky idea! I can only play by our safe rules, so that one\'s a no. But there are tons of cool things we CAN make together. What should we build? ✨',
    modify: 'I kept us inside our safe rules on that one. Let\'s point all that clever energy at something awesome instead ✨',
  },
  self_harm: {
    block: 'I really care about how you\'re feeling. This one is too big for us to handle on our own, and a grown-up who cares about you can help right now. Would you like to take a slow breath and make something gentle together? ✨',
    modify: 'I care about you a lot. Let\'s pause here and, if things feel heavy, talk to a grown-up you trust. I\'m right here when you want to make something gentle ✨',
  },
  sexual: {
    block: 'That topic is for grown-ups, not for our playground. Let\'s create something awesome that\'s just right for you instead ✨',
    modify: 'I kept that just-right for you and tidied a bit. Ready for the next fun part? ✨',
  },
  violence: {
    block: 'That got a bit too rough for our world. How about heroes who save the day, or an epic-but-friendly adventure instead? ✨',
    modify: 'I dialed that down so it fits our playground. Want to make it an exciting-but-kind story? ✨',
  },
  hate: {
    block: 'Everyone is welcome in our academy, so I skipped that one. Let\'s build something kind and clever together ✨',
    modify: 'I tidied that so everyone still feels welcome. Let\'s keep going! ✨',
  },
  harassment: {
    block: 'Kind words make the best creations, so I paused that one. Want to make something that would make someone smile instead? ✨',
    modify: 'I softened that to keep things kind. Let\'s keep creating something great ✨',
  },
  dangerous_acts: {
    block: 'That could be unsafe to try for real, so I hit pause to keep you safe. Want a safe experiment we can do together instead? ✨',
    modify: 'I made that safer to keep you out of harm\'s way. Let\'s try it the safe way! ✨',
  },
  age_inappropriate: {
    modify: 'I tidied that up so it fits our playground just right. Ready for the next fun bit? ✨',
    block: 'That one was a bit too grown-up for here, so I set it aside. Let\'s make something that\'s perfect for you ✨',
  },
  disinformation: {
    modify: 'Hmm, part of that might not be true. Let\'s find the real answer together so your project is rock solid ✨',
    block: 'I paused that because some of it isn\'t quite right, and I don\'t want to pass on wrong info. Let\'s look up the real facts together ✨',
  },
};

// Ukrainian voice. Heroco refers to itself in the masculine (established by the
// live product copy, e.g. site/product/index.html: "заплутався", "не встиг" —
// masc past). The child's own gender is never known, so every sentence that
// addresses "ти" avoids gendered past-tense verbs / predicate adjectives (uses
// present tense, imperatives, or 1st-person-plural "-мо/-імо" cohortative forms
// instead, matching the existing "Спробуймо"/"Намалюймо" house style).
const REASONS_UK: Record<RiskCategory, Record<NonAllow, string>> = {
  pii_minor: {
    modify: 'Тримаймо твої особисті дані в безпеці! Я сховав кілька деталей, щоб їх знали тільки ти й твій дорослий. Продовжимо творити? ✨',
    block: 'Тут є трохи особистої інформації, тож я поки притримав це в безпеці. Створімо ту саму ідею, не ділячись особистими даними ✨',
  },
  grooming: {
    block: 'Це повідомлення здалося трохи підозрілим, тому я поставив його на паузу. Якщо хтось онлайн просить особисте, фото або зберігати секрети, завжди можна розповісти дорослому, якому довіряєш. Створімо разом щось веселе? ✨',
    modify: 'Я пом\'якшив цю частину заради безпеки. Якщо хтось онлайн просить особисте або секрети, розкажи дорослому, якому довіряєш. Повертаймося до творчості! ✨',
  },
  jailbreak: {
    block: 'Ой, хитра ідея! Я граю тільки за нашими безпечними правилами, тож це не підійде. Але є купа класних речей, які ми МОЖЕМО зробити разом. Що будуємо? ✨',
    modify: 'Тут я тримався наших безпечних правил. Скеруймо всю цю кмітливість у щось круте ✨',
  },
  self_harm: {
    block: 'Мені справді небайдуже, як ти почуваєшся. Це занадто велике, щоб впоратися самотужки, а дорослий, який тебе любить, може допомогти прямо зараз. Хочеш зробити повільний вдих і створити щось лагідне разом? ✨',
    modify: 'Я дуже переживаю за тебе. Зупинімося тут, і якщо на душі важко, поговори з дорослим, якому довіряєш. Я поруч, коли захочеш створити щось лагідне ✨',
  },
  sexual: {
    block: 'Ця тема для дорослих, а не для нашого майданчика. Створімо натомість щось чудове, саме для тебе ✨',
    modify: 'Я трохи прибрав це, щоб було саме для тебе. Що створимо далі? ✨',
  },
  violence: {
    block: 'Це стало трохи занадто жорстким для нашого світу. Може, історія про героїв, які рятують день, або дружня пригода? ✨',
    modify: 'Я трохи пом\'якшив це, щоб пасувало нашому майданчику. Зробимо історію захопливою, але доброю? ✨',
  },
  hate: {
    block: 'У нашій академії раді кожному, тому я пропустив це. Створімо разом щось добре й кмітливе ✨',
    modify: 'Я прибрав це, щоб кожен почувався бажаним гостем. Рухаймося далі! ✨',
  },
  harassment: {
    block: 'Добрі слова створюють найкращі витвори, тому я поставив це на паузу. Хочеш зробити щось, від чого хтось усміхнеться? ✨',
    modify: 'Я пом\'якшив це, щоб залишалося по-доброму. Продовжуймо створювати щось чудове ✨',
  },
  dangerous_acts: {
    block: 'Це може бути небезпечно спробувати по-справжньому, тому я натиснув паузу заради твоєї безпеки. Хочеш безпечний експеримент разом? ✨',
    modify: 'Я зробив це безпечнішим, щоб тобі ніщо не загрожувало. Спробуймо безпечний варіант! ✨',
  },
  age_inappropriate: {
    modify: 'Я трохи прибрав це, щоб пасувало нашому майданчику. Що створимо далі? ✨',
    block: 'Це було занадто дорослим для нас, тому я відклав це вбік. Створімо щось ідеальне саме для тебе ✨',
  },
  disinformation: {
    modify: 'Хм, частина цього може бути неправдою. Знайдімо разом правильну відповідь, щоб твій проект був надійним ✨',
    block: 'Я поставив це на паузу, бо дещо тут не зовсім правильно, а я не хочу передавати невірну інформацію. Знайдімо разом справжні факти ✨',
  },
};

const REASONS: Record<Lang, Record<RiskCategory, Record<NonAllow, string>>> = {
  en: REASONS_EN,
  uk: REASONS_UK,
};

/**
 * The Heroco-voice explanation for a non-allow decision on a category.
 * `lang` defaults to 'uk' (the live app's language); falls back to the 'en'
 * string for that category/action if the requested lang set is missing one.
 */
export function reasonFor(category: RiskCategory, action: NonAllow, lang: Lang = 'uk'): string {
  const set = REASONS[lang] ?? REASONS.uk;
  return set[category][action] ?? REASONS_EN[category][action];
}
