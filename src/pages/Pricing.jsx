
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

const money = (value) =>
  `${new Intl.NumberFormat('en-US').format(Math.round(Number(value) || 0))} Ks`;

const getProductName = (product) =>
  product.name || product.productName || 'အမည်မရှိသော ကုန်ပစ္စည်း';

// Keep the same field priority used by the Products page.
const getProductPrice = (product) =>
  Number(product.sellingPrice ?? product.price ?? product.salePrice ?? 0);

const getProductCost = (product) =>
  Number(product.costPrice ?? product.cost ?? 0);

export default function Pricing() {
  const app = useApp();

  const products = app.products || app.data?.products || [];
  const updateRecord = app.updateRecord;

  const [selectedId, setSelectedId] = useState(
    products[0]?.id ? String(products[0].id) : ''
  );

  const [currentPriceInput, setCurrentPriceInput] = useState(
    products[0] ? String(getProductPrice(products[0])) : '0'
  );

  const [packagingCost, setPackagingCost] = useState('0');
  const [deliveryCost, setDeliveryCost] = useState('0');
  const [targetMargin, setTargetMargin] = useState('30');
  const [feeRate, setFeeRate] = useState('0');

  const [isRecommendedPriceSaved, setIsRecommendedPriceSaved] = useState(false);
  const [notice, setNotice] = useState('');

  const selectedProduct = useMemo(
    () => products.find((product) => String(product.id) === selectedId),
    [products, selectedId]
  );

  // Refresh the editable field whenever the selected product changes.
  useEffect(() => {
    if (selectedProduct) {
      setCurrentPriceInput(String(getProductPrice(selectedProduct)));
    } else {
      setCurrentPriceInput('0');
    }
  }, [
    selectedProduct?.id,
    selectedProduct?.sellingPrice,
    selectedProduct?.price,
    selectedProduct?.salePrice,
  ]);

  const currentPrice = Number(currentPriceInput);

  const productCost = selectedProduct
    ? getProductCost(selectedProduct)
    : 0;

  const extraPackaging = Math.max(0, Number(packagingCost) || 0);
  const extraDelivery = Math.max(0, Number(deliveryCost) || 0);
  const margin = Number(targetMargin);
  const fee = Number(feeRate);

  const totalCost = productCost + extraPackaging + extraDelivery;

  const calculationIsValid = Boolean(
    selectedProduct &&
    Number.isFinite(productCost) &&
    productCost > 0 &&
    Number.isFinite(margin) &&
    Number.isFinite(fee) &&
    margin >= 0 &&
    fee >= 0 &&
    margin + fee < 100
  );

  const calculation = useMemo(() => {
    if (!calculationIsValid) return null;

    const baseCost = totalCost;
    const recommendedPrice = Math.ceil(
      baseCost / (1 - (margin + fee) / 100)
    );
    const platformFee = recommendedPrice * (fee / 100);
    const expectedProfit = recommendedPrice - baseCost - platformFee;
    const actualMargin = recommendedPrice > 0
      ? (expectedProfit / recommendedPrice) * 100
      : 0;

    return {
      productId: selectedProduct.id,
      productName: getProductName(selectedProduct),
      currentPrice: Number.isFinite(currentPrice) && currentPrice >= 0 ? currentPrice : 0,
      productCost,
      packagingCost: extraPackaging,
      deliveryCost: extraDelivery,
      totalCost: baseCost,
      targetMargin: margin,
      feeRate: fee,
      recommendedPrice,
      platformFee,
      expectedProfit,
      actualMargin,
      saved: isRecommendedPriceSaved,
    };
  }, [
    calculationIsValid,
    selectedProduct,
    currentPrice,
    productCost,
    extraPackaging,
    extraDelivery,
    totalCost,
    margin,
    fee,
    isRecommendedPriceSaved,
  ]);

  const handleSave = () => {
    if (!calculation || !selectedProduct) return;

    if (String(calculation.productId) !== String(selectedProduct.id)) {
      setNotice('ဒီတွက်ချက်မှုအတွက် အသုံးပြုထားသော ကုန်ပစ္စည်းကို ရွေးချယ်ပေးပါ။');
      return;
    }

    if (typeof updateRecord !== 'function') {
      setNotice('ကုန်ပစ္စည်းကို ပြင်ဆင်၍မရပါ။ AppContext ကို စစ်ဆေးပေးပါ။');
      return;
    }

    const newPrice = calculation.recommendedPrice;

    updateRecord('products', selectedProduct.id, {
      price: newPrice,
      sellingPrice: newPrice,
      salePrice: newPrice,
    });

    setIsRecommendedPriceSaved(true);
    setCurrentPriceInput(String(newPrice));
    setNotice('အကြံပြုရောင်းဈေးကို ကုန်ပစ္စည်းစာရင်းတွင် အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ။');
  };

  const isCurrentCalculation = Boolean(calculation);

  const formatDifference = (recommended, current) => {
    const difference = recommended - current;

    if (difference > 0) return `+${money(difference)}`;
    if (difference < 0) return `-${money(Math.abs(difference))}`;
    return 'ပြောင်းလဲမှုမရှိပါ';
  };

  return (
    <div className="pricing-page">
      <style>{`
        .pricing-page {
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
          padding: 24px 28px 40px;
          color: #29243a;
          font-family: inherit;
        }

        .pricing-page * { box-sizing: border-box; }

        .pricing-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 24px;
        }

        .pricing-eyebrow {
          color: #8875b7;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 7px;
        }

        .pricing-header h1 {
          font-size: 25px;
          font-weight: 750;
          margin: 0 0 6px;
          letter-spacing: -0.6px;
        }

        .pricing-header p {
          color: #858092;
          font-size: 13px;
          margin: 0;
        }

        .pricing-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.1fr) minmax(300px, .9fr);
          gap: 20px;
          align-items: start;
        }

        .pricing-card {
          background: #fff;
          border: 1px solid #eeeaf4;
          border-radius: 15px;
          padding: 22px;
          box-shadow: 0 3px 14px rgba(48, 35, 78, .035);
          min-width: 0;
        }

        .pricing-card h2 {
          font-size: 15px;
          font-weight: 750;
          margin: 0 0 5px;
        }

        .pricing-subtitle {
          color: #898496;
          font-size: 12px;
          margin: 0 0 21px;
        }

        .pricing-field { margin-bottom: 17px; }

        .pricing-field label {
          display: block;
          color: #514b60;
          font-size: 12px;
          font-weight: 650;
          margin-bottom: 7px;
        }

        .pricing-field input,
        .pricing-field select {
          width: 100%;
          height: 42px;
          border: 1px solid #e8e3ef;
          background: #fff;
          border-radius: 9px;
          padding: 0 12px;
          color: #302a40;
          font-size: 13px;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }

        .pricing-field input:focus,
        .pricing-field select:focus {
          border-color: #a38bcf;
          box-shadow: 0 0 0 3px rgba(163, 139, 207, .12);
        }

        .pricing-field small {
          display: block;
          color: #9892a2;
          font-size: 11px;
          margin-top: 6px;
        }

        .pricing-two-columns {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .pricing-product-cost {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8f6fb;
          border-radius: 10px;
          padding: 12px 14px;
          margin: 3px 0 18px;
          font-size: 12px;
        }

        .pricing-product-cost span { color: #817a90; }
        .pricing-product-cost strong { font-size: 13px; }

        .pricing-button {
          width: 100%;
          min-height: 43px;
          border: 0;
          border-radius: 9px;
          background: #8065ad;
          color: white;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s, transform .2s;
        }

        .pricing-button:hover {
          background: #6f559b;
          transform: translateY(-1px);
        }

        .pricing-button:disabled {
          opacity: .45;
          cursor: not-allowed;
          transform: none;
        }

        .pricing-result {
          background: linear-gradient(145deg, #f5f0fb, #faf8fd);
          border: 1px solid #eee6f7;
          border-radius: 12px;
          padding: 19px;
          margin-bottom: 16px;
        }

        .pricing-result-label {
          color: #76658e;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .pricing-result-price {
          font-size: clamp(25px, 4vw, 32px);
          font-weight: 800;
          color: #59427d;
          letter-spacing: -.8px;
          overflow-wrap: anywhere;
        }

        .pricing-result-note {
          color: #898096;
          font-size: 11px;
          margin-top: 5px;
        }

        .pricing-breakdown {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin: 17px 0;
        }

        .pricing-breakdown-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-size: 12px;
        }

        .pricing-breakdown-row span { color: #817b8e; }
        .pricing-breakdown-row strong {
          color: #393247;
          text-align: right;
        }

        .pricing-breakdown-row.total {
          border-top: 1px solid #eeeaf3;
          padding-top: 13px;
          font-weight: 750;
        }

        .pricing-comparison {
          border: 1px solid #eeeaf3;
          border-radius: 11px;
          overflow: hidden;
          margin: 18px 0;
        }

        .pricing-comparison-title {
          padding: 12px 14px;
          background: #faf9fc;
          font-size: 12px;
          font-weight: 750;
        }

        .pricing-comparison-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          border-top: 1px solid #f0edf4;
          font-size: 12px;
        }

        .pricing-comparison-row span { color: #817b8e; }
        .pricing-comparison-row strong { text-align: right; }

        .pricing-profit {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 13px 14px;
          border-radius: 10px;
          background: #f2f8f3;
          color: #376b48;
          font-size: 12px;
          margin-bottom: 16px;
        }

        .pricing-profit strong { font-size: 14px; }

        .pricing-save {
          background: #4d8061;
        }

        .pricing-save:hover { background: #3e6d50; }

        .pricing-save:disabled {
          background: #9baf9f;
        }

        .pricing-notice {
          margin-top: 13px;
          padding: 11px 13px;
          border-radius: 9px;
          background: #f5f1fa;
          color: #695286;
          font-size: 12px;
          line-height: 1.5;
        }

        .pricing-empty {
          text-align: center;
          padding: 35px 15px;
          color: #91899d;
          font-size: 13px;
        }

        .pricing-empty strong {
          display: block;
          color: #514761;
          font-size: 14px;
          margin-bottom: 7px;
        }

        .pricing-last {
          margin-top: 20px;
          border-top: 1px solid #eeeaf3;
          padding-top: 18px;
        }

        .pricing-last-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .pricing-last-heading h3 {
          font-size: 13px;
          font-weight: 750;
          margin: 0;
        }

        .pricing-last-badge {
          font-size: 10px;
          padding: 5px 8px;
          border-radius: 20px;
          background: #f1edf8;
          color: #765c9c;
          font-weight: 700;
        }

        .pricing-last-info {
          padding: 13px;
          background: #faf9fc;
          border-radius: 10px;
        }

        .pricing-last-info p {
          color: #817b8e;
          font-size: 11px;
          margin: 0 0 5px;
        }

        .pricing-last-info strong {
          display: block;
          font-size: 17px;
          color: #51406f;
          overflow-wrap: anywhere;
        }

        .pricing-last-info small {
          display: block;
          color: #9690a0;
          font-size: 10px;
          margin-top: 7px;
        }

        @media (max-width: 900px) {
          .pricing-layout { grid-template-columns: 1fr; }
        }

        @media (max-width: 600px) {
          .pricing-page { padding: 18px 14px 30px; }
          .pricing-header h1 { font-size: 22px; }
          .pricing-card { padding: 17px; }
          .pricing-two-columns { gap: 10px; }
        }
      `}</style>

      <div className="pricing-header">
        <div>
          <div className="pricing-eyebrow">ငွေကြေးနှင့် လုပ်ငန်းတိုးတက်မှု</div>
          <h1>ကုန်ပစ္စည်းဈေးနှုန်း တွက်ချက်စနစ်</h1>
          <p>အမြတ်ရရှိနိုင်မည့် သင့်တော်သော ရောင်းဈေးကို တွက်ချက်ပါ။</p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="pricing-card pricing-empty">
          <strong>ကုန်ပစ္စည်း မတွေ့ရှိပါ</strong>
          ဈေးနှုန်းတွက်ချက်ရန် ကုန်ပစ္စည်းစာမျက်နှာတွင် ကုန်ပစ္စည်းတစ်ခု အရင်ထည့်ပေးပါ။
        </div>
      ) : (
        <div className="pricing-layout">
          <section className="pricing-card">
            <h2>ဈေးနှုန်း သတ်မှတ်ချက်များ</h2>
            <p className="pricing-subtitle">
              သင့်ကုန်ပစ္စည်း၏ ကုန်ကျစရိတ်နှင့် ရည်မှန်းထားသော အမြတ်ကို သတ်မှတ်ပါ။
            </p>

            <div className="pricing-field">
              <label>ကုန်ပစ္စည်း ရွေးချယ်ပါ</label>
              <select
                value={selectedId}
                onChange={(event) => {
                  setSelectedId(event.target.value);
                  setIsRecommendedPriceSaved(false);
                  setNotice('');
                }}
              >
                {products.map((product) => (
                  <option key={product.id} value={String(product.id)}>
                    {getProductName(product)}
                  </option>
                ))}
              </select>
            </div>

            {selectedProduct && (
              <>
                <div className="pricing-product-cost">
                  <span>ကုန်ပစ္စည်း ထုတ်လုပ်/ဝယ်ယူစရိတ်</span>
                  <strong>{money(productCost)}</strong>
                </div>

                <div className="pricing-field">
                  <label>လက်ရှိ ရောင်းဈေး</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={currentPriceInput}
                    onChange={(event) => {
                      setCurrentPriceInput(event.target.value);
                      setIsRecommendedPriceSaved(false);
                      setNotice('');
                    }}
                    placeholder="လက်ရှိ ရောင်းဈေးကို ထည့်ပါ"
                  />
                  <small>
                    ဤဈေးနှုန်းကို နှိုင်းယှဉ်ရန်အတွက်သာ ပြင်ဆင်နိုင်ပါသည်။ ကုန်ပစ္စည်းစာရင်းတွင် သိမ်းဆည်းလိုပါက အကြံပြုရောင်းဈေးကို သိမ်းဆည်းပါ။
                  </small>
                </div>

                <div className="pricing-two-columns">
                  <div className="pricing-field">
                    <label>ထုပ်ပိုးစရိတ် (Ks)</label>
                    <input
                      type="number"
                      min="0"
                      value={packagingCost}
                      onChange={(event) => {
                        setPackagingCost(event.target.value);
                        setIsRecommendedPriceSaved(false);
                      }}
                    />
                  </div>

                  <div className="pricing-field">
                    <label>ပို့ဆောင်ခ (Ks)</label>
                    <input
                      type="number"
                      min="0"
                      value={deliveryCost}
                      onChange={(event) => {
                        setDeliveryCost(event.target.value);
                        setIsRecommendedPriceSaved(false);
                      }}
                    />
                  </div>
                </div>

                <div className="pricing-two-columns">
                  <div className="pricing-field">
                    <label>ရည်မှန်းအမြတ်နှုန်း (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="99"
                      value={targetMargin}
                      onChange={(event) => {
                        setTargetMargin(event.target.value);
                        setIsRecommendedPriceSaved(false);
                      }}
                    />
                  </div>

                  <div className="pricing-field">
                    <label>ဝန်ဆောင်ခ / ငွေပေးချေမှုခ (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="99"
                      value={feeRate}
                      onChange={(event) => {
                        setFeeRate(event.target.value);
                        setIsRecommendedPriceSaved(false);
                      }}
                    />
                  </div>
                </div>

                <div className="pricing-product-cost">
                  <span>တစ်ခုချင်းစီအတွက် စုစုပေါင်းကုန်ကျစရိတ်</span>
                  <strong>{money(totalCost)}</strong>
                </div>
              </>
            )}

            {notice && <div className="pricing-notice">{notice}</div>}

            <div className="pricing-last">
              <div className="pricing-last-heading">
                <h3>အကြံပြုရောင်းဈေး</h3>
                {calculation && (
                  <span className="pricing-last-badge">
                    {calculation.saved ? 'ကုန်ပစ္စည်းစာရင်းတွင် သိမ်းပြီး' : 'အလိုအလျောက် တွက်ချက်နေသည်'}
                  </span>
                )}
              </div>

              {calculation ? (
                <div className="pricing-last-info">
                  <p>{calculation.productName}</p>
                  <strong>{money(calculation.recommendedPrice)}</strong>
                  <small>ဈေးနှုန်းသတ်မှတ်ချက်များ ပြောင်းလဲတိုင်း အလိုအလျောက် ပြန်လည်တွက်ချက်ပေးပါမည်။</small>
                </div>
              ) : (
                <div className="pricing-last-info">
                  <p>ဈေးနှုန်းအချက်အလက်များ ထည့်သွင်းပေးပါ။</p>
                  <small>အကြံပြုရောင်းဈေးကို အလိုအလျောက် တွက်ချက်ပေးပါမည်။</small>
                </div>
              )}
            </div>
          </section>

          <section className="pricing-card">
            <h2>ဈေးနှုန်းတွက်ချက်မှု ရလဒ်</h2>
            <p className="pricing-subtitle">
              အကြံပြုရောင်းဈေးနှင့် အမြတ်အစွန်း အသေးစိတ်ကို ကြည့်ရှုပါ။
            </p>

            {!isCurrentCalculation ? (
              <div className="pricing-empty">
                <strong>အကြံပြုရောင်းဈေးကို ဤနေရာတွင် ဖော်ပြပေးပါမည်။</strong>
                {!selectedProduct
                  ? 'စတင်ရန် ကုန်ပစ္စည်းတစ်ခု ရွေးချယ်ပါ။'
                  : productCost <= 0
                    ? 'ကျေးဇူးပြု၍ ကုန်ပစ္စည်းစာမျက်နှာတွင် ကုန်ကျစရိတ်ကို အရင်ထည့်ပေးပါ။'
                    : 'အမြတ်နှုန်းနှင့် ဝန်ဆောင်ခ ပေါင်းစုပမာဏသည် ၁၀၀% အောက် ဖြစ်ရပါမည်။'}
              </div>
            ) : (
              <>
                <div className="pricing-result">
                  <div className="pricing-result-label">
                    အကြံပြုရောင်းဈေး
                  </div>
                  <div className="pricing-result-price">
                    {money(calculation.recommendedPrice)}
                  </div>
                  <div className="pricing-result-note">
                    ကုန်ကျစရိတ်၊ ရည်မှန်းအမြတ်နှုန်းနှင့် ဝန်ဆောင်ခတို့အပေါ် မူတည်၍ တွက်ချက်ထားပါသည်။
                  </div>
                </div>

                <div className="pricing-breakdown">
                  <div className="pricing-breakdown-row">
                    <span>ကုန်ပစ္စည်းစရိတ်</span>
                    <strong>{money(calculation.productCost)}</strong>
                  </div>
                  <div className="pricing-breakdown-row">
                    <span>ထုပ်ပိုးစရိတ်</span>
                    <strong>{money(calculation.packagingCost)}</strong>
                  </div>
                  <div className="pricing-breakdown-row">
                    <span>ပို့ဆောင်ခ</span>
                    <strong>{money(calculation.deliveryCost)}</strong>
                  </div>
                  <div className="pricing-breakdown-row total">
                    <span>စုစုပေါင်း ကုန်ကျစရိတ်</span>
                    <strong>{money(calculation.totalCost)}</strong>
                  </div>
                  <div className="pricing-breakdown-row">
                    <span>ဝန်ဆောင်ခ / ငွေပေးချေမှုခ</span>
                    <strong>{money(calculation.platformFee)}</strong>
                  </div>
                  <div className="pricing-breakdown-row">
                    <span>ရည်မှန်းအမြတ်နှုန်း</span>
                    <strong>{calculation.targetMargin}%</strong>
                  </div>
                </div>

                <div className="pricing-profit">
                  <span>တစ်ခုရောင်းလျှင် မျှော်မှန်းအမြတ်</span>
                  <strong>{money(calculation.expectedProfit)}</strong>
                </div>

                <div className="pricing-comparison">
                  <div className="pricing-comparison-title">
                    လက်ရှိရောင်းဈေးနှင့် အကြံပြုရောင်းဈေး နှိုင်းယှဉ်ချက်
                  </div>
                  <div className="pricing-comparison-row">
                    <span>လက်ရှိ ရောင်းဈေး</span>
                    <strong>{money(calculation.currentPrice)}</strong>
                  </div>
                  <div className="pricing-comparison-row">
                    <span>အကြံပြု ရောင်းဈေး</span>
                    <strong>{money(calculation.recommendedPrice)}</strong>
                  </div>
                  <div className="pricing-comparison-row">
                    <span>ဈေးနှုန်း ကွာခြားချက်</span>
                    <strong>
                      {formatDifference(
                        calculation.recommendedPrice,
                        calculation.currentPrice
                      )}
                    </strong>
                  </div>
                  <div className="pricing-comparison-row">
                    <span>အမှန်တကယ် အမြတ်နှုန်း</span>
                    <strong>
                      {calculation.actualMargin.toFixed(1)}%
                    </strong>
                  </div>
                </div>

                <button
                  className="pricing-button pricing-save"
                  onClick={handleSave}
                  disabled={calculation.saved}
                >
                  {calculation.saved
                    ? '✓ ရောင်းဈေးကို ကုန်ပစ္စည်းစာရင်းတွင် သိမ်းပြီးပါပြီ'
                    : 'အကြံပြုရောင်းဈေးကို သိမ်းဆည်းမည်'}
                </button>

                <div className="pricing-notice">
                  {calculation.saved
                    ? 'ဤရောင်းဈေးကို ကုန်ပစ္စည်းစာမျက်နှာတွင် အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ။'
                    : 'ဤရောင်းဈေးကို ကုန်ပစ္စည်းစာရင်းတွင် မပြင်ဆင်ရသေးပါ။ သိမ်းဆည်းရန် ခလုတ်ကို နှိပ်ပါ။'}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
