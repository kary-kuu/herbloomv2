
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

const styles = `
.marketing-page {
  width: 100%;
  min-width: 0;
  padding: 8px 24px 32px 28px;
  color: #30283b;
  font-family: 'DM Sans', 'Manrope', sans-serif;
  font-size: 14px;
}
.marketing-page * { box-sizing: border-box; }
.mk-header { display:flex; justify-content:space-between; align-items:flex-start; gap:15px; margin-bottom:22px; flex-wrap:wrap; }
.mk-title { font-size:23px; font-weight:800; letter-spacing:-.6px; margin:0 0 5px; }
.mk-subtitle { color:#82788f; font-size:13px; margin:0; }
.mk-card { background:#fff; border:1px solid #eee9f4; border-radius:15px; padding:20px; box-shadow:0 3px 14px rgba(55,35,80,.035); min-width:0; }
.mk-tabs { display:flex; gap:6px; padding:5px; background:#f4f0f8; border-radius:10px; width:fit-content; margin-bottom:18px; flex-wrap:wrap; }
.mk-tab { border:0; background:transparent; color:#81768e; padding:9px 14px; border-radius:8px; font-size:13px; font-weight:700; cursor:pointer; }
.mk-tab.active { background:#fff; color:#7154a3; box-shadow:0 2px 7px #3d245010; }
.mk-label { display:block; font-size:12px; font-weight:700; color:#655b72; margin-bottom:7px; }
.mk-input,.mk-select,.mk-textarea { width:100%; border:1px solid #e8e1ef; border-radius:9px; padding:10px 12px; font:inherit; font-size:13px; color:#382e45; background:#fff; outline:none; }
.mk-input:focus,.mk-select:focus,.mk-textarea:focus { border-color:#a48bc9; box-shadow:0 0 0 3px #8064b515; }
.mk-textarea { min-height:105px; resize:vertical; line-height:1.8; }
.mk-field { margin-bottom:15px; }
.mk-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; align-items:start; }
.mk-btn { border:0; border-radius:9px; padding:10px 14px; font-size:13px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:7px; }
.mk-primary { background:#8064b5; color:white; }
.mk-primary:hover { background:#6e529f; }
.mk-secondary { background:#f1ecf8; color:#7255a2; }
.mk-danger { background:#fff0f1; color:#c35b6b; }
.mk-outline { background:#fff; border:1px solid #e8e1ef; color:#665b74; }
.mk-btn:disabled { opacity:.5; cursor:not-allowed; }
.mk-section-title { font-size:15px; font-weight:800; margin:0 0 14px; }
.mk-muted { color:#8b8195; font-size:12px; line-height:1.7; }
.mk-chip { display:inline-flex; align-items:center; border-radius:30px; background:#f2edf8; color:#775ca4; padding:5px 10px; font-size:11px; font-weight:700; }
.mk-result { margin-top:16px; }
.mk-result-head { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px; flex-wrap:wrap; }
.mk-content-part { border:1px solid #eee8f3; border-radius:12px; padding:14px; margin-bottom:11px; background:#fff; }
.mk-part-head { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:9px; }
.mk-part-title { font-size:12px; font-weight:800; color:#7255a2; }
.mk-icon-btn { border:0; background:#f5f1f8; color:#79639a; width:29px; height:29px; border-radius:7px; cursor:pointer; }
.mk-empty { text-align:center; padding:35px 18px; color:#8a8094; background:#faf8fc; border-radius:12px; border:1px dashed #e5ddec; }
.mk-empty-icon { font-size:27px; margin-bottom:10px; color:#a18cbd; }
.mk-product-summary { display:flex; align-items:center; gap:12px; padding:12px; background:#faf8fc; border:1px solid #eee8f3; border-radius:10px; margin-bottom:16px; }
.mk-product-icon { width:40px; height:40px; border-radius:11px; background:#eee7f7; display:grid; place-items:center; color:#8064b5; font-size:18px; flex-shrink:0; }
.mk-hint { background:#f8f5fb; border-left:3px solid #a48acb; padding:11px 13px; border-radius:5px; font-size:12px; color:#746982; line-height:1.7; margin-bottom:16px; }
.mk-saved-item,.mk-reply-card { border:1px solid #eee8f3; border-radius:12px; padding:15px; margin-bottom:10px; }
.mk-saved-title,.mk-reply-title { font-size:13px; font-weight:800; margin-bottom:7px; }
.mk-saved-preview,.mk-reply-text { color:#62576e; font-size:13px; line-height:1.8; white-space:pre-wrap; overflow-wrap:anywhere; }
.mk-reply-assistant { background:#fbf9fd; border:1px solid #eee8f3; border-radius:12px; padding:16px; margin:14px 0 20px; }
.mk-reply-output { background:#fff; border:1px solid #e8e1ef; border-radius:10px; padding:13px; color:#51465f; font-size:13px; line-height:1.9; white-space:pre-wrap; overflow-wrap:anywhere; margin-top:12px; }
@media(max-width:900px) { .marketing-page { padding-left:18px; padding-right:18px; } }
@media(max-width:650px) { .marketing-page { padding:5px 10px 24px; } .mk-grid { grid-template-columns:1fr; } .mk-card { padding:15px; } .mk-title { font-size:21px; } }
`;

const productTypes = [
  { value:'auto', label:'Auto-detect' },
  { value:'bag', label:'Bags' },
  { value:'wallet', label:'Wallets' },
  { value:'fashion', label:'Fashion & Clothing' },
  { value:'beauty', label:'Beauty & Skincare' },
  { value:'food', label:'Food & Bakery' },
  { value:'handmade', label:'Handmade & Crafts' },
  { value:'electronics', label:'Electronics' },
  { value:'accessories', label:'Accessories' },
  { value:'general', label:'Other Products' },
];

const purposes = [
  { value:'promotion', label:'Product Promotion' },
  { value:'arrival', label:'New Arrival' },
  { value:'features', label:'Product Details' },
  { value:'problem', label:'Problem → Solution' },
  { value:'styling', label:'Styling / Usage Ideas' },
  { value:'gift', label:'Gift Recommendation' },
  { value:'preorder', label:'Pre-order Announcement' },
  { value:'stock', label:'Stock Update' },
  { value:'engagement', label:'Customer Engagement' },
];

const safe = (v) => {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(safe).filter(Boolean).join(', ');
  if (typeof v === 'object') return '';
  return String(v).trim();
};

const first = (obj, keys) => {
  for (const key of keys) {
    const value = safe(obj?.[key]);
    if (value) return value;
  }
  return '';
};

const priceOf = (p) => Number(p?.sellingPrice ?? p?.salePrice ?? p?.price ?? 0);
const stockOf = (p) => Number(p?.stockQuantity ?? p?.stock ?? 0);
const money = (n) => `${new Intl.NumberFormat('en-US').format(Number(n) || 0)} Ks`;

function detectType(p) {
  const value = `${safe(p?.name)} ${safe(p?.category)} ${safe(p?.description)}`.toLowerCase();

  if (/\b(wallet|purse|card holder|cardholder|coin purse|long wallet|bifold)\b/.test(value)) return 'wallet';
  if (/\b(bag|handbag|tote|backpack|crossbody|shoulder bag|sling bag|clutch|duffel|laptop bag)\b/.test(value)) return 'bag';
  if (/\b(serum|moisturizer|moisturiser|cleanser|sunscreen|skincare|makeup|cosmetic|lipstick)\b/.test(value)) return 'beauty';
  if (/\b(cake|bakery|food|snack|cookie|bread|dessert|juice|chocolate)\b/.test(value)) return 'food';
  if (/\b(handmade|crochet|knitted|resin|craft)\b/.test(value)) return 'handmade';
  if (/\b(earphone|headphone|charger|speaker|keyboard|mouse|power bank|gadget|electronic)\b/.test(value)) return 'electronics';
  if (/\b(dress|shirt|top|trouser|pants|skirt|jeans|blouse|clothing|jacket|cardigan)\b/.test(value)) return 'fashion';
  if (/\b(jewelry|jewellery|necklace|bracelet|earring|ring|hair clip|accessories)\b/.test(value)) return 'accessories';
  return 'general';
}

function typeLabel(type) {
  return productTypes.find((x) => x.value === type)?.label || 'Other Products';
}

function getDetails(p) {
  const fields = [
    ['Material', ['material','materials','fabric']],
    ['Colour', ['color','colour','availableColors','availableColours']],
    ['Size', ['size','dimensions','measurement']],
    ['Capacity', ['capacity','volume']],
    ['Features', ['features','specifications','productFeatures']],
  ];
  const result = [];
  fields.forEach(([label, keys]) => {
    const value = first(p, keys);
    if (value) result.push(`${label}: ${value}`);
  });
  if (safe(p?.description)) result.push(safe(p.description));
  return [...new Set(result)];
}

function hookFor(type, purpose, lang, name) {
  const my = {
    bag: {
      promotion: `${name} လေးကို နေ့စဉ်သုံးဖို့ စိတ်ဝင်စားနေသူတွေအတွက် 💗`,
      arrival: `အိတ်အသစ်လေး ရှာနေတဲ့သူတွေအတွက် ${name} လေး ရောက်ပါပြီနော်။`,
      features: `အိတ်တစ်လုံးရွေးတဲ့အခါ Design အပြင် ကိုယ့်အသုံးပြုပုံနဲ့ ကိုက်ညီဖို့လည်း အရေးကြီးပါတယ်။`,
      problem: `အပြင်သွားတိုင်း လိုအပ်တာတွေကို အိတ်ထဲမှာ စနစ်တကျ ထည့်ထားချင်တယ်ဆိုရင်...`,
      styling: `ရိုးရိုးရှင်းရှင်း Outfit လေးကို အိတ်တစ်လုံးနဲ့ ပိုပြည့်စုံအောင် ✨`,
      gift: `လက်ဆောင်ပေးဖို့ အသုံးလည်းဝင်၊ နေ့တိုင်းလည်း သုံးလို့ရမယ့် အရာလေး ရှာနေလား။`,
      preorder: `${name} လေးအတွက် Pre-order လက်ခံနေပါပြီနော်။`,
      stock: `${name} လေးရဲ့ လက်ကျန်အခြေအနေကို အသိပေးပါရစေ။`,
      engagement: `အိတ်ရွေးတဲ့အခါ Design နဲ့ အသုံးဝင်မှုထဲက ဘယ်အချက်ကို ပိုဦးစားပေးလဲ။`,
    },
    wallet: {
      promotion: `နေ့တိုင်း အိတ်ထဲမှာ အတူရှိနေမယ့် Wallet လေးတစ်လုံး 💜`,
      arrival: `Wallet အသစ်လေး ရောက်ပါပြီ။ ${name} လေးကို ကြည့်လိုက်ပါဦး။`,
      features: `Wallet ရွေးတဲ့အခါ အရွယ်အစားနဲ့ ကိုယ်သုံးမယ့်ပုံစံကိုပါ စဉ်းစားဖို့လိုပါတယ်။`,
      problem: `ကတ်တွေ၊ ငွေစက္ကူတွေကို အိတ်ထဲမှာ ရှာရခက်နေတာမျိုး ဖြစ်ဖူးလား။`,
      styling: `အသေးစိတ်လေးတွေက ကိုယ့်ရဲ့နေ့စဉ် Style ကို ဖော်ပြပေးနိုင်ပါတယ်။`,
      gift: `အသုံးဝင်တဲ့ လက်ဆောင်လေးတစ်ခု ရွေးပေးချင်သူတွေအတွက်...`,
      preorder: `${name} လေးအတွက် Pre-order လက်ခံနေပါပြီနော်။`,
      stock: `${name} လေးရဲ့ လက်ကျန်အခြေအနေကို အသိပေးပါရစေ။`,
      engagement: `Wallet ရွေးတဲ့အခါ Compact ဖြစ်တာကို ပိုကြိုက်လား၊ Storage များတာကို ပိုကြိုက်လား။`,
    },
    general: {
      promotion: `${name} လေးကို စိတ်ဝင်စားနေသူတွေအတွက် အသေးစိတ်လေး မျှဝေပေးမယ်နော်။`,
      arrival: `အသစ်ရောက်ရှိထားတဲ့ ${name} လေးကို မိတ်ဆက်ပေးပါရစေ။`,
      features: `${name} လေးနဲ့ ပတ်သက်ပြီး သိထားသင့်တဲ့ အချက်လေးတွေပါ။`,
      problem: `ကိုယ့်နေ့စဉ်လိုအပ်ချက်နဲ့ ကိုက်ညီမယ့် ပစ္စည်းလေး ရှာနေပါသလား။`,
      styling: `နေ့စဉ်ဘဝမှာ အသုံးချနိုင်မယ့် ပစ္စည်းလေးတစ်ခု...`,
      gift: `ကိုယ်ချစ်ရတဲ့သူအတွက် လက်ဆောင်လေး ရှာနေပါသလား။`,
      preorder: `${name} လေးအတွက် Pre-order လက်ခံနေပါပြီနော်။`,
      stock: `${name} လေးရဲ့ Stock အခြေအနေကို အသိပေးပါရစေ။`,
      engagement: `ဒီလိုပစ္စည်းမျိုး ရွေးတဲ့အခါ ဘယ်အချက်ကို အဓိကထားလဲ။`,
    },
  };

  const en = {
    bag: {
      promotion: `Looking for an everyday bag that fits your style? Take a look at ${name}.`,
      arrival: `A new bag has arrived. Meet ${name}.`,
      features: `Choosing a bag is about more than appearance. The details matter too.`,
      problem: `Ever wished your everyday essentials were easier to carry and organize?`,
      styling: `A simple outfit can feel more complete with the right bag.`,
      gift: `Looking for a practical gift someone can use every day?`,
      preorder: `Pre-orders for ${name} are now open.`,
      stock: `A quick availability update for ${name}.`,
      engagement: `When choosing a bag, what matters most to you: design, size, or practicality?`,
    },
    wallet: {
      promotion: `A little everyday essential worth taking a closer look at: ${name}.`,
      arrival: `A new wallet has arrived. Take a look at ${name}.`,
      features: `A wallet should suit the way you carry your everyday essentials.`,
      problem: `Do your cards and cash often get mixed up inside your bag?`,
      styling: `The little details can say a lot about your everyday style.`,
      gift: `Looking for a useful gift for someone special?`,
      preorder: `Pre-orders for ${name} are now open.`,
      stock: `A quick availability update for ${name}.`,
      engagement: `Do you prefer a compact wallet or one with more storage?`,
    },
    general: {
      promotion: `A closer look at ${name}.`,
      arrival: `Something new has arrived. Meet ${name}.`,
      features: `Here are the available details about ${name}.`,
      problem: `Looking for something that fits your everyday needs?`,
      styling: `A few ideas for making this part of your everyday routine.`,
      gift: `Looking for a thoughtful gift for someone special?`,
      preorder: `Pre-orders for ${name} are now open.`,
      stock: `A quick availability update for ${name}.`,
      engagement: `What do you usually look for when choosing a product like this?`,
    },
  };

  const bank = lang === 'my' ? my : en;
  return (bank[type] || bank.general)[purpose] || bank.general.promotion;
}


// Three distinct, customer-focused hook variations for each generation.
// Keep hookFor() as the original fallback; this adds variety without changing
// the existing caption, CTA, hashtag, or Strategy & Ideas logic.
function hookVariations(type, purpose, lang, name) {
  const my = {
    bag: {
      promotion: [
        `အပြင်သွားမယ်ဆိုတာနဲ့ အိတ်ထဲ ဘာထည့်ရမလဲ စဉ်းစားရတာတောင် အလုပ်တစ်ခုဖြစ်နေပြီနော်။ ${name} လေးကို ကြည့်ကြည့်ပါဦး။`,
        `အိတ်လှတာထက် ကိုယ်နေ့တိုင်းသုံးလို့ အဆင်ပြေတာက ပိုအရေးကြီးတယ်မဟုတ်လား။`,
        `အပြင်ခဏသွားမယ်ဆိုပြီး ပစ္စည်းတွေ အများကြီးယူသွားတတ်တဲ့သူလား။ ကိုယ့်အသုံးအဆောင်တွေနဲ့ ကိုက်မယ့်အိတ်လေး ရှာကြည့်ရအောင်။`
      ],
      arrival: [
        `အိတ်အသစ်လေး ရှာနေတဲ့သူတွေအတွက် ${name} လေးကို မိတ်ဆက်ပေးပါရစေ။`,
        `နေ့တိုင်းကိုင်ဖြစ်မယ့် အိတ်လေးတစ်လုံး ရှာနေတယ်ဆိုရင် အသစ်ရောက်ထားတဲ့ ${name} လေးကို ကြည့်ပါဦး။`,
        `အိတ်အသစ်လေးတွေ ကြည့်ရတာကြိုက်တဲ့သူတို့အတွက် ${name} လေး ရောက်ရှိနေပါပြီနော်။`
      ],
      features: [
        `အိတ်တစ်လုံးရွေးတဲ့အခါ ပုံလှတာတစ်ခုတည်းနဲ့ မလုံလောက်ဘူးနော်။ ကိုယ့်အသုံးအဆောင်တွေနဲ့လည်း ကိုက်ဖို့လိုတယ်။`,
        `အိတ်မဝယ်ခင် ကိုယ်နေ့တိုင်းယူသွားတဲ့ ပစ္စည်းတွေ ဆံ့မဆံ့ စဉ်းစားဖူးလား။`,
        `အပြင်သွားတဲ့အခါ အိတ်ထဲမှာ ဘာတွေ အမြဲထည့်သွားဖြစ်လဲ။ အဲဒါက အိတ်ရွေးတဲ့အခါ အရေးကြီးတဲ့အချက်တစ်ခုပဲ။`
      ],
      problem: [
        `အပြင်သွားခါနီးမှ လိုချင်တဲ့ပစ္စည်းကို အိတ်ထဲမှာ ရှာမတွေ့တာမျိုး ဖြစ်ဖူးလား။`,
        `အိတ်တစ်လုံးထဲကို ပစ္စည်းတွေ အများကြီးထည့်ရင်း ဘာမှရှာမတွေ့တော့တဲ့နေ့တွေ ရှိတတ်တယ်နော်။`,
        `အိတ်လှလို့ ဝယ်ပြီး နောက်ဆုံး ကိုယ့်နေ့စဉ်အသုံးအတွက် အဆင်မပြေတာမျိုး မဖြစ်ချင်ဘူးမလား။`
      ],
      styling: [
        `တစ်ခါတလေ Outfit တစ်စုံလုံး အသစ်ဝယ်စရာမလိုဘူး။ အိတ်လေးတစ်လုံး ပြောင်းကိုင်လိုက်ရုံနဲ့ Look က တစ်မျိုးဖြစ်သွားတယ်။`,
        `ရိုးရိုးရှင်းရှင်း ဝတ်ထားတဲ့နေ့မှာ အိတ်လေးတစ်လုံးက ကိုယ့် Style ကို ပိုပြည့်စုံစေနိုင်တယ်နော်။`,
        `ဒီနေ့ ဘာဝတ်ရမလဲ စဉ်းစားပြီးပြီဆိုရင် ဘယ်အိတ်လေးနဲ့ တွဲကိုင်မလဲဆိုတာလည်း ရွေးကြည့်ပါဦး။`
      ],
      gift: [
        `သူ့အတွက် လက်ဆောင်ဝယ်ချင်ပေမဲ့ ဘာပေးရမလဲ မဆုံးဖြတ်နိုင်သေးဘူးလား။`,
        `လက်ဆောင်ပေးတဲ့အခါ လှရုံတင်မကဘဲ တကယ်အသုံးပြုဖြစ်မယ့်အရာလေးကို ရွေးပေးချင်တယ်မဟုတ်လား။`,
        `မွေးနေ့လက်ဆောင်ပဲဖြစ်ဖြစ်၊ အမှတ်တရလက်ဆောင်ပဲဖြစ်ဖြစ် နေ့တိုင်းသုံးလို့ရမယ့် အိတ်လေးတစ်လုံးက ရွေးချယ်စရာကောင်းတစ်ခုပါ။`
      ],
      preorder: [
        `${name} လေးကို စိတ်ဝင်စားနေပြီး ဝယ်ယူဖို့ စောင့်နေသူတွေအတွက် Pre-order အကြောင်း အသိပေးပါရစေ။`,
        `ဒီအိတ်လေးကို မှာယူချင်သူတွေအတွက် Pre-order အစီအစဉ်လေး ဖွင့်ထားပါတယ်နော်။`,
        `အိတ်အသစ်လေး ရဖို့ စောင့်နေတဲ့သူတွေရှိလား။ ${name} လေးအတွက် Pre-order အသေးစိတ်ကို မေးမြန်းနိုင်ပါတယ်။`
      ],
      stock: [
        `${name} လေးကို စိတ်ဝင်စားနေသူတွေအတွက် လက်ရှိ Stock အခြေအနေကို မျှဝေပေးပါရစေ။`,
        `ဒီအိတ်လေးနဲ့ ပတ်သက်ပြီး မေးထားကြတဲ့သူတွေအတွက် ရရှိနိုင်မှုအကြောင်းလေးပါ။`,
        `မဝယ်ခင် လက်ကျန်ရှိမရှိ အရင်သိချင်သူတွေအတွက် ${name} လေးရဲ့ Stock ကို စုံစမ်းနိုင်ပါတယ်။`
      ],
      engagement: [
        `အိတ်ရွေးတဲ့အခါ Design နဲ့ အသုံးဝင်မှုထဲက ဘယ်အချက်ကို ပိုဦးစားပေးလဲ။`,
        `နေ့တိုင်းကိုင်မယ့်အိတ်ဆိုရင် အရောင်ငြိမ်ငြိမ်လေးကို ပိုကြိုက်လား၊ ထင်ရှားတဲ့ Design လေးကို ပိုကြိုက်လား။`,
        `အိတ်တစ်လုံးမှာ မရှိမဖြစ်လိုအပ်တယ်လို့ ထင်တဲ့အချက်က ဘာလဲ။ Size၊ Design ဒါမှမဟုတ် အတွင်းပိုင်းစီစဉ်ပုံလား။`
      ]
    },
    wallet: {
      promotion: [
        `ပိုက်ဆံရှင်းခါနီးမှ ကတ်က ဘယ်အပေါက်ထဲ ထည့်ထားမိမှန်းမသိလို့ ရှာဖူးတယ်မဟုတ်လား။`,
        `အိတ်ကြီးကြီးမကိုင်ချင်တဲ့နေ့တွေမှာ ကိုယ်လိုအပ်တာလေးတွေ ယူသွားနိုင်ဖို့ Wallet လေးတစ်လုံး လိုတယ်နော်။`,
        `နေ့တိုင်း ကိုင်ဖြစ်တဲ့ပစ္စည်းလေးတွေကပဲ ကိုယ့်အကြိုက်နဲ့ ကိုယ့် Style ကို ပြောပြနေတတ်တယ်။`
      ],
      arrival: [
        `Wallet အသစ်လေး ရှာနေသူတွေအတွက် ${name} လေး ရောက်ရှိနေပါပြီနော်။`,
        `နေ့တိုင်းအသုံးပြုဖို့ Wallet လေးတစ်လုံး လိုနေတယ်ဆိုရင် အသစ်ရောက်ထားတဲ့ ${name} လေးကို ကြည့်ပါဦး။`,
        `ပိုက်ဆံအိတ်လေးတွေ စုကြည့်ရတာကြိုက်တဲ့သူတို့အတွက် ${name} လေးကို မိတ်ဆက်ပေးပါရစေ။`
      ],
      features: [
        `Wallet ရွေးတဲ့အခါ ကိုယ်ယူသွားလေ့ရှိတဲ့ ကတ်နဲ့ ငွေစက္ကူတွေ အဆင်ပြေပြေ ထည့်နိုင်ဖို့လည်း စဉ်းစားရတယ်နော်။`,
        `Wallet လေးတစ်လုံး မဝယ်ခင် ကိုယ်နေ့တိုင်းသုံးမယ့်ပုံစံနဲ့ ကိုက်မကိုက် စဉ်းစားကြည့်ဖူးလား။`,
        `အရွယ်အစားသေးတာကို ပိုကြိုက်လား၊ ကိုယ်လိုအပ်တာတွေ စုံစုံလင်လင် ထည့်နိုင်တာကို ပိုကြိုက်လား။`
      ],
      problem: [
        `ပိုက်ဆံရှင်းခါနီးမှ ကတ်နဲ့ ငွေစက္ကူတွေ ရောပြီး ရှာရခက်နေတာမျိုး ဖြစ်ဖူးလား။`,
        `အပြင်ခဏထွက်ဖို့ အိတ်ကြီးမကိုင်ချင်ပေမဲ့ လိုအပ်တာလေးတွေတော့ ယူသွားချင်တယ်မဟုတ်လား။`,
        `Wallet ထဲမှာ ကတ်တွေ စုပြုံနေပြီး လိုချင်တာကို ရှာရခက်တဲ့အခါမျိုး ရှိတတ်တယ်နော်။`
      ],
      styling: [
        `အိတ်ထဲက Wallet လေးတစ်လုံးတောင် ကိုယ့်ရဲ့နေ့စဉ် Style နဲ့ လိုက်ဖက်နေဖို့ လိုတယ်နော်။`,
        `အသေးစိတ်လေးတွေကို သဘောကျတတ်သူတွေအတွက် Wallet ရွေးချယ်မှုကလည်း အရေးကြီးပါတယ်။`,
        `နေ့တိုင်းကိုင်ရတဲ့ ပစ္စည်းလေးမို့ ကိုယ်တကယ်နှစ်သက်တဲ့ Wallet လေးကို ရွေးချင်တယ်မဟုတ်လား။`
      ],
      gift: [
        `အသုံးဝင်တဲ့ လက်ဆောင်လေးတစ်ခု ရွေးပေးချင်နေသူတွေအတွက် Wallet လေးက စဉ်းစားစရာတစ်ခုပါ။`,
        `လက်ဆောင်ပေးမယ့်သူက နေ့တိုင်းအသုံးပြုဖြစ်မယ့် ပစ္စည်းလေးကို ရွေးပေးချင်တယ်မဟုတ်လား။`,
        `ချစ်ရတဲ့သူအတွက် လက်ဆောင်ရွေးရတာ မလွယ်ဘူးနော်။ အသုံးလည်းဝင်ပြီး သယ်ဆောင်ရလည်း လွယ်တဲ့ Wallet လေးကို စဉ်းစားကြည့်ပါ။`
      ],
      preorder: [
        `${name} လေးကို မှာယူချင်သူတွေအတွက် Pre-order အစီအစဉ်လေး ဖွင့်ထားပါတယ်နော်။`,
        `ဒီ Wallet လေးကို စောင့်နေသူတွေရှိရင် Pre-order အသေးစိတ်ကို လာမေးနိုင်ပါတယ်။`,
        `Wallet အသစ်လေး လိုချင်နေသူတွေအတွက် ${name} လေးကို ကြိုတင်မှာယူနိုင်ပါပြီ။`
      ],
      stock: [
        `${name} လေးရဲ့ လက်ရှိရရှိနိုင်မှုကို သိချင်သူတွေအတွက် အသိပေးပါရစေ။`,
        `ဒီ Wallet လေးကို စိတ်ဝင်စားနေသူတွေအတွက် Stock အခြေအနေကို Messenger မှာ မေးနိုင်ပါတယ်။`,
        `မမှာယူခင် လက်ကျန်အရေအတွက်ကို အတည်ပြုချင်ရင် ${name} လေးအကြောင်း လာမေးနိုင်ပါတယ်။`
      ],
      engagement: [
        `Wallet ရွေးတဲ့အခါ Compact ဖြစ်တာကို ပိုကြိုက်လား၊ Storage များတာကို ပိုကြိုက်လား။`,
        `Wallet အရောင်ရွေးရင် အမည်း၊ အညိုလို Classic အရောင်တွေကို ပိုကြိုက်လား၊ အရောင်လေးတွေကို ပိုကြိုက်လား။`,
        `Wallet တစ်လုံးမှာ ကိုယ့်အတွက် အရေးအကြီးဆုံးက ဘာလဲ။ အရွယ်အစားလား၊ အတွင်းပိုင်းလား၊ Design လား။`
      ]
    }
  };
  const en = {
    bag: {
      promotion: [`Ever leave home wondering whether everything you need will fit in your bag? Take a look at ${name}.`,`A pretty bag is lovely, but one that works for your everyday routine matters even more.`,`Are you the person who carries a little bit of everything when heading out? Your everyday bag deserves a closer look.`],
      arrival: [`A new everyday option has arrived. Meet ${name}.`,`Looking for a bag to add to your daily rotation? Take a look at ${name}.`,`For anyone who enjoys discovering a new bag, ${name} is here.`],
      features: [`When choosing a bag, looks are only one part of the decision. Think about how you will actually use it.`,`Have you checked whether a bag fits the things you usually carry every day?`,`What do you always bring when you leave home? That is a good place to start when choosing a bag.`],
      problem: [`Ever searched through your bag for something you were sure you had packed?`,`Sometimes a bag looks great, but it does not fit the way we actually use it.`,`A bag should fit your routine, not just look good in a photo.`],
      styling: [`Sometimes you do not need a whole new outfit. A different bag can change the feel of your look.`,`A simple outfit can feel more complete with a bag that suits your style.`,`You have chosen your outfit. Now, which bag would you pair with it?`],
      gift: [`Looking for a gift but still unsure what they would actually use?`,`A thoughtful gift is even better when it becomes part of someone's everyday routine.`,`For a birthday or a little surprise, an everyday bag can be a practical option.`],
      preorder: [`Interested in ${name}? You can message us for the pre-order details.`,`Pre-orders are open for anyone who would like to reserve this bag.`,`Waiting for a new everyday bag? Ask us about pre-ordering ${name}.`],
      stock: [`A quick availability update for everyone interested in ${name}.`,`If you have been asking about this bag, message us to confirm current availability.`,`Want to check stock before ordering? Send us a message about ${name}.`],
      engagement: [`When choosing a bag, what matters more to you: design or everyday practicality?`,`Do you prefer neutral everyday colours or a bag that stands out?`,`What is your must-have in a daily bag: size, design, or organization?`]
    },
    wallet: {
      promotion: [`Have you ever searched for your card right when it was time to pay?`,`Some days you do not want to carry a full bag, but you still need your essentials close.`,`The little things we use every day often say a lot about our personal style.`],
      arrival: [`A new wallet has arrived. Meet ${name}.`,`Looking for an everyday wallet? Take a closer look at ${name}.`,`For anyone who enjoys finding a useful everyday essential, ${name} is here.`],
      features: [`When choosing a wallet, think about the cards and cash you usually carry.`,`Does your wallet suit the way you actually use it every day?`,`Do you prefer a compact wallet or one with room for more essentials?`],
      problem: [`Ever had your cards and cash mixed together when you needed them quickly?`,`Some days you want to leave your big bag at home but still carry the essentials.`,`A cluttered wallet can make finding one card feel like a little mission.`],
      styling: [`Even a small everyday item like a wallet can reflect your personal style.`,`If you appreciate the little details, choosing a wallet can be part of the fun.`,`You use it every day, so why not choose a wallet you genuinely like?`],
      gift: [`Looking for a practical little gift someone can use every day?`,`A useful gift can become part of someone's everyday routine.`,`Choosing a gift is not always easy. An everyday wallet is one option worth considering.`],
      preorder: [`Pre-orders are open for ${name}. Message us for the details.`,`Waiting for this wallet? Ask us about the pre-order arrangement.`,`You can now ask us about reserving ${name} in advance.`],
      stock: [`A quick availability update for everyone interested in ${name}.`,`Message us to confirm the current stock before placing your order.`,`Want to check availability first? Send us a message about ${name}.`],
      engagement: [`Do you prefer a compact wallet or one with more storage?`,`When choosing a wallet, do you go for classic colours or something brighter?`,`What matters most in a wallet: size, compartments, or design?`]
    }
  };
  const bank = lang === 'my' ? my : en;
  const variants = bank[type]?.[purpose];
  if (variants?.length) return variants;
  const fallback = hookFor(type, purpose, lang, name);
  return [fallback,
    lang === 'my' ? `${name} လေးကို ရွေးချယ်မယ်ဆိုရင် ကိုယ့်အတွက် ဘယ်အချက်က အရေးကြီးဆုံးလဲ။` : `What would matter most to you when choosing ${name}?`,
    lang === 'my' ? `${name} လေးအကြောင်း အသေးစိတ်မကြည့်ခင် ကိုယ်တကယ်လိုအပ်တာနဲ့ ကိုက်မကိုက် စဉ်းစားကြည့်ရအောင်။` : `Before choosing ${name}, think about how it would fit into your everyday needs.`
  ];
}

function makeCaption(p, type, purpose, lang, length, extra) {
  const name = safe(p?.name) || 'ဒီပစ္စည်းလေး';
  const price = priceOf(p);
  const stock = stockOf(p);
  const details = [...getDetails(p)];
  if (safe(extra)) details.push(safe(extra));

  const my = lang === 'my';
  const short = length === 'short';
  const detailed = length === 'detailed';

  const categoryMy = {
    bag: {
      intro: `${name} လေးကို အိတ်အသစ်ရှာနေသူတွေအတွက် မိတ်ဆက်ပေးချင်ပါတယ်ရှင့်။ အိတ်တစ်လုံးရွေးတဲ့အခါ အပြင်ပန်း Design တစ်ခုတည်းမဟုတ်ဘဲ ကိုယ်နေ့စဉ်ယူဆောင်သွားမယ့် ပစ္စည်းတွေနဲ့ ကိုက်ညီမလား၊ ကိုယ်သွားလာလှုပ်ရှားတဲ့ပုံစံနဲ့ အဆင်ပြေမလားဆိုတာပါ စဉ်းစားဖို့လိုပါတယ်။`,
      use: `အလုပ်သွားတဲ့နေ့တွေ၊ အပြင်ထွက်တဲ့အချိန်တွေ၊ သူငယ်ချင်းတွေနဲ့ တွေ့ဆုံတဲ့အခါတွေမှာ ကိုယ်လိုအပ်တဲ့ပစ္စည်းတွေကို ဘယ်လိုသယ်ဆောင်လေ့ရှိလဲဆိုတာအပေါ် မူတည်ပြီး အိတ်အမျိုးအစားကို ရွေးချယ်နိုင်ပါတယ်။ ကိုယ်လိုချင်တဲ့ပုံစံ၊ အရွယ်အစားနဲ့ အသုံးပြုပုံကို စဉ်းစားပြီး ${name} လေးက ကိုယ့်အတွက် သင့်တော်မတော် ကြည့်ရှုနိုင်ပါတယ်။`,
      gift: `လက်ဆောင်အဖြစ် ရွေးချယ်မယ်ဆိုရင်လည်း လက်ခံမယ့်သူရဲ့ နေ့စဉ်အသုံးပြုပုံ၊ ကြိုက်နှစ်သက်တဲ့ Style နဲ့ လိုအပ်ချက်တွေကို ထည့်စဉ်းစားပေးနိုင်ပါတယ်။`
    },
    wallet: {
      intro: `${name} လေးကို နေ့စဉ်အသုံးအဆောင်ထဲမှာ Wallet အသစ်တစ်လုံး ထည့်သွင်းချင်သူတွေအတွက် မိတ်ဆက်ပေးပါရစေရှင့်။ Wallet ရွေးချယ်တဲ့အခါ ကိုယ်သယ်ဆောင်လေ့ရှိတဲ့ ငွေစက္ကူ၊ ကတ်နဲ့ အခြားပစ္စည်းလေးတွေအတွက် လိုအပ်တဲ့အရွယ်အစားနဲ့ စီစဉ်ပုံကို စဉ်းစားကြည့်ဖို့ အရေးကြီးပါတယ်။`,
      use: `ကိုယ်က အိတ်အသေးလေးပဲ သုံးလေ့ရှိသူလား၊ ကတ်တွေကို သီးသန့်စီထားချင်သူလား၊ ဒါမှမဟုတ် နေ့စဉ်လိုအပ်တဲ့ ပစ္စည်းတွေကို တစ်နေရာတည်းမှာ ထားချင်သူလားဆိုတာအပေါ် မူတည်ပြီး Wallet ကို ရွေးချယ်နိုင်ပါတယ်။ ${name} လေးရဲ့ ရရှိနိုင်တဲ့ အသေးစိတ်အချက်အလက်တွေကို ကြည့်ပြီး ကိုယ့်အသုံးပြုပုံနဲ့ ကိုက်ညီမှုရှိမရှိ ဆုံးဖြတ်နိုင်ပါတယ်။`,
      gift: `အသုံးဝင်တဲ့ လက်ဆောင်လေးတစ်ခု ရွေးပေးချင်တယ်ဆိုရင်လည်း လက်ခံမယ့်သူရဲ့ နေ့စဉ်အသုံးပြုပုံနဲ့ အကြိုက်ကို စဉ်းစားပြီး ရွေးချယ်နိုင်ပါတယ်။`
    },
    fashion: {
      intro: `${name} လေးကို ကိုယ့်ရဲ့ နေ့စဉ်ဝတ်စားဆင်ယင်မှုထဲမှာ ထည့်သွင်းစဉ်းစားနိုင်ဖို့ မိတ်ဆက်ပေးပါရစေရှင့်။ အဝတ်အစားတစ်ခုရွေးတဲ့အခါ Design အပြင် ကိုယ်ဝတ်ဆင်ရတာ သက်တောင့်သက်သာရှိမရှိ၊ ကိုယ့်ရဲ့ Style နဲ့ ကိုက်ညီမညီ၊ ရှိပြီးသားအဝတ်အစားတွေနဲ့ တွဲဖက်ဝတ်ဆင်နိုင်မလားဆိုတာတွေကိုပါ စဉ်းစားနိုင်ပါတယ်။`,
      use: `ကိုယ်သွားမယ့်နေရာ၊ ဝတ်ဆင်မယ့်အချိန်နဲ့ ကိုယ်နှစ်သက်တဲ့ပုံစံပေါ်မူတည်ပြီး ရွေးချယ်နိုင်ပါတယ်။ Size၊ အရောင်နဲ့ အခြားရရှိနိုင်တဲ့အသေးစိတ်တွေကို အောက်မှာ ဖော်ပြပေးထားတာကြောင့် မမှာယူခင် သေချာကြည့်ရှုပေးပါနော်။`,
      gift: `အဝတ်အစားကို လက်ဆောင်ပေးဖို့ စဉ်းစားနေတယ်ဆိုရင် လက်ခံမယ့်သူရဲ့ Size နဲ့ အကြိုက်ကို အရင်အတည်ပြုပေးဖို့ အကြံပြုပါတယ်။`
    },
    beauty: {
      intro: `${name} လေးနဲ့ ပတ်သက်ပြီး စိတ်ဝင်စားနေသူတွေအတွက် ရရှိထားတဲ့ Product Information ကို စုစည်းမျှဝေပေးလိုက်ပါတယ်ရှင့်။ Beauty နဲ့ Skincare ပစ္စည်းတွေကို ရွေးချယ်တဲ့အခါ ကိုယ့်ရဲ့ လိုအပ်ချက်၊ အသုံးပြုပုံနဲ့ ပါဝင်ပစ္စည်းအချက်အလက်တွေကို သေချာဖတ်ရှုပြီးမှ ရွေးချယ်ဖို့ အရေးကြီးပါတယ်။`,
      use: `မိမိနဲ့ သင့်တော်မှုရှိမရှိကို စဉ်းစားရာမှာ Product Label နဲ့ အသုံးပြုရန်ညွှန်ကြားချက်တွေကို အရင်စစ်ဆေးပေးပါနော်။ မသေချာတဲ့အချက်ရှိရင် မမှာယူခင် မေးမြန်းနိုင်ပါတယ်။`,
      gift: `Beauty ပစ္စည်းကို လက်ဆောင်ပေးမယ်ဆိုရင် လက်ခံမယ့်သူရဲ့ အသုံးပြုလေ့ရှိတဲ့ပစ္စည်းနဲ့ အကြိုက်ကို သိရှိထားဖို့လည်း လိုအပ်ပါတယ်။`
    },
    food: {
      intro: `${name} လေးကို စိတ်ဝင်စားနေသူတွေအတွက် မိတ်ဆက်ပေးပါရစေရှင့်။ အစားအသောက်ပစ္စည်းတွေမှာ အရသာ၊ ပါဝင်ပစ္စည်း၊ အရွယ်အစားနဲ့ သိမ်းဆည်းရမယ့်ပုံစံတွေက ဝယ်ယူသူတွေအတွက် သိထားသင့်တဲ့ အချက်တွေဖြစ်ပါတယ်။`,
      use: `မှာယူမယ့်အရေအတွက်နဲ့ လိုချင်တဲ့အချိန်ကို ကြိုတင်ပြောပေးထားရင် Order အသေးစိတ်ကို အတည်ပြုရာမှာ ပိုမိုလွယ်ကူပါတယ်။ ပါဝင်ပစ္စည်း၊ သက်တမ်းနဲ့ ပို့ဆောင်မှုဆိုင်ရာ သိချင်တာတွေရှိရင်လည်း မေးမြန်းနိုင်ပါတယ်။`,
      gift: `လက်ဆောင်အဖြစ် မှာယူမယ်ဆိုရင် လက်ခံမယ့်သူအရေအတွက်၊ ပို့ဆောင်ရမယ့်နေ့နဲ့ လိုအပ်တဲ့အရေအတွက်ကို ကြိုတင်ညှိနှိုင်းပေးပါနော်။`
    },
    handmade: {
      intro: `${name} လေးကို မိတ်ဆက်ပေးပါရစေရှင့်။ Handmade ပစ္စည်းလေးတွေကို ရွေးချယ်တဲ့အခါ ပြုလုပ်ထားတဲ့ပုံစံ၊ အသုံးပြုထားတဲ့ပစ္စည်းနဲ့ ကိုယ်လိုချင်တဲ့ Design တို့ကို ကြည့်ရှုနိုင်ပါတယ်။`,
      use: `ကိုယ်တိုင်အသုံးပြုဖို့ပဲဖြစ်ဖြစ်၊ ကိုယ်ချစ်ရသူအတွက် လက်ဆောင်ပေးဖို့ပဲဖြစ်ဖြစ် ကိုယ်လိုချင်တဲ့အရောင်၊ အရွယ်အစားနဲ့ ပုံစံကို မမှာယူခင် အတည်ပြုနိုင်ပါတယ်။ Custom ပြုလုပ်ပေးနိုင်မှုရှိမရှိကိုလည်း ဆက်သွယ်မေးမြန်းနိုင်ပါတယ်။`,
      gift: `လက်ဆောင်အဖြစ် ရွေးချယ်မယ်ဆိုရင် လက်ခံမယ့်သူရဲ့ အကြိုက်နဲ့ လိုက်ဖက်မယ့် Design ကို စဉ်းစားပြီး ရွေးချယ်နိုင်ပါတယ်။`
    },
    general: {
      intro: `${name} လေးကို စိတ်ဝင်စားနေသူတွေအတွက် အသေးစိတ်မိတ်ဆက်ပေးပါရစေရှင့်။ ပစ္စည်းတစ်ခုကို ဝယ်ယူမယ်ဆိုရင် ကိုယ့်ရဲ့ လိုအပ်ချက်၊ အသုံးပြုပုံနဲ့ ရရှိနိုင်တဲ့ Product Information တွေကို နှိုင်းယှဉ်ကြည့်ပြီးမှ ဆုံးဖြတ်တာက ပိုကောင်းပါတယ်။`,
      use: `အောက်မှာ ဖော်ပြထားတဲ့ အချက်အလက်တွေကို ကြည့်ရှုပြီး ကိုယ့်အတွက် သင့်တော်မတော် စဉ်းစားနိုင်ပါတယ်။ မရှင်းလင်းတဲ့အချက်ရှိရင် မမှာယူခင် မေးမြန်းနိုင်ပါတယ်နော်။`,
      gift: `လက်ဆောင်အဖြစ် ရွေးချယ်မယ်ဆိုရင် လက်ခံမယ့်သူရဲ့ လိုအပ်ချက်နဲ့ အကြိုက်ကို ထည့်သွင်းစဉ်းစားနိုင်ပါတယ်။`
    }
  };

  const categoryEn = {
    bag: {
      intro: `Meet ${name}, an option to consider if you are looking for a bag for your everyday routine. Choosing a bag is not only about its appearance. It is also worth thinking about what you usually carry, how you move throughout the day, and what size or style feels right for your needs.`,
      use: `Think about the items you normally bring with you, whether you need a bag for work, outings, or casual everyday use, and which design fits your personal style. Review the product information below to decide whether this bag matches what you are looking for.`,
      gift: `If you are choosing it as a gift, consider the recipient’s preferred style and the kind of bag they would actually use.`
    },
    wallet: {
      intro: `Here is a closer introduction to ${name} for anyone considering a new everyday wallet. Before choosing a wallet, think about what you usually carry, such as cash, cards, and other small essentials, and how much space or organization you need.`,
      use: `Some people prefer a compact wallet, while others need more room for the items they carry every day. Consider your own routine and review the available product details below to decide whether this option suits you.`,
      gift: `If you are considering it as a gift, think about the recipient’s everyday habits and preferred style before placing an order.`
    },
    fashion: {
      intro: `Take a closer look at ${name} if you are considering adding a new piece to your wardrobe. When choosing clothing, it helps to consider the design, fit, size, colour, and how easily it can work with pieces you already own.`,
      use: `Think about where and when you plan to wear it, as well as the style you feel most comfortable in. Please review the available size and product information before ordering.`,
      gift: `For clothing gifts, it is always helpful to confirm the recipient’s preferred style and size first.`
    },
    beauty: {
      intro: `Here is the available product information for ${name}. When choosing beauty or skincare products, take time to review the label, ingredients, directions for use, and whether the product matches your personal needs.`,
      use: `Please read the product information and usage instructions before purchasing. If you are unsure about any detail, feel free to contact us and ask before placing an order.`,
      gift: `If you are choosing a beauty product as a gift, consider the recipient’s preferences and the products they normally use.`
    },
    food: {
      intro: `We would like to introduce ${name} to anyone who is interested. For food products, useful details to check include ingredients, portion or quantity, storage instructions, and the order arrangements.`,
      use: `If you have a preferred quantity or delivery date, please let us know so we can confirm the order details. Feel free to ask about ingredients, shelf life, and delivery arrangements before ordering.`,
      gift: `If you are ordering it as a gift, please share the quantity and preferred delivery date in advance so the arrangements can be confirmed.`
    },
    handmade: {
      intro: `Take a closer look at ${name}. When choosing a handmade item, you may want to consider its design, materials, finish, and the available customization options.`,
      use: `Whether you are choosing it for yourself or as a gift, you can ask us to confirm the available colours, sizes, and design details before ordering. Please contact us if you would like to check whether customization is available.`,
      gift: `For a handmade gift, consider the recipient’s preferences and the design that would feel most suitable for them.`
    },
    general: {
      intro: `Here is a closer introduction to ${name} for anyone who is interested. Before choosing a product, it is useful to compare the available information with your needs, intended use, and preferences.`,
      use: `Please review the product details below and decide whether it is suitable for what you are looking for. If anything is unclear, feel free to contact us before placing an order.`,
      gift: `If you are considering it as a gift, think about the recipient’s needs and preferences before making your choice.`
    }
  };

  const myPurpose = {
    promotion: `ဒီ Post လေးမှာ ${name} ရဲ့ ရရှိနိုင်တဲ့အချက်အလက်တွေကို တစ်နေရာတည်းမှာ စုစည်းဖော်ပြပေးထားပါတယ်။ ကိုယ်တကယ်လိုအပ်တဲ့ ပစ္စည်းမျိုးလား၊ ကိုယ့်ရဲ့ အသုံးပြုပုံနဲ့ ကိုက်ညီမလားဆိုတာ အချက်အလက်တွေကို ကြည့်ပြီး ရွေးချယ်နိုင်ပါတယ်။`,
    arrival: `အသစ်ရောက်ရှိထားတဲ့ ပစ္စည်းလေးတွေကို စိတ်ဝင်စားသူတွေ အလွယ်တကူကြည့်ရှုနိုင်ဖို့ ဒီနေ့ မိတ်ဆက်ပေးလိုက်ပါတယ်။ မမှာယူခင် ဈေးနှုန်း၊ ရရှိနိုင်မှုနဲ့ Product Details တွေကို စစ်ဆေးနိုင်ပါတယ်။`,
    features: `ဝယ်ယူဖို့ စဉ်းစားနေသူတွေအတွက် သိထားသင့်တဲ့ Product Details တွေကို အောက်မှာ စုစည်းဖော်ပြထားပါတယ်။ ကိုယ်အဓိကသိချင်တဲ့အချက်နဲ့ ကိုက်ညီမှုရှိမရှိ စစ်ဆေးပြီးမှ Order တင်နိုင်ပါတယ်။`,
    problem: `ပစ္စည်းတစ်ခုကို ရွေးချယ်တဲ့အခါ ကြော်ငြာစာသားတစ်ခုတည်းကို ကြည့်ပြီး ဆုံးဖြတ်စရာမလိုပါဘူး။ ကိုယ့်ရဲ့ တကယ့်လိုအပ်ချက်က ဘာလဲ၊ ဘယ်လိုအသုံးပြုမလဲ၊ ဒီပစ္စည်းမှာ ကိုယ်လိုချင်တဲ့အချက်တွေ ပါဝင်သလားဆိုတာကို အရင်စဉ်းစားကြည့်ပါ။`,
    styling: `နေ့စဉ်အသုံးပြုပုံနဲ့ ကိုယ့်ရဲ့ ကိုယ်ပိုင် Style ကို အခြေခံပြီး ရွေးချယ်နိုင်ပါတယ်။ ကိုယ်သွားလာမယ့်နေရာ၊ တွဲဖက်အသုံးပြုမယ့် ပစ္စည်းတွေနဲ့ ကိုယ့်အကြိုက်ကို စဉ်းစားပြီး ${name} လေးက ကိုယ့်အတွက် ဘယ်လိုအဆင်ပြေနိုင်မလဲ ကြည့်ရှုနိုင်ပါတယ်။`,
    gift: `လက်ဆောင်ရွေးချယ်တဲ့အခါ လှပတာတစ်ခုတည်းထက် လက်ခံမယ့်သူ တကယ်အသုံးပြုနိုင်မယ့် ပစ္စည်းဖြစ်ဖို့လည်း အရေးကြီးပါတယ်။ သူ့ရဲ့အကြိုက်၊ နေ့စဉ်အသုံးပြုပုံနဲ့ လိုအပ်ချက်တွေကို စဉ်းစားပြီး ${name} လေးကို ရွေးချယ်စရာတစ်ခုအဖြစ် ကြည့်နိုင်ပါတယ်။`,
    preorder: `${name} လေးကို ကြိုတင်မှာယူလိုသူတွေအတွက် Pre-order အကြောင်း အသိပေးပါရစေ။ Order မတင်ခင် ဈေးနှုန်း၊ ခန့်မှန်းရရှိမယ့်အချိန်၊ ပို့ဆောင်မှုနဲ့ ငွေပေးချေမှုဆိုင်ရာ အသေးစိတ်တွေကို Page Messenger မှာ အရင်အတည်ပြုပေးပါနော်။`,
    stock: `လက်ရှိ Stock စာရင်းအရ ရရှိနိုင်တဲ့အခြေအနေကို အောက်မှာ ဖော်ပြပေးထားပါတယ်။ Stock အရေအတွက်က Order အသစ်ဝင်လာတာနဲ့ ပြောင်းလဲနိုင်တာကြောင့် မမှာယူခင် Messenger မှာ ထပ်မံအတည်ပြုပေးပါမယ်နော်။`,
    engagement: `ပစ္စည်းတစ်ခုကို ရွေးချယ်တဲ့အခါ လူတိုင်းရဲ့ ဦးစားပေးချက်က မတူကြပါဘူး။ တချို့က Design ကို ဦးစားပေးကြပြီး တချို့က အသုံးဝင်မှု၊ အရွယ်အစား ဒါမှမဟုတ် ဈေးနှုန်းကို ပိုစဉ်းစားကြပါတယ်။ ကိုယ်က ဘယ်အချက်ကို အရေးအကြီးဆုံးထားလဲဆိုတာ Comment မှာ မျှဝေပေးခဲ့ပါဦးနော်။`
  };

  const enPurpose = {
    promotion: `This post brings the available information about ${name} together in one place. Have a look through the details and consider whether it matches what you need, how you plan to use it, and the style or features you prefer.`,
    arrival: `We are introducing this new arrival for anyone who has been looking for something similar. You can review the available details here and message us to confirm the current price, availability, and ordering arrangements before purchasing.`,
    features: `If you are considering this product, take a moment to review the information below. We want you to have a clear idea of the details currently available so you can decide whether it meets your preferences before placing an order.`,
    problem: `Choosing a product is easier when you start with what you actually need. Think about how you plan to use it, which details matter most to you, and whether the available information matches those expectations before making a decision.`,
    styling: `Think about how this item could fit into your everyday routine and personal style. Your plans, preferences, and the other items you use it with can all help you decide whether it is the right choice for you.`,
    gift: `A thoughtful gift is something the recipient will genuinely enjoy or use. Consider their preferences, daily routine, and needs, then take a look at ${name} as one possible option.`,
    preorder: `We are sharing this pre-order announcement for customers interested in ${name}. Before placing an order, please message us to confirm the price, estimated availability, delivery arrangements, and payment details.`,
    stock: `Here is an update based on our current stock record. Availability may change as new orders are received, so please contact us to confirm the quantity available before placing your order.`,
    engagement: `Everyone has different priorities when choosing a product. Some people focus on design, while others consider practicality, size, or price first. Which detail matters most to you? Share your thoughts in the comments.`
  };

  let body;
  if (my) {
    const category = categoryMy[type] || categoryMy.general;
    const purposeText = myPurpose[purpose] || myPurpose.promotion;
    body = purpose === 'gift'
      ? `${category.intro}\n\n${category.gift}\n\n${purposeText}`
      : purpose === 'styling'
        ? `${category.intro}\n\n${category.use}\n\n${purposeText}`
        : purpose === 'problem'
          ? `${purposeText}\n\n${category.intro}\n\n${category.use}`
          : `${category.intro}\n\n${purposeText}\n\n${category.use}`;
  } else {
    const category = categoryEn[type] || categoryEn.general;
    const purposeText = enPurpose[purpose] || enPurpose.promotion;
    body = purpose === 'gift'
      ? `${category.intro}\n\n${category.gift}\n\n${purposeText}`
      : purpose === 'styling'
        ? `${category.intro}\n\n${category.use}\n\n${purposeText}`
        : purpose === 'problem'
          ? `${purposeText}\n\n${category.intro}\n\n${category.use}`
          : `${category.intro}\n\n${purposeText}\n\n${category.use}`;
  }

  if (purpose === 'stock') {
    body += my
      ? (stock > 0
          ? `\n\nလက်ရှိစာရင်းအရ ${stock} ခု ရှိပါတယ်။ အရေအတွက် ပြောင်းလဲနိုင်တာကြောင့် Order မတင်ခင် Stock ကို ထပ်မံအတည်ပြုပေးပါမယ်။`
          : `\n\nလက်ရှိစာရင်းမှာ Stock အရေအတွက် မဖော်ပြထားသေးပါ။ ရရှိနိုင်မှုကို Messenger မှာ မေးမြန်းပေးပါနော်။`)
      : (stock > 0
          ? `\n\nOur current record shows ${stock} unit(s). Please message us so we can confirm the latest availability.`
          : `\n\nThe current record does not show an available quantity. Please message us to check availability.`);
  }

  if (purpose === 'preorder') {
    body += my
      ? '\n\nPre-order အတွက် ကြာချိန်နဲ့ အခြားသတ်မှတ်ချက်တွေကို Order မတင်ခင် အတည်ပြုပေးပါမယ်။'
      : '\n\nThe estimated waiting time and other pre-order conditions will be confirmed before your order is placed.';
  }

  if (short) {
    body = my
      ? `${name} လေးရဲ့ အသေးစိတ်ကို အောက်မှာ ကြည့်ရှုနိုင်ပါတယ်။ စိတ်ဝင်စားပါက Messenger မှာ မေးမြန်းနိုင်ပါတယ်နော်။`
      : `Take a look at the details of ${name}. Message us if you have any questions.`;
  }

  const detailLimit = short ? 2 : detailed ? 12 : 6;
  const selected = details.slice(0, detailLimit);
  const detailBlock = selected.length
    ? `\n\n${my ? 'ပစ္စည်းအသေးစိတ်' : 'PRODUCT DETAILS'}\n${selected.map((d) => `• ${d}`).join('\n')}`
    : '';

  const priceBlock = price > 0
    ? `\n\n${my ? 'ဈေးနှုန်း' : 'PRICE'}: ${money(price)}`
    : '';

  const closing = detailed && purpose !== 'engagement'
    ? my
      ? '\n\nမမှာယူခင် သိချင်တဲ့အချက်တွေ၊ အရွယ်အစား၊ အရောင်နဲ့ ရရှိနိုင်မှုတို့ကို Page Messenger မှာ မေးမြန်းနိုင်ပါတယ်ရှင့်။ အတည်ပြုထားတဲ့ Product Information အတိုင်း အသေးစိတ်ပြန်လည်ဖြေပေးပါမယ်။ စိတ်ဝင်စားလို့ ဆက်သွယ်မေးမြန်းပေးတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။'
      : '\n\nIf you would like to confirm any details, such as available options, sizing, or current availability, please send us a message before ordering. We will be happy to clarify the information we have so you can make an informed choice. Thank you for supporting our small business.'
    : '';

  return `${body}${detailBlock}${priceBlock}${closing}`;
}

function makeCTA(purpose, lang) {
  const my = {
    promotion:'မှာယူလိုပါက Page Messenger မှာ ဆက်သွယ်လိုက်ပါနော် 💌',
    arrival:'အသေးစိတ်နဲ့ မှာယူနိုင်မှုကို Messenger မှာ မေးမြန်းနိုင်ပါတယ်။',
    features:'သိချင်တဲ့အချက်ရှိရင် Comment သို့မဟုတ် Messenger မှာ မေးနိုင်ပါတယ်။',
    problem:'ကိုယ့်အတွက် သင့်တော်မသင့်တော် သိချင်ရင် Messenger မှာ မေးမြန်းနိုင်ပါတယ်။',
    styling:'ဒီလိုပုံစံလေးကို ကြိုက်တယ်ဆိုရင် Comment မှာ ပြောခဲ့ပါဦးနော်။',
    gift:'လက်ဆောင်အဖြစ် ရွေးချယ်ဖို့ စိတ်ဝင်စားရင် Messenger မှာ ဆက်သွယ်နိုင်ပါတယ်။',
    preorder:'Pre-order တင်ရန် Messenger မှာ ဆက်သွယ်ပေးပါနော်။',
    stock:'လက်ကျန်အရေအတွက် အတည်ပြုရန် Messenger မှာ မေးမြန်းနိုင်ပါတယ်။',
    engagement:'ကိုယ့်အမြင်လေးကို Comment မှာ မျှဝေပေးခဲ့ပါဦးနော် 💜',
  };
  const en = {
    promotion:'To place an order, please send us a message. 💌',
    arrival:'Message us for availability and ordering details.',
    features:'Have a question? Leave a comment or send us a message.',
    problem:'Message us if you need help deciding.',
    styling:'Share your favourite way to style it in the comments.',
    gift:'Send us a message if you would like more information.',
    preorder:'Message us to confirm and place your pre-order.',
    stock:'Please message us to confirm current availability.',
    engagement:'We would love to hear your thoughts in the comments. 💜',
  };
  return (lang === 'my' ? my : en)[purpose];
}

function makeHashtags(type) {
  const tags = {
    bag:'#BagStyle #EverydayBag #MyanmarOnlineShop',
    wallet:'#Wallet #EverydayEssentials #MyanmarOnlineShop',
    fashion:'#MyanmarFashion #FashionStyle #OnlineShopping',
    beauty:'#BeautyCare #Skincare #MyanmarOnlineShop',
    food:'#FoodLover #MyanmarFood #MadeWithLove',
    handmade:'#HandmadeWithLove #SupportSmallBusiness #MyanmarShop',
    electronics:'#Gadgets #TechAccessories #MyanmarOnlineShop',
    accessories:'#Accessories #StyleDetails #MyanmarOnlineShop',
    general:'#MyanmarOnlineShop #ShopSmall #OnlineShopping',
  };
  return tags[type] || tags.general;
}

function makeReplies(type, lang, product) {
  const name = safe(product?.name) || 'ဒီပစ္စည်းလေး';
  const price = priceOf(product);
  const stock = stockOf(product);
  if (lang === 'my') {
    const items = [
      ['Price Inquiry',`${name} လေးရဲ့ ဈေးနှုန်းက ${price > 0 ? money(price) : 'လက်ရှိဈေးနှုန်းကို စစ်ဆေးပေးပါမယ်ရှင့်'} ဖြစ်ပါတယ်။ မှာယူဖို့ စိတ်ဝင်စားရင် ဆက်လက်ကူညီပေးပါမယ်နော်။`],
      ['Availability',stock > 0 ? `လက်ရှိစာရင်းအရ Stock ${stock} ခု ရှိပါတယ်ရှင့်။ မှာယူမယ့်အချိန်မှာ ရရှိနိုင်မှုကို ထပ်မံအတည်ပြုပေးပါမယ်။` : `လက်ရှိ Stock အခြေအနေကို စစ်ဆေးပြီး ပြန်လည်အကြောင်းကြားပေးပါမယ်ရှင့်။`],
      ['How to Order','မှာယူလိုပါက အမည်၊ ဖုန်းနံပါတ်၊ ပို့ဆောင်ရမယ့် လိပ်စာနဲ့ အရေအတွက်လေး ပေးပို့ပေးပါရှင့်။ Order အသေးစိတ်ကို ပြန်လည်အတည်ပြုပေးပါမယ်။'],
      ['Delivery','ပို့ဆောင်ခနဲ့ ပို့ဆောင်ချိန်က ပို့ဆောင်ရမယ့် မြို့နယ်ပေါ် မူတည်နိုင်ပါတယ်ရှင့်။ မြို့နယ်လေး ပြောပေးရင် စစ်ဆေးပေးပါမယ်။'],
      ['Product Details',`မေးမြန်းပေးလို့ ကျေးဇူးတင်ပါတယ်ရှင့်။ ${name} လေးရဲ့ ဘယ်အချက်ကို သိချင်တာလဲ ပြောပေးပါနော်။ ရရှိနိုင်တဲ့ အချက်အလက်အတိုင်း စစ်ဆေးဖြေပေးပါမယ်။`],
      ['Complaint','အဆင်မပြေမှုဖြစ်သွားတဲ့အတွက် တောင်းပန်ပါတယ်ရှင့်။ Order အသေးစိတ်နဲ့ ဖြစ်ပေါ်နေတဲ့အကြောင်းအရာလေး ပေးပို့ပေးပါနော်။ သေချာစစ်ဆေးပြီး ကူညီဖြေရှင်းပေးပါမယ်။'],
    ];
    if (type === 'bag') items.splice(4,0,['Bag Details','အိတ်လေးရဲ့ Size၊ Material၊ Colour နဲ့ အခြားအသေးစိတ်ထဲက သိချင်တဲ့အချက်ကို ပြောပေးပါရှင့်။ ရရှိနိုင်တဲ့ Product Information ကို စစ်ဆေးပေးပါမယ်။']);
    if (type === 'wallet') items.splice(4,0,['Wallet Details','Wallet လေးရဲ့ Size၊ Material၊ Card Slots နဲ့ Storage စတာတွေထဲက သိချင်တဲ့အချက်ကို ပြောပေးပါရှင့်။ ရရှိနိုင်တဲ့ Product Information ကို စစ်ဆေးပေးပါမယ်။']);
    return items;
  }
  const items = [
    ['Price Inquiry',`Hello! The listed price for ${name} is ${price > 0 ? money(price) : 'available upon confirmation'}. Let us know if you need help placing an order.`],
    ['Availability',stock > 0 ? `Our current stock record shows ${stock} unit(s). Please message us so we can confirm availability before your order.` : `Thank you for your interest. Let us check the latest availability for you.`],
    ['How to Order','To place an order, please send your name, phone number, delivery address, and preferred quantity. We will confirm the details with you.'],
    ['Delivery','Delivery fees and estimated arrival times depend on the destination. Please share your township so we can check the available delivery details.'],
    ['Product Details',`Thank you for asking about ${name}. Let us know which details you would like to check and we will confirm the available product information.`],
    ['Complaint','We are sorry to hear that. Please send us your order details and explain what happened. We will review the issue and do our best to help.'],
  ];
  if (type === 'bag') items.splice(4,0,['Bag Details','Would you like to know about the bag’s size, material, colour, or other details? Let us know what you would like to check.']);
  if (type === 'wallet') items.splice(4,0,['Wallet Details','Would you like to know about the wallet’s size, material, card slots, or storage? Tell us what you would like to check.']);
  return items;
}


function buildCustomerReply(message, product, lang) {
  const question = safe(message).toLowerCase();
  const name = safe(product?.name) || (lang === 'my' ? 'ဒီပစ္စည်းလေး' : 'this product');
  const price = priceOf(product);
  const stock = stockOf(product);
  const details = getDetails(product);
  const isMy = lang === 'my';
  const hasAny = (...words) => words.some((word) => question.includes(word.toLowerCase()));

  if (!question) return isMy ? 'Customer ရဲ့ မေးခွန်းကို အရင်ထည့်ပေးပါ။' : 'Enter the customer’s message first.';

  if (hasAny('ဈေး', 'စျေး', 'ဘယ်လောက်', 'price', 'how much', 'cost')) {
    return price > 0
      ? (isMy ? `${name} လေးရဲ့ စာရင်းသွင်းထားတဲ့ ဈေးနှုန်းက ${money(price)} ဖြစ်ပါတယ်ရှင့်။ မှာယူမယ်ဆိုရင် လက်ရှိရရှိနိုင်မှုကို ထပ်မံအတည်ပြုပေးပါမယ်နော်။` : `The listed price for ${name} is ${money(price)}. We can confirm current availability before you place the order.`)
      : (isMy ? `${name} လေးရဲ့ ဈေးနှုန်းကို အတည်ပြုပြီး ပြန်လည်ဖြေကြားပေးပါမယ်ရှင့်။` : `Thank you for asking. Let me confirm the current price of ${name} and get back to you.`);
  }

  if (hasAny('stock', 'ရှိလား', 'ကျန်', 'ရနိုင်', 'available', 'availability', 'in stock')) {
    return stock > 0
      ? (isMy ? `လက်ရှိစာရင်းအရ ${name} လေး Stock ${stock} ခု ရှိပါတယ်ရှင့်။ Order အတည်ပြုချိန်မှာ လက်ကျန်ကို ထပ်စစ်ပေးပါမယ်နော်။` : `Our current record shows ${stock} unit(s) of ${name}. We will confirm the available quantity when your order is placed.`)
      : (isMy ? `${name} လေးရဲ့ လက်ရှိ Stock ကို စစ်ဆေးပြီး အတည်ပြုပေးပါမယ်ရှင့်။` : `Let me check the current availability of ${name} and confirm it for you.`);
  }

  if (hasAny('ပို့ခ', 'ပို့ဆောင်', 'ဘယ်နှရက်', 'ဘယ်လောက်ကြာ', 'delivery', 'shipping', 'ship to')) {
    return isMy
      ? 'ပို့ဆောင်ခနဲ့ ကြာချိန်က ပို့ရမယ့် မြို့နယ်ပေါ် မူတည်နိုင်ပါတယ်ရှင့်။ ဘယ်မြို့နယ်ကို ပို့ပေးရမလဲ ပြောပေးပါနော်။ အတည်ပြုထားတဲ့ Delivery အချက်အလက်ကို စစ်ဆေးပေးပါမယ်။'
      : 'Delivery fees and estimated arrival times depend on the destination. Could you share your township or city so we can check the available delivery information?';
  }

  if (hasAny('order', 'မှာချင်', 'မှာယူ', 'ဝယ်ချင်', 'ဘယ်လိုဝယ်', 'place an order', 'how to order', 'buy')) {
    return isMy
      ? `${name} လေးကို မှာယူပေးဖို့ ကူညီပေးပါမယ်ရှင့်။ အမည်၊ ဖုန်းနံပါတ်၊ ပို့ဆောင်ရမယ့် မြို့နယ်/လိပ်စာနဲ့ အရေအတွက်လေး ပေးပို့ပေးပါနော်။ Order အသေးစိတ်နဲ့ ပို့ဆောင်မှုကို အတည်ပြုပြီးမှ မှာယူမှုကို Confirm လုပ်ပေးပါမယ်။`
      : `We would be happy to help you order ${name}. Please send your name, phone number, delivery township/address, and preferred quantity. We will confirm the order details and delivery arrangements with you.`;
  }

  if (hasAny('အရောင်', 'colour', 'color', 'size', 'ဆိုဒ်', 'အရွယ်', 'material', 'အသား', 'ဘာနဲ့လုပ်', 'feature', 'အသေးစိတ်', 'details')) {
    const detailText = details.length ? details.join('\n') : '';
    return detailText
      ? (isMy ? `${name} လေးရဲ့ လက်ရှိ Product Information မှာ ဖော်ပြထားတာတွေက —\n${detailText}\n\nဒီထဲက ဘယ်အချက်ကို ပိုသိချင်သေးလဲ ပြောပေးပါနော်။` : `Here are the product details currently recorded for ${name}:\n${detailText}\n\nLet us know if there is a particular detail you would like us to confirm.`)
      : (isMy ? `${name} လေးရဲ့ အဲဒီအသေးစိတ်ကို လက်ရှိစာရင်းမှာ မဖြည့်ထားသေးပါဘူးရှင့်။ အတည်ပြုပြီးမှ မှန်ကန်တဲ့အချက်အလက်ကို ပြန်လည်ဖြေကြားပေးပါမယ်နော်။` : `That specification is not currently recorded for ${name}. We will verify it and get back to you with accurate information.`);
  }

  if (hasAny('discount', 'လျှော့', 'ဈေးလျှော့', 'စျေးလျှော့', 'special price')) {
    return isMy
      ? 'စိတ်ဝင်စားပေးလို့ ကျေးဇူးတင်ပါတယ်ရှင့်။ လက်ရှိ Discount ရှိမရှိကို အတည်ပြုပြီး ပြန်လည်အကြောင်းကြားပေးပါမယ်နော်။'
      : 'Thank you for your interest. Let me confirm whether any discount or special offer is currently available.';
  }

  if (hasAny('မကောင်း', 'ပျက်', 'မှား', 'ပြန်လဲ', 'refund', 'return', 'damaged', 'wrong item', 'complaint')) {
    return isMy
      ? 'အဆင်မပြေမှုဖြစ်သွားတဲ့အတွက် တောင်းပန်ပါတယ်ရှင့်။ Order နံပါတ် (ရှိပါက)၊ ပစ္စည်းဓာတ်ပုံနဲ့ ဖြစ်ပေါ်နေတဲ့အကြောင်းအရာလေး ပေးပို့ပေးပါနော်။ ပြန်လည်စစ်ဆေးပြီး ဘယ်လိုကူညီပေးနိုင်မလဲ အကြောင်းပြန်ပေးပါမယ်။'
      : 'I’m sorry about the issue. Please send your order number (if available), a photo of the item, and a short explanation of what happened. We will review it and get back to you with the next steps.';
  }

  return isMy
    ? `မေးမြန်းပေးလို့ ကျေးဇူးတင်ပါတယ်ရှင့်။ ${name} လေးနဲ့ ပတ်သက်ပြီး သိချင်တာကို နည်းနည်းထပ်ရှင်းပြပေးနိုင်မလား။ အတည်ပြုထားတဲ့ အချက်အလက်အတိုင်း သေချာဖြေကြားပေးပါမယ်နော်။`
    : `Thank you for your message and interest in ${name}. Could you tell us a little more about what you would like to know? We will be happy to help with confirmed product information.`;
}


function strategyFor(type, product, lang) {
  const name = safe(product?.name) || 'ဒီ Product';
  const price = priceOf(product);
  const stock = stockOf(product);
  const details = getDetails(product);
  const my = lang === 'my';
  const library = {
    bag: {
      audience: ['နေ့စဉ် အလုပ်၊ ကျောင်း၊ အပြင်သွားလာရာမှာ ပစ္စည်းတွေ သယ်ဆောင်ဖို့ အိတ်ရှာနေသူများ','လက်ရှိကိုင်နေတဲ့အိတ်က အရွယ်အစား၊ ပုံစံ မကိုက်ညီတော့လို့ အစားထိုးချင်သူများ','Outfit နဲ့လိုက်ဖက်မယ့် အိတ်တစ်လုံးကို စဉ်းစားနေသူများ'],
      angles: ['အသုံးပြုပုံ — အလုပ်သွား၊ ကျောင်းသွား၊ အပြင်ခဏထွက် စတဲ့ ဘယ်အခြေအနေမှာ သုံးဖို့ စဉ်းစားနိုင်သလဲ','အရွယ်အစားနဲ့ သယ်ဆောင်ပုံ — ကိုယ်နေ့တိုင်း ယူသွားတဲ့ ပစ္စည်းတွေနဲ့ အဆင်ပြေမပြေကို ပြသပါ','Style — ရှိပြီးသား Outfit ၂–၃ မျိုးနဲ့ အိတ်ကို တွဲပြပြီး ဘယ်လို Look ရနိုင်လဲ မျှဝေပါ','အသေးစိတ် — Product မှာ တကယ်ဖော်ပြထားတဲ့ Material၊ Colour၊ Size၊ Pocket စတာတွေကိုသာ အနီးကပ်ပြပါ'],
      ideas: ['အိတ်ထဲမှာ နေ့တိုင်းထည့်သွားတဲ့ ပစ္စည်းတွေကို တစ်ခုချင်းပြတဲ့ “What’s in my bag?” Reel','အိတ်တစ်လုံးနဲ့ Outfit မတူတဲ့ ၃ မျိုး တွဲပြတဲ့ Photo Carousel','ဝယ်မယ့်သူတွေ သိချင်နိုင်တဲ့ Size၊ Material၊ အရောင်နဲ့ အသုံးပြုပုံကို ဖြေထားတဲ့ FAQ Post','အိတ်ရွေးတဲ့အခါ စဉ်းစားသင့်တဲ့ အချက် ၃ ချက်ကို မျှဝေပြီး နောက်ဆုံးမှာ Product ကို မိတ်ဆက်တဲ့ Educational Post'],
      plan: ['Day 1 — အသုံးပြုပုံနဲ့ Customer ရဲ့ နေ့စဉ်အခက်အခဲကို ချိတ်ဆက်တဲ့ Reel','Day 2 — Product Details နဲ့ အရွယ်အစားကို ရှင်းပြတဲ့ Photo Post','Day 3 — Outfit တွဲစပ်ပုံ သို့မဟုတ် Customer FAQ ကို ဖြေတဲ့ Story'],
      conversion: ['ပုံတစ်ပုံတည်းထက် အိတ်ကို ကိုင်ထားတဲ့ပုံ၊ အတွင်းပိုင်းပုံနဲ့ အရွယ်အစားကို ခန့်မှန်းနိုင်မယ့် Reference တစ်ခု ထည့်ပါ','အိတ်ထဲဝင်နိုင်တဲ့ ပစ္စည်းတွေကို စမ်းပြနိုင်မှသာ ပြောပါ။ မသေချာတဲ့ Capacity ကို မခန့်မှန်းပါနဲ့','CTA မှာ Colour၊ Size သို့မဟုတ် လက်ရှိ Stock သိချင်ရင် Messenger မှာ မေးနိုင်ကြောင်း တိတိကျကျ ဖော်ပြပါ']
    },
    wallet: {
      audience: ['ငွေစက္ကူနဲ့ ကတ်တွေကို သီးသန့်စီထားချင်သူများ','အိတ်အသေးလေးပဲ ကိုင်လေ့ရှိပြီး Compact Wallet ရှာနေသူများ','နေ့တိုင်းသုံးရတဲ့ Wallet ကို အစားထိုးချင်သူများ'],
      angles: ['Storage — Card slot၊ compartment အရေအတွက်ကို Product Information ရှိမှသာ ပြသပါ','အရွယ်အစား — လက်ထဲကိုင်ထားတဲ့ပုံနဲ့ အတိုင်းအတာကို တွဲပြပါ','နေ့စဉ်အသုံးပြုပုံ — ငွေ၊ ကတ်တွေကို ဘယ်လိုစီထားနိုင်လဲ ပြသပါ','Gift — လက်ဆောင်ပေးမယ်ဆိုရင် လက်ခံမယ့်သူရဲ့ အသုံးပြုပုံနဲ့ အကြိုက်ကို စဉ်းစားစေပါ'],
      ideas: ['Wallet ထဲမှာ ဘာတွေထည့်လေ့ရှိလဲဆိုတဲ့ “Everyday essentials” Post','အရွယ်အစားနဲ့ အတွင်းပိုင်းကို အနီးကပ်ပြတဲ့ Short Video','Compact Wallet နဲ့ Storage ပိုများတဲ့ Wallet ရွေးချယ်ရာမှာ စဉ်းစားရမယ့်အချက်များ','Customer မေးလေ့ရှိတဲ့ Size၊ Material၊ Colour ကို စုစည်းထားတဲ့ FAQ'],
      plan: ['Day 1 — Wallet ရွေးချယ်ရာမှာ ကြုံရတဲ့ အခြေအနေကို Hook နဲ့ စတင်ပါ','Day 2 — အပြင်ပိုင်း၊ အတွင်းပိုင်းနဲ့ အတိုင်းအတာကို ပြပါ','Day 3 — မေးလေ့ရှိတဲ့ မေးခွန်းတွေကို ဖြေပြီး Order လုပ်နည်း ဖော်ပြပါ'],
      conversion: ['အတွင်းပိုင်းကို အလင်းရောင်ကောင်းကောင်းနဲ့ ရှင်းရှင်းလင်းလင်း ရိုက်ပါ','Card slot အရေအတွက်လို အချက်အလက်တွေကို အတည်ပြုပြီးမှ ရေးပါ','ဈေးနှုန်းနဲ့ လက်ရှိ Stock ကို Order မတင်ခင် အတည်ပြုပေးမယ်လို့ ရှင်းပြပါ']
    },
    fashion: {
      audience: ['နေ့စဉ်ဝတ်ဖို့ သက်တောင့်သက်သာရှိပြီး ကိုယ့် Style နဲ့ ကိုက်တဲ့ အဝတ်အစားရှာနေသူများ','Size၊ Fit နဲ့ Colour ကို နှိုင်းယှဉ်ချင်သူများ','ရှိပြီးသား Wardrobe နဲ့ တွဲဝတ်နိုင်မယ့် အဝတ်အစားရှာနေသူများ'],
      angles: ['Fit & Size — တကယ့်အတိုင်းအတာ၊ Size Chart နဲ့ Model ဝတ်ထားတဲ့ပုံကို ပြပါ','Styling — ရှိပြီးသား အဝတ်အစားတွေနဲ့ တွဲဝတ်နိုင်တဲ့ နည်းလမ်းတွေ မျှဝေပါ','Fabric & Care — Material နဲ့ လျှော်ဖွပ်ထိန်းသိမ်းနည်းကို အတည်ပြုထားတဲ့အတိုင်း ရှင်းပြပါ','အသုံးပြုမယ့်အချိန် — နေ့စဉ်၊ အလုပ်၊ ပွဲတက် စတဲ့ သင့်တော်မှုကို ပုံနဲ့ပြပါ'],
      ideas: ['တစ်ထည်တည်းကို Styling ၃ မျိုး ပြတဲ့ Reel','Size ရွေးချယ်ရာမှာ မမှားစေဖို့ Measurement Guide','အရောင်တစ်ရောင်ချင်းစီကို Natural Light မှာ ပြထားတဲ့ Photo Set','Customer မေးခွန်းများ — အထည်သား၊ အတိုင်းအတာ၊ လျှော်ဖွပ်နည်း'],
      plan: ['Day 1 — Outfit Inspiration တင်ပါ','Day 2 — Size နဲ့ Material အချက်အလက်ကို ရှင်းပြပါ','Day 3 — Styling Video နဲ့ မေးခွန်းဖြေ Story တင်ပါ'],
      conversion: ['အရောင်ကို အလင်းရောင်မတူတဲ့နေရာမှာ ရိုက်ပြီး Colour ကွာခြားနိုင်ကြောင်း အသိပေးပါ','Size Chart ကို အမှန်တကယ်တိုင်းတာထားတဲ့ အချက်အလက်နဲ့သာ ပြုလုပ်ပါ','လဲလှယ်ခွင့်ရှိမရှိ၊ ပို့ဆောင်ချိန်နဲ့ Order စည်းကမ်းတွေကို ရှင်းလင်းစွာ ဖော်ပြပါ']
    },
    beauty: {
      audience: ['Skincare သို့မဟုတ် Beauty ပစ္စည်းကို ဝယ်မယ်ဆိုရင် Ingredients နဲ့ အသုံးပြုပုံကို အရင်လေ့လာချင်သူများ','ကိုယ့်လိုအပ်ချက်နဲ့ ကိုက်ညီမယ့် Product ကို နှိုင်းယှဉ်နေသူများ','Product အတုအစစ်၊ သက်တမ်းနဲ့ သိမ်းဆည်းပုံကို သိချင်သူများ'],
      angles: ['Product Label — ပါဝင်ပစ္စည်း၊ ပမာဏနဲ့ အသုံးပြုရန်ညွှန်ကြားချက်ကို ဖတ်ပြပါ','အသုံးပြုပုံ — ထုတ်လုပ်သူညွှန်ကြားချက်အတိုင်းသာ မျှဝေပါ','Transparency — Expiry၊ Batch၊ Seal နဲ့ ရင်းမြစ်အချက်အလက်တွေကို ရှင်းပြပါ','Expectation — အာမခံရလဒ်၊ ဆေးဘက်ဆိုင်ရာ Claim မျိုး မပြုလုပ်ပါနဲ့'],
      ideas: ['Product label ကို ဖတ်ပြတဲ့ Educational Carousel','ဘယ်လိုသိမ်းဆည်းရမလဲဆိုတဲ့ အသိပညာပေး Post','Customer မေးလေ့ရှိတဲ့ Ingredients၊ Size၊ Expiry FAQ','Product အသုံးပြုရန်ညွှန်ကြားချက်ကို အခြေခံတဲ့ Short Explainer'],
      plan: ['Day 1 — Product ကို ဘယ်လိုရွေးချယ်ဖတ်ရှုရမလဲ မျှဝေပါ','Day 2 — Label နဲ့ ရရှိနိုင်တဲ့ အချက်အလက်တွေ ပြပါ','Day 3 — မေးခွန်းတွေဖြေပြီး ဝယ်ယူမီ စစ်ဆေးရမယ့်အချက်တွေ ပြောပါ'],
      conversion: ['Ingredients နဲ့ ရလဒ်အကြောင်း မခန့်မှန်းပါနဲ့','Expiry နဲ့ အသုံးပြုရန်ညွှန်ကြားချက်ကို ပုံနဲ့တကွ ပြသပါ','အသားအရေအမျိုးအစားအားလုံးနဲ့ ကိုက်ညီတယ်လို့ မကြေညာပါနဲ့']
    },
    food: {
      audience: ['မုန့်၊ အစားအသောက်ကို အိမ်အရောက်မှာယူချင်သူများ','ပွဲ၊ မွေးနေ့၊ မိသားစုအတွက် ကြိုတင်မှာယူချင်သူများ','Ingredients၊ Portion နဲ့ ပို့ဆောင်ချိန်ကို သိချင်သူများ'],
      angles: ['Portion — တစ်ပွဲ/တစ်ဘူးမှာ ဘယ်လောက်ပါလဲ အတိအကျဖော်ပြပါ','Freshness — ပြုလုပ်တဲ့နေ့၊ ကြိုတင်မှာယူရမယ့်အချိန်နဲ့ သိမ်းဆည်းပုံကို ရှင်းပြပါ','Ingredients — ပါဝင်ပစ္စည်းနဲ့ Allergy ဖြစ်စေနိုင်တာတွေကို သိရှိထားသလောက် ဖော်ပြပါ','Ordering — Order ပိတ်ချိန်၊ ပို့ဆောင်နိုင်တဲ့နေရာနဲ့ ကြိုတင်မှာယူနည်းကို ရှင်းပြပါ'],
      ideas: ['ထုတ်လုပ်နေတဲ့ Process ကို ပြတဲ့ Behind-the-scenes Reel','Portion နဲ့ Packaging ကို အနီးကပ်ပြတဲ့ Photo Post','မွေးနေ့/ပွဲအတွက် Order တင်ရမယ့်အချိန်ကို ရှင်းပြတဲ့ Guide','Ingredients၊ Storage နဲ့ Delivery FAQ'],
      plan: ['Day 1 — အစားအသောက်ပုံနဲ့ Portion ကို မိတ်ဆက်ပါ','Day 2 — ပြုလုပ်ပုံ၊ Ingredients သို့မဟုတ် Packaging ကို ပြပါ','Day 3 — ကြိုတင်မှာယူနည်းနဲ့ Delivery အချက်အလက် တင်ပါ'],
      conversion: ['ပုံတွေကို ကိုယ်တိုင်ရိုက်ထားတဲ့ လက်ရှိ Product ပုံတွေနဲ့ သုံးပါ','အလေးချိန်၊ Portion၊ Ingredients နဲ့ Expiry ကို မသေချာဘဲ မရေးပါနဲ့','Order ပိတ်ချိန်နဲ့ Delivery ရက်ကို အတည်ပြုပြီးမှ ကြော်ငြာပါ']
    },
    handmade: {
      audience: ['ထူးခြားတဲ့ Design နဲ့ လက်လုပ်ပစ္စည်းကို နှစ်သက်သူများ','Personalized Gift သို့မဟုတ် Custom Item ရှာနေသူများ','လက်လုပ်ပစ္စည်းရဲ့ အချိန်ယူပြုလုပ်မှုနဲ့ အသေးစိတ်ကို တန်ဖိုးထားသူများ'],
      angles: ['Craftsmanship — ပြုလုပ်တဲ့အဆင့်ဆင့်နဲ့ အသေးစိတ်ကို ပြပါ','Customization — တကယ်လက်ခံနိုင်တဲ့ အရောင်၊ Size၊ စာသားရွေးချယ်မှုကိုသာ ဖော်ပြပါ','Time — ပြုလုပ်ချိန်နဲ့ Order ကြိုတင်တင်ရမယ့်အချိန်ကို ရှင်းပြပါ','Care — အသုံးပြုပြီးနောက် ထိန်းသိမ်းနည်းကို မျှဝေပါ'],
      ideas: ['Making process ကို ပြတဲ့ Time-lapse Video','အသေးစိတ်လက်ရာကို အနီးကပ်ပြတဲ့ Carousel','Custom Order ဘယ်လိုတင်ရမလဲဆိုတဲ့ Guide','လက်ဆောင်ထုပ်ပိုးပုံနဲ့ Gift Idea Post'],
      plan: ['Day 1 — လက်ရာနဲ့ ပြုလုပ်ပုံကို ပြပါ','Day 2 — ရွေးချယ်နိုင်တဲ့ Custom Option တွေကို ရှင်းပြပါ','Day 3 — Order လုပ်ငန်းစဉ်နဲ့ ပြုလုပ်ချိန်ကို ဖော်ပြပါ'],
      conversion: ['ကိုယ်တိုင်ပြုလုပ်ထားတဲ့ ပုံနဲ့ အရွယ်အစား Reference ထည့်ပါ','Custom လက်ခံနိုင်မှု၊ အချိန်နဲ့ အပိုကုန်ကျစရိတ်ကို အတည်ပြုပါ','Handmade ဖြစ်လို့ အနည်းငယ်ကွာခြားနိုင်မှုရှိရင် ကြိုတင်အသိပေးပါ']
    },
    electronics: {
      audience: ['ဖုန်း၊ ကွန်ပျူတာနဲ့ နေ့စဉ်သုံး Gadget အတွက် Accessory ရှာနေသူများ','Compatibility နဲ့ Specification ကို စစ်ဆေးပြီးမှ ဝယ်ချင်သူများ','Warranty၊ အသုံးပြုပုံနဲ့ အာမခံအခြေအနေကို သိချင်သူများ'],
      angles: ['Compatibility — ကိုက်ညီတဲ့ Device Model တွေကို အတည်ပြုပြီး ဖော်ပြပါ','Specification — Watt၊ Capacity၊ Connector စတဲ့ အချက်အလက်ကို Label အတိုင်း ရေးပါ','Demonstration — လက်တွေ့အသုံးပြုပုံကို ပြသပါ','After-sales — Warranty နဲ့ Return စည်းကမ်းတွေကို ရှင်းပြပါ'],
      ideas: ['Device နဲ့ ချိတ်ဆက်အသုံးပြုပုံ Demo','Specification ကို နားလည်လွယ်အောင် ရှင်းပြတဲ့ Carousel','ဝယ်ယူမီ စစ်ဆေးသင့်တဲ့ Compatibility Guide','Warranty၊ ပါဝင်ပစ္စည်းနဲ့ FAQ Post'],
      plan: ['Day 1 — ဘယ်လိုအသုံးပြုနိုင်လဲ Demo ပြပါ','Day 2 — Specification နဲ့ ကိုက်ညီတဲ့ Model တွေ ဖော်ပြပါ','Day 3 — Warranty နဲ့ Customer FAQ ဖြေပါ'],
      conversion: ['စမ်းသပ်ပြီးမှ Performance အကြောင်း ရေးပါ','Device အားလုံးနဲ့ ကိုက်ညီတယ်လို့ မကြေညာပါနဲ့','Warranty နဲ့ Return Policy ကို စာဖြင့်ရှင်းလင်းစွာ ဖော်ပြပါ']
    },
    accessories: {
      audience: ['နေ့စဉ် Outfit ကို အသေးစိတ်လေးတွေနဲ့ ပြည့်စုံစေချင်သူများ','လက်ဆောင်ပေးဖို့ အသုံးဝင်ပြီး Style ကျတဲ့ ပစ္စည်းရှာနေသူများ','အရောင်၊ အရွယ်အစားနဲ့ Material ကို နှိုင်းယှဉ်ချင်သူများ'],
      angles: ['Styling — Outfit မတူတာတွေနဲ့ တွဲပြပါ','Details — အရွယ်အစား၊ Material နဲ့ Clasp/Closure ရှိပါက ပြပါ','Care — အရောင်မပြောင်းစေဖို့ ထိန်းသိမ်းနည်းကို အတည်ပြုပြီး မျှဝေပါ','Gift — Packaging နဲ့ လက်ဆောင်ရွေးချယ်ပုံကို ပြပါ'],
      ideas: ['Accessory တစ်ခုနဲ့ Outfit ၃ မျိုး','အနီးကပ် Product Detail Video','လက်ဆောင်အဖြစ် ရွေးချယ်ရာမှာ စဉ်းစားရမယ့်အချက်များ','Colour နဲ့ Size ရွေးချယ်မှု Story Poll'],
      plan: ['Day 1 — Styling Inspiration တင်ပါ','Day 2 — Product Detail ကို အနီးကပ်ပြပါ','Day 3 — Gift Idea သို့မဟုတ် FAQ တင်ပါ'],
      conversion: ['အရွယ်အစားကို လက်တွေ့ Reference နဲ့ ပြပါ','Colour ကို အလင်းရောင်အောက်မှာ ရှင်းလင်းစွာ ရိုက်ပါ','Material နဲ့ Care အကြောင်း မသေချာတာ မရေးပါနဲ့']
    },
    general: {
      audience: ['ဒီ Product အမျိုးအစားကို စိတ်ဝင်စားပြီး ရွေးချယ်စရာတွေကို နှိုင်းယှဉ်နေသူများ','ဝယ်ယူမီ အသေးစိတ်အချက်အလက်နဲ့ အသုံးပြုပုံကို သိချင်သူများ','ဈေးနှုန်း၊ အရည်အသွေးနဲ့ အသုံးဝင်မှုကို ချိန်ဆနေသူများ'],
      angles: ['Customer Need — ဘယ်လိုလိုအပ်ချက်အတွက် ရွေးချယ်နိုင်လဲ ရှင်းပြပါ','Product Detail — အတည်ပြုထားတဲ့ အချက်အလက်ကို စုစည်းပါ','Usage — တကယ့်အသုံးပြုပုံကို ဓာတ်ပုံ/ဗီဒီယိုနဲ့ ပြပါ','Trust — Order၊ Delivery နဲ့ Return စည်းကမ်းတွေကို ရှင်းပြပါ'],
      ideas: ['Product ကို လက်တွေ့အသုံးပြုပုံ ပြတဲ့ Video','ဝယ်ယူမီ သိထားသင့်တဲ့ အချက် ၅ ချက်','Customer မေးလေ့ရှိတဲ့ FAQ Post','Packaging နဲ့ Order Process ကို ပြတဲ့ Behind-the-scenes'],
      plan: ['Day 1 — Customer လိုအပ်ချက်ကို ချိတ်ဆက်တဲ့ Post','Day 2 — Product Detail နဲ့ အသုံးပြုပုံ','Day 3 — FAQ နဲ့ Order လုပ်နည်း'],
      conversion: ['Product အကြောင်း အတည်ပြုထားတဲ့အချက်တွေကိုသာ သုံးပါ','ဓာတ်ပုံ၊ ဈေးနှုန်း၊ ရရှိနိုင်မှုကို လက်ရှိအခြေအနေနဲ့ ကိုက်ညီအောင် ထိန်းပါ','Customer ကို မေးခွန်းမေးနိုင်တဲ့ လွယ်ကူတဲ့ CTA တစ်ခု ထည့်ပါ']
    }
  };
  const d = library[type] || library.general;
  const title = my ? `${name} အတွက် Marketing Strategy` : `Marketing strategy for ${name}`;
  const sections = my ? [
    { title:'ဘယ်သူတွေကို ရောင်းချမလဲ', intro:'Post တစ်ခုရေးမယ့်အခါ လူတိုင်းကို ရည်ရွယ်မယ့်အစား အောက်ပါ Customer အုပ်စုတွေထဲက တစ်ခုကို ရွေးပြီး စကားပြောပါ။', items:d.audience },
    { title:'ရောင်းချရာမှာ အလေးပေးသင့်တဲ့ အချက်များ', intro:'Product အကြောင်းကိုပဲ ချီးကျူးနေမယ့်အစား ဝယ်သူက ဆုံးဖြတ်ရာမှာ လိုအပ်မယ့် အချက်တွေကို ပြသပါ။', items:d.angles },
    { title:'လက်တွေ့တင်နိုင်တဲ့ Content Ideas', intro:'ဒီအကြောင်းအရာတွေကို Facebook Photo Post၊ Carousel၊ Story သို့မဟုတ် Reel အဖြစ် ပြောင်းလဲအသုံးပြုနိုင်ပါတယ်။', items:d.ideas },
    { title:'၃ ရက်စာ Content Plan', intro:'တစ်နေ့တည်း Product ကို ထပ်ခါထပ်ခါ ရောင်းမယ့်အစား သိရှိစေခြင်း၊ ယုံကြည်စေခြင်း၊ Order လုပ်နိုင်စေခြင်းဆိုပြီး အဆင့်လိုက်တင်ပါ။', items:d.plan },
    { title:'Order ရရှိဖို့ ပြင်ဆင်ရမယ့်အချက်များ', intro:'Customer က Messenger မှာ ထပ်မေးစရာနည်းအောင် အောက်ပါအချက်တွေကို Post နဲ့ Product Album မှာ ပြည့်စုံအောင်ထားပါ။', items:d.conversion },
  ] : [
    { title:'Who to target', intro:'Choose one relevant customer group for each post instead of trying to speak to everyone.', items:d.audience },
    { title:'Selling angles', intro:'Focus on the information customers need to make a decision, not unsupported product claims.', items:d.angles },
    { title:'Practical content ideas', intro:'Turn these into Facebook photo posts, carousels, Stories, or short Reels.', items:d.ideas },
    { title:'A simple 3-day content plan', intro:'Move from awareness to useful details, then to a clear ordering step.', items:d.plan },
    { title:'Prepare to convert interest into orders', intro:'Make key information easy to find so customers do not have to ask for every detail.', items:d.conversion },
  ];

  // Add only details the seller actually entered in Products. Never invent specifications.
  if (details.length) {
    sections.splice(2, 0, my
      ? { title:'ဒီ Product ရဲ့ တကယ့်အသေးစိတ်အချက်များ', intro:'Products page မှာ ဖြည့်ထားတဲ့ အချက်အလက်တွေကို Content မှာ အသုံးပြုနိုင်ပါတယ်။ မရှိတဲ့ Feature ကို ထပ်မဖြည့်ပါနဲ့။', items:details.map((item) => `Post ထဲမှာ ဖော်ပြနိုင်သည် — ${item}`) }
      : { title:'Recorded product details', intro:'Use the information entered on the Products page. Do not add specifications that have not been confirmed.', items:details.map((item) => `You can include this in the post: ${item}`) }
    );
  }

  return { title, subtitle: my ? 'Myanmar online shop တွေအတွက် လက်တွေ့အသုံးချနိုင်မယ့် အကြံပြုချက်များ။' : 'Practical recommendations for a small online shop.', sections, note: my ? `ရွေးထားတဲ့ Product: ${name}${price > 0 ? ` · ဈေးနှုန်း ${money(price)}` : ''}${stock > 0 ? ` · စာရင်းထဲရှိ Stock ${stock} ခု` : ''}. ${details.length ? 'Product Details ရှိတာတွေကို Content ထဲမှာ ထည့်သုံးနိုင်ပါတယ်။' : 'Product Detail မပြည့်စုံသေးတာကြောင့် Material၊ Size၊ Colour နဲ့ အခြားအချက်တွေကို အတည်ပြုပြီးမှ ထည့်ရေးပါ။'}` : `Selected product: ${name}${price > 0 ? ` · Listed price ${money(price)}` : ''}${stock > 0 ? ` · Recorded stock ${stock}` : ''}. ${details.length ? 'Use only the product details currently recorded.' : 'Confirm material, size, colour, and other details before publishing.'}` };
}

export default function Marketing() {
  const { data, addRecord, deleteRecord } = useApp();
  const products = data?.products || [];
  const posts = data?.marketingPosts || [];

  const [tab,setTab] = useState('generator');
  const [productId,setProductId] = useState(products[0]?.id ? String(products[0].id) : '');
  const [language,setLanguage] = useState('my');
  const [replyLanguage,setReplyLanguage] = useState('my');
  const [customerMessage,setCustomerMessage] = useState('');
  const [customerReply,setCustomerReply] = useState('');
  const [purpose,setPurpose] = useState('promotion');
  const [length,setLength] = useState('detailed');
  const [typeOverride,setTypeOverride] = useState('auto');
  const [extra,setExtra] = useState('');
  const [hook,setHook] = useState('');
  const [caption,setCaption] = useState('');
  const [cta,setCta] = useState('');
  const [hashtags,setHashtags] = useState('');
  const [generated,setGenerated] = useState(false);
  const [copied,setCopied] = useState('');
  const [version,setVersion] = useState(0);

  const product = useMemo(
    () => products.find((p) => String(p.id) === String(productId)) || products[0] || null,
    [products,productId]
  );

  const detectedType = product ? detectType(product) : 'general';
  const type = typeOverride === 'auto' ? detectedType : typeOverride;
  const details = product ? getDetails(product) : [];

  const fullPost = [hook,caption,cta,hashtags].filter(Boolean).join('\n\n');

  const generate = () => {
    if (!product) return;
    const name = safe(product.name) || 'ဒီပစ္စည်းလေး';
    const hookOptions = hookVariations(type,purpose,language,name);
    setHook(hookOptions[version % hookOptions.length]);
    setCaption(makeCaption(product,type,purpose,language,length,extra));
    setCta(makeCTA(purpose,language));
    setHashtags(makeHashtags(type));
    setVersion((v) => v + 1);
    setGenerated(true);
  };

  const copy = async (text,label) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(''),1600);
    } catch {
      window.prompt('Copy this text:',text);
    }
  };

  const save = () => {
    if (!product || !fullPost.trim()) return;
    addRecord('marketingPosts',{
      id:`post-${Date.now()}`,
      title:`${product.name} - ${purposes.find((x) => x.value === purpose)?.label || 'Marketing Post'}`,
      productId:product.id,
      productName:product.name,
      productType:type,
      language,
      purpose,
      hook,caption,cta,hashtags,
      content:fullPost,
      createdAt:new Date().toISOString(),
    });
    window.alert('Post saved successfully.');
  };

  const sortedPosts = [...posts].sort((a,b) =>
    new Date(b.createdAt || b.createAt || 0) - new Date(a.createdAt || a.createAt || 0)
  );

  return (
    <div className="marketing-page">
      <style>{styles}</style>

      <div className="mk-header">
        <div>
          <h1 className="mk-title">Marketing Studio</h1>
          <p className="mk-subtitle">Create content for your products and communicate with customers.</p>
        </div>
        <span className="mk-chip"><i className="bi bi-stars" /> Business Growth</span>
      </div>

      <div className="mk-tabs">
        <button className={`mk-tab ${tab === 'generator' ? 'active' : ''}`} onClick={() => setTab('generator')}>
          <i className="bi bi-magic" /> Content Generator
        </button>
        <button className={`mk-tab ${tab === 'replies' ? 'active' : ''}`} onClick={() => setTab('replies')}>
          <i className="bi bi-chat-dots" /> Customer Replies
        </button>
        <button className={`mk-tab ${tab === 'strategy' ? 'active' : ''}`} onClick={() => setTab('strategy')}>
          <i className="bi bi-lightbulb" /> Strategy & Ideas
        </button>
        <button className={`mk-tab ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>
          <i className="bi bi-bookmark" /> Saved Posts ({posts.length})
        </button>
      </div>

      {tab === 'generator' && (
        <div className="mk-grid">
          <section className="mk-card">
            <h3 className="mk-section-title">Create Your Content</h3>
            {!products.length ? (
              <div className="mk-empty">
                <div className="mk-empty-icon"><i className="bi bi-box-seam" /></div>
                <strong>No products found</strong>
                <p className="mk-muted">Add a product first in your Products page.</p>
              </div>
            ) : (
              <>
                <div className="mk-field">
                  <label className="mk-label">Select Product</label>
                  <select className="mk-select" value={String(product?.id ?? '')} onChange={(e) => { setProductId(e.target.value); setGenerated(false); }}>
                    {products.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                  </select>
                </div>

                {product && (
                  <div className="mk-product-summary">
                    <div className="mk-product-icon"><i className="bi bi-box-seam" /></div>
                    <div style={{flex:1,minWidth:0}}>
                      <strong>{product.name}</strong>
                      <div className="mk-muted">{product.category || 'Uncategorized'} · {typeLabel(type)}</div>
                      <div style={{color:'#7154a3',fontWeight:700,marginTop:3}}>{priceOf(product) > 0 ? money(priceOf(product)) : 'Price not set'}</div>
                    </div>
                  </div>
                )}

                <div className="mk-field">
                  <label className="mk-label">Product Type</label>
                  <select className="mk-select" value={typeOverride} onChange={(e) => { setTypeOverride(e.target.value); setGenerated(false); }}>
                    {productTypes.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                  </select>
                  <p className="mk-muted" style={{marginTop:5}}>Auto-detect က Product name, category နဲ့ description ကို စစ်ဆေးပေးပါတယ်။</p>
                </div>

                <div className="mk-grid">
                  <div className="mk-field">
                    <label className="mk-label">Language</label>
                    <select className="mk-select" value={language} onChange={(e) => {setLanguage(e.target.value);setGenerated(false);}}>
                      <option value="my">မြန်မာ</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                  <div className="mk-field">
                    <label className="mk-label">Content Length</label>
                    <select className="mk-select" value={length} onChange={(e) => {setLength(e.target.value);setGenerated(false);}}>
                      <option value="short">Short</option>
                      <option value="standard">Standard</option>
                      <option value="detailed">Detailed</option>
                    </select>
                  </div>
                </div>

                <div className="mk-field">
                  <label className="mk-label">Content Purpose</label>
                  <select className="mk-select" value={purpose} onChange={(e) => {setPurpose(e.target.value);setGenerated(false);}}>
                    {purposes.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                  </select>
                </div>

                <div className="mk-field">
                  <label className="mk-label">Extra Product Information (Optional)</label>
                  <textarea className="mk-textarea" value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="ဥပမာ - Material, အရောင်၊ အရွယ်အစား၊ အသုံးပြုပုံ၊ အိတ်အတွင်းပိုင်းအကြောင်း..." />
                </div>

                <div className="mk-hint">
                  <strong>Product information</strong><br />
                  {details.length ? `${details.length} product detail(s) found.` : 'Product description မရှိသေးပါ။ အချက်အလက်ထပ်ထည့်ပေးရင် Content ပိုတိကျလာပါမယ်။'}
                  <br />မရှိတဲ့ Product Features တွေကို အလိုအလျောက် မဖန်တီးပါ။
                </div>

                <button className="mk-btn mk-primary" style={{width:'100%'}} onClick={generate}>
                  <i className="bi bi-magic" /> Generate Post
                </button>
              </>
            )}
          </section>

          <section className="mk-card">
            <div className="mk-result-head">
              <h3 className="mk-section-title" style={{margin:0}}>Post Preview</h3>
              {generated && <span className="mk-chip">Editable</span>}
            </div>

            {!generated ? (
              <div className="mk-empty">
                <div className="mk-empty-icon"><i className="bi bi-pencil-square" /></div>
                <strong>Your post will appear here</strong>
                <p className="mk-muted">Choose a product and generate a post. You can edit every section before publishing.</p>
              </div>
            ) : (
              <div className="mk-result">
                {[
                  ['01 · HOOK',hook,setHook],
                  ['02 · CAPTION',caption,setCaption],
                  ['03 · CALL TO ACTION',cta,setCta],
                  ['04 · HASHTAGS',hashtags,setHashtags],
                ].map(([label,value,setter]) => (
                  <div className="mk-content-part" key={label}>
                    <div className="mk-part-head">
                      <span className="mk-part-title">{label}</span>
                      <button className="mk-icon-btn" onClick={() => copy(value,label)} title="Copy"><i className="bi bi-copy" /></button>
                    </div>
                    <textarea className="mk-textarea" value={value} onChange={(e) => setter(e.target.value)} style={{minHeight:label.includes('CAPTION') ? 240 : 75}} />
                  </div>
                ))}
                <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                  <button className="mk-btn mk-primary" style={{flex:1}} onClick={() => copy(fullPost,'all')}>
                    <i className="bi bi-clipboard" /> {copied === 'all' ? 'Copied!' : 'Copy Full Post'}
                  </button>
                  <button className="mk-btn mk-secondary" style={{flex:1}} onClick={save}>
                    <i className="bi bi-bookmark-plus" /> Save Post
                  </button>
                  <button className="mk-btn mk-outline" onClick={generate} title="Generate again">
                    <i className="bi bi-arrow-repeat" />
                  </button>
                </div>
                {copied && copied !== 'all' && <p className="mk-muted" style={{marginTop:8}}>Copied.</p>}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'strategy' && (
        <section className="mk-card">
          <div className="mk-result-head">
            <div>
              <h3 className="mk-section-title" style={{marginBottom:4}}>Marketing Strategy & Content Ideas</h3>
              <p className="mk-muted">Product အမျိုးအစားနဲ့ ကိုက်ညီတဲ့ ရောင်းချနည်း၊ Content အကြံပြုချက်နဲ့ Posting Plan။</p>
            </div>
            <select className="mk-select" style={{width:140}} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="my">မြန်မာ</option>
              <option value="en">English</option>
            </select>
          </div>
          {!product ? (
            <div className="mk-empty">
              <div className="mk-empty-icon"><i className="bi bi-box-seam" /></div>
              <strong>No products found</strong>
              <p className="mk-muted">Strategy ကို Product နဲ့ ချိတ်ဆက်ဖို့ Products page မှာ Product တစ်ခု အရင်ထည့်ပါ။</p>
            </div>
          ) : (
            <>
              <div className="mk-field" style={{maxWidth:420}}>
                <label className="mk-label">Select Product</label>
                <select className="mk-select" value={String(product.id)} onChange={(e) => { setProductId(e.target.value); setCustomerReply(''); }}>
                  {products.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                </select>
              </div>
              <div className="mk-product-summary">
                <div className="mk-product-icon"><i className="bi bi-lightbulb" /></div>
                <div style={{minWidth:0}}>
                  <strong>{strategyFor(type,product,language).title}</strong>
                  <div className="mk-muted">{typeLabel(type)} · {product.category || 'Uncategorized'}</div>
                </div>
              </div>
              <div className="mk-hint">{strategyFor(type,product,language).note}</div>
              {strategyFor(type,product,language).sections.map((section,index) => (
                <div className="mk-content-part" key={section.title}>
                  <div className="mk-part-head">
                    <span className="mk-part-title">0{index+1} · {section.title}</span>
                  </div>
                  <p className="mk-muted" style={{margin:'0 0 10px'}}>{section.intro}</p>
                  <ol style={{margin:0,paddingLeft:20,color:'#62576e',fontSize:13,lineHeight:1.9}}>
                    {section.items.map((item,i) => <li key={i} style={{paddingLeft:4,marginBottom:5}}>{item}</li>)}
                  </ol>
                </div>
              ))}
              <div className="mk-hint" style={{marginBottom:0}}>
                <strong>Important:</strong> ဒီအကြံပြုချက်တွေက Product category အပေါ် အခြေခံထားတာပါ။ မိမိ Product ရဲ့ တကယ့်ဓာတ်ပုံ၊ အချက်အလက်၊ ဈေးနှုန်း၊ Stock နဲ့ Delivery စည်းကမ်းတွေကို စစ်ဆေးပြီးမှ Post တင်ပါ။ အတည်မပြုရသေးတဲ့ Feature၊ Discount၊ Warranty သို့မဟုတ် ရလဒ်တွေကို မဖော်ပြပါနဲ့။
              </div>
            </>
          )}
        </section>
      )}

      {tab === 'replies' && (
        <section className="mk-card">
          <div className="mk-result-head">
            <div>
              <h3 className="mk-section-title" style={{marginBottom:4}}>Customer Reply Templates</h3>
              <p className="mk-muted">Ready-made replies for common questions. You can copy and edit them before sending.</p>
            </div>
            <select className="mk-select" style={{width:140}} value={replyLanguage} onChange={(e) => { setReplyLanguage(e.target.value); setCustomerReply(''); }}>
              <option value="my">မြန်မာ</option>
              <option value="en">English</option>
            </select>
          </div>
          {products.length > 0 && (
            <div className="mk-field" style={{maxWidth:350}}>
              <label className="mk-label">Select Product</label>
              <select className="mk-select" value={String(product?.id ?? '')} onChange={(e) => setProductId(e.target.value)}>
                {products.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
              </select>
            </div>
          )}
          <div className="mk-reply-assistant">
            <h4 className="mk-section-title" style={{marginBottom:5}}>Reply to a Customer Message</h4>
            <p className="mk-muted" style={{margin:'0 0 13px'}}>Customer ပို့လာတဲ့ Message ကို ထည့်ပါ။ ရွေးထားတဲ့ Product ရဲ့ အတည်ပြုထားတဲ့ အချက်အလက်တွေကို အသုံးပြုပြီး Reply ရေးပေးပါမယ်။</p>
            <div className="mk-field" style={{marginBottom:10}}>
              <label className="mk-label">Customer's Message</label>
              <textarea
                className="mk-textarea"
                rows={3}
                value={customerMessage}
                onChange={(e) => { setCustomerMessage(e.target.value); setCustomerReply(''); }}
                placeholder={replyLanguage === 'my' ? 'ဥပမာ - ဒီအိတ်လေးက ဘယ်လောက်လဲ၊ အရောင်အနက် ရှိသေးလား...' : 'Example: How much is this bag? Is black still available?'}
              />
            </div>
            <button
              className="mk-btn mk-primary"
              type="button"
              disabled={!customerMessage.trim()}
              onClick={() => setCustomerReply(buildCustomerReply(customerMessage,product,replyLanguage))}
            >
              <i className="bi bi-magic" /> Generate Reply
            </button>
            {customerReply && (
              <div className="mk-reply-output">
                <div className="mk-part-head" style={{marginBottom:8}}>
                  <strong className="mk-reply-title" style={{margin:0}}>Suggested Reply</strong>
                  <button className="mk-btn mk-secondary" style={{padding:'7px 10px',fontSize:11}} onClick={() => copy(customerReply,'customer-reply')}>
                    <i className="bi bi-copy" /> {copied === 'customer-reply' ? 'Copied!' : 'Copy Reply'}
                  </button>
                </div>
                {customerReply}
              </div>
            )}
            <p className="mk-muted" style={{margin:'10px 0 0'}}>မှတ်ချက် — ဒီ Reply က Message ထဲက စကားလုံးတွေကို အခြေခံတဲ့ local suggestion ဖြစ်ပါတယ်။ မပို့ခင် Stock၊ Discount နဲ့ Delivery အချက်အလက်တွေကို ကိုယ်တိုင်အတည်ပြုပါ။</p>
          </div>
          <h4 className="mk-section-title" style={{marginTop:20}}>Quick Reply Templates</h4>
          {makeReplies(product ? detectType(product) : 'general',replyLanguage,product).map(([title,text]) => (
            <div className="mk-reply-card" key={title}>
              <div className="mk-part-head">
                <strong className="mk-reply-title">{title}</strong>
                <button className="mk-btn mk-secondary" style={{padding:'7px 10px',fontSize:11}} onClick={() => copy(text,title)}>
                  <i className="bi bi-copy" /> {copied === title ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="mk-reply-text">{text}</div>
            </div>
          ))}
          <div className="mk-hint">Stock, delivery fee နဲ့ ပို့ဆောင်ချိန်တို့ကို အတည်မပြုဘဲ Customer ကို အာမခံမပေးပါနဲ့။</div>
        </section>
      )}

      {tab === 'saved' && (
        <section className="mk-card">
          <div className="mk-result-head">
            <div>
              <h3 className="mk-section-title" style={{marginBottom:4}}>Saved Marketing Posts</h3>
              <p className="mk-muted">Your saved posts are stored with your HerBloom business data.</p>
            </div>
            <span className="mk-chip">{sortedPosts.length} posts</span>
          </div>
          {sortedPosts.length === 0 ? (
            <div className="mk-empty">
              <div className="mk-empty-icon"><i className="bi bi-bookmark" /></div>
              <strong>No saved posts yet</strong>
              <p className="mk-muted">Generate a post and save it to see it here.</p>
            </div>
          ) : sortedPosts.map((post) => {
            const content = safe(post.content) || [post.hook,post.caption,post.cta,post.hashtags].filter(Boolean).join('\n\n');
            return (
              <div className="mk-saved-item" key={post.id}>
                <div className="mk-result-head">
                  <div style={{minWidth:0}}>
                    <div className="mk-saved-title">{post.title || post.productName || 'Marketing Post'}</div>
                    <div className="mk-muted">{post.productName || 'Product'} · {typeLabel(post.productType || 'general')} · {post.language === 'en' ? 'English' : 'မြန်မာ'}</div>
                  </div>
                  <div style={{display:'flex',gap:6}}>
                    <button className="mk-btn mk-secondary" style={{padding:'7px 10px',fontSize:11}} onClick={() => copy(content,`saved-${post.id}`)}>
                      <i className="bi bi-copy" /> {copied === `saved-${post.id}` ? 'Copied!' : 'Copy'}
                    </button>
                    <button className="mk-btn mk-danger" style={{padding:'7px 10px'}} onClick={() => {
                      if (window.confirm('ဒီ Post ကို ဖျက်မှာ သေချာပါသလား။')) deleteRecord('marketingPosts',post.id);
                    }}>
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
                <div className="mk-saved-preview">{content}</div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
