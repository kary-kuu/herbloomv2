
// import { useMemo, useState } from 'react';
// import { useApp } from '../context/AppContext';

// const getStock = (product) =>
//   Number(product.stock ?? product.stockQuantity ?? 0);

// const getThreshold = (product) =>
//   Number(product.lowStockThreshold ?? product.lowStockAlert ?? 5);

// const money = (value) =>
//   new Intl.NumberFormat('en-US').format(Number(value) || 0) + ' Ks';

// export default function Inventory() {
//   const { data, updateRecord } = useApp();

//   const products = data?.products ?? [];

//   const [filter, setFilter] = useState('all');
//   const [search, setSearch] = useState('');
//   const [editingProduct, setEditingProduct] = useState(null);
//   const [newStock, setNewStock] = useState('');
//   const [adjustmentNote, setAdjustmentNote] = useState('');

//   const totalUnits = products.reduce(
//     (sum, product) => sum + getStock(product),
//     0
//   );

//   const totalStockValue = products.reduce(
//     (sum, product) =>
//       sum + Number(product.costPrice ?? product.cost ?? 0) * getStock(product),
//     0
//   );

//   const lowStockProducts = products.filter(
//     (product) => getStock(product) > 0 && getStock(product) <= getThreshold(product)
//   );

//   const outOfStockProducts = products.filter(
//     (product) => getStock(product) === 0
//   );

//   const filteredProducts = useMemo(() => {
//     return products.filter((product) => {
//       const stock = getStock(product);
//       const threshold = getThreshold(product);

//       const matchesSearch = (product.name ?? '')
//         .toLowerCase()
//         .includes(search.trim().toLowerCase());

//       let matchesFilter = true;

//       if (filter === 'low') {
//         matchesFilter = stock > 0 && stock <= threshold;
//       }

//       if (filter === 'out') {
//         matchesFilter = stock === 0;
//       }

//       if (filter === 'available') {
//         matchesFilter = stock > threshold;
//       }

//       return matchesSearch && matchesFilter;
//     });
//   }, [products, filter, search]);

//   function openAdjustment(product) {
//     setEditingProduct(product);
//     setNewStock(String(getStock(product)));
//     setAdjustmentNote('');
//   }

//   function closeAdjustment() {
//     setEditingProduct(null);
//     setNewStock('');
//     setAdjustmentNote('');
//   }

//   function saveAdjustment(event) {
//     event.preventDefault();

//     if (!editingProduct || newStock === '') return;

//     const quantity = Number(newStock);

//     if (!Number.isInteger(quantity) || quantity < 0) return;

//     updateRecord('products', editingProduct.id, {
//       stock: quantity,
//       stockQuantity: quantity,
//       lastStockAdjustment: {
//         previousQuantity: getStock(editingProduct),
//         newQuantity: quantity,
//         difference: quantity - getStock(editingProduct),
//         note: adjustmentNote.trim(),
//         adjustedAt: new Date().toISOString(),
//       },
//     });

//     closeAdjustment();
//   }

//   return (
//     <div className="hb-inventory">
//       <style>{`
//         .hb-inventory {
//           --hi-primary:#8064a8;
//           --hi-text:#302b3b;
//           --hi-muted:#898294;
//           --hi-border:#eee9f4;
//           padding:28px 30px;
//           color:var(--hi-text);
//           font-size:14px;
//         }
//         .hb-inventory * { box-sizing:border-box; }
//         .hb-inventory button, .hb-inventory input, .hb-inventory select { font:inherit; }
//         .hi-header { margin-bottom:22px; }
//         .hi-title { font-size:25px; font-weight:750; letter-spacing:-.5px; margin:0 0 5px; }
//         .hi-subtitle { color:var(--hi-muted); font-size:13px; margin:0; }
//         .hi-stats {
//           display:grid; grid-template-columns:repeat(4,minmax(0,1fr));
//           gap:13px; margin-bottom:20px;
//         }
//         .hi-card {
//           background:white; border:1px solid var(--hi-border);
//           border-radius:12px; padding:17px 18px;
//         }
//         .hi-card-top { display:flex; justify-content:space-between; align-items:center; gap:8px; }
//         .hi-card-label { color:var(--hi-muted); font-size:12px; font-weight:550; }
//         .hi-card-icon {
//           width:32px; height:32px; border-radius:9px;
//           display:grid; place-items:center; background:#f3eef9;
//           color:var(--hi-primary); font-size:15px;
//         }
//         .hi-card-value { font-size:22px; font-weight:750; margin-top:11px; letter-spacing:-.4px; }
//         .hi-card-note { font-size:11px; color:var(--hi-muted); margin-top:3px; }
//         .hi-alert {
//           display:flex; align-items:flex-start; gap:12px;
//           background:#fff8ef; border:1px solid #f2e3d0;
//           border-radius:11px; padding:14px 16px; margin-bottom:17px;
//         }
//         .hi-alert-icon {
//           width:31px; height:31px; flex-shrink:0;
//           display:grid; place-items:center; background:#ffedda;
//           color:#b47734; border-radius:8px;
//         }
//         .hi-alert-title { font-size:13px; font-weight:700; margin-bottom:4px; color:#74552e; }
//         .hi-alert-text { color:#947a5d; font-size:12px; line-height:1.6; }
//         .hi-toolbar {
//           display:flex; gap:10px; align-items:center;
//           flex-wrap:wrap; margin-bottom:13px;
//         }
//         .hi-search-wrap { position:relative; flex:1; min-width:200px; }
//         .hi-search-wrap i {
//           position:absolute; left:13px; top:50%; transform:translateY(-50%);
//           color:#9a93a5;
//         }
//         .hi-search, .hi-filter {
//           height:40px; border:1px solid #e8e2ef; border-radius:9px;
//           background:white; color:#51495f; padding:0 12px; outline:none;
//         }
//         .hi-search { width:100%; padding-left:36px; }
//         .hi-filter { min-width:155px; }
//         .hi-search:focus, .hi-filter:focus, .hi-stock-input:focus {
//           border-color:#a58bc5; box-shadow:0 0 0 3px #8064a81a; outline:none;
//         }
//         .hi-count { color:var(--hi-muted); font-size:12px; margin-left:auto; }
//         .hi-table-wrap {
//           background:white; border:1px solid var(--hi-border);
//           border-radius:12px; overflow-x:auto;
//         }
//         .hi-table { width:100%; min-width:680px; border-collapse:collapse; }
//         .hi-table th {
//           text-align:left; color:#898294; background:#faf9fc;
//           font-size:11px; font-weight:700; padding:13px 15px;
//           white-space:nowrap;
//         }
//         .hi-table td {
//           padding:14px 15px; border-top:1px solid #f1eef4;
//           font-size:13px; vertical-align:middle;
//         }
//         .hi-table tbody tr:hover { background:#fdfcff; }
//         .hi-name { font-weight:650; font-size:13px; }
//         .hi-category { color:#9992a2; font-size:11px; margin-top:4px; }
//         .hi-quantity { font-weight:700; }
//         .hi-pill {
//           display:inline-flex; align-items:center; border-radius:20px;
//           padding:5px 9px; background:#edf7f0; color:#398052;
//           font-size:11px; font-weight:650; white-space:nowrap;
//         }
//         .hi-pill.low { background:#fff5e9; color:#b47734; }
//         .hi-pill.out { background:#fff0f1; color:#b64c5a; }
//         .hi-adjust-btn {
//           border:1px solid #e8e2ef; background:white; color:#67577d;
//           padding:8px 11px; border-radius:8px; font-size:12px;
//           font-weight:600; cursor:pointer; white-space:nowrap;
//         }
//         .hi-adjust-btn:hover { background:#f7f3fb; }
//         .hi-empty { padding:42px 16px; text-align:center; color:var(--hi-muted); }
//         .hi-empty i { display:block; font-size:24px; margin-bottom:9px; }
//         .hi-modal-backdrop {
//           position:fixed; inset:0; z-index:1100;
//           background:#211b2b80; display:flex; align-items:center;
//           justify-content:center; padding:18px;
//         }
//         .hi-modal {
//           width:100%; max-width:450px; background:white;
//           border-radius:15px; padding:24px;
//           box-shadow:0 20px 70px #211b2b30;
//         }
//         .hi-modal-head {
//           display:flex; align-items:flex-start; justify-content:space-between;
//           gap:10px; margin-bottom:20px;
//         }
//         .hi-modal-title { font-size:19px; font-weight:750; margin:0 0 4px; }
//         .hi-modal-desc { color:var(--hi-muted); font-size:12px; margin:0; }
//         .hi-close {
//           border:0; background:#f5f2f8; width:30px; height:30px;
//           border-radius:8px; color:#776c84; cursor:pointer;
//         }
//         .hi-current-stock {
//           display:flex; justify-content:space-between; align-items:center;
//           background:#f8f6fa; border-radius:9px; padding:12px 14px;
//           margin-bottom:17px;
//         }
//         .hi-current-stock span { color:var(--hi-muted); font-size:12px; }
//         .hi-current-stock strong { font-size:15px; }
//         .hi-field { display:flex; flex-direction:column; gap:7px; margin-bottom:14px; }
//         .hi-field label { font-size:12px; font-weight:650; color:#554d61; }
//         .hi-stock-input {
//           width:100%; height:42px; border:1px solid #e8e2ef;
//           border-radius:8px; padding:0 12px; font-size:15px;
//           color:#393344; outline:none;
//         }
//         .hi-modal-actions {
//           display:flex; justify-content:flex-end; gap:9px;
//           margin-top:20px; padding-top:16px; border-top:1px solid #f0edf3;
//         }
//         .hi-cancel {
//           border:1px solid #e8e2ef; background:white;
//           padding:10px 15px; border-radius:8px; cursor:pointer; color:#62596f;
//         }
//         .hi-save {
//           border:0; background:var(--hi-primary); color:white;
//           padding:10px 16px; border-radius:8px; cursor:pointer; font-weight:650;
//         }
//         .hi-save:hover { background:#6e5297; }
//         @media(max-width:900px) {
//           .hi-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
//         }
//         @media(max-width:600px) {
//           .hb-inventory { padding:20px 14px; }
//           .hi-title { font-size:21px; }
//           .hi-stats { gap:9px; }
//           .hi-card { padding:13px; }
//           .hi-card-value { font-size:19px; }
//           .hi-toolbar { align-items:stretch; }
//           .hi-search-wrap { flex-basis:100%; }
//           .hi-filter { flex:1; min-width:0; }
//           .hi-count { width:100%; margin:0; }
//           .hi-modal { padding:19px; }
//         }
//       `}</style>

//       <div className="hi-header">
//         <h1 className="hi-title">လက်ကျန်ပစ္စည်း စီမံခန့်ခွဲမှု</h1>
//         <p className="hi-subtitle">လက်ရှိ Stock၊ လက်ကျန်နည်းနေသော ပစ္စည်းနှင့် ပြန်လည်ဖြည့်တင်းရန် လိုအပ်ချက်များကို စစ်ဆေးပါ။</p>
//       </div>

//       <div className="hi-stats">
//         <div className="hi-card">
//           <div className="hi-card-top">
//             <span className="hi-card-label">ကုန်ပစ္စည်းအမျိုးအစား</span>
//             <span className="hi-card-icon"><i className="bi bi-box-seam" /></span>
//           </div>
//           <div className="hi-card-value">{products.length}</div>
//           <div className="hi-card-note">Products စုစုပေါင်း</div>
//         </div>

//         <div className="hi-card">
//           <div className="hi-card-top">
//             <span className="hi-card-label">လက်ကျန်အရေအတွက်</span>
//             <span className="hi-card-icon"><i className="bi bi-boxes" /></span>
//           </div>
//           <div className="hi-card-value">{totalUnits}</div>
//           <div className="hi-card-note">Units in stock</div>
//         </div>

//         <div className="hi-card">
//           <div className="hi-card-top">
//             <span className="hi-card-label">လက်ကျန်တန်ဖိုး</span>
//             <span className="hi-card-icon"><i className="bi bi-wallet2" /></span>
//           </div>
//           <div className="hi-card-value">{money(totalStockValue)}</div>
//           <div className="hi-card-note">ဝယ်ဈေးအရ တွက်ချက်ထားသည်</div>
//         </div>

//         <div className="hi-card">
//           <div className="hi-card-top">
//             <span className="hi-card-label">လက်ကျန်မရှိတော့</span>
//             <span className="hi-card-icon"><i className="bi bi-exclamation-circle" /></span>
//           </div>
//           <div className="hi-card-value">{outOfStockProducts.length}</div>
//           <div className="hi-card-note">Out of stock products</div>
//         </div>
//       </div>

//       {lowStockProducts.length > 0 && (
//         <div className="hi-alert">
//           <span className="hi-alert-icon"><i className="bi bi-exclamation-triangle-fill" /></span>
//           <div>
//             <div className="hi-alert-title">
//               လက်ကျန်နည်းနေသော ပစ္စည်း {lowStockProducts.length} မျိုး ရှိနေသည်။
//             </div>
//             <div className="hi-alert-text">
//               {lowStockProducts.map((product) => product.name).join('၊ ')}
//               {' '} — ပြန်လည်ဖြည့်တင်းရန် စစ်ဆေးပါ။
//             </div>
//           </div>
//         </div>
//       )}

//       <div className="hi-toolbar">
//         <div className="hi-search-wrap">
//           <i className="bi bi-search" />
//           <input
//             className="hi-search"
//             placeholder="ကုန်ပစ္စည်းအမည်ဖြင့် ရှာရန်..."
//             value={search}
//             onChange={(event) => setSearch(event.target.value)}
//           />
//         </div>

//         <select className="hi-filter" value={filter} onChange={(event) => setFilter(event.target.value)}>
//           <option value="all">Stock အားလုံး</option>
//           <option value="available">လက်ကျန်လုံလောက်</option>
//           <option value="low">လက်ကျန်နည်း</option>
//           <option value="out">လက်ကျန်မရှိ</option>
//         </select>

//         <span className="hi-count">{filteredProducts.length} products</span>
//       </div>

//       <div className="hi-table-wrap">
//         <table className="hi-table">
//           <thead>
//             <tr>
//               <th>ကုန်ပစ္စည်း</th>
//               <th>လက်ရှိလက်ကျန်</th>
//               <th>သတိပေးအဆင့်</th>
//               <th>အခြေအနေ</th>
//               <th>လုပ်ဆောင်ချက်</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredProducts.map((product) => {
//               const stock = getStock(product);
//               const threshold = getThreshold(product);
//               const isOut = stock === 0;
//               const isLow = stock > 0 && stock <= threshold;

//               return (
//                 <tr key={product.id}>
//                   <td>
//                     <div className="hi-name">{product.name}</div>
//                     <div className="hi-category">{product.category || 'အမျိုးအစားမသတ်မှတ်ရသေး'}</div>
//                   </td>
//                   <td className="hi-quantity">{stock} ခု</td>
//                   <td>{threshold} ခု</td>
//                   <td>
//                     <span className={`hi-pill ${isOut ? 'out' : isLow ? 'low' : ''}`}>
//                       {isOut ? 'လက်ကျန်မရှိ' : isLow ? 'လက်ကျန်နည်း' : 'လုံလောက်'}
//                     </span>
//                   </td>
//                   <td>
//                     <button className="hi-adjust-btn" onClick={() => openAdjustment(product)}>
//                       <i className="bi bi-pencil-square me-1" /> လက်ကျန်ပြင်ရန်
//                     </button>
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>

//         {filteredProducts.length === 0 && (
//           <div className="hi-empty">
//             <i className="bi bi-search" />
//             ဒီအမျိုးအစားထဲမှာ ကုန်ပစ္စည်း မရှိပါ။
//           </div>
//         )}
//       </div>

//       {editingProduct && (
//         <div className="hi-modal-backdrop" onMouseDown={(event) => {
//           if (event.target === event.currentTarget) closeAdjustment();
//         }}>
//           <div className="hi-modal">
//             <div className="hi-modal-head">
//               <div>
//                 <h2 className="hi-modal-title">လက်ကျန်အရေအတွက် ပြင်ရန်</h2>
//                 <p className="hi-modal-desc">{editingProduct.name}</p>
//               </div>
//               <button className="hi-close" type="button" onClick={closeAdjustment}>
//                 <i className="bi bi-x-lg" />
//               </button>
//             </div>

//             <div className="hi-current-stock">
//               <span>လက်ရှိလက်ကျန်</span>
//               <strong>{getStock(editingProduct)} ခု</strong>
//             </div>

//             <form onSubmit={saveAdjustment}>
//               <div className="hi-field">
//                 <label htmlFor="new-stock">ပြင်ဆင်ပြီးနောက် လက်ကျန်အရေအတွက်</label>
//                 <input
//                   id="new-stock"
//                   className="hi-stock-input"
//                   type="number"
//                   min="0"
//                   step="1"
//                   value={newStock}
//                   onChange={(event) => setNewStock(event.target.value)}
//                   required
//                   autoFocus
//                 />
//               </div>

//               <div className="hi-field">
//                 <label htmlFor="stock-note">မှတ်ချက် (မဖြည့်လည်းရသည်)</label>
//                 <input
//                   id="stock-note"
//                   className="hi-stock-input"
//                   type="text"
//                   value={adjustmentNote}
//                   onChange={(event) => setAdjustmentNote(event.target.value)}
//                   placeholder="ဥပမာ - ပစ္စည်းအသစ်ဝင်လာသည်"
//                 />
//               </div>

//               <div className="hi-modal-actions">
//                 <button type="button" className="hi-cancel" onClick={closeAdjustment}>မလုပ်တော့ပါ</button>
//                 <button type="submit" className="hi-save">
//                   <i className="bi bi-check2 me-1" /> သိမ်းဆည်းရန်
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
