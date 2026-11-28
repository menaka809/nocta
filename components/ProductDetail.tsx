'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import ProductRotator from './ProductRotator';
import Frames from './Frames';
import OptionGroup from './product/OptionGroup';
import { useCart } from '@/lib/cart';
import { useLocationSearch } from '@/lib/useLocationSearch';
import {
  LENSES,
  colorFromParam,
  colorParam,
  formatPrice,
  getLens,
  shapeLabel,
  sizeNote,
  unitPrice,
  type ColorName,
  type LensId,
  type Product
} from '@/lib/products';

/**
 * The product page body. Colour and lens start from the URL (?color=amber&
 * lens=sun) so a shared link opens that exact variant, and every change is
 * written back with replaceState (no history spam, no scroll jump).
 */
export default function ProductDetail({ product }: { product: Product }) {
  // A shared link's ?color= and ?lens= apply in place after hydration; the
  // visitor's own choices then take over.
  const search = useLocationSearch();
  const fromUrl = useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      color: colorFromParam(product, params.get('color'))?.name,
      lens: getLens(params.get('lens') ?? '')?.id
    };
  }, [search, product]);
  const [picked, setPicked] = useState<{ color?: ColorName; lens?: LensId }>({});
  const colorName = picked.color ?? fromUrl.color ?? product.colors[0].name;
  const lensId = picked.lens ?? fromUrl.lens ?? 'clear';
  const color = product.colors.find((c) => c.name === colorName) ?? product.colors[0];
  const lens = getLens(lensId) ?? LENSES[0];
  const price = unitPrice(product, lens);

  const add = useCart((s) => s.add);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(addedTimer.current), []);

  const addToBag = () => {
    add({ slug: product.slug, color: color.name, lens: lens.id });
    setJustAdded(true);
    window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setJustAdded(false), 2400);
  };

  const writeUrl = (next: { color?: ColorName; lens?: LensId }) => {
    const params = new URLSearchParams(window.location.search);
    const c = next.color ?? colorName;
    const l = next.lens ?? lensId;
    if (c === product.colors[0].name) params.delete('color');
    else params.set('color', colorParam(c));
    if (l === 'clear') params.delete('lens');
    else params.set('lens', l);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  };

  const pickColor = (c: ColorName) => {
    setPicked((p) => ({ ...p, color: c }));
    writeUrl({ color: c });
  };
  const pickLens = (l: LensId) => {
    setPicked((p) => ({ ...p, lens: l }));
    writeUrl({ lens: l });
  };

  const addLabel = justAdded ? 'Added to bag' : 'Add to bag';

  return (
    // Only the visitor's own colour changes animate the scene; a shared link's
    // colour applies instantly.
    <div
      className={picked.color ? 'transition-colors duration-1000 ease-lux' : undefined}
      style={{ backgroundColor: color.scene }}
    >
      {/* ---- Intro ---- */}
      <div className='scene-vignette'>
        <section
          aria-labelledby='product-name'
          className='mx-auto flex min-h-svh max-w-350 flex-col justify-center px-6 pt-28 pb-16 md:px-10'
        >
          <nav aria-label='Breadcrumb' className='mb-10'>
            <ol className='flex flex-wrap items-center gap-x-3 text-xs uppercase tracking-editorial text-muted'>
              <li>
                <Link href='/shop' className='inline-flex min-h-11 items-center transition-colors hover:text-offwhite'>
                  Shop
                </Link>
              </li>
              <li aria-hidden className='text-accent'>
                /
              </li>
              <li>
                <Link
                  href={`/shop?shape=${product.shape}`}
                  className='inline-flex min-h-11 items-center transition-colors hover:text-offwhite'
                >
                  {shapeLabel(product.shape)}
                </Link>
              </li>
              <li aria-hidden className='text-accent'>
                /
              </li>
              <li aria-current='page' className='text-offwhite'>
                {product.name}
              </li>
            </ol>
          </nav>

          <div className='grid gap-12 md:grid-cols-2 md:items-end'>
            <div>
              {/* The frame itself, in the chosen colour and lenses */}
              <div className='hero-rise mb-8 md:mb-12'>
                <Frames
                  shape={product.shape}
                  rim={product.rim}
                  frame={color.frame}
                  lens={color.lens}
                  look={lens.id}
                  strokeWidth={6}
                  label={`${product.name} in ${color.name} with ${lens.name.toLowerCase()} lenses`}
                  className='w-full max-w-[560px]'
                />
              </div>
              <p className='hero-rise mb-5 text-xs uppercase tracking-editorial text-accent'>{product.tagline}</p>
              <h1
                id='product-name'
                className='hero-rise font-display text-6xl font-medium leading-[0.9] tracking-tight text-offwhite sm:text-7xl md:text-9xl'
                style={{ animationDelay: '0.08s' }}
              >
                {product.name}
              </h1>
            </div>

            <div className='hero-rise md:pb-4' style={{ animationDelay: '0.2s' }}>
              <p className='max-w-md text-sm leading-relaxed text-muted'>{product.description}</p>

              <div className='mt-9'>
                <OptionGroup
                  name='color'
                  legend={
                    <>
                      <span>Colour</span>
                      <span className='text-offwhite'>{color.name}</span>
                    </>
                  }
                  value={color.name}
                  options={product.colors.map((c) => ({ value: c.name, label: c.name }))}
                  onChange={pickColor}
                  className='flex flex-wrap items-center gap-1'
                  optionClassName='rounded-full'
                  render={(name, checked) => {
                    const c = product.colors.find((x) => x.name === name)!;
                    return (
                      <span className='flex h-11 w-11 items-center justify-center' title={name}>
                        <span
                          className={`relative h-9 w-9 rounded-full border transition-all duration-500 ${
                            checked ? 'scale-110 border-accent' : 'border-line hover:border-muted'
                          }`}
                        >
                          <span
                            className='absolute inset-1 rounded-full'
                            style={{ background: `linear-gradient(135deg, ${c.frame}, ${c.lens})` }}
                          />
                        </span>
                      </span>
                    );
                  }}
                />
              </div>

              <div className='mt-7'>
                <OptionGroup
                  name='lens'
                  legend={
                    <>
                      <span>Lenses</span>
                      <span className='text-offwhite'>{lens.name}</span>
                    </>
                  }
                  value={lens.id}
                  options={LENSES.map((l) => ({
                    value: l.id,
                    label: `${l.name}${l.price ? `, plus ${formatPrice(l.price)}` : ', included'}. ${l.note}`
                  }))}
                  onChange={pickLens}
                  className='grid gap-2 sm:grid-cols-3'
                  optionClassName='block'
                  render={(id, checked) => {
                    const l = LENSES.find((x) => x.id === id)!;
                    return (
                      <span
                        className={`flex h-full min-h-11 flex-row items-baseline justify-between gap-3 border px-4 py-3 transition-colors duration-300 sm:flex-col sm:justify-start sm:gap-1 ${
                          checked ? 'border-accent bg-accent/10' : 'border-line hover:border-muted'
                        }`}
                      >
                        <span className='text-sm text-offwhite'>{l.name}</span>
                        <span className={`text-xs ${checked ? 'text-accent' : 'text-muted'}`}>
                          {l.price ? `+${formatPrice(l.price)}` : 'Included'}
                        </span>
                      </span>
                    );
                  }}
                />
                <p className='mt-3 text-sm text-muted'>{lens.note}</p>
              </div>

              <div className='mt-9 flex flex-wrap items-center gap-5 sm:gap-6'>
                <span className='font-display text-3xl tabular-nums text-offwhite' aria-live='polite'>
                  {formatPrice(price)}
                </span>
                <AddButton onClick={addToBag} added={justAdded} label={addLabel} />
              </div>
              <p className='mt-4 text-xs text-muted'>
                Complimentary{' '}
                <Link
                  href='/shipping-returns'
                  className='text-offwhite underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent'
                >
                  shipping &amp; 30-day returns
                </Link>
                , worldwide.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ---- Signature scroll-scrubbed rotation ---- */}
      <ProductRotator shape={product.shape} rim={product.rim} color={color} look={lens.id} name={product.name} />

      {/* ---- Details ---- */}
      <section aria-labelledby='frame-details' className='mx-auto max-w-350 px-6 py-24 sm:py-32 md:px-10'>
        <div className='rule-gold mb-12 sm:mb-16' />
        <div className='grid gap-12 md:grid-cols-2 md:gap-16'>
          <div>
            <h2 id='frame-details' className='mb-6 text-xs uppercase tracking-editorial text-accent'>
              The frame
            </h2>
            <p className='font-display text-2xl font-medium leading-[1.5] tracking-tight text-offwhite md:text-3xl'>
              {product.detail}
            </p>
          </div>
          <div>
            <dl className='divide-y divide-border'>
              {[
                { label: 'Shape', value: shapeLabel(product.shape) },
                { label: 'Material', value: product.material },
                { label: 'Weight', value: `${product.weight} g` },
                { label: 'Made in', value: product.madeIn }
              ].map((s) => (
                <div key={s.label} className='flex justify-between py-4'>
                  <dt className='text-xs uppercase tracking-editorial text-muted'>{s.label}</dt>
                  <dd className='text-sm text-offwhite'>{s.value}</dd>
                </div>
              ))}
            </dl>

            {/* Size & fit, from the frame's measurements */}
            <div className='mt-10 border border-border p-6'>
              <h3 className='flex items-baseline justify-between gap-4'>
                <span className='text-xs uppercase tracking-editorial text-accent'>Size &amp; fit</span>
                <span className='font-display text-lg text-offwhite'>{product.fit.size}</span>
              </h3>
              <dl className='mt-5 grid grid-cols-3 gap-4 text-center'>
                {[
                  { label: 'Lens', value: product.fit.lens },
                  { label: 'Bridge', value: product.fit.bridge },
                  { label: 'Temple', value: product.fit.temple }
                ].map((m) => (
                  <div key={m.label} className='border-t border-border pt-3'>
                    <dt className='text-[11px] uppercase tracking-editorial text-muted'>{m.label}</dt>
                    <dd className='mt-1 font-display text-2xl tabular-nums text-offwhite'>
                      {m.value}
                      <span className='ml-0.5 font-sans text-xs text-muted'>mm</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className='mt-5 text-sm leading-relaxed text-muted'>
                {sizeNote(product.fit)} To compare, check the three numbers printed inside the temple of a pair you already own.
              </p>
            </div>

            <button
              type='button'
              onClick={addToBag}
              className='mt-10 flex min-h-14 w-full items-center justify-center gap-2 border border-accent/50 px-6 text-xs uppercase tracking-editorial text-offwhite transition-colors hover:bg-accent hover:text-bg'
            >
              {justAdded && <Check className='h-4 w-4' aria-hidden />}
              {addLabel} · {color.name}, {lens.name} · {formatPrice(price)}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function AddButton({ onClick, added, label }: { onClick: () => void; added: boolean; label: string }) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={`group relative flex min-h-14 items-center gap-2 overflow-hidden border px-8 text-xs uppercase tracking-editorial transition-colors ${
        added ? 'border-accent bg-accent text-bg' : 'border-accent/50 text-offwhite hover:text-bg'
      }`}
    >
      {added && <Check className='relative z-10 h-4 w-4' aria-hidden />}
      <span className='relative z-10'>{label}</span>
      {!added && (
        <span className='absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-lux group-hover:scale-x-100' />
      )}
    </button>
  );
}
