---
name: avlu-motion
description: avlu sayfasına animasyon, geçiş ya da kaydırma anlatımı ekler veya fazlasını temizler. Kullanıcı "animasyon ekle", "hareketli olsun", "Apple gibi kaydırma", "scroll efekti" ya da "çok hareketli" dediğinde kullan.
---

# Hareket

`.claude/avlu/hareket.md` dosyasını oku.

1. **Ne anlatacak?** Tek cümleyle yaz: "Lambanın ışığı gün içinde değişiyor". Cümle yoksa hareket ekleme, kullanıcıya nedenini söyle.
2. **Say.** Sayfadaki `Reveal`, `StickyScroll` ve `animate-` kullanımlarını bul. `Reveal` üçten fazlaysa önce azalt.
3. **En basit aracı seç:**
   - Durum değişimi → CSS `transition` ve süre token'ı (`duration-base`, `duration-enter`, `duration-exit`)
   - Adım adım anlatım → `npx avlu-kit add sticky-scroll`
   - Kaydırmaya bağlı sürekli değişim → `useScrollProgress` ve `--progress`
     ```tsx
     const ref = useScrollProgress<HTMLDivElement>()
     <div ref={ref} className="h-[250svh]">
       <div className="sticky top-0 h-svh" style={{ opacity: 'calc(1 - var(--progress))' }} />
     </div>
     ```
   - Ziyaretçinin kendisinin denediği bir kontrol (kaydırıcı, renk seçimi) çoğu zaman otomatik animasyondan iyidir.
4. **Dene.** Hareket azaltılmışken içerik eksiksiz mi? (`avlu.spec.ts` içindeki "açılış" testi bunu ölçer.) Telefonda sahne ekranın yarısından çoğunu kaplayıp metni itiyor mu? Hızlı kaydırınca doğru adımda mı duruyor?
