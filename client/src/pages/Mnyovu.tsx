import {
  ArrowRight,
  Bell,
  Bike,
  Check,
  ChevronDown,
  Clock3,
  ExternalLink,
  Flame,
  MapPin,
  Minus,
  Navigation,
  PackageCheck,
  Phone,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  Utensils,
  WalletCards,
  X,
} from "lucide-react";
import { createContext, useContext, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";

const HERO_IMAGE = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1600&q=85";
const GENERATED_HERO_IMAGE = "/manus-storage/async-images/FjiElzBqXmAyE4Rp0TSrYZ/image-1.webp";

const menu = [
  {
    id: "beef-pot",
    category: "Mains",
    name: "Slow-cooked beef pot",
    description: "Tender beef, gravy, roasted carrot and a generous scoop of pap.",
    price: 95,
    visual: "beef",
    tag: "Sample favourite",
  },
  {
    id: "chicken-tray",
    category: "Mains",
    name: "Smoky chicken tray",
    description: "Charred chicken, spicy relish, pap and crisp seasonal greens.",
    price: 88,
    visual: "chicken",
    tag: "Sample menu",
  },
  {
    id: "veg-bowl",
    category: "Sides",
    name: "Garden chakalaka bowl",
    description: "Slow-simmered beans, chakalaka, corn and fresh herbs.",
    price: 54,
    visual: "veg",
    tag: "Sample menu",
  },
  {
    id: "sweet-cup",
    category: "Sweet things",
    name: "Warm malva cup",
    description: "Sticky baked pudding with a soft vanilla cream finish.",
    price: 42,
    visual: "sweet",
    tag: "Sample treat",
  },
];

const categories = ["All", "Mains", "Sides", "Sweet things"];

type OrderStatus =
  | "NEW"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "ASSIGNED"
  | "COLLECTED"
  | "DELIVERED"
  | "DELIVERY_FAILED"
  | "READY_FOR_COLLECTION"
  | "COMPLETED"
  | "REJECTED";
type PaymentMethod = "cash" | "eft" | "card";
type Fulfilment = "delivery" | "collection";

type BasketLine = {
  productId: string;
  quantity: number;
};

type OrderItemSnapshot = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

type DemoState = {
  basket: BasketLine[];
  order: DemoOrder | null;
  acceptingOrders: boolean;
  availability: Record<string, boolean>;
};

type DemoOrder = {
  reference: string;
  channel?: "website" | "whatsapp";
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  fulfilment: Fulfilment;
  customerName: string;
  customerMobile: string;
  address: string;
  area: string;
  landmark: string;
  notes: string;
  rider: string;
  createdAt: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  rejectionReason?: string;
};

type DemoContextValue = {
  basket: BasketLine[];
  order: DemoOrder | null;
  acceptingOrders: boolean;
  availability: Record<string, boolean>;
  addToBasket: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearBasket: () => void;
  createOrder: (details: Omit<DemoOrder, "reference" | "status" | "paymentStatus" | "rider" | "createdAt" | "items" | "subtotal" | "deliveryFee" | "total">) => void;
  advanceOrder: (next: OrderStatus) => void;
  assignRider: (rider: string) => void;
  toggleAcceptingOrders: () => void;
  toggleAvailability: (productId: string) => void;
  verifyPayment: () => void;
  markCollectionComplete: () => void;
  rejectOrder: (reason: string) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("Demo context is missing");
  return value;
}

function DemoProvider({ children }: { children: React.ReactNode }) {
  const defaultState: DemoState = {
    basket: [{ productId: "beef-pot", quantity: 1 }, { productId: "sweet-cup", quantity: 1 }] as BasketLine[],
    order: null as DemoOrder | null,
    acceptingOrders: true,
    availability: Object.fromEntries(menu.map((item) => [item.id, true])) as Record<string, boolean>,
  };
  const [state, setState] = useState<DemoState>(() => {
    try {
      const saved = localStorage.getItem("mnyovu-demo-state");
      return saved ? { ...defaultState, ...JSON.parse(saved) } : defaultState;
    } catch {
      return defaultState;
    }
  });

  useEffect(() => {
    localStorage.setItem("mnyovu-demo-state", JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== "mnyovu-demo-state" || !event.newValue) return;
      try { setState((current) => ({ ...current, ...JSON.parse(event.newValue!) })); } catch { /* Ignore malformed external storage. */ }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const addToBasket = (productId: string) => {
    if (!state.acceptingOrders || !state.availability[productId]) return;
    setState((current) => {
      const existing = current.basket.find((line) => line.productId === productId);
      return { ...current, basket: existing
        ? current.basket.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current.basket, { productId, quantity: 1 }] };
    });
  };

  const setQuantity = (productId: string, quantity: number) => setState((current) => ({ ...current, basket: quantity <= 0
    ? current.basket.filter((line) => line.productId !== productId)
    : current.basket.map((line) => line.productId === productId ? { ...line, quantity } : line) }));
  const clearBasket = () => setState((current) => ({ ...current, basket: [] }));

  const createOrder = (details: Omit<DemoOrder, "reference" | "status" | "paymentStatus" | "rider" | "createdAt" | "items" | "subtotal" | "deliveryFee" | "total">) => {
    const items = state.basket.map((line) => {
      const product = productById(line.productId);
      return { productId: product.id, name: product.name, quantity: line.quantity, unitPrice: product.price, lineTotal: product.price * line.quantity };
    });
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = details.fulfilment === "delivery" ? 25 : 0;
    const ref = `DEMO-${Math.floor(1000 + Math.random() * 8999)}`;
    setState((current) => ({ ...current, basket: [], order: { ...details, items, subtotal, deliveryFee, total: subtotal + deliveryFee, reference: ref, channel: "website", status: "NEW", paymentStatus: details.paymentMethod === "card" ? "SIMULATED • PAID" : details.paymentMethod === "eft" ? "AWAITING VERIFICATION" : "CASH DUE", rider: "Unassigned", createdAt: new Date().toLocaleString("en-ZA") } }));
  };

  const advanceOrder = (next: OrderStatus) => setState((current) => current.order ? { ...current, order: { ...current.order, status: next } } : current);
  const assignRider = (rider: string) => setState((current) => current.order ? { ...current, order: { ...current.order, rider, status: "ASSIGNED" } } : current);
  const toggleAcceptingOrders = () => setState((current) => ({ ...current, acceptingOrders: !current.acceptingOrders }));
  const toggleAvailability = (productId: string) => setState((current) => ({ ...current, availability: { ...current.availability, [productId]: !current.availability[productId] } }));
  const verifyPayment = () => setState((current) => current.order ? { ...current, order: { ...current.order, paymentStatus: current.order.paymentMethod === "eft" ? "PAID" : "CASH_RECEIVED" } } : current);
  const markCollectionComplete = () => setState((current) => current.order ? { ...current, order: { ...current.order, status: "COMPLETED" } } : current);
  const rejectOrder = (reason: string) => setState((current) => current.order ? { ...current, order: { ...current.order, status: "REJECTED", rejectionReason: reason } } : current);

  return <DemoContext.Provider value={{ ...state, addToBasket, setQuantity, clearBasket, createOrder, advanceOrder, assignRider, toggleAcceptingOrders, toggleAvailability, verifyPayment, markCollectionComplete, rejectOrder }}>{children}</DemoContext.Provider>;
}

function Logo() {
  return (
    <Link href="/" className="logo-lockup" aria-label="Mnyovu Direct home">
      <span className="logo-mark">MD</span>
      <span>
        <strong>Mnyovu</strong>
        <small>DIRECT</small>
      </span>
    </Link>
  );
}

function DemoBadge({ children = "DEMO / SIMULATED" }: { children?: string }) {
  return <span className="demo-badge"><span className="demo-dot" />{children}</span>;
}

function SiteHeader({ active }: { active: "customer" | "kitchen" | "rider" }) {
  return (
    <header className="site-header">
      <Logo />
      <nav className="top-nav" aria-label="Main navigation">
        <Link className={active === "customer" ? "active" : ""} href="/">Order food</Link>
        <a className="whatsapp-nav" href="/whatsapp-demo.html">WhatsApp ordering</a>
        <Link className={active === "kitchen" ? "active" : ""} href="/kitchen">Kitchen view</Link>
        <Link className={active === "rider" ? "active" : ""} href="/rider">Rider view</Link>
      </nav>
      <div className="header-meta"><span className="live-dot" /> Prototype workspace</div>
      <nav className="mobile-role-nav" aria-label="Mobile role switcher"><Link className={active === "customer" ? "active" : ""} href="/">Customer</Link><a href="/whatsapp-demo.html">WhatsApp</a><Link className={active === "kitchen" ? "active" : ""} href="/kitchen">Kitchen</Link><Link className={active === "rider" ? "active" : ""} href="/rider">Rider</Link></nav>
    </header>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="section-label"><span />{children}</div>;
}

function formatPrice(value: number) {
  return `R${value.toFixed(2)}`;
}

function productById(id: string) {
  return menu.find((item) => item.id === id)!;
}

function itemSummary(items: OrderItemSnapshot[]) {
  return items.map((item) => `${item.name} × ${item.quantity}`).join(" · ");
}

function BasketSummary({ onCheckout }: { onCheckout: () => void }) {
  const { basket, setQuantity } = useDemo();
  const subtotal = basket.reduce((sum, line) => sum + productById(line.productId).price * line.quantity, 0);
  const itemCount = basket.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <aside className="basket-card">
      <div className="card-kicker"><span>Your basket</span><span className="count-chip">{itemCount}</span></div>
      {basket.length === 0 ? (
        <div className="empty-basket"><ShoppingBag size={22} /><p>Your basket is waiting for something good.</p></div>
      ) : (
        <div className="basket-lines">
          {basket.map((line) => {
            const product = productById(line.productId);
            return (
              <div className="basket-line" key={line.productId}>
                <div><strong>{product.name}</strong><span>{formatPrice(product.price)} each</span></div>
                <div className="qty-control"><button onClick={() => setQuantity(line.productId, line.quantity - 1)} aria-label={`Remove one ${product.name}`}><Minus size={13} /></button><b>{line.quantity}</b><button onClick={() => setQuantity(line.productId, line.quantity + 1)} aria-label={`Add one ${product.name}`}><Plus size={13} /></button></div>
              </div>
            );
          })}
        </div>
      )}
      <div className="basket-total"><span>Sample subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
      <button className="primary-button full" disabled={!basket.length} onClick={onCheckout}>Continue to checkout <ArrowRight size={16} /></button>
      <p className="micro-note"><ShieldCheck size={13} /> Demo only · no real payment is processed</p>
    </aside>
  );
}

function ProductCard({ product, onAdd }: { product: (typeof menu)[number]; onAdd: () => void }) {
  const { availability, acceptingOrders } = useDemo();
  const available = availability[product.id] && acceptingOrders;
  return (
    <article className={`product-card ${!available ? "unavailable" : ""}`}>
      <div className={`product-art ${product.visual}`}><span>{product.visual === "beef" ? "🍲" : product.visual === "chicken" ? "🍗" : product.visual === "veg" ? "🌽" : "🍮"}</span><em>{product.tag}</em></div>
      <div className="product-copy"><div className="product-topline"><span className="sample-label">SAMPLE</span><strong>{formatPrice(product.price)}</strong></div><h3>{product.name}</h3><p>{product.description}</p><button className="text-button" disabled={!available} onClick={onAdd}>{available ? <>Add to basket <Plus size={15} /></> : "Currently unavailable"}</button></div>
    </article>
  );
}

function CustomerPage() {
  const { addToBasket, acceptingOrders, createOrder, order, availability, basket } = useDemo();
  const [, navigate] = useLocation();
  const [category, setCategory] = useState("All");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [fulfilment, setFulfilment] = useState<Fulfilment>("delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({ name: "", mobile: "", address: "", area: "Johannesburg Central", landmark: "", notes: "" });
  const visibleMenu = category === "All" ? menu : menu.filter((item) => item.category === category);

  const submitOrder = (event: React.FormEvent) => {
    event.preventDefault();
    if (order && !["COMPLETED", "DELIVERED", "REJECTED", "DELIVERY_FAILED"].includes(order.status)) { setFormError("Complete or reset the active sample order before creating another."); return; }
    if (!basket.length || basket.some((line) => !availability[line.productId])) { setFormError("Select available sample menu items before checking out."); return; }
    if (!acceptingOrders) { setFormError("Online orders are paused by the kitchen right now."); return; }
    if (!form.name || !/^0[0-9]{9}$/.test(form.mobile.replace(/\s/g, "")) || (fulfilment === "delivery" && (!form.address || !form.landmark))) {
      setFormError("Add your name, a valid 10-digit mobile number, and the delivery details marked required.");
      return;
    }
    if (fulfilment === "delivery" && form.area === "Outside sample area") {
      setFormError("Delivery is currently limited to Johannesburg Central. Switch to Collection to continue.");
      return;
    }
    createOrder({ customerName: form.name, customerMobile: form.mobile, address: form.address, area: form.area, landmark: form.landmark, notes: form.notes, fulfilment, paymentMethod });
    setCheckoutOpen(false);
    navigate("/status");
  };

  return (
    <div className="app-shell customer-shell">
      <SiteHeader active="customer" />
      <div className="demo-strip"><DemoBadge /> <span>Sales proposal workspace · sample menu and sample prices pending Mnyovu approval</span><Link href="/kitchen">See the full operational story <ArrowRight size={14} /></Link></div>
      <main>
        <section className="hero-section">
          <div className="hero-copy"><SectionLabel>Direct from Jeppestown</SectionLabel><h1>Good food,<br /><em>direct</em> to your table.</h1><p>Mnyovu's own ordering channel — warm food, clear orders, and a kitchen that stays in control.</p><div className="hero-actions"><a className="primary-button" href="#menu">Browse sample menu <ArrowRight size={16} /></a><a className="primary-button whatsapp-cta" href="/whatsapp-demo.html">Order on WhatsApp <ArrowRight size={16} /></a><span className="service-pill"><MapPin size={15} /> Johannesburg Central <span>• sample area</span></span></div></div>
          <div className="hero-photo" style={{ backgroundImage: `url(${HERO_IMAGE}), url(${GENERATED_HERO_IMAGE})` }}><div className="hero-photo-caption"><Flame size={16} /> Made close to home <span>34 Macintyre Street · sample address</span></div></div>
          <div className="hero-note"><span>01</span><p>Direct order channel<br /><b>without the middleman</b></p></div>
        </section>
        <section className="trust-row"><div><Utensils size={18} /><span><b>Fixed menu</b><small>simple, focused ordering</small></span></div><div><Clock3 size={18} /><span><b>Clear handoffs</b><small>kitchen to rider to door</small></span></div><div><ShieldCheck size={18} /><span><b>Safe by design</b><small>simulated checkout for now</small></span></div></section>
        <section className="menu-section" id="menu"><div className="section-heading"><div><SectionLabel>From the sample kitchen</SectionLabel><h2>Pick your comfort.</h2></div><p>Illustrative menu content only.<br /><b>Confirm with Mnyovu before launch.</b></p></div><div className="category-tabs" role="tablist">{categories.map((item) => <button key={item} className={category === item ? "selected" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="menu-layout"><div className="product-grid">{visibleMenu.map((product) => <ProductCard key={product.id} product={product} onAdd={() => addToBasket(product.id)} />)}</div><BasketSummary onCheckout={() => setCheckoutOpen(true)} /></div></section>
        <section className="story-band"><div><SectionLabel>The promise</SectionLabel><h2>Less chasing.<br /><em>More serving.</em></h2></div><p>Customers order directly. The kitchen sees one clear ticket. Two riders get the jobs that are theirs. Mnyovu keeps the relationship — and the view of the day.</p><Link href="/kitchen" className="outline-button">Walk through the ops view <ArrowRight size={16} /></Link></section>
      </main>
      <footer className="site-footer"><Logo /><span>Proposal prototype · no live transactions</span><span>Built for Mnyovu's Kitchen</span></footer>
      {checkoutOpen && <CheckoutPanel fulfilment={fulfilment} setFulfilment={setFulfilment} paymentMethod={paymentMethod} setPaymentMethod={setPaymentMethod} form={form} setForm={setForm} formError={formError} setFormError={setFormError} onClose={() => setCheckoutOpen(false)} onSubmit={submitOrder} acceptingOrders={acceptingOrders} />}
    </div>
  );
}

function CheckoutPanel({ fulfilment, setFulfilment, paymentMethod, setPaymentMethod, form, setForm, formError, setFormError, onClose, onSubmit, acceptingOrders }: { fulfilment: Fulfilment; setFulfilment: (value: Fulfilment) => void; paymentMethod: PaymentMethod; setPaymentMethod: (value: PaymentMethod) => void; form: { name: string; mobile: string; address: string; area: string; landmark: string; notes: string }; setForm: React.Dispatch<React.SetStateAction<typeof form>>; formError: string; setFormError: (value: string) => void; onClose: () => void; onSubmit: (event: React.FormEvent) => void; acceptingOrders: boolean }) {
  const { basket } = useDemo();
  const subtotal = basket.reduce((sum, line) => sum + productById(line.productId).price * line.quantity, 0);
  const demoFee = fulfilment === "delivery" ? 25 : 0;
  return <div className="panel-backdrop" role="presentation"><section className="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title"><div className="panel-header"><div><DemoBadge /><h2 id="checkout-title">Finish your sample order</h2><p>We are rehearsing the handoff — not taking a real payment.</p></div><button className="icon-button" onClick={onClose} aria-label="Close checkout"><X size={19} /></button></div><form onSubmit={onSubmit}><div className="fulfilment-switch"><button type="button" className={fulfilment === "delivery" ? "selected" : ""} onClick={() => setFulfilment("delivery")}><Truck size={17} /> Delivery</button><button type="button" className={fulfilment === "collection" ? "selected" : ""} onClick={() => setFulfilment("collection")}><Store size={17} /> Collection</button></div><div className="form-grid"><label>Name<input value={form.name} onChange={(e) => { setForm((current) => ({ ...current, name: e.target.value })); setFormError(""); }} placeholder="e.g. Thandi M." /></label><label>Mobile number<input value={form.mobile} onChange={(e) => { setForm((current) => ({ ...current, mobile: e.target.value })); setFormError(""); }} placeholder="e.g. 071 555 0198" inputMode="tel" /></label>{fulfilment === "delivery" && <><label className="wide">Street or location description<input value={form.address} onChange={(e) => { setForm((current) => ({ ...current, address: e.target.value })); setFormError(""); }} placeholder="e.g. 12 sample street" /></label><label>Area / suburb<select value={form.area} onChange={(e) => setForm((current) => ({ ...current, area: e.target.value }))}><option>Johannesburg Central</option><option>Outside sample area</option></select></label><label>Landmark<input value={form.landmark} onChange={(e) => { setForm((current) => ({ ...current, landmark: e.target.value })); setFormError(""); }} placeholder="e.g. by the blue gate" /></label><label className="wide">Delivery instructions <span className="optional">optional</span><textarea value={form.notes} onChange={(e) => setForm((current) => ({ ...current, notes: e.target.value }))} placeholder="Anything that helps the rider find you?" /></label></>}</div><div className="payment-block"><div className="mini-heading">Payment method <span>all simulated in this prototype</span></div><div className="payment-options"><label className={paymentMethod === "card" ? "selected" : ""}><input type="radio" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} /><WalletCards size={16} /><span>Card<small>simulated gateway</small></span></label><label className={paymentMethod === "cash" ? "selected" : ""}><input type="radio" checked={paymentMethod === "cash"} onChange={() => setPaymentMethod("cash")} /><ReceiptText size={16} /><span>Cash<small>pay on fulfilment</small></span></label><label className={paymentMethod === "eft" ? "selected" : ""}><input type="radio" checked={paymentMethod === "eft"} onChange={() => setPaymentMethod("eft")} /><ShieldCheck size={16} /><span>EFT<small>staff verifies funds</small></span></label></div></div>{formError && <div className="form-error" role="alert">{formError}{form.area === "Outside sample area" && fulfilment === "delivery" && <button type="button" className="text-button" onClick={() => { setFulfilment("collection"); setFormError(""); }}>Switch to Collection</button>}</div>}<div className="checkout-total"><span><small>Sample subtotal</small>{formatPrice(subtotal)}<small>{fulfilment === "delivery" ? "+ R25.00 sample delivery fee" : "Collection · no delivery fee"}</small></span><strong>{formatPrice(subtotal + demoFee)}</strong></div><button disabled={!acceptingOrders} className="primary-button full" type="submit">{acceptingOrders ? "Send sample order to kitchen" : "Online orders paused"}<ArrowRight size={16} /></button><p className="privacy-note"><ShieldCheck size={13} /> Prototype data stays in this session. Production needs a POPIA notice and retention policy.</p></form></section></div>;
}

const statusMeta: Record<OrderStatus, { label: string; sub: string; index: number }> = {
  NEW: { label: "New", sub: "Kitchen is reviewing", index: 0 },
  ACCEPTED: { label: "Accepted", sub: "Kitchen has the ticket", index: 1 },
  PREPARING: { label: "Preparing", sub: "Good things take a moment", index: 2 },
  READY: { label: "Ready", sub: "Waiting for dispatch", index: 3 },
  ASSIGNED: { label: "With rider", sub: "A rider has been assigned", index: 4 },
  COLLECTED: { label: "On the way", sub: "Collected from the kitchen", index: 5 },
  DELIVERED: { label: "Delivered", sub: "Enjoy your meal", index: 6 },
  DELIVERY_FAILED: { label: "Needs follow-up", sub: "Kitchen has been notified", index: 5 },
  READY_FOR_COLLECTION: { label: "Ready for collection", sub: "Customer can collect", index: 4 },
  COMPLETED: { label: "Completed", sub: "Collection completed", index: 6 },
  REJECTED: { label: "Rejected", sub: "Kitchen declined this order", index: 0 },
};

function OrderTimeline({ status, fulfilment }: { status: OrderStatus; fulfilment: Fulfilment }) {
  const steps: OrderStatus[] = fulfilment === "collection" ? ["NEW", "ACCEPTED", "PREPARING", "READY_FOR_COLLECTION", "COMPLETED"] : ["NEW", "ACCEPTED", "PREPARING", "READY", "ASSIGNED", "DELIVERED"];
  const current = steps.indexOf(status);
  return <div className="timeline">{steps.map((step, index) => <div className={`timeline-step ${index <= current ? "done" : ""} ${step === status ? "current" : ""}`} key={step}><span>{index < current ? <Check size={12} /> : index + 1}</span><div><strong>{statusMeta[step].label}</strong><small>{index === 0 ? "Order submitted" : statusMeta[step].sub}</small></div></div>)}</div>;
}

function StatusPage() {
  const { order } = useDemo();
  const [, navigate] = useLocation();
  if (!order) return <div className="app-shell"><SiteHeader active="customer" /><main className="center-empty"><div className="empty-illustration"><ShoppingBag size={25} /></div><SectionLabel>Nothing to track yet</SectionLabel><h1>Your next good idea<br /><em>starts with a menu.</em></h1><p>Start the sample flow and watch one order travel from customer to kitchen to rider.</p><Link className="primary-button" href="/">Browse sample menu <ArrowRight size={16} /></Link></main></div>;
  const meta = statusMeta[order.status];
  return <div className="app-shell status-shell"><SiteHeader active="customer" /><div className="demo-strip"><DemoBadge /> <span>This is a fictional order timeline for the owner walkthrough.</span><Link href="/kitchen">Open kitchen board <ArrowRight size={14} /></Link></div><main className="status-page"><div className="status-intro"><div><SectionLabel>Order status</SectionLabel><h1>We have your<br /><em>sample order.</em></h1><p>Reference <strong>{order.reference}</strong> · {order.createdAt}</p></div><div className="status-orb"><PackageCheck size={28} /><span>{meta.label}</span></div></div><div className="status-grid"><section className="status-card timeline-card"><div className="card-kicker"><span>Live handoff</span><span className="live-label"><span className="live-dot" /> demo updates</span></div><div className="current-status"><span className="status-icon"><Truck size={20} /></span><div><small>Current status</small><h2>{meta.label}</h2><p>{meta.sub}</p></div></div><OrderTimeline status={order.status} fulfilment={order.fulfilment} /></section><section className="status-card receipt-card"><div className="card-kicker"><span>Your sample ticket</span><DemoBadge children="DEMO" /></div><div className="receipt-lines"><div><span>Order channel</span><strong>{order.channel === "whatsapp" ? "WhatsApp" : "Website"}</strong></div>{order.fulfilment === "delivery" ? <div><span>Delivery to</span><strong>{order.landmark}, {order.area}</strong></div> : <div><span>Collection from</span><strong>34 Macintyre Street</strong></div>}<div><span>Payment</span><strong>{order.paymentMethod.toUpperCase()} · {order.paymentStatus}</strong></div><div><span>Fulfilment</span><strong>{order.fulfilment === "delivery" ? "Delivery · sample fee" : "Collection"}</strong></div></div><div className="receipt-callout"><Sparkles size={17} /><span><b>Keep the story going.</b><small>Switch to the kitchen view to process this same order.</small></span></div><Link className="outline-button full" href="/kitchen">Open kitchen view <ArrowRight size={15} /></Link></section></div><div className="next-step-banner"><div><span>Next in the demo</span><strong>{order.status === "DELIVERED" ? "That is the whole loop — direct, visible, complete." : "Let the kitchen accept this ticket and send it on."}</strong></div><Link href={order.status === "DELIVERED" ? "/" : "/kitchen"} className="primary-button">{order.status === "DELIVERED" ? "Back to customer view" : "Continue the handoff"} <ArrowRight size={16} /></Link></div></main></div>;
}

function StatusPill({ status }: { status: OrderStatus }) {
  const meta = statusMeta[status];
  return <span className={`status-pill status-${status.toLowerCase()}`}><span />{meta.label}</span>;
}

function KitchenPage() {
  const { order, advanceOrder, assignRider, markCollectionComplete, rejectOrder, verifyPayment, acceptingOrders, toggleAcceptingOrders, availability, toggleAvailability } = useDemo();
  const [, navigate] = useLocation();
  const [activeFilter, setActiveFilter] = useState("All orders");
  const [showMenu, setShowMenu] = useState(false);
  const statuses: { key: OrderStatus; label: string }[] = [
    { key: "NEW", label: "New" }, { key: "ACCEPTED", label: "Accepted" }, { key: "PREPARING", label: "Preparing" },
    { key: "READY", label: "Ready" }, { key: "READY_FOR_COLLECTION", label: "Collection" }, { key: "ASSIGNED", label: "With rider" },
  ];
  const total = order ? 1 : 0;
  const demoValue = order?.total ?? 0;
  const nextAction = order?.status === "NEW" ? "Accept order" : order?.status === "ACCEPTED" ? "Start preparing" : order?.status === "PREPARING" ? "Mark ready" : null;
  const isCollection = order?.fulfilment === "collection";
  const paymentNeedsAction = order?.paymentStatus === "AWAITING VERIFICATION" || order?.paymentStatus === "CASH DUE";
  const reject = () => { const reason = window.prompt("Reason for rejecting this demo order", "Kitchen capacity / item unavailable"); if (reason) rejectOrder(reason); };
  return <div className="app-shell ops-shell"><SiteHeader active="kitchen" /><div className="ops-topbar"><div><DemoBadge /><span>Kitchen workspace · Tuesday 23 Nov</span></div><div className="ops-actions"><button className="secondary-button" onClick={() => setShowMenu((open) => !open)}><Utensils size={15} /> Menu availability <ChevronDown size={14} /></button><button className="secondary-button"><Bell size={15} /> Alerts <span className="alert-count">2</span></button></div></div><main className="ops-main"><div className="ops-heading"><div><SectionLabel>Kitchen control</SectionLabel><h1>Good food, <em>in motion.</em></h1><p>One clear ticket from first click to final handoff.</p></div><button className={`accepting-toggle ${acceptingOrders ? "" : "paused"}`} onClick={toggleAcceptingOrders}><span className="live-dot" /> Accepting sample orders <b>{acceptingOrders ? "ON" : "PAUSED"}</b></button></div>{showMenu && <div className="availability-panel"><div><b>Sample menu availability</b><span>All products are illustrative until approved.</span></div>{menu.map((item) => <label key={item.id}><span>{item.name}</span><input type="checkbox" checked={availability[item.id]} onChange={() => toggleAvailability(item.id)} /></label>)}</div>}<div className="stat-grid"><div className="stat-card"><span>Today's sample orders</span><strong>{String(total).padStart(2, "0")}</strong><small><span className="positive">+1</span> from this demo flow</small></div><div className="stat-card"><span>Sample order value</span><strong>R{demoValue.toFixed(2)}</strong><small>calculated from ticket items</small></div><div className="stat-card"><span>Avg. handoff time</span><strong>18m</strong><small>placeholder · needs pilot data</small></div><div className="stat-card accent"><span>Payment split</span><strong>{order?.paymentMethod === "card" ? "Card" : order?.paymentMethod || "—"}</strong><small>{order?.paymentStatus || "no active ticket"}</small></div></div><div className="board-toolbar"><div className="filter-tabs">{["All orders", "Delivery", "Collection"].map((filter) => <button className={activeFilter === filter ? "selected" : ""} key={filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div><span><span className="live-dot" /> Board updates are simulated</span></div><div className="order-board">{statuses.map((column) => <div className="order-column" key={column.key}><div className="column-heading"><span>{column.label}</span><b>{order?.status === column.key ? "01" : "00"}</b></div>{order?.status === column.key && <article className={`order-ticket ${column.key === "NEW" ? "unread" : ""}`}><div className="ticket-top"><span className="ticket-ref">{order.reference} · {order.channel === "whatsapp" ? "WhatsApp" : "Website"}</span><StatusPill status={order.status} /></div><h3>{order.customerName || "Sample customer"}</h3><p>{order.fulfilment === "delivery" ? `Delivery · ${order.landmark || "Johannesburg Central"}` : "Collection · kitchen"}</p><div className="ticket-items">{itemSummary(order.items)}</div><div className="ticket-bottom"><strong>R{order.total.toFixed(2)} <small>sample</small></strong><button className="icon-button" onClick={() => navigate("/status")} aria-label="View order details"><ArrowRight size={16} /></button></div></article>}{!order || order.status !== column.key ? <div className="column-empty">{column.key === "NEW" && !order ? <><div className="empty-ticket"><ReceiptText size={18} /></div><span>The next order<br />will land here.</span></> : <span>No sample orders</span>}</div> : null}</div>)}</div><section className="order-detail-section"><div className="detail-heading"><div><SectionLabel>Order detail</SectionLabel><h2>{order ? `${order.reference} · ${order.customerName || "Sample customer"}` : "No active sample ticket"}</h2></div>{order && <StatusPill status={order.status} />}</div>{order ? <div className="detail-grid"><div className="detail-panel"><div className="detail-row"><span>Order channel</span><strong>{order.channel === "whatsapp" ? "WhatsApp" : "Website"}</strong></div><div className="detail-row"><span>Items</span><strong>{order.items.map((item) => <span key={item.productId}>{item.name} × {item.quantity}<br /></span>)}</strong></div><div className="detail-row"><span>Ticket total</span><strong>R{order.total.toFixed(2)} <small>sample · {order.fulfilment === "delivery" ? `R${order.deliveryFee.toFixed(2)} fee` : "no delivery fee"}</small></strong></div><div className="detail-row"><span>Customer</span><strong>{order.customerName}<br />{order.customerMobile}</strong></div><div className="detail-row"><span>{order.fulfilment === "delivery" ? "Deliver to" : "Collect from"}</span><strong>{order.fulfilment === "delivery" ? `${order.address || "Sample address"}, ${order.landmark || "sample landmark"}` : "34 Macintyre Street, Jeppestown"}</strong></div><div className="detail-row"><span>Payment</span><strong>{order.paymentMethod.toUpperCase()} · {order.paymentStatus}</strong></div></div><div className="action-panel"><div className="mini-heading">Next action <span>server-validated in production</span></div>{nextAction && <><button className="primary-button full" onClick={() => advanceOrder(nextAction === "Accept order" ? "ACCEPTED" : nextAction === "Start preparing" ? "PREPARING" : "READY")}>{nextAction} <ArrowRight size={16} /></button>{order.status === "NEW" && <button className="reject-button full" onClick={reject}>Reject order <X size={15} /></button>}</>}{order.status === "READY" && isCollection && <button className="primary-button full" onClick={() => advanceOrder("READY_FOR_COLLECTION")}>Mark ready for collection <Store size={15} /></button>}{order.status === "READY" && !isCollection && <div className="assign-box"><span>Assign a rider</span><button onClick={() => assignRider("Rider 1")}>Rider 1 <Bike size={15} /></button><button onClick={() => assignRider("Rider 2")}>Rider 2 <Bike size={15} /></button></div>}{order.status === "READY_FOR_COLLECTION" && <button className="primary-button full" onClick={markCollectionComplete}>Mark collected / completed <Check size={15} /></button>}{order.status === "ASSIGNED" && <div className="assigned-success"><Check size={16} /> Assigned to {order.rider}<Link href="/rider">Open rider view <ArrowRight size={14} /></Link></div>}{order.status === "DELIVERED" && <div className="assigned-success"><Check size={16} /> Delivered by {order.rider}<Link href="/status">View customer status <ArrowRight size={14} /></Link></div>}{order.status === "COMPLETED" && <div className="assigned-success"><Check size={16} /> Collection completed<Link href="/status">View customer status <ArrowRight size={14} /></Link></div>}{order.status === "REJECTED" && <div className="failure-callout"><X size={15} /><span><b>Order rejected</b><small>{order.rejectionReason || "Reason recorded in audit trail."}</small></span></div>}{paymentNeedsAction && <button className="verify-button full" onClick={verifyPayment}>{order.paymentMethod === "eft" ? "Confirm Cleared EFT" : "Mark Cash Received"} <ShieldCheck size={15} /></button>}<p className="micro-note"><ShieldCheck size={13} /> Every state change is timestamped and audited in the production design.</p></div></div> : <div className="empty-detail"><PackageCheck size={24} /><p>Start the customer demo to create a sample ticket here.</p><Link href="/" className="outline-button">Open customer view <ArrowRight size={15} /></Link></div>}</section></main></div>;
}

function RiderPage() {
  const { order, advanceOrder } = useDemo();
  const [, navigate] = useLocation();
  const [failed, setFailed] = useState(false);
  const [selectedRider, setSelectedRider] = useState("Rider 1");
  const assignedToSelected = order?.rider === selectedRider;
  const active = Boolean(order && assignedToSelected && ["ASSIGNED", "COLLECTED", "DELIVERY_FAILED", "DELIVERED"].includes(order.status));
  const markFailed = () => { const reason = window.prompt("Reason for failed delivery (demo)", "Customer unavailable"); if (reason) { setFailed(true); advanceOrder("DELIVERY_FAILED"); } };
  return <div className="app-shell rider-shell"><SiteHeader active="rider" /><div className="rider-topbar"><div><DemoBadge /><span>Rider workspace · assigned jobs only</span></div><div className="rider-identity"><div className="rider-switcher" role="group" aria-label="Simulated rider account"><button className={selectedRider === "Rider 1" ? "selected" : ""} onClick={() => setSelectedRider("Rider 1")}>Rider 1</button><button className={selectedRider === "Rider 2" ? "selected" : ""} onClick={() => setSelectedRider("Rider 2")}>Rider 2</button></div><span className="avatar">{selectedRider === "Rider 1" ? "R1" : "R2"}</span><span><b>{selectedRider}</b><small>On shift · sample account</small></span></div></div><main className="rider-main"><div className="rider-heading"><div><SectionLabel>Delivery run</SectionLabel><h1>Your next stop,<br /><em>clearly handed over.</em></h1><p>Only jobs assigned to {selectedRider} appear here.</p></div><div className="route-badge"><Navigation size={17} /><span>{active ? "1 active job" : "0 active jobs"}<small>demo queue</small></span></div></div>{!active ? <div className="rider-empty"><div className="empty-illustration"><Bike size={26} /></div><h2>No job assigned to {selectedRider}.</h2><p>Switch accounts or assign the sample order to this rider from the kitchen board.</p><Link href="/kitchen" className="primary-button">Open kitchen board <ArrowRight size={16} /></Link></div> : <div className="job-layout"><section className="job-card"><div className="job-card-top"><div><span className="ticket-ref">{order!.reference}</span><StatusPill status={order!.status} /></div><span className="job-priority">SAMPLE JOB</span></div><div className="job-address"><span className="address-icon"><MapPin size={21} /></span><div><small>Deliver to</small><h2>{order!.landmark || "Blue gate"}</h2><p>{order!.address || "12 Sample Street"}, {order!.area}</p></div></div><div className="job-actions"><a className="primary-button" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order!.address || "34 Macintyre Street, Jeppestown, Johannesburg")}`} target="_blank" rel="noreferrer"><Navigation size={16} /> Open directions <ExternalLink size={14} /></a><a className="outline-button" href={`tel:${order!.customerMobile}`}><Phone size={16} /> Call customer</a></div><div className="job-notes"><span>Customer note</span><p>{order!.notes || "No special instructions — sample order!."}</p></div><div className="job-footer"><div><small>Payment</small><strong>{order!.paymentMethod.toUpperCase()} · {order!.paymentStatus}</strong></div><div><small>Items</small><strong>{order!.items.length} sample lines</strong></div></div></section><aside className="rider-action-card"><div className="card-kicker"><span>Fulfilment actions</span><DemoBadge children="SIMULATED" /></div><div className="rider-step"><span className={order!.status === "ASSIGNED" || order!.status === "COLLECTED" || order!.status === "DELIVERED" ? "done" : ""}>{order!.status !== "ASSIGNED" ? <Check size={13} /> : 1}</span><div><b>Collect from kitchen</b><small>Confirm the ticket is in hand.</small></div>{order!.status === "ASSIGNED" && <button className="small-action" onClick={() => advanceOrder("COLLECTED")}>Mark collected</button>}</div><div className="rider-step"><span className={order!.status === "DELIVERED" ? "done" : ""}>{order!.status === "DELIVERED" ? <Check size={13} /> : 2}</span><div><b>Complete delivery</b><small>Close the loop with the customer.</small></div>{order!.status === "COLLECTED" && <button className="small-action" onClick={() => advanceOrder("DELIVERED")}>Mark delivered</button>}</div>{order!.status === "DELIVERY_FAILED" || failed ? <div className="failure-callout"><X size={15} /><span><b>Kitchen notified</b><small>Failure reason is visible to staff.</small></span></div> : <button className="failure-link" onClick={markFailed}>Report failed delivery</button>}<p className="micro-note"><ShieldCheck size={13} /> In production, only the assigned rider can update this job.</p></aside></div>}<div className="rider-bottom"><button className="text-button" onClick={() => navigate("/kitchen")}><ArrowRight size={15} className="flip-icon" /> Back to kitchen</button><span>Location sharing is not part of this first release.</span></div></main></div>;
}

export function MnyovuApp() {
  return <DemoProvider><AppRoutes /></DemoProvider>;
}

function AppRoutes() {
  return <SwitchRoutes />;
}

function SwitchRoutes() {
  const [location] = useLocation();
  if (location === "/kitchen") return <KitchenPage />;
  if (location === "/rider") return <RiderPage />;
  if (location === "/status") return <StatusPage />;
  return <CustomerPage />;
}
