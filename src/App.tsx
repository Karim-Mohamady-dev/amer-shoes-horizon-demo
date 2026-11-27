import { useEffect, useMemo, useState } from 'react'
import {
  MagnifyingGlass, ShoppingBag, X, Plus, Minus, Trash, Check, Truck,
  ArrowCounterClockwise, Money, WhatsappLogo, Phone, Envelope, MapPin,
  CaretLeft, Package, ShieldCheck, CreditCard, Bank,
} from '@phosphor-icons/react'
import {
  PRODUCTS, COLLECTIONS, GOVERNORATES, CONTACT, formatEGP,
  cartItemPrice, cartItemCompareAt, cartItemLabel,
  type Product, type CartItem, type CollectionId,
} from './data'

type View =
  | { name: 'home' }
  | { name: 'shop'; collection?: CollectionId }
  | { name: 'product'; id: string }
  | { name: 'checkout' }
  | { name: 'success'; orderNo: string }
  | { name: 'about' }
  | { name: 'contact' }

const CART_KEY = 'amer-shoes-cart'

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch { return [] }
}

function itemKey(i: CartItem): string {
  return [i.productId, i.size ?? '', i.color ?? '', i.offer ?? ''].join('|')
}

/* ---------- shared bits ---------- */

function Price({ price, compareAt, big }: { price: number; compareAt?: number; big?: boolean }) {
  return (
    <span className="flex items-baseline gap-2 flex-wrap">
      <span className={`price-num font-bold ${big ? 'text-2xl' : 'text-lg'}`}>{formatEGP(price)}</span>
      {compareAt && compareAt > price && (
        <span className={`price-num text-neutral-400 line-through ${big ? 'text-lg' : 'text-sm'}`}>{formatEGP(compareAt)}</span>
      )}
      {compareAt && compareAt > price && (
        <span className="text-xs font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
          وفّر {formatEGP(compareAt - price)}
        </span>
      )}
    </span>
  )
}

function ProductPhoto({ p, className, imgClass }: { p: Product; className?: string; imgClass?: string }) {
  if (p.images.length > 0) {
    return (
      <div className={`overflow-hidden bg-neutral-100 ${className ?? ''}`}>
        <img src={p.images[0]} alt={p.name} loading="lazy" className={`w-full h-full object-cover ${imgClass ?? ''}`} />
      </div>
    )
  }
  return (
    <div className={`relative flex flex-col items-center justify-center bg-[#e8ded2] text-[#6b5d4f] ${className ?? ''}`}>
      <span className="text-6xl font-black leading-none opacity-40">{p.name.charAt(0)}</span>
      <span className="mt-3 text-sm font-bold px-3 text-center leading-relaxed">{p.name}</span>
      <span className="mt-2 text-[11px] font-semibold bg-white/80 text-[#6b5d4f] px-2.5 py-1 rounded-full">
        صورة تجريبية — تُستبدل بصورة المنتج الحقيقية
      </span>
    </div>
  )
}

function ProductCard({ p, onOpen, onQuickAdd }: { p: Product; onOpen: (id: string) => void; onQuickAdd: (p: Product) => void }) {
  return (
    <article className="group flex flex-col">
      <button onClick={() => onOpen(p.id)} className="text-right block" aria-label={p.name}>
        <div className="relative">
          <ProductPhoto p={p} className="aspect-[4/5] w-full transition-transform duration-300 group-hover:scale-[1.02]" />
          {p.badge && (
            <span className="absolute top-3 right-3 bg-black text-white text-xs font-bold px-2.5 py-1 rounded-full">{p.badge}</span>
          )}
          {p.compareAt > p.price && (
            <span className="absolute top-3 left-3 bg-red-700 text-white text-xs font-bold px-2.5 py-1 rounded-full">
              خصم {Math.round((1 - p.price / p.compareAt) * 100)}%
            </span>
          )}
        </div>
      </button>
      <div className="pt-3 flex flex-col gap-1.5 grow">
        <button onClick={() => onOpen(p.id)} className="text-right font-bold text-base leading-snug hover:underline underline-offset-4">
          {p.name}
        </button>
        <span className="text-xs text-neutral-500">{p.collection === 'shoes' ? 'أحذية طبية هاند ميد' : 'شنط حريمي'}</span>
        <Price price={p.price} compareAt={p.compareAt} />
        <button
          onClick={() => onQuickAdd(p)}
          className="mt-2 w-full bg-black text-white text-sm font-bold py-2.5 rounded-full hover:bg-neutral-800 transition-colors"
        >
          {p.sizes ? 'اختر المقاس' : 'أضف إلى السلة'}
        </button>
      </div>
    </article>
  )
}

/* ---------- main app ---------- */

export default function App() {
  const [view, setView] = useState<View>({ name: 'home' })
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [shopFilter, setShopFilter] = useState<'all' | CollectionId>('all')

  useEffect(() => { localStorage.setItem(CART_KEY, JSON.stringify(cart)) }, [cart])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [view])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart])
  const cartSubtotal = useMemo(
    () => cart.reduce((s, i) => { const p = PRODUCTS.find(x => x.id === i.productId); return p ? s + cartItemPrice(p, i) * i.qty : s }, 0),
    [cart],
  )

  function go(v: View) { setView(v); setSearchOpen(false) }
  function openProduct(id: string) { go({ name: 'product', id }) }

  function addToCart(item: CartItem) {
    setCart(prev => {
      const k = itemKey(item)
      const idx = prev.findIndex(x => itemKey(x) === k)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + item.qty }
        return next
      }
      return [...prev, item]
    })
    const p = PRODUCTS.find(x => x.id === item.productId)
    setToast(`تمت الإضافة إلى السلة — ${p?.name ?? ''}`)
  }

  function quickAdd(p: Product) {
    if (p.sizes) { openProduct(p.id); return }
    addToCart({ productId: p.id, qty: 1 })
    setCartOpen(true)
  }

  function setQty(key: string, qty: number) {
    setCart(prev => qty <= 0 ? prev.filter(x => itemKey(x) !== key) : prev.map(x => itemKey(x) === key ? { ...x, qty } : x))
  }
  function removeItem(key: string) { setCart(prev => prev.filter(x => itemKey(x) !== key)) }

  const searchResults = useMemo(() => {
    const q = query.trim()
    if (!q) return []
    return PRODUCTS.filter(p => p.name.includes(q))
  }, [query])

  const shopProducts = shopFilter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.collection === shopFilter)

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      {/* demo ribbon */}
      <div className="bg-black text-white text-center text-xs sm:text-sm font-bold py-2 px-4">
        عرض تجريبي — معاينة لمتجر Amer Shoes على ثيم Horizon (شوبيفاي) • غير منشور ولا تُقبل طلبات حقيقية
      </div>

      {/* announcement bar */}
      <div className="bg-neutral-100 text-center text-sm font-semibold py-2 px-4">
        شحن مجاني لجميع المحافظات لفترة محدودة!
      </div>

      {/* header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => go({ name: 'home' })} className="text-2xl font-black tracking-tight shrink-0">
            Amer <span className="font-light">Shoes</span>
          </button>
          <nav className="hidden md:flex items-center gap-7 text-sm font-bold">
            <button onClick={() => go({ name: 'home' })} className="hover:underline underline-offset-4">الرئيسية</button>
            <button onClick={() => { setShopFilter('all'); go({ name: 'shop' }) }} className="hover:underline underline-offset-4">المتجر</button>
            <button onClick={() => { setShopFilter('shoes'); go({ name: 'shop', collection: 'shoes' }) }} className="hover:underline underline-offset-4">الأحذية الطبية</button>
            <button onClick={() => { setShopFilter('bags'); go({ name: 'shop', collection: 'bags' }) }} className="hover:underline underline-offset-4">الشنط</button>
            <button onClick={() => go({ name: 'about' })} className="hover:underline underline-offset-4">من نحن</button>
            <button onClick={() => go({ name: 'contact' })} className="hover:underline underline-offset-4">اتصل بنا</button>
          </nav>
          <div className="flex items-center gap-1">
            <button onClick={() => setSearchOpen(true)} aria-label="بحث" className="p-2.5 rounded-full hover:bg-neutral-100">
              <MagnifyingGlass size={22} />
            </button>
            <button onClick={() => setCartOpen(true)} aria-label="سلة التسوق" className="relative p-2.5 rounded-full hover:bg-neutral-100">
              <ShoppingBag size={22} />
              {cartCount > 0 && (
                <span className="absolute top-0.5 left-0.5 bg-black text-white text-[11px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => go({ name: 'home' })}
              className="md:hidden p-2.5 rounded-full hover:bg-neutral-100 text-sm font-bold"
            >
              القائمة
            </button>
          </div>
        </div>
        {/* mobile nav */}
        <nav className="md:hidden border-t border-neutral-100 flex overflow-x-auto gap-5 px-4 py-2.5 text-sm font-bold whitespace-nowrap">
          <button onClick={() => go({ name: 'home' })}>الرئيسية</button>
          <button onClick={() => { setShopFilter('all'); go({ name: 'shop' }) }}>المتجر</button>
          <button onClick={() => { setShopFilter('shoes'); go({ name: 'shop', collection: 'shoes' }) }}>الأحذية الطبية</button>
          <button onClick={() => { setShopFilter('bags'); go({ name: 'shop', collection: 'bags' }) }}>الشنط</button>
          <button onClick={() => go({ name: 'about' })}>من نحن</button>
          <button onClick={() => go({ name: 'contact' })}>اتصل بنا</button>
        </nav>
      </header>

      <main className="grow">
        {view.name === 'home' && (
          <HomeView
            onOpen={openProduct} onQuickAdd={quickAdd}
            onShop={(c) => { setShopFilter(c ?? 'all'); go({ name: 'shop', collection: c }) }}
          />
        )}
        {view.name === 'shop' && (
          <ShopView
            filter={shopFilter} onFilter={setShopFilter}
            onOpen={openProduct} onQuickAdd={quickAdd}
          />
        )}
        {view.name === 'product' && (
          <ProductView
            id={view.id} onBack={() => go({ name: 'shop' })}
            onAdd={(item) => { addToCart(item); setCartOpen(true) }}
            onOpen={openProduct}
          />
        )}
        {view.name === 'checkout' && (
          <CheckoutView
            cart={cart} subtotal={cartSubtotal}
            onDone={(no) => { setCart([]); go({ name: 'success', orderNo: no }) }}
            onBack={() => setCartOpen(true)}
          />
        )}
        {view.name === 'success' && <SuccessView orderNo={view.orderNo} onHome={() => go({ name: 'home' })} />}
        {view.name === 'about' && <AboutView />}
        {view.name === 'contact' && <ContactView />}
      </main>

      {/* features strip */}
      {view.name !== 'checkout' && view.name !== 'success' && (
        <section className="border-t border-neutral-200 bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <Truck size={30} weight="light" />
              <p className="font-bold">شحن مجاني</p>
              <p className="text-sm text-neutral-500">شحن مجاني لجميع المحافظات لفترة محدودة</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <ArrowCounterClockwise size={30} weight="light" />
              <p className="font-bold">إرجاع سهل</p>
              <p className="text-sm text-neutral-500">يمكنك إرجاع المنتج خلال 14 يوماً بحالته الأصلية</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Money size={30} weight="light" />
              <p className="font-bold">الدفع عند الاستلام</p>
              <p className="text-sm text-neutral-500">ادفع كاش للمندوب عند وصول طلبك</p>
            </div>
          </div>
        </section>
      )}

      {/* footer */}
      <footer className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-10">
          <div>
            <p className="text-2xl font-black">Amer <span className="font-light">Shoes</span></p>
            <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
              أحذية طبية هاند ميد وشنط حريمي جلد طبيعي — راحة ودعم طوال اليوم، بخامات عالية الجودة وتصميم عصري.
            </p>
          </div>
          <div>
            <p className="font-bold mb-3">روابط سريعة</p>
            <ul className="space-y-2 text-sm text-neutral-300">
              <li><button onClick={() => go({ name: 'home' })} className="hover:text-white">الرئيسية</button></li>
              <li><button onClick={() => { setShopFilter('shoes'); go({ name: 'shop', collection: 'shoes' }) }} className="hover:text-white">أحذية طبية هاند ميد</button></li>
              <li><button onClick={() => { setShopFilter('bags'); go({ name: 'shop', collection: 'bags' }) }} className="hover:text-white">شنط حريمي</button></li>
              <li><button onClick={() => go({ name: 'about' })} className="hover:text-white">من نحن</button></li>
              <li><button onClick={() => go({ name: 'contact' })} className="hover:text-white">اتصل بنا</button></li>
            </ul>
          </div>
          <div>
            <p className="font-bold mb-3">تواصل معنا</p>
            <ul className="space-y-3 text-sm text-neutral-300">
              <li className="flex items-center gap-2"><Phone size={18} /><span dir="ltr">{CONTACT.phoneDisplay}</span></li>
              <li className="flex items-center gap-2"><Envelope size={18} /><span dir="ltr">{CONTACT.email}</span></li>
              <li className="flex items-center gap-2"><MapPin size={18} />{CONTACT.address}</li>
              <li className="flex items-center gap-2">
                <WhatsappLogo size={18} className="text-green-400" />
                <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="hover:text-white">واتساب: <span dir="ltr">01027710044</span></a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-neutral-800 py-4 text-center text-xs text-neutral-500 px-4">
          © 2026 Amer Shoes — عرض تجريبي غير منشور (ثيم Horizon — شوبيفاي) • الأسعار بالجنيه المصري وتشمل الخصم المعروض
        </div>
      </footer>

      {/* floating WhatsApp */}
      <a
        href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="تواصل واتساب"
        className="fixed bottom-5 left-5 z-40 w-14 h-14 rounded-full bg-[#25d366] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
      >
        <WhatsappLogo size={30} weight="fill" />
      </a>

      {/* toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-black text-white text-sm font-bold px-5 py-3 rounded-full shadow-xl fade-in">
          {toast}
        </div>
      )}

      {/* search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 fade-in" onClick={() => setSearchOpen(false)}>
          <div className="bg-white max-w-2xl mx-auto mt-24 mx-4 sm:mx-auto rounded-2xl shadow-2xl overflow-hidden pop-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-5 py-4 border-b">
              <MagnifyingGlass size={22} />
              <input
                autoFocus value={query} onChange={e => setQuery(e.target.value)}
                placeholder="ابحث عن حذاء أو شنطة…"
                className="grow outline-none text-lg"
              />
              <button onClick={() => setSearchOpen(false)} aria-label="إغلاق"><X size={22} /></button>
            </div>
            <div className="max-h-96 overflow-y-auto p-3">
              {query.trim() === '' && <p className="text-sm text-neutral-500 p-3">جرّب: تركي، طبي، سوري، كروس، توتي…</p>}
              {query.trim() !== '' && searchResults.length === 0 && (
                <p className="text-sm text-neutral-500 p-3">لا توجد نتائج مطابقة لـ «{query}»</p>
              )}
              {searchResults.map(p => (
                <button key={p.id} onClick={() => openProduct(p.id)} className="w-full flex items-center gap-4 p-2 rounded-xl hover:bg-neutral-100 text-right">
                  <ProductPhoto p={p} className="w-14 h-14 rounded-lg shrink-0" />
                  <span className="grow font-bold">{p.name}</span>
                  <span className="price-num font-bold text-sm">{formatEGP(p.price)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50 fade-in" onClick={() => setCartOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-full max-w-md bg-white shadow-2xl flex flex-col drawer-in">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <h2 className="text-lg font-black">سلة التسوق ({cartCount})</h2>
              <button onClick={() => setCartOpen(false)} aria-label="إغلاق"><X size={24} /></button>
            </div>
            <div className="grow overflow-y-auto px-5 py-4 space-y-4">
              {cart.length === 0 && (
                <div className="text-center py-16">
                  <ShoppingBag size={48} className="mx-auto text-neutral-300" weight="light" />
                  <p className="mt-4 font-bold">سلتك فارغة</p>
                  <p className="text-sm text-neutral-500 mt-1">تصفّح المتجر وأضف ما يعجبك</p>
                  <button
                    onClick={() => { setCartOpen(false); setShopFilter('all'); go({ name: 'shop' }) }}
                    className="mt-5 bg-black text-white text-sm font-bold px-6 py-3 rounded-full"
                  >
                    متابعة التسوق
                  </button>
                </div>
              )}
              {cart.map(item => {
                const p = PRODUCTS.find(x => x.id === item.productId)
                if (!p) return null
                const key = itemKey(item)
                return (
                  <div key={key} className="flex gap-3 border-b border-neutral-100 pb-4">
                    <ProductPhoto p={p} className="w-20 h-24 rounded-lg shrink-0" />
                    <div className="grow min-w-0">
                      <p className="font-bold text-sm leading-snug">{p.name}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">{cartItemLabel(p, item)}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="flex items-center border rounded-full overflow-hidden">
                          <button onClick={() => setQty(key, item.qty + 1)} aria-label="زيادة" className="px-2.5 py-1 hover:bg-neutral-100"><Plus size={14} /></button>
                          <span className="px-2 text-sm font-bold price-num">{item.qty}</span>
                          <button onClick={() => setQty(key, item.qty - 1)} aria-label="تقليل" className="px-2.5 py-1 hover:bg-neutral-100"><Minus size={14} /></button>
                        </span>
                        <span className="price-num font-bold text-sm">{formatEGP(cartItemPrice(p, item) * item.qty)}</span>
                      </div>
                    </div>
                    <button onClick={() => removeItem(key)} aria-label="حذف" className="self-start text-neutral-400 hover:text-red-600"><Trash size={18} /></button>
                  </div>
                )
              })}
            </div>
            {cart.length > 0 && (
              <div className="border-t p-5 space-y-3">
                <div className="flex justify-between text-sm"><span>المجموع الفرعي</span><span className="price-num font-bold">{formatEGP(cartSubtotal)}</span></div>
                <div className="flex justify-between text-sm"><span>الشحن</span><span className="font-bold text-green-700">مجاني</span></div>
                <div className="flex justify-between font-black text-lg border-t pt-3">
                  <span>الإجمالي</span><span className="price-num">{formatEGP(cartSubtotal)}</span>
                </div>
                <p className="text-xs text-neutral-500">الدفع عند الاستلام — ادفع كاش للمندوب عند وصول طلبك.</p>
                <button
                  onClick={() => { setCartOpen(false); go({ name: 'checkout' }) }}
                  className="w-full bg-black text-white font-bold py-3.5 rounded-full hover:bg-neutral-800"
                >
                  إتمام الطلب
                </button>
                <button onClick={() => setCartOpen(false)} className="w-full text-sm font-bold py-2 text-neutral-600 hover:text-black">
                  متابعة التسوق
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}

/* ---------- home ---------- */

function HomeView({ onOpen, onQuickAdd, onShop }: {
  onOpen: (id: string) => void
  onQuickAdd: (p: Product) => void
  onShop: (c?: CollectionId) => void
}) {
  const best = PRODUCTS.filter(p => p.badge).concat(PRODUCTS.filter(p => !p.badge)).slice(0, 8)
  const hero = PRODUCTS.find(p => p.id === 'turkish')!
  return (
    <>
      {/* hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-sm font-bold tracking-wide text-neutral-500">تشكيلة جديدة — خصومات لفترة محدودة</p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-black leading-[1.2]">
            راحة طبية…<br />بخياطة هاند ميد
          </h1>
          <p className="mt-4 text-lg text-neutral-600 leading-relaxed">
            اختر من مجموعتنا المتنوعة من الأحذية الطبية المصممة لتمنحك الراحة والدعم طوال اليوم،
            بخامات عالية الجودة وتصميم عصري يناسب كل الأذواق.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => onShop('shoes')} className="bg-black text-white font-bold px-7 py-3.5 rounded-full hover:bg-neutral-800">
              تسوّق الأحذية
            </button>
            <button onClick={() => onShop('bags')} className="border-2 border-black font-bold px-7 py-3 rounded-full hover:bg-black hover:text-white transition-colors">
              تسوّق الشنط
            </button>
          </div>
          <div className="mt-8 flex gap-6 text-sm">
            <span className="flex items-center gap-1.5"><ShieldCheck size={18} /> جلد طبيعي</span>
            <span className="flex items-center gap-1.5"><Package size={18} /> خياطة هاند ميد</span>
            <span className="flex items-center gap-1.5"><Money size={18} /> الدفع عند الاستلام</span>
          </div>
        </div>
        <button onClick={() => onOpen(hero.id)} className="block text-right">
          <ProductPhoto p={hero} className="aspect-[4/3] w-full rounded-2xl" />
          <span className="mt-3 flex items-center justify-between">
            <span className="font-bold">{hero.name}</span>
            <span className="price-num font-bold">{formatEGP(hero.price)} <span className="text-neutral-400 line-through font-normal text-sm">{formatEGP(hero.compareAt)}</span></span>
          </span>
        </button>
      </section>

      {/* best sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black">الأكثر مبيعاً</h2>
            <p className="text-neutral-500 mt-1">منتجاتنا الأكثر طلباً — راحة تدوم طوال اليوم</p>
          </div>
          <button onClick={() => onShop()} className="text-sm font-bold underline underline-offset-4 shrink-0">عرض الكل</button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
          {best.map(p => <ProductCard key={p.id} p={p} onOpen={onOpen} onQuickAdd={onQuickAdd} />)}
        </div>
      </section>

      {/* collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-2xl sm:text-3xl font-black mb-6">تسوّق حسب الفئة</h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {COLLECTIONS.map(c => {
            const cover = PRODUCTS.find(p => p.collection === c.id && p.images.length > 0)!
            const count = PRODUCTS.filter(p => p.collection === c.id).length
            return (
              <button key={c.id} onClick={() => onShop(c.id)} className="relative text-right rounded-2xl overflow-hidden group">
                <ProductPhoto p={cover} className="aspect-[16/10] w-full group-hover:scale-[1.03] transition-transform duration-500" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute bottom-0 right-0 p-5 text-white">
                  <span className="block text-xl sm:text-2xl font-black">{c.name}</span>
                  <span className="block text-sm text-neutral-200 mt-1">{c.tagline} • {count} منتجات</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold bg-white text-black px-4 py-2 rounded-full">
                    تسوّق الآن <CaretLeft size={16} />
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </>
  )
}

/* ---------- shop ---------- */

function ShopView({ filter, onFilter, onOpen, onQuickAdd }: {
  filter: 'all' | CollectionId
  onFilter: (f: 'all' | CollectionId) => void
  onOpen: (id: string) => void
  onQuickAdd: (p: Product) => void
}) {
  const list = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.collection === filter)
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-black">المتجر</h1>
      <p className="text-neutral-500 mt-1">كل المنتجات — {PRODUCTS.length} منتجات • الأسعار بالجنيه المصري</p>
      <div className="mt-6 flex gap-2 flex-wrap">
        {([
          ['all', 'الكل'],
          ['shoes', 'أحذية طبية هاند ميد'],
          ['bags', 'شنط حريمي'],
        ] as const).map(([v, label]) => (
          <button
            key={v}
            onClick={() => onFilter(v)}
            className={`px-5 py-2.5 rounded-full text-sm font-bold border ${filter === v ? 'bg-black text-white border-black' : 'border-neutral-300 hover:border-black'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
        {list.map(p => <ProductCard key={p.id} p={p} onOpen={onOpen} onQuickAdd={onQuickAdd} />)}
      </div>
    </section>
  )
}

/* ---------- product ---------- */

function ProductView({ id, onBack, onAdd, onOpen }: {
  id: string
  onBack: () => void
  onAdd: (item: CartItem) => void
  onOpen: (id: string) => void
}) {
  const p = PRODUCTS.find(x => x.id === id)!
  const [imgIdx, setImgIdx] = useState(0)
  const [size, setSize] = useState<string | undefined>(undefined)
  const [color, setColor] = useState<string | undefined>(undefined)
  const [offer, setOffer] = useState<'one' | 'two'>('one')
  const [qty, setQty] = useState(1)
  const [err, setErr] = useState('')

  const unitPrice = offer === 'two' && p.offerTwoPiece ? p.offerTwoPiece.price : p.price
  const unitCompare = offer === 'two' && p.offerTwoPiece ? p.offerTwoPiece.compareAt : p.compareAt
  const related = PRODUCTS.filter(x => x.id !== p.id && x.collection === p.collection).slice(0, 4)

  function handleAdd() {
    if (p.sizes && !size) { setErr('من فضلك اختر المقاس أولاً'); return }
    if (p.colors && !color) { setErr('من فضلك اختر اللون أولاً'); return }
    setErr('')
    onAdd({ productId: p.id, size, color, offer: p.offerTwoPiece ? offer : undefined, qty })
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <button onClick={onBack} className="text-sm font-bold text-neutral-500 hover:text-black mb-6 flex items-center gap-1">
        <CaretLeft size={16} className="rotate-180" /> العودة إلى المتجر
      </button>
      <div className="grid md:grid-cols-2 gap-10">
        {/* gallery */}
        <div>
          <ProductPhoto p={{ ...p, images: p.images.length ? [p.images[imgIdx]] : [] }} className="aspect-square w-full rounded-2xl" />
          {p.images.length > 1 && (
            <div className="flex gap-3 mt-3">
              {p.images.map((src, i) => (
                <button key={src} onClick={() => setImgIdx(i)} className={`w-20 h-20 rounded-xl overflow-hidden border-2 ${i === imgIdx ? 'border-black' : 'border-transparent'}`}>
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {!p.realPhoto && (
            <p className="mt-3 text-xs text-neutral-500 bg-neutral-50 border border-dashed rounded-xl p-3">
              ملحوظة: هذا المنتج بلا صورة في المتجر الحالي — الصورة المعروضة مربع تجريبي يُستبدل بصورة المنتج الحقيقية قبل النشر.
            </p>
          )}
        </div>

        {/* details */}
        <div>
          <p className="text-sm font-bold text-neutral-500">{p.collection === 'shoes' ? 'أحذية طبية هاند ميد' : 'شنط حريمي'}</p>
          <h1 className="text-3xl font-black mt-1">{p.name}</h1>
          <div className="mt-3"><Price price={unitPrice} compareAt={unitCompare} big /></div>
          <p className="mt-1 text-sm text-green-700 font-bold">متوفر — الشحن مجاني</p>
          <p className="mt-5 text-neutral-600 leading-relaxed">{p.description}</p>

          {p.offerTwoPiece && (
            <div className="mt-7">
              <p className="font-bold mb-2">اختر العرض</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setOffer('one')}
                  className={`border-2 rounded-xl p-3 text-right ${offer === 'one' ? 'border-black bg-neutral-50' : 'border-neutral-200'}`}
                >
                  <span className="block font-bold">قطعة واحدة</span>
                  <span className="price-num text-sm">{formatEGP(p.price)} <span className="text-neutral-400 line-through">{formatEGP(p.compareAt)}</span></span>
                </button>
                <button
                  onClick={() => setOffer('two')}
                  className={`border-2 rounded-xl p-3 text-right ${offer === 'two' ? 'border-black bg-neutral-50' : 'border-neutral-200'}`}
                >
                  <span className="block font-bold">قطعتين — وفّر أكثر</span>
                  <span className="price-num text-sm">{formatEGP(p.offerTwoPiece.price)} <span className="text-neutral-400 line-through">{formatEGP(p.offerTwoPiece.compareAt)}</span></span>
                </button>
              </div>
            </div>
          )}

          {p.colors && (
            <div className="mt-7">
              <p className="font-bold mb-2">اللون {color && <span className="text-neutral-500 font-normal">— {color}</span>}</p>
              <div className="flex flex-wrap gap-2.5">
                {p.colors.map(c => (
                  <button
                    key={c.name}
                    onClick={() => setColor(c.name)}
                    title={c.name}
                    aria-label={c.name}
                    className={`w-10 h-10 rounded-full border-2 ${color === c.name ? 'border-black ring-2 ring-black ring-offset-2' : 'border-neutral-300'}`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {p.sizes && (
            <div className="mt-7">
              <p className="font-bold mb-2">المقاس {size && <span className="text-neutral-500 font-normal">— {size}</span>}</p>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map(s => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`min-w-12 h-11 px-3 rounded-xl border-2 font-bold price-num ${size === s ? 'border-black bg-black text-white' : 'border-neutral-300 hover:border-black'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {err && <p className="mt-4 text-sm font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{err}</p>}

          <div className="mt-7 flex items-center gap-3">
            <span className="flex items-center border-2 border-neutral-300 rounded-full overflow-hidden">
              <button onClick={() => setQty(q => q + 1)} aria-label="زيادة" className="px-3.5 py-2.5 hover:bg-neutral-100"><Plus size={16} /></button>
              <span className="px-3 font-bold price-num">{qty}</span>
              <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="تقليل" className="px-3.5 py-2.5 hover:bg-neutral-100"><Minus size={16} /></button>
            </span>
            <button onClick={handleAdd} className="grow bg-black text-white font-bold py-3.5 rounded-full hover:bg-neutral-800">
              أضف إلى السلة — <span className="price-num">{formatEGP(unitPrice * qty)}</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="border rounded-xl p-3"><Truck size={20} className="mx-auto mb-1" /><p className="font-bold">شحن مجاني</p></div>
            <div className="border rounded-xl p-3"><ArrowCounterClockwise size={20} className="mx-auto mb-1" /><p className="font-bold">إرجاع 14 يوم</p></div>
            <div className="border rounded-xl p-3"><Money size={20} className="mx-auto mb-1" /><p className="font-bold">الدفع عند الاستلام</p></div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-black mb-6">قد يعجبك أيضاً</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
            {related.map(r => (
              <ProductCard key={r.id} p={r} onOpen={onOpen} onQuickAdd={(pp) => onOpen(pp.id)} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

/* ---------- checkout ---------- */

function CheckoutView({ cart, subtotal, onDone, onBack }: {
  cart: CartItem[]
  subtotal: number
  onDone: (orderNo: string) => void
  onBack: () => void
}) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [gov, setGov] = useState('الشرقية')
  const [address, setAddress] = useState('')
  const [altPhone, setAltPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [payment, setPayment] = useState<'cod' | 'wallet'>('cod')
  const [errors, setErrors] = useState<string[]>([])

  if (cart.length === 0) {
    return (
      <section className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-neutral-300" weight="light" />
        <p className="mt-4 font-black text-xl">سلتك فارغة</p>
        <p className="text-neutral-500 mt-1">أضف منتجات أولاً قبل إتمام الطلب</p>
      </section>
    )
  }

  function submit() {
    const errs: string[] = []
    if (name.trim().length < 3) errs.push('اكتب الاسم الكامل')
    if (!/^01[0-9]{9}$/.test(phone.trim())) errs.push('رقم الهاتف يجب أن يكون 11 رقماً ويبدأ بـ 01')
    if (!gov) errs.push('اختر المحافظة')
    if (address.trim().length < 5) errs.push('اكتب العنوان بالتفصيل')
    setErrors(errs)
    if (errs.length > 0) { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    const no = `AS-${Math.floor(100000 + Math.random() * 900000)}`
    onDone(no)
  }

  const inputCls = 'w-full border-2 border-neutral-300 rounded-xl px-4 py-3 outline-none focus:border-black bg-white'

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-black">إتمام الطلب</h1>
      <p className="text-neutral-500 mt-1">الدفع عند الاستلام • الشحن مجاني لجميع المحافظات</p>

      {errors.length > 0 && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 text-sm font-bold text-red-700">
          {errors.map(e => <p key={e}>• {e}</p>)}
        </div>
      )}

      <div className="mt-8 grid lg:grid-cols-5 gap-10 items-start">
        <div className="lg:col-span-3 space-y-6">
          <div className="border rounded-2xl p-5 sm:p-6">
            <h2 className="font-black text-lg mb-4">بيانات التوصيل</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-sm font-bold">الاسم الكامل *</span>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="مثال: أحمد محمد علي" className={`${inputCls} mt-1.5`} />
              </label>
              <label className="block">
                <span className="text-sm font-bold">رقم الهاتف *</span>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" dir="ltr" className={`${inputCls} mt-1.5 text-right`} />
              </label>
              <label className="block">
                <span className="text-sm font-bold">المحافظة *</span>
                <select value={gov} onChange={e => setGov(e.target.value)} className={`${inputCls} mt-1.5`}>
                  {GOVERNORATES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-bold">هاتف بديل (اختياري)</span>
                <input value={altPhone} onChange={e => setAltPhone(e.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" dir="ltr" className={`${inputCls} mt-1.5 text-right`} />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-sm font-bold">العنوان بالتفصيل *</span>
                <input value={address} onChange={e => setAddress(e.target.value)} placeholder="الشارع، رقم العمارة، الدور، علامة مميزة…" className={`${inputCls} mt-1.5`} />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-sm font-bold">ملاحظات (اختياري)</span>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="أي ملاحظات عن الطلب…" className={`${inputCls} mt-1.5`} />
              </label>
            </div>
          </div>

          <div className="border rounded-2xl p-5 sm:p-6">
            <h2 className="font-black text-lg mb-4">طريقة الدفع</h2>
            <div className="space-y-3">
              <label className={`flex items-start gap-3 border-2 rounded-xl p-4 cursor-pointer ${payment === 'cod' ? 'border-black bg-neutral-50' : 'border-neutral-200'}`}>
                <input type="radio" name="payment" checked={payment === 'cod'} onChange={() => setPayment('cod')} className="mt-1 accent-black" />
                <span>
                  <span className="flex items-center gap-2 font-bold"><Money size={20} /> الدفع عند الاستلام (كاش للمندوب)</span>
                  <span className="block text-sm text-neutral-500 mt-1">ادفع نقداً عند وصول طلبك — بدون أي دفع مقدم</span>
                </span>
              </label>
              <label className={`flex items-start gap-3 border-2 rounded-xl p-4 cursor-pointer ${payment === 'wallet' ? 'border-black bg-neutral-50' : 'border-neutral-200'}`}>
                <input type="radio" name="payment" checked={payment === 'wallet'} onChange={() => setPayment('wallet')} className="mt-1 accent-black" />
                <span>
                  <span className="flex items-center gap-2 font-bold"><Bank size={20} /> تحويل عبر فودافون كاش / إنستا باي</span>
                  <span className="block text-sm text-neutral-500 mt-1">حوّل قيمة الطلب على رقم المحل، وسيتم تأكيد طلبك هاتفياً</span>
                </span>
              </label>
              <p className="text-xs text-neutral-500 flex items-center gap-1.5 pt-1">
                <CreditCard size={16} /> لا يوجد دفع بالبطاقة في هذا العرض التجريبي — الدفع عند الاستلام هو الطريقة الأساسية.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 border rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-black text-lg mb-4">ملخص الطلب</h2>
          <div className="space-y-3">
            {cart.map(item => {
              const p = PRODUCTS.find(x => x.id === item.productId)!
              return (
                <div key={itemKey(item)} className="flex items-center gap-3">
                  <ProductPhoto p={p} className="w-14 h-16 rounded-lg shrink-0" />
                  <div className="grow min-w-0">
                    <p className="font-bold text-sm leading-snug">{p.name}</p>
                    <p className="text-xs text-neutral-500">{cartItemLabel(p, item)} • الكمية {item.qty}</p>
                  </div>
                  <span className="price-num font-bold text-sm shrink-0">{formatEGP(cartItemPrice(p, item) * item.qty)}</span>
                </div>
              )
            })}
          </div>
          <div className="border-t mt-5 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>المجموع الفرعي</span><span className="price-num font-bold">{formatEGP(subtotal)}</span></div>
            <div className="flex justify-between"><span>الشحن</span><span className="font-bold text-green-700">مجاني</span></div>
            <div className="flex justify-between font-black text-lg border-t pt-3">
              <span>الإجمالي</span><span className="price-num">{formatEGP(subtotal)}</span>
            </div>
          </div>
          <button onClick={submit} className="mt-5 w-full bg-black text-white font-bold py-3.5 rounded-full hover:bg-neutral-800">
            تأكيد الطلب — {formatEGP(subtotal)}
          </button>
          <button onClick={onBack} className="mt-2 w-full text-sm font-bold py-2 text-neutral-600 hover:text-black">
            العودة إلى السلة
          </button>
          <p className="mt-3 text-xs text-neutral-500 text-center">طلب تجريبي — لن يتم إرسال أي طلب حقيقي أو خصم أي مبلغ.</p>
        </div>
      </div>
    </section>
  )
}

/* ---------- success / about / contact ---------- */

function SuccessView({ orderNo, onHome }: { orderNo: string; onHome: () => void }) {
  return (
    <section className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto pop-in">
        <Check size={40} weight="bold" />
      </div>
      <h1 className="text-3xl font-black mt-6">تم استلام طلبك بنجاح!</h1>
      <p className="text-neutral-600 mt-3 leading-relaxed">
        رقم الطلب: <span className="font-black price-num" dir="ltr">{orderNo}</span>
        <br />سيتم التواصل معك هاتفياً لتأكيد الطلب قبل الشحن.
      </p>
      <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm font-bold text-amber-800">
        طلب تجريبي — لم يتم إرسال أي طلب حقيقي إلى المتجر، ولم يُخصم أي مبلغ.
      </div>
      <button onClick={onHome} className="mt-8 bg-black text-white font-bold px-8 py-3.5 rounded-full">
        العودة إلى الرئيسية
      </button>
    </section>
  )
}

function AboutView() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-black">من نحن</h1>
      <p className="mt-5 text-lg text-neutral-600 leading-relaxed">
        Amer Shoes متجر متخصص في الأحذية الطبية الهاند ميد والشنط الحريمي من الجلد الطبيعي.
        نختار خاماتنا بعناية — جلد طبيعي، خياطة يدوية، ونعل طبي مريح — عشان نوفر راحة ودعم حقيقيين طوال اليوم.
      </p>
      <p className="mt-4 text-lg text-neutral-600 leading-relaxed">
        منتجاتنا مناسبة للوقوف الطويل، ومرضى السكري والشوكة العظمية، وكل من يبحث عن حذاء مريح بتصميم عصري.
        الشحن مجاني لجميع المحافظات لفترة محدودة، والدفع عند الاستلام.
      </p>
      <div className="mt-8 grid sm:grid-cols-3 gap-4 text-center">
        <div className="border rounded-2xl p-5"><p className="text-3xl font-black price-num">10</p><p className="text-sm text-neutral-500 mt-1">منتجات في المتجر</p></div>
        <div className="border rounded-2xl p-5"><p className="text-3xl font-black price-num">37–43</p><p className="text-sm text-neutral-500 mt-1">مقاسات متوفرة</p></div>
        <div className="border rounded-2xl p-5"><p className="text-3xl font-black price-num">14</p><p className="text-sm text-neutral-500 mt-1">يوماً للإرجاع</p></div>
      </div>
    </section>
  )
}

function ContactView() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-black">اتصل بنا</h1>
      <p className="text-neutral-500 mt-2">يسعدنا مساعدتك في اختيار المقاس واللون المناسبين.</p>
      <div className="mt-8 space-y-4">
        <a href={`tel:${CONTACT.phone}`} className="flex items-center gap-4 border rounded-2xl p-5 hover:border-black">
          <Phone size={26} />
          <span><span className="block font-bold">الهاتف</span><span className="text-neutral-500" dir="ltr">{CONTACT.phoneDisplay}</span></span>
        </a>
        <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-4 border rounded-2xl p-5 hover:border-black">
          <WhatsappLogo size={26} className="text-green-600" />
          <span><span className="block font-bold">واتساب</span><span className="text-neutral-500" dir="ltr">01027710044</span></span>
        </a>
        <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-4 border rounded-2xl p-5 hover:border-black">
          <Envelope size={26} />
          <span><span className="block font-bold">البريد الإلكتروني</span><span className="text-neutral-500" dir="ltr">{CONTACT.email}</span></span>
        </a>
        <div className="flex items-center gap-4 border rounded-2xl p-5">
          <MapPin size={26} />
          <span><span className="block font-bold">العنوان</span><span className="text-neutral-500">{CONTACT.address}</span></span>
        </div>
      </div>
    </section>
  )
}
