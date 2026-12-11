function CategoryArtwork({ category }) {
  return (
    <svg
      viewBox="0 0 640 280"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="category-bottle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EAF2FF" />
        </linearGradient>
        <linearGradient id="category-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#DBEAFE" />
          <stop offset="1" stopColor="#B9D2F5" />
        </linearGradient>
      </defs>

      <circle cx="474" cy="116" r="116" fill="#FFFFFF" fillOpacity=".62" />
      <circle cx="528" cy="195" r="58" fill="#BBD5FA" fillOpacity=".45" />
      <ellipse cx="338" cy="246" rx="222" ry="20" fill="#AFCDF5" fillOpacity=".48" />

      {category === 'supplements' && (
        <>
          <g stroke="#83B69A" strokeLinecap="round" strokeWidth="2.5">
            <path d="M125 231C134 187 154 151 194 122" />
            <path d="M490 231C480 188 461 153 422 124" />
          </g>
          <g fill="#A8CEB3">
            <path d="M137 194C116 181 116 165 136 154C151 169 151 184 137 194Z" />
            <path d="M157 164C148 143 157 131 179 133C180 151 171 162 157 164Z" />
            <path d="M478 195C499 181 499 165 479 154C464 169 464 184 478 195Z" />
            <path d="M459 164C468 143 459 131 437 133C436 151 445 162 459 164Z" />
          </g>
          <g stroke="#C5D6EB" strokeWidth="2">
            <rect x="184" y="91" width="79" height="141" rx="21" fill="url(#category-bottle)" />
            <rect x="199" y="69" width="49" height="28" rx="7" fill="#D6E4F6" />
            <rect x="197" y="137" width="53" height="61" rx="9" fill="#EEF5FF" stroke="none" />
            <path d="M209 151H238M209 160H238M209 177H230" stroke="#7193C5" strokeLinecap="round" />

            <rect x="279" y="112" width="119" height="120" rx="22" fill="url(#category-bottle)" />
            <rect x="276" y="91" width="125" height="28" rx="9" fill="#D3E1F4" />
            <rect x="294" y="147" width="89" height="52" rx="9" fill="#E8F1FF" stroke="none" />
            <path d="M310 163H368M310 174H361M310 185H350" stroke="#7193C5" strokeLinecap="round" />

            <rect x="420" y="98" width="77" height="134" rx="19" fill="url(#category-bottle)" />
            <rect x="434" y="75" width="49" height="28" rx="7" fill="#5277AA" stroke="none" />
            <rect x="433" y="143" width="51" height="56" rx="9" fill="#EEF5FF" stroke="none" />
            <path d="M445 158H472M445 169H472M445 182H465" stroke="#7193C5" strokeLinecap="round" />
          </g>
          <g fill="#6F91C4">
            <circle cx="222" cy="127" r="4" />
            <circle cx="338" cy="136" r="4" />
            <circle cx="458" cy="132" r="4" />
          </g>
        </>
      )}

      {category === 'medicines' && (
        <>
          <g transform="rotate(-8 205 152)">
            <rect x="123" y="94" width="168" height="122" rx="18" fill="#FFFFFF" stroke="#C5D6EB" strokeWidth="2" />
            <rect x="136" y="107" width="142" height="96" rx="12" fill="#EFF5FF" />
            {[0, 1, 2].map((row) =>
              [0, 1, 2].map((column) => (
                <rect
                  key={`${row}-${column}`}
                  x={148 + column * 42}
                  y={117 + row * 27}
                  width="29"
                  height="17"
                  rx="8.5"
                  fill={row === 1 && column === 1 ? '#9CB8E2' : '#FFFFFF'}
                  stroke="#B7CAE5"
                  strokeWidth="1.5"
                />
              ))
            )}
          </g>
          <rect x="299" y="79" width="119" height="149" rx="13" fill="#FFFFFF" stroke="#B8CCE8" strokeWidth="2" />
          <path d="M299 102H418V131H299Z" fill="#1A56DB" />
          <rect x="316" y="147" width="85" height="60" rx="9" fill="#EEF5FF" />
          <path d="M359 159V195M341 177H377" stroke="#1A56DB" strokeLinecap="round" strokeWidth="8" />
          <rect x="441" y="112" width="75" height="116" rx="19" fill="url(#category-bottle)" stroke="#C5D6EB" strokeWidth="2" />
          <rect x="455" y="91" width="47" height="26" rx="7" fill="#567BAE" />
          <rect x="452" y="153" width="53" height="49" rx="8" fill="#EEF5FF" />
          <path d="M463 168H494M463 180H489" stroke="#7193C5" strokeLinecap="round" strokeWidth="2" />
          <g transform="rotate(-25 184 232)">
            <rect x="151" y="220" width="73" height="24" rx="12" fill="#FFFFFF" stroke="#AFC5E4" strokeWidth="2" />
            <path d="M187 220V244" stroke="#7FA4D6" strokeWidth="2" />
            <path d="M188 222A10 10 0 01188 242V222Z" fill="#8DB1E4" />
          </g>
        </>
      )}

      {category === 'devices' && (
        <>
          <path d="M214 158C180 165 173 204 148 207" stroke="#7599C8" strokeLinecap="round" strokeWidth="7" />
          <rect x="108" y="147" width="109" height="66" rx="23" fill="#D8E8FF" stroke="#AFC7E8" strokeWidth="2" />
          <path d="M129 160H196V200H129Z" fill="#EEF5FF" />
          <rect x="238" y="69" width="177" height="148" rx="28" fill="#FFFFFF" stroke="#B9CDE8" strokeWidth="2.5" />
          <rect x="258" y="89" width="137" height="81" rx="13" fill="url(#category-screen)" />
          <path d="M271 130H289L300 112L315 148L329 120L340 130H380" stroke="#1A56DB" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          <circle cx="279" cy="192" r="8" fill="#D9E7F7" />
          <circle cx="304" cy="192" r="8" fill="#D9E7F7" />
          <rect x="434" y="128" width="101" height="78" rx="25" fill="#FFFFFF" stroke="#B9CDE8" strokeWidth="2.5" />
          <rect x="451" y="143" width="54" height="31" rx="9" fill="#DDEBFF" />
          <path d="M462 158H475L481 151L488 165L495 158" stroke="#1A56DB" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          <path d="M458 190H511" stroke="#C8D8ED" strokeLinecap="round" strokeWidth="3" />
          <rect x="475" y="82" width="22" height="52" rx="11" fill="#FFFFFF" stroke="#B9CDE8" strokeWidth="2" />
          <path d="M486 93V119" stroke="#5C91D9" strokeLinecap="round" strokeWidth="5" />
        </>
      )}

      {category === 'healthcare' && (
        <>
          <rect x="252" y="91" width="164" height="137" rx="22" fill="#FFFFFF" stroke="#B9CDE8" strokeWidth="2.5" />
          <path d="M296 91V76C296 65 305 58 316 58H352C363 58 372 65 372 76V91" stroke="#8DAAD1" strokeWidth="9" />
          <rect x="306" y="125" width="56" height="56" rx="14" fill="#E6F0FF" />
          <path d="M334 137V169M318 153H350" stroke="#1A56DB" strokeLinecap="round" strokeWidth="8" />
          <rect x="166" y="125" width="70" height="103" rx="17" fill="url(#category-bottle)" stroke="#C5D6EB" strokeWidth="2" />
          <rect x="182" y="107" width="39" height="24" rx="6" fill="#86A6D3" />
          <path d="M190 99H211L218 107H183L190 99Z" fill="#AFC5E3" />
          <rect x="177" y="157" width="48" height="45" rx="9" fill="#EEF5FF" />
          <path d="M187 171H215M187 182H210" stroke="#7395C5" strokeLinecap="round" strokeWidth="2" />
          <g transform="rotate(13 470 164)">
            <rect x="432" y="132" width="82" height="65" rx="16" fill="#FFFFFF" stroke="#B9CDE8" strokeWidth="2" />
            <path d="M443 145H503M443 158H503M443 171H503M443 184H503" stroke="#AFC5E3" strokeLinecap="round" strokeWidth="3" />
          </g>
        </>
      )}

      {category === 'rental' && (
        <>
          <rect x="430" y="90" width="86" height="133" rx="18" fill="#FFFFFF" stroke="#B9CDE8" strokeWidth="2.5" />
          <rect x="447" y="108" width="52" height="32" rx="8" fill="#DDEBFF" />
          <path d="M458 124H488" stroke="#1A56DB" strokeLinecap="round" strokeWidth="3" />
          <circle cx="449" cy="232" r="8" fill="#7094C6" />
          <circle cx="497" cy="232" r="8" fill="#7094C6" />
          <path d="M170 178H430M184 156H255C271 156 283 168 283 184V199H174V175C174 165 178 159 184 156Z" fill="#FFFFFF" stroke="#AFC5E3" strokeWidth="3" />
          <path d="M284 184H418V203H284Z" fill="#C8DDFB" />
          <path d="M175 146V210M188 146V164M414 151V183" stroke="#7195C8" strokeLinecap="round" strokeWidth="5" />
          <path d="M195 202V222M397 202V222" stroke="#7195C8" strokeLinecap="round" strokeWidth="5" />
          <circle cx="195" cy="227" r="9" fill="#FFFFFF" stroke="#7195C8" strokeWidth="4" />
          <circle cx="397" cy="227" r="9" fill="#FFFFFF" stroke="#7195C8" strokeWidth="4" />
          <path d="M255 154V136H284V181" stroke="#AFC5E3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
        </>
      )}

      {category === 'offers' && (
        <>
          <path d="M166 99C166 88 175 79 186 79H446V124C430 124 418 136 418 151C418 166 430 178 446 178V224H186C175 224 166 215 166 204V178C182 178 194 166 194 151C194 136 182 124 166 124V99Z" fill="#FFFFFF" stroke="#B9CDE8" strokeWidth="2.5" />
          <path d="M305 92V211" stroke="#B5CAE7" strokeDasharray="6 7" strokeLinecap="round" strokeWidth="2" />
          <circle cx="244" cy="143" r="31" fill="#E5F0FF" />
          <path d="M244 125V161M226 143H262" stroke="#1A56DB" strokeLinecap="round" strokeWidth="7" />
          <path d="M340 129H394M340 147H384" stroke="#8BA9D1" strokeLinecap="round" strokeWidth="4" />
          <path d="M340 173H377" stroke="#8BA9D1" strokeLinecap="round" strokeWidth="4" />
          <circle cx="480" cy="100" r="12" fill="#8EBFA7" />
          <path d="M480 94V106M474 100H486" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="2.5" />
          <circle cx="145" cy="214" r="8" fill="#1A56DB" fillOpacity=".3" />
        </>
      )}
    </svg>
  );
}

export default function CategoryHeroBanner({
  category,
  eyebrow,
  title,
  description,
  targetId,
  ctaLabel = 'Explore products',
}) {
  return (
    <section
      aria-labelledby="category-hero-title"
      className="relative isolate mb-6 overflow-hidden rounded-[28px] border border-blue-200/80 bg-gradient-to-br from-[#EDF5FF] via-[#DCEBFF] to-[#C8DFFF] shadow-[0_12px_35px_rgba(26,86,219,0.12)]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-white/80 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 left-1/4 h-64 w-64 rounded-full bg-blue-300/40 blur-3xl" />
      <div className="relative grid items-center gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.7fr)] lg:gap-8 lg:p-8">
        <div className="max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            {eyebrow}
          </span>
          <h1 id="category-hero-title" className="mt-3 text-2xl font-extrabold leading-tight font-[var(--font-heading)] text-[#153B73] sm:text-3xl lg:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            {description}
          </p>
          {targetId && (
            <a
              href={`#${targetId}`}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[var(--color-primary-600)]"
            >
              {ctaLabel}
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </a>
          )}
        </div>
        <div className="relative mx-auto h-48 w-full max-w-[620px] sm:h-56 lg:h-60">
          <CategoryArtwork category={category} />
        </div>
      </div>
    </section>
  );
}
