/* Rocco quiz "How's your home doing?" (Evin kaç puan?): texts, scoring and campaign settings.
 * Texts by Zeynep (12-02, founder approved): plan/web-test-evin-kac-puan-12-02.md. Page and engine: quiz.html, tr/quiz.html, quiz.js.
 * Questions 1-6 give 0-3 points (3 = most settled). Question 7 (who lives with you) and 8 (what would help) give no points:
 * they only set the extra line and the measurement segment. Shown score = round(points / 18 * 100); tier by shown score.
 * No health or diagnosis language, no "game", no "free" claim, no prices; no em dashes in visible text. */
window.QUIZ_DATA = {
  appUrl: "https://apps.apple.com/app/id6820277478",
  /* App Store Connect provider token for campaign links (pt). Empty until Deniz/the founder gives it; links then carry ct only. */
  pt: "129392602",
  ctMap: { instagram: "quiz-ig", ig: "quiz-ig", tiktok: "quiz-tt", tt: "quiz-tt", share: "quiz-share", meta: "quiz-meta", facebook: "quiz-meta", fb: "quiz-meta", youtube: "quiz-yt", yt: "quiz-yt" },
  ctDefault: "quiz-site",
  shareHost: "rocco.keremkaya.dev/quiz",
  en: {
    ui: {
      count: "{n} of {N}", back: "Back", label: "Your home score", outOf: "out of 100",
      explain: "A score for how settled your routine is, not for how clean your home is.",
      choreHead: "Your one thing this week",
      others: "Living with others? Send this to them and compare scores.",
      share: "Share", save: "Save card", fmtPost: "Post 4:5", fmtStory: "Story 9:16", fmtLabel: "Card size",
      retake: "Take it again",
      bridgeTitle: "Rocco helps you actually do it.",
      bridgeText: "Pick a chore, do it, send a photo. Rocco checks it, and your cozy home grows.",
      bridgeBtn: "See Rocco on the App Store",
      bridgeSmall: "7-day free trial, then a paid plan. Details on the App Store page.",
      qrText: "On a computer? Scan with your iPhone camera.", qrAlt: "QR code that opens Rocco on the App Store",
      note: "A light check-in about your routine. No account, no cookies. We count only your score, your result and two group answers (who you live with, what would help), never single answers.",
      saved: "Card saved", cardLabel: "My home", cardAsk: "How's yours?", shareText: "My home: {tier}. How's yours?"
    },
    questions: [
      { type: "score", q: "How does a normal day end at your place?",
        o: [["Most things are back where they belong", 3], ["A few things stay out", 2], ["Piles in a couple of spots", 1], ["I try not to look", 0]] },
      { type: "score", q: "You tidy up. A few days later...",
        o: [["It still looks good", 3], ["It slips a little", 2], ["It is back to how it was", 1], ["I rarely get to tidying", 0]] },
      { type: "score", q: "When you think about cleaning, where do you start?",
        o: [["I have a plan", 3], ["I roughly know", 2], ["I do not know where to start", 1], ["It all feels like too much", 0]] },
      { type: "score", q: "How much time can you give chores on a normal day?",
        o: [["15 minutes or more", 3], ["About 10 minutes", 2], ["About 5 minutes", 1], ["Most days, none", 0]] },
      { type: "score", q: "The chore you put off longest...",
        o: [["I do it soon after it shows up", 3], ["I get to it when it starts nagging me", 2], ["It waits until it is urgent", 1], ["It keeps piling up", 0]] },
      { type: "score", q: "A friend says they are coming over in an hour.",
        o: [["I am fine", 3], ["A quick 15 minute reset", 2], ["I would need the whole hour", 1], ["I would rather meet somewhere else", 0]] },
      { type: "group", q: "Who lives with you?",
        o: [["Just me", "alone"], ["A partner", "partner"], ["Family", "family"], ["Roommates", "roommates"]] },
      { type: "need", q: "What would help most right now?",
        o: [["A tiny first step", "tiny_step"], ["A clear list", "clear_list"], ["A reason to keep going", "reason"], ["Splitting it with someone", "split"]] }
    ],
    tiers: [
      { min: 0, key: "fresh_start", title: "Fresh start",
        body: "Your home does not need more effort. It needs a smaller plan. That is a good place to begin.",
        chore: "Make your bed. Two minutes, and the whole room looks different." },
      { min: 30, key: "warming_up", title: "Warming up",
        body: "You tidy, and it slips back. That usually means the routine is missing, not that you are.",
        chore: "Pick one spot that collects things, like a chair, the table or the floor by the door. Clear just that spot for 5 minutes, at the same time each day." },
      { min: 55, key: "mostly_steady", title: "Mostly steady",
        body: "You have a rhythm with a few gaps. One small push on the chore you avoid will tip it your way.",
        chore: "Do the chore you put off longest, once, for 10 minutes. Then stop." },
      { min: 80, key: "running_smoothly", title: "Running smoothly",
        body: "Your home mostly runs itself. The next step is keeping it that way without everything landing on you.",
        chore: "Pick the one chore that always ends up with you and give it a fixed day. If you share a home, ask someone to take one." }
    ]
  },
  tr: {
    ui: {
      count: "{n} / {N}", back: "Geri", label: "Ev puanın", outOf: "100 üzerinden",
      explain: "Evin ne kadar temiz olduğunu değil, ritminin ne kadar oturduğunu gösteren bir puan.",
      choreHead: "Bu haftanın tek işi",
      others: "Başkalarıyla mı yaşıyorsun? Bunu onlara gönder, puanları karşılaştırın.",
      share: "Paylaş", save: "Kartı kaydet", fmtPost: "Gönderi 4:5", fmtStory: "Hikâye 9:16", fmtLabel: "Kart boyutu",
      retake: "Yeniden çöz",
      bridgeTitle: "Rocco yapmana yardım eder.",
      bridgeText: "Bir iş seç, yap, fotoğrafını gönder. Rocco bakar, rahat evin büyür.",
      bridgeBtn: "Rocco'yu App Store'da gör",
      bridgeSmall: "7 gün ücretsiz deneme, sonra ücretli plan. Ayrıntılar App Store sayfasında.",
      qrText: "Bilgisayarda mısın? iPhone kameranla tara.", qrAlt: "Rocco'yu App Store'da açan QR kod",
      note: "Rutinine hafif bir bakış. Hesap yok, çerez yok. Yalnızca puanın, sonucun ve iki grup cevabın (kiminle yaşadığın, neyin işine yarayacağı) sayılır, tek tek cevapların asla.",
      saved: "Kart kaydedildi", cardLabel: "Evim", cardAsk: "Seninki nasıl?", shareText: "Evim: {tier}. Seninki nasıl?"
    },
    questions: [
      { type: "score", q: "Normal bir gün evinde nasıl biter?",
        o: [["Çoğu şey yerine döner", 3], ["Birkaç şey ortada kalır", 2], ["Birkaç yerde yığın olur", 1], ["Bakmamaya çalışırım", 0]] },
      { type: "score", q: "Toplarsın. Birkaç gün sonra...",
        o: [["Hâlâ iyi görünür", 3], ["Biraz bozulur", 2], ["Eski hâline döner", 1], ["Toplamaya nadiren sıra gelir", 0]] },
      { type: "score", q: "Temizliği düşününce nereden başlarsın?",
        o: [["Bir planım var", 3], ["Kabaca bilirim", 2], ["Nereden başlayacağımı bilmem", 1], ["Hepsi çok fazla gelir", 0]] },
      { type: "score", q: "Normal bir günde işlere ne kadar vakit ayırabilirsin?",
        o: [["15 dakika ve üstü", 3], ["Yaklaşık 10 dakika", 2], ["Yaklaşık 5 dakika", 1], ["Çoğu gün hiç", 0]] },
      { type: "score", q: "En çok ertelediğin iş...",
        o: [["Ortaya çıkınca kısa sürede yaparım", 3], ["Kafamı kurcalayınca yaparım", 2], ["Acil olana kadar bekler", 1], ["Birikmeye devam eder", 0]] },
      { type: "score", q: "Bir arkadaşın bir saat sonra geleceğini söylüyor.",
        o: [["Sorun yok", 3], ["15 dakikalık hızlı toparlama", 2], ["Bütün saati isterim", 1], ["Başka yerde buluşalım derim", 0]] },
      { type: "group", q: "Evde kimlerle yaşıyorsun?",
        o: [["Tek başıma", "alone"], ["Eşim ya da partnerim", "partner"], ["Ailem", "family"], ["Ev arkadaşlarım", "roommates"]] },
      { type: "need", q: "Şu an en çok ne işine yarardı?",
        o: [["Çok küçük bir ilk adım", "tiny_step"], ["Net bir liste", "clear_list"], ["Devam etmek için bir sebep", "reason"], ["İşi biriyle bölüşmek", "split"]] }
    ],
    tiers: [
      { min: 0, key: "fresh_start", title: "Yeni başlangıç",
        body: "Evin daha çok çabaya değil, daha küçük bir plana ihtiyaç duyuyor. Başlamak için iyi bir yer.",
        chore: "Yatağını topla. İki dakika, oda bambaşka görünür." },
      { min: 30, key: "warming_up", title: "Isınıyor",
        body: "Topluyorsun, bir süre sonra eski hâline dönüyor. Bu genelde senin değil, rutinin eksik olduğunu gösterir.",
        chore: "Bir şeylerin toplandığı tek bir yer seç (sandalye, masa, kapı önü). Her gün aynı saatte yalnız orayı 5 dakika boşalt." },
      { min: 55, key: "mostly_steady", title: "Büyük ölçüde oturmuş",
        body: "Bir ritmin var, birkaç boşluk kalmış. Kaçındığın işe küçük bir hamle dengeyi senin lehine çevirir.",
        chore: "En çok ertelediğin işi bir kez, 10 dakika yap. Sonra bırak." },
      { min: 80, key: "running_smoothly", title: "Yürüyor",
        body: "Evin büyük ölçüde kendi kendine yürüyor. Sıradaki adım, her şey sana kalmadan bunu sürdürmek.",
        chore: "Hep sana kalan tek işi seç ve ona sabit bir gün ver. Başkalarıyla yaşıyorsan, birinden bir işi almasını iste." }
    ]
  }
};
