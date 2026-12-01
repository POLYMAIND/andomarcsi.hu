// Automatikusan átültetve a „KKV – A pont, motion” vásznon lévő prototípusból.
import { Fragment, type Ref } from 'react';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function MotionStage({ v, endRef }: { v: any; endRef: Ref<HTMLSpanElement> }) {
  return (
    <>
      <svg aria-hidden="true" width="1440" height="900" style={{ position: "absolute", left: "0", top: "0" }}>
        <defs>
          <pattern id="moGrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="16" cy="16" r="1.3" fill="#3d3946">
            </circle>
          </pattern>
        </defs>
        <rect width="1440" height="900" fill="url(#moGrid)">
        </rect>
      </svg>
      <div style={{ opacity: v.o.s0 }}>
        <div aria-hidden="true" style={{ position: "absolute", left: "50%", top: "600px", transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "330px", lineHeight: "1", letterSpacing: "-0.06em", color: "transparent", WebkitTextStroke: "2px #26232c" }}>
          {"andormarcsi"}
        </div>
        <p style={{ position: "absolute", left: "120px", top: "226px", margin: "0", fontFamily: "'DM Mono', monospace", fontSize: "14px", letterSpacing: "0.14em", color: "#c8c4cf" }}>
          {"CLAUDE KKV-KNAK · ANDOR MARCSI"}
        </p>
        <h1 style={{ position: "absolute", left: "116px", top: "258px", margin: "0", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "108px", lineHeight: "0.95", letterSpacing: "-0.05em", color: "#ffffff" }}>
          <span style={{ display: "block" }}>
            {"Kevesebb"}
          </span>
          <span style={{ display: "block" }}>
            {"rutinmunka,"}
          </span>
          <span style={{ display: "block", marginTop: "6px", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "76px", letterSpacing: "-0.045em", color: "#f4a582" }}>
            {"több ügyfél."}
          </span>
        </h1>
        <div style={{ position: "absolute", left: "122px", top: "616px", fontFamily: "'DM Mono', monospace", fontSize: "14px", letterSpacing: "0.14em", color: "#ffffff" }}>
          {"> IDŐT SPÓROLÓ RUTINOK BETÖLTÉSE · "}{v.pct}{"%"}
          <span className="mo-caret" style={{ display: "inline-block", width: "10px", height: "16px", marginLeft: "8px", verticalAlign: "-2px", background: "#e47a52" }}>
          </span>
        </div>
        <div style={{ position: "absolute", left: "122px", top: "648px", fontFamily: "'DM Mono', monospace", fontSize: "13px", letterSpacing: "0.14em", color: "#c8c4cf" }}>
          {"GÖRGESS – A PONT VEZET ↓"}
        </div>
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", opacity: v.o.s2 }}>
        <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", clipPath: `inset(0 0 0 ${v.wipe.x}px)` }}>
          <div style={{ position: "absolute", left: "0", top: "140px", whiteSpace: "nowrap", transform: `translateX(${v.rows.a}px)`, fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "150px", lineHeight: "1", letterSpacing: "-0.04em", color: "transparent", WebkitTextStroke: "2px #6f6a78" }}>
            {"KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL ·"}
          </div>
          <div style={{ position: "absolute", left: "0", top: "320px", whiteSpace: "nowrap", transform: `translateX(${v.rows.b}px)`, fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "150px", lineHeight: "1", letterSpacing: "-0.04em", color: "transparent", WebkitTextStroke: "2px #6f6a78" }}>
            {"ÓRÁKIG · ÓRÁKIG · ÓRÁKIG · ÓRÁKIG · ÓRÁKIG · ÓRÁKIG ·"}
          </div>
          <div style={{ position: "absolute", left: "0", top: "500px", whiteSpace: "nowrap", transform: `translateX(${v.rows.c}px)`, fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "150px", lineHeight: "1", letterSpacing: "-0.04em", color: "transparent", WebkitTextStroke: "2px #6f6a78" }}>
            {"KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL · KÉZZEL ·"}
          </div>
          <div style={{ position: "absolute", left: "540px", top: "190px", width: "360px", height: "450px", opacity: v.o.s2card }}>
            <img src="/marcsi-fej.webp" alt="Andor Marcsi, fekete-fehérben" style={{ width: "360px", height: "450px", objectFit: "contain", filter: "grayscale(1)", display: "block" }} />
            <span style={{ position: "absolute", left: "50%", bottom: "-18px", transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "8px 14px", borderRadius: "999px", background: "#141216", color: "#ffffff", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.14em" }}>
              {"ELŐTTE · KÉZZEL, ÓRÁKIG"}
            </span>
          </div>
        </div>
        <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", clipPath: `inset(0 ${v.wipe.r}px 0 0)` }}>
          <div style={{ position: "absolute", left: "0", top: "140px", whiteSpace: "nowrap", transform: `translateX(${v.rows.a}px)`, fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "150px", lineHeight: "1", letterSpacing: "-0.04em", color: "#ffffff" }}>
            {"GYORSABBAN · GYORSABBAN · GYORSABBAN · GYORSABBAN ·"}
          </div>
          <div style={{ position: "absolute", left: "0", top: "320px", whiteSpace: "nowrap", transform: `translateX(${v.rows.b}px)`, fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "150px", lineHeight: "1", letterSpacing: "-0.04em", color: "#e47a52" }}>
            {"ELŐRÉBB · ELŐRÉBB · ELŐRÉBB · ELŐRÉBB · ELŐRÉBB · ELŐRÉBB ·"}
          </div>
          <div style={{ position: "absolute", left: "0", top: "500px", whiteSpace: "nowrap", transform: `translateX(${v.rows.c}px)`, fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "150px", lineHeight: "1", letterSpacing: "-0.04em", color: "#ffffff" }}>
            {"GYORSABBAN · GYORSABBAN · GYORSABBAN · GYORSABBAN ·"}
          </div>
          <div style={{ position: "absolute", left: "540px", top: "190px", width: "360px", height: "450px", opacity: v.o.s2card }}>
            <img src="/marcsi-fej.webp" alt="Andor Marcsi, színesben" style={{ width: "360px", height: "450px", objectFit: "contain", display: "block" }} />
            <span style={{ position: "absolute", left: "50%", bottom: "-18px", transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "8px 14px", borderRadius: "999px", background: "#e47a52", color: "#141216", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.14em" }}>
              {"UTÁNA · ELŐRÉBB"}
            </span>
          </div>
        </div>
        <p style={{ position: "absolute", left: "0", right: "0", top: "730px", margin: "0", textAlign: "center", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "700", fontSize: "28px", letterSpacing: "-0.02em", color: "#ffffff" }}>
          {"Amíg a konkurencia még gépel, te már a következő ügyfélnél tartasz."}
        </p>
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", opacity: v.o.s3 }}>
        <p style={{ position: "absolute", left: "120px", top: "120px", margin: "0", fontFamily: "'DM Mono', monospace", fontSize: "14px", letterSpacing: "0.14em", color: "#c8c4cf" }}>
          {"AMIT MEGTANULSZ"}
        </p>
        <h2 style={{ position: "absolute", left: "120px", top: "148px", margin: "0", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "72px", lineHeight: "1", letterSpacing: "-0.045em", color: "#ffffff" }}>
          {"A káoszból "}
          <span style={{ color: "#f4a582" }}>
            {"rend."}
          </span>
        </h2>
        <p style={{ position: "absolute", left: "960px", top: "150px", margin: "0", width: "360px", fontSize: "17px", lineHeight: "1.55", color: "#c8c4cf" }}>
          {"Ajánlat, e-mail, riport, jegyzet. Megmutatom, hogyan add át Claude-nak a piszkozatot – és mi marad nálad."}
        </p>
        {(v.cards || []).map((c: any, cIdx: number) => (
          <Fragment key={cIdx}>
            <div style={{ position: "absolute", left: `${c.l}px`, top: `${c.tp}px`, width: "260px", height: "150px", boxSizing: "border-box", padding: "18px 20px", borderRadius: "20px", background: "#ffffff", color: "#141216", transform: `rotate(${c.rot}deg) scale(${c.sc})`, boxShadow: `0 ${c.sh}px ${c.sb}px rgba(0,0,0,.45)`, display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.14em", color: "#39363f" }}>
                  {c.kind}
                </span>
                <span style={{ position: "relative", width: "104px", height: "26px" }}>
                  <span style={{ position: "absolute", right: "0", top: "0", height: "26px", padding: "0 10px", borderRadius: "999px", border: "1.5px dashed #8a8592", boxSizing: "border-box", display: "inline-flex", alignItems: "center", fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.12em", color: "#39363f", opacity: c.draft }}>
                    {"PISZKOZAT"}
                  </span>
                  <span style={{ position: "absolute", right: "0", top: "0", height: "26px", padding: "0 10px", borderRadius: "999px", background: "#e47a52", display: "inline-flex", alignItems: "center", gap: "6px", fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.12em", color: "#141216", opacity: c.done }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#141216" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12l5 5 9-10">
                      </path>
                    </svg>
                    {"KÉSZ"}
                  </span>
                </span>
              </div>
              <span style={{ fontFamily: "Poppins, Arial, sans-serif", fontWeight: "700", fontSize: "19px", lineHeight: "1.15", letterSpacing: "-0.02em" }}>
                {c.title}
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "auto" }}>
                <span style={{ height: "6px", width: `${c.w1}%`, borderRadius: "999px", background: c.lc }}>
                </span>
                <span style={{ height: "6px", width: `${c.w2}%`, borderRadius: "999px", background: c.lc }}>
                </span>
              </span>
            </div>
          </Fragment>
        ))}
        <span style={{ position: "absolute", left: "246px", top: "716px", height: "48px", padding: "0 20px", borderRadius: "999px", borderBottomLeftRadius: "8px", background: "#ffffff", color: "#141216", display: "inline-flex", alignItems: "center", fontWeight: "700", fontSize: "16px", opacity: v.o.s3av }}>
          {"Megmutatom, hogyan."}
        </span>
        <p style={{ position: "absolute", left: "0", right: "0", top: "742px", margin: "0", paddingLeft: "300px", textAlign: "center", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "700", fontSize: "26px", letterSpacing: "-0.02em", color: "#ffffff", opacity: v.o.s3cap }}>
          {"Ugyanaz a munka. Csak már nem te gépeled végig."}
        </p>
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", opacity: v.o.chat }}>
        <p style={{ position: "absolute", left: "120px", top: "200px", margin: "0", fontFamily: "'DM Mono', monospace", fontSize: "14px", letterSpacing: "0.14em", color: "#c8c4cf" }}>
          {"ÍGY NÉZ KI A GYAKORLATBAN"}
        </p>
        <h2 style={{ position: "absolute", left: "116px", top: "234px", margin: "0", width: "520px", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "64px", lineHeight: "1.02", letterSpacing: "-0.045em", color: "#ffffff" }}>
          {"Egy kérés. "}
          <span style={{ color: "#f4a582" }}>
            {"Kész ajánlat."}
          </span>
        </h2>
        <p style={{ position: "absolute", left: "120px", top: "410px", margin: "0", width: "460px", fontSize: "18px", lineHeight: "1.6", color: "#c8c4cf" }}>
          {"Nem kell parancsokat tanulnod. Magyarul leírod, mit szeretnél, Claude megírja az első változatot – te csak átnézed és elküldöd."}
        </p>
        <div style={{ position: "absolute", left: "700px", top: "130px", width: "620px", height: "640px", boxSizing: "border-box", borderRadius: "24px", background: "#1d1a20", border: "1px solid #2e2b35" }}>
          <div style={{ position: "absolute", left: "28px", right: "28px", top: "22px", display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#e47a52" }}>
            </span>
            <span style={{ fontWeight: "700", fontSize: "16px" }}>
              {"Claude"}
            </span>
            <span style={{ marginLeft: "auto", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.14em", color: "#c8c4cf" }}>
              {"ÚJ BESZÉLGETÉS"}
            </span>
          </div>
          <div style={{ position: "absolute", left: "28px", right: "28px", top: "64px", height: "1px", background: "#2e2b35" }}>
          </div>
          <div style={{ position: "absolute", right: "28px", top: "92px", width: "400px", boxSizing: "border-box", padding: "16px 20px", borderRadius: "20px", borderBottomRightRadius: "6px", background: "#2e2b35", fontSize: "16px", lineHeight: "1.5", color: "#ffffff" }}>
            {"Írj árajánlatot egy új ügyfélnek: 3 napos irodafestés, anyaggal együtt. Barátságos, de határozott hangnemben."}
          </div>
          <div style={{ position: "absolute", left: "28px", top: "450px", display: "flex", gap: "8px", opacity: v.o.chips }}>
            <span style={{ height: "34px", padding: "0 14px", borderRadius: "999px", border: "1px solid #4a4652", display: "inline-flex", alignItems: "center", fontSize: "14px" }}>
              {"Rövidebben"}
            </span>
            <span style={{ height: "34px", padding: "0 14px", borderRadius: "999px", border: "1px solid #4a4652", display: "inline-flex", alignItems: "center", fontSize: "14px" }}>
              {"Hivatalosabban"}
            </span>
            <span style={{ height: "34px", padding: "0 14px", borderRadius: "999px", border: "1px solid #4a4652", display: "inline-flex", alignItems: "center", fontSize: "14px" }}>
              {"Másolás"}
            </span>
          </div>
          <div style={{ position: "absolute", left: "28px", right: "28px", bottom: "24px", display: "flex", gap: "10px", alignItems: "center" }}>
            <label htmlFor="mo-chat" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>
              {"Üzenet Claude-nak"}
            </label>
            <input id="mo-chat" type="text" placeholder="Írj Claude-nak…" style={{ flexGrow: "1", height: "52px", boxSizing: "border-box", padding: "0 20px", borderRadius: "999px", border: "1px solid #4a4652", background: "#141216", color: "#ffffff", font: "inherit", fontSize: "15px" }} />
            <button type="button" aria-label="Küldés" style={{ width: "52px", height: "52px", borderRadius: "50%", border: "0", background: "#e47a52", display: "grid", placeItems: "center", cursor: "pointer" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#141216" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6">
                </path>
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", background: "#f4efe8", clipPath: `circle(${v.flood.r}px at ${v.flood.x}px ${v.flood.y}px)`, opacity: v.flood.op }}>
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", opacity: v.o.s4, color: "#141216" }}>
        <p style={{ position: "absolute", left: "120px", top: "190px", margin: "0", fontFamily: "'DM Mono', monospace", fontSize: "14px", letterSpacing: "0.14em", color: "#141216" }}>
          {"KI TANÍT?"}
        </p>
        <h2 style={{ position: "absolute", left: "120px", top: "224px", margin: "0", width: "560px", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "700", fontSize: "64px", lineHeight: "1.02", letterSpacing: "-0.04em", color: "#141216" }}>
          {"Nem elméletet tanítok. "}
          <span style={{ color: "#a8471f" }}>
            {"Működő folyamatot."}
          </span>
        </h2>
        <p style={{ position: "absolute", left: "120px", top: "440px", margin: "0", width: "520px", fontSize: "18px", lineHeight: "1.6", color: "#39363f" }}>
          {"Marketinges háttérrel, a legfrissebb tudással, valós céges környezetben tesztelve. Amit az ügyfeleimnél beállítok és bevált, azt tanítom meg neked – lépésről lépésre."}
        </p>
        <svg aria-hidden="true" className="mo-spin" width="720" height="720" viewBox="0 0 720 720" style={{ position: "absolute", left: "650px", top: "90px", overflow: "visible" }}>
          <defs>
            <path id="moRing" d="M360,360 m-236,0 a236,236 0 1,1 472,0 a236,236 0 1,1 -472,0">
            </path>
          </defs>
          <text textLength="1475" lengthAdjust="spacing" style={{ fontFamily: "'DM Mono', monospace", fontSize: "21px", fontWeight: "500", letterSpacing: "0.06em", fill: "#141216" }}>
            <textPath href="#moRing">
              {"MARKETINGES HÁTTÉRREL · LEGFRISSEBB TUDÁS · VALÓS KÖRNYEZETBEN TESZTELVE · KÓD NÉLKÜL ·"}
            </textPath>
          </text>
        </svg>
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", opacity: v.o.s5, pointerEvents: v.o.s5pe }}>
        <p style={{ position: "absolute", left: "120px", top: "170px", margin: "0", fontFamily: "'DM Mono', monospace", fontSize: "14px", letterSpacing: "0.14em", color: "#c8c4cf" }}>
          {"KÉSZEN ÁLLSZ?"}
        </p>
        <div style={{ position: "absolute", left: "106px", top: "198px", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "240px", lineHeight: "1", letterSpacing: "-0.055em", whiteSpace: "nowrap", color: "#ffffff" }}>
          {"Kezdjük"}
          <span ref={endRef} data-kkv-end="" style={{ display: "inline-block", width: "60px", height: "60px", marginLeft: "14px", borderRadius: "50%", background: "#e47a52", opacity: v.endAnchorOp }}>
          </span>
        </div>
        <div style={{ position: "absolute", left: "124px", top: "448px", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "56px", lineHeight: "1", letterSpacing: "-0.04em", color: "#f4a582" }}>
          {"Legyél a csapat tagja."}
        </div>
        <p style={{ position: "absolute", left: "120px", top: "548px", margin: "0", width: "560px", fontSize: "20px", lineHeight: "1.6", color: "#c8c4cf" }}>
          {"Havi 14 990 Ft: 77 lecke (hetente 2 új), letölthető skillek és útmutatók, és AI-segéd, ha elakadsz."}
        </p>
        <div style={{ position: "absolute", left: "120px", top: "650px", display: "flex", gap: "16px" }}>
          <a href="/elofizetes" style={{ display: "inline-flex", alignItems: "center", height: "56px", padding: "0 28px", borderRadius: "999px", background: "#ffffff", color: "#141216", fontWeight: "700", fontSize: "16px", textDecoration: "none" }}>
            {"Csatlakozom – 14 990 Ft/hó"}
          </a>
          <a href="/kurzusok" style={{ display: "inline-flex", alignItems: "center", height: "56px", padding: "0 28px", borderRadius: "999px", border: "2px solid #ffffff", boxSizing: "border-box", color: "#ffffff", fontWeight: "700", fontSize: "16px", textDecoration: "none" }}>
            {"Mit kapok?"}
          </a>
        </div>
        <span />
      </div>
      <div aria-hidden="true" className={`kkv-pont ${v.p.cls}`} style={{ position: "absolute", overflow: "hidden", left: `${v.p.l}px`, top: `${v.p.t}px`, width: `${v.p.w}px`, height: `${v.p.h}px`, borderRadius: `${v.p.r}px`, boxSizing: "border-box", border: `${v.p.bw}px solid #e47a52`, background: `rgba(228,122,82,${v.p.fill})`, boxShadow: `0 0 ${v.p.glow}px ${v.p.gs}px rgba(241,150,112,.55)` }}>
        <div style={{ position: "absolute", inset: "0", borderRadius: "inherit", background: "radial-gradient(circle at 32% 28%, #ffffff 0, #ffd9c7 9%, #f19670 34%, #e47a52 58%, #8a3518 100%)", opacity: v.p.gloss }}>
        </div>
        <div style={{ position: "absolute", left: "22px", top: "24px", display: "flex", gap: "7px", opacity: v.p.typing }}>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#141216" }}>
          </span>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#141216", opacity: ".6" }}>
          </span>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#141216", opacity: ".3" }}>
          </span>
        </div>
        <div style={{ position: "absolute", left: "22px", top: "18px", width: "436px", fontSize: "16px", lineHeight: "1.5", color: "#141216", opacity: v.p.chatOp }}>
          {v.chatText}
          <span className="mo-caret" style={{ display: "inline-block", width: "2px", height: "17px", marginLeft: "2px", verticalAlign: "-3px", background: "#141216" }}>
          </span>
        </div>
      </div>
      <div style={{ position: "absolute", left: `${v.m.l}px`, top: `${v.m.t}px`, width: `${v.m.w}px`, height: `${v.m.h}px`, borderRadius: `${v.m.r}px`, overflow: "hidden", background: `rgba(255,255,255,${v.m.card})`, opacity: v.m.op }}>
        <img src="/marcsi-fej.webp" alt="Andor Marcsi" style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 50%", opacity: v.m.a }} />
        <img src="/marcsi-fej.webp" alt="" style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "100%", objectFit: "contain", filter: "grayscale(1)", opacity: v.m.b }} />
        <img src="/marcsi-fej.webp" alt="" style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "100%", objectFit: "contain", opacity: v.m.c }} />
        <img src="/marcsi-fej.webp" alt="" style={{ position: "absolute", left: "0", top: "0", width: "100%", height: "100%", objectFit: "contain", opacity: v.m.d }} />
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", opacity: v.o.s1 }}>
        <p style={{ position: "absolute", left: "120px", top: "150px", margin: "0", fontFamily: "'DM Mono', monospace", fontSize: "14px", letterSpacing: "0.14em", color: "#141216", opacity: v.o.s1sub }}>
          {"CLAUDE KKV-KNAK · AMIHEZ NEM KELL PROGRAMOZÓ"}
        </p>
        <div style={{ position: "absolute", left: `${v.s1.a}px`, top: "190px", whiteSpace: "nowrap", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "230px", lineHeight: "1", letterSpacing: "-0.055em", color: "#141216" }}>
          {"kód"}
        </div>
        <div style={{ position: "absolute", left: `${v.s1.b}px`, top: "410px", whiteSpace: "nowrap", fontFamily: "Poppins, Arial, sans-serif", fontWeight: "800", fontSize: "230px", lineHeight: "1", letterSpacing: "-0.055em", color: "#141216" }}>
          {"nélkül"}
          <span className="mo-dotb" style={{ display: "inline-block", width: "0.17em", height: "0.17em", marginLeft: "0.03em", borderRadius: "50%", background: "#ffffff" }}>
          </span>
        </div>
        <p style={{ position: "absolute", left: "120px", top: "700px", margin: "0", width: "620px", fontSize: "20px", lineHeight: "1.6", color: "#141216", opacity: v.o.s1sub }}>
          {"Nem kell programozónak lenned. Ha tudsz e-mailt írni, Claude-dal is tudsz dolgozni – megmutatom, hogyan."}
        </p>
      </div>
      <div style={{ position: "absolute", left: "0", top: "0", height: "3px", width: `${v.prog}%`, background: v.navC }}>
      </div>
      <nav aria-label="Fő navigáció" style={{ position: "absolute", left: "56px", right: "56px", top: "28px", display: "flex", alignItems: "center", gap: "36px" }}>
        <a href="/" style={{ fontFamily: "Poppins, Arial, sans-serif", fontWeight: "700", fontSize: "22px", letterSpacing: "-0.03em", color: v.navC, textDecoration: "none" }}>
          {"andormarcsi"}
          <span style={{ color: "#e47a52" }}>
            {"."}
          </span>
        </a>
        <span style={{ flexGrow: "1" }}>
        </span>
        <a href="/kurzusok" style={{ color: v.navC, textDecoration: "none", fontWeight: "500" }}>
          {"Tudástár"}
        </a>
        <a href="/polysuli" style={{ color: v.navC, textDecoration: "none", fontWeight: "500" }}>
          {"PolySuli"}
        </a>
        <a href="/mentorprogram" style={{ color: v.navC, textDecoration: "none", fontWeight: "500" }}>
          {"Mentorprogram"}
        </a>
        <a href="/vallalati-oktatas" style={{ color: v.navC, textDecoration: "none", fontWeight: "500" }}>
          {"Vállalati oktatás"}
        </a>
        <a href="/elofizetes" style={{ color: v.navC, textDecoration: "none", fontWeight: "500" }}>
          {"Előfizetés"}
        </a>
        <a href="/belepes" style={{ display: "inline-flex", alignItems: "center", height: "44px", padding: "0 22px", borderRadius: "999px", border: `2px solid ${v.navC}`, boxSizing: "border-box", color: v.navC, fontWeight: "700", textDecoration: "none" }}>
          {"Belépés"}
        </a>
      </nav>
      <div aria-hidden="true" style={{ position: "absolute", left: "0", top: "0", width: "1440px", height: "900px", pointerEvents: "none", opacity: ".7" }}>
        <div style={{ position: "absolute", left: "20px", top: "92px", width: "22px", height: "22px", borderLeft: `2px solid ${v.navC}`, borderTop: `2px solid ${v.navC}` }}>
        </div>
        <div style={{ position: "absolute", right: "20px", top: "92px", width: "22px", height: "22px", borderRight: `2px solid ${v.navC}`, borderTop: `2px solid ${v.navC}` }}>
        </div>
        <div style={{ position: "absolute", left: "20px", bottom: "20px", width: "22px", height: "22px", borderLeft: `2px solid ${v.navC}`, borderBottom: `2px solid ${v.navC}` }}>
        </div>
        <div style={{ position: "absolute", right: "20px", bottom: "20px", width: "22px", height: "22px", borderRight: `2px solid ${v.navC}`, borderBottom: `2px solid ${v.navC}` }}>
        </div>
      </div>
      <div style={{ position: "absolute", left: "120px", right: "120px", bottom: "40px", height: "44px", opacity: v.o.hud, color: v.navC, fontFamily: "'DM Mono', monospace", fontSize: "12px", letterSpacing: "0.14em" }}>
        <span style={{ position: "absolute", left: "0", top: "0" }}>
          {v.scene}
        </span>
        <span style={{ position: "absolute", right: "0", top: "0" }}>
          {v.tc}{" · CLAUDE KKV-KNAK"}
        </span>
        <div aria-hidden="true" style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "14px", borderBottom: `1px solid ${v.navC}` }}>
          {(v.ticks || []).map((k: any, kIdx: number) => (
            <Fragment key={kIdx}>
              <span style={{ position: "absolute", left: `${k.l}px`, bottom: "0", width: "1px", height: `${k.h}px`, background: v.navC, opacity: ".6" }}>
              </span>
            </Fragment>
          ))}
          <span style={{ position: "absolute", left: `${v.marker}px`, bottom: "-5px", width: "10px", height: "10px", marginLeft: "-5px", borderRadius: "50%", background: "#e47a52", boxShadow: `0 0 0 2px ${v.navC}` }}>
          </span>
        </div>
      </div>
    </>
  );
}
