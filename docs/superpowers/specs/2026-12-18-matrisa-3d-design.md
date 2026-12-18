# Matrisa 3D: dizaýn

Senesi: 2026-12-18. Ýagdaýy: eýesi tassyklady (2026-12-18).

## 1. Näme we näme üçin

Matrisa 3D Math 3D-niň ikinji guraly. Talyp 3×3 matrisanyň sanlaryny ýazýar we giňişligiň nähili üýtgeýändigini görýär: kub süýnýär, aýlanýar, gyşarýar, ýasy bolýar ýa-da aýna şekili ýaly öwrülýär.

**Kim üçin:** ýokary okuw jaýynyň talyplary (eýesiniň karary, 2026-12-18). Türkmenistanda çyzykly algebra we wektor algebrasy ýokary okuw jaýynyň "Ýokary matematika" dersine girýär: şu atly okuw kitaplary bar [1], [2].

**Näme üçin gerek:** kitapda matrisa diňe sanlar tablisasy bolup görünýär. Talyp "kesgitleýji" sözüni formula bilen ýatlaýar, ýöne onuň göwrümiň näçe esse üýtgeýändigini aňladýandygyny görmeýär. Matrisa 3D şony görkezýär.

**Taýýar gurallar bar** [5], [6], [7], ýöne olaryň hiç biri türkmençe däl we "ilki çakla, soň gör" usulyny ulanmaýar. Ýumuş kagyzy hem ýok. Biziň tapawudymyz şu üçüsi.

## 2. Maksatlar

- Matrisanyň her sütüniniň bir okuň (i, j, k) nirä gidýändigini görkezýändigine talyp düşünýär.
- Kesgitleýjiniň göwrümiň näçe esse üýtgeýändigini görkezýändigine düşünýär: 0 bolsa ýasy, noldan kiçi bolsa aýna şekili.
- Ilki çaklaýar, soň görýär. Bu usul "Predict, Observe, Explain" diýlip atlandyrylýar [3], [4]. Kesik 3D-de hem şeýle.
- Mugallym ýumuşy çap edip ýa-da surat edip alýar.
- Türkmen, rus, iňlis dilleri.

**Maksat däl (1-nji wersiýa):** iki matrisany köpeltmek, ters matrisa, hususy wektorlar, 4×4 matrisa, deňlemeler ulgamy. Bular soňky wersiýalara.

**Bolmaly däl zatlar:** talyp sanlary ýazanda sahypa doňmaly däl; ýalňyş surat görkezmeli däl (mysal üçin, kesgitleýji 0 bolanda kub galyň görünmeli däl); Kesik 3D-ni bozmaly däl.

## 3. Talyp näme edýär

1. Matrisa 3D-ni ýokarky menýudan açýar.
2. Ekranda x, y, z oklary we birlik kub. Üç ok reňkli: i gyzyl, j ýaşyl, k gök. Matrisanyň sütünleri hem şol reňkde.
3. Matrisanyň 9 öýjügine san ýazýar ýa-da taýýar mysal saýlaýar.
4. Soraga jogap berýär, mysal üçin "Göwrüm näçe esse üýtgär?"
5. "Görkez" basýar: kub başky görnüşinden täze görnüşe haýal geçýär.
6. Netijäni görýär: göwrümiň üýtgeýşi, kesgitleýji, oklaryň täze ýeri.
7. "Täze ýumuş" başga matrisa berýär.
8. Mugallym ýumuş kagyzyny çap edýär.

## 4. Ekranlar

### Menýu

Kesik 3D we Matrisa 3D ýokarda iki salgy bolup durýar. Aýratyn baş sahypa ýok: saýt açylanda soňky ulanylan gural açylýar, ilkinji gezek Kesik 3D. Salgylar `#kesik` we `#matrisa`, şonuň üçin olary bellik edip ýa-da ugradyp bolýar.

```
Math 3D │ [Kesik]  Matrisa                        TK  RU  EN
Math 3D │ [Сечения]  Матрицы                      TK  RU  EN
Math 3D │ [Cross-sections]  Matrices              TK  RU  EN
```

Täzelendi 2026-12-18 (ulanyjy setiri düşnüksiz tapdy): «3D» diňe markada galýar, bölüm atlary okyjynyň dilindäki mekdep termini (kesik/сечение/cross-section [Kesik dizaýny, 3, sah. 133]; matrisa/матрица/matrix [1, sah. 43]). Marka bilen menýunyň arasynda inçe dik çyzyk. Esas: menýu ady tanyş, gysga we salgynyň aňyrsynda näme bardygyny aýdýan bolmaly (NN/g, «Menu-Design Checklist», nngroup.com/articles/menu-design/). Brauzer goýmasy: «<bölüm>: <düşündiriş> — Math 3D».

- **Näme üçin bolýar?** Bir basyş bilen geçilýär, artykmaç sahypa ýok.
- **Näme üçin bolanok?** Gural köpelende (Funksiýa 3D we başgalar) setir doldy. Şonda baş sahypa goşmaly bolar.

### Matrisa 3D sahypasy

Kesik 3D-niň gurluşy: çepde sahna, sagda panel, aşakda ýumuş kagyzy.

```
┌───────────────────────────────┬─────────────────────────┐
│        z                      │  Matrisa                │
│        │   k                  │  ┌ 2    0    0  ┐       │
│        │  ╱│                  │  │ 0    1   0,5 │       │
│        │ ╱ │  süýnen guty     │  └ 0    0    1  ┘       │
│        └────── y              │   i    j    k           │
│       ╱  i                    │  Taýýar: aýlamak ▾      │
│      x                        │                         │
│                               │  Göwrüm näçe esse       │
│  ──●──────── başky → täze     │  üýtgär?  [½] [1] [2]   │
└───────────────────────────────┴─────────────────────────┘
```

## 5. Matematika düzgünleri

- Matrisa A, nokat v → A·v. Sütünler A·i, A·j, A·k. Birlik matrisa E bilen belgilenýär [1, sah. 45].
- Göwrüm |det(A)| esse üýtgeýär. Üç wektoryň kesgitleýjisiniň absolýut ululygy olaryň üstünde gurlan parallelepipediň göwrümine deň; sagky bazisde položitel, çepkide otrisatel [1, sah. 98]. det(A) < 0: aýna şekili, kub "içi daşyna" öwrülýär, munuň görkezilişi aýdyň bolmaly.
- det(A) = 0: kub tekizlige ýa-da çyzyga ýasy bolýar. Ekranda galyňlygy ýok surat görünmeli.
- **Geçiş:** başky görnüşden täzä geçende (1 − t)·E + t·A ulanylýar. Ýöne aýlamakda bu ýol kuby ýarym ýolda kiçeldýär. Şonuň üçin islendik aýlaýan matrisada (AᵀA = E, det A = 1; talybyň özi ýazanda hem) burç t bilen ulalýar. 180° aýlamakda ok (A + E)/2-den alynýar. Bu tapawut testde barlanýar.
- Sanlar: −10-dan 10-a çenli, 0,5 ädim bilen. Onluk belgisi dile görä (5,5 ýa-da 5.5).
- Tötänleýin ýumuşlar: bitin sanlar −3-den 3-e çenli. Kesgitleýji 0, 1, −1 we başgalary deň paýlanýar.

## 6. Ýumuşlaryň görnüşleri (1-nji wersiýa)

1. **Göwrüm näçe esse üýtgär?** Dört jogap.
2. **Kub ýasy bolarmy?** Hawa / ýok.
3. **Aýna şekili ýaly öwrülermi?** Hawa / ýok.
4. **i, j, k nirä gider?** Koordinatalar saýlamak, kitapdaky ýaly (2; 3; 2) [1].

**Karar (M4):**
- 4-nji soragda surat däl-de koordinatalar. Ýalňyş jogaplaryň biri hemişe sütüniň ýerine **setir**: bu sorag şol ýalňyşlyk üçin.
- Göwrüm soragynda ýalňyş jogaplar ýaýran ýalňyşlyklardan: diagonalyň köpeltmek hasyly, diagonalyň jemi, |det| ± 1, 2·|det|.
- Ýumuş tertibinde süýşüriji çaklamadan öň öçük durýar (jogaby görkezmezlik üçin), ýöne ýerinde durýar, şonuň üçin sahypa bökmeýär.
- Her gezek başga görnüşli sorag gelýär. Erkin tertip ýumşuň matrisasyndan başlaýar.
- Jogapdan soň düşündiriş: det A-nyň bahasy we manysy.

Kesik 3D-däki ýaly, jogap düwmeleri diňe çaklama. Netijäni matrisa kesgitleýär.

**Iki tertip:**
- **Ýumuş:** matrisa berilýär, netije çaklamadan soň görünýär.
- **Erkin:** talyp öz sanlaryny ýazýar, kub şol bada üýtgeýär, sorag ýok. Kesik 3D-de nokady süýşürmek ýaly.

**Taýýar mysallar:** birlik matrisa, z okuň daşyndan 90° aýlamak, süýndürmek (2, 1, 1), gyşartmak, xy tekizligine görä aýna şekili, xy tekizligine proýeksiýa (det = 0).

**Karar (M5):** taýýar mysallar «Erkin» tertipde adaty saýlaw sanawynda (telefonda ykjam, hemmä tanyş). Mysal saýlananda geçiş başky kubdan oýnalýar. San ýazylsa, sanaw «Öz matrisam» bolýar. Erkin tertipde aşakda jonly ýazgy bar: det A we onuň manysy. Kesgitleýji üç onluk belgä çenli görkezilýär (0,5 ädimli sanlarda det 0,125-iň kratnysy, şonuň üçin takyk). Uly ekranda surat sütüni ekranyň beýikliginde berkidilýär: paneldäki tekstiň uzynlygy suraty ulaltmaýar ýa-da kiçeltmeýär.

## 7. Ýumuş kagyzy

Kesik 3D-niňki ýaly: bir SVG kagyz, çap we PNG. Ýumuşda matrisa we sorag, jogapda kubuň öňki we soňky çyzgysy we kesgitleýji.

**Karar (M6):** kagyza ekrandaky matrisa geçýär (ýumuş tertibinde ýumşuň matrisasy, erkin tertipde ýazylany) we suraty nähili aýlanan bolsa, şeýle çyzylýar. Ýumuşda dört sorag bar: det A, göwrüm näçe esse üýtgeýär, ýasymy ýa-da aýna şekilimi, A·i, A·j, A·k. Çyzgyda oklar we başky kub bar. Çäk (frame) jogapdaky bilen birmeňzeş, şonuň üçin talybyň çyzan täze kuby jogapdaky ýerine düşýär. Jogapda her soraga belgili jogap, täze kub, başky kub nokatly çyzyk bilen. Ady astynda «Topary» ýazylýar (talyplar üçin). Kagyz reňkleri diňe ak, gara we çal: PNG-ä öwürmek CSS üýtgeýänlerini okap bilmeýär. Kesik bilen umumy bölekler: `Worksheets` (çap, PNG, jogap düwmesi) we `Sheet` (indi tekstiň arasynda formula üçin orun berýär).

**Karar (M7, barlag):** telefonda surat diňe aşakda fokusly meýdana we onuň ýalňyşlyk ýazgysyna 120 px galanda berkidilýär (WCAG 2.2, 2.4.11 Focus Not Obscured). Görünýän beýiklik `visualViewport`-dan alynýar: ekran klawiaturasy, ulaltmak (200 %, 400 %) we pes ekran hasaba alynýar. Pes giň ekranda (ýatyk telefon) surat sütüni ekranyň beýikliginde, surat kiçelýär, süýşüriji we düwme bir setirde. Matrisa meýdançalary adaty tekst meýdany bolup galýar: iOS-da `inputmode="decimal"` we `"numeric"` klawiaturalarynda minus ýok (WebKit bug 193825), Parliament design system hem onluk sanlar üçin şol inputmode-lary maslahat bermeýär. Klawiatura bilen ähli düwmelere Tab bilen ýetilýär, fokus halkasy görünýär (barlandy). Hakyky telefonda, Safari-de we Firefox-da barlanmady.

## 8. Diller we adalgalar

Türkmen adalgalary [1] we [2] kitaplardan alyndy (sahypalar kitabyň öz belgisi).

| Türkmen | Rus | Iňlis | Çeşme |
|---|---|---|---|
| matrisa; setir; sütün; element | матрица; строка; столбец; элемент | matrix; row; column; entry | [1], sah. 43–44 |
| kwadrat matrisa | квадратная матрица | square matrix | [1], sah. 45 |
| esasy diagonal | главная диагональ | main diagonal | [1], sah. 45 |
| birlik matrisa (E) | единичная матрица | identity matrix | [1], sah. 45 |
| nul matrisa (O) | нулевая матрица | zero matrix | [1], sah. 44 |
| transponirlenen matrisa | транспонированная матрица | transpose | [1], sah. 45 |
| kesgitleýji (det A) | определитель | determinant | [1], sah. 43, 48 |
| wektor–sütün | вектор-столбец | column vector | [1], sah. 45 |
| ortlar i, j, k | орты | unit vectors i, j, k | [1], sah. 86; [2], sah. 181 |
| bazis; sagky / çepki bazis | базис; правый / левый | basis; right / left-handed | [1], sah. 86, 98 |
| gönüburçly dekart koordinatalar ulgamy | прямоугольная декартова система | Cartesian coordinates | [2], sah. 181 |
| parallelepipediň göwrümi | объём параллелепипеда | volume of a parallelepiped | [1], sah. 98 |
| çyzykly özgertme | линейное преобразование | linear transformation | [2], sah. 120 |

Bellikler:
- [1] "nul" ýazýar, "nol" däl. Saýtda şol ýazgy.
- Birlik matrisa I däl-de E: türkmen kitabyndaky ýaly.
- "Aýna şekili" adalga däl, düşündiriş sözi. Adalga "çepki bazis".

Rus we iňlis sözlemlerini dili gowy bilýän adam okamaly.

## 9. Gurmagyň ýollary

| Ýol | Artykmajy | Kemçiligi |
|---|---|---|
| **A. Şol saýtda, Kesik 3D bilen bir kod (saýlanan)** | 3D sahna, dil, ýumuş kagyzy, testler eýýäm bar | Saýt ulalýar; Kesik 3D-ni bozmazlyk üçin ünsli bolmaly |
| B. Aýratyn saýt | Kesik 3D-ä degmeýär | Şol bir zatlary ikinji gezek ýazmaly, iki salgy |
| C. Taýýar açyk kody almak (LinVis, MatVis) | Iň çalt | Ygtyýarnamasy görünmeýär [5], türkmençe ýok, biziň usulymyz ýok |

**Karar (meniň teklibim):** A. Kesik 3D-niň dizaýnynda react-three-fiber şu ädim üçin saýlanypdy.

## 10. Koduň gurluşy

```
src/
  domain/matrix.ts         3×3 matrisa, köpeltmek, kesgitleýji (React-siz)
  application/matrixTask   ýumuş döretmek, çaklamany barlamak
  presentation/
    pages/MatrixPage       Matrisa 3D
    scene/                 umumy sahna, oklar, ýasy surat
    worksheet/             umumy kagyz
```

- `domain` hiç zada bagly däl, öňküsi ýaly.
- Sahypa `#matrisa` salgyda açylýar.
- **Karar (M3):** sahna three.js däl-de SVG. Kub güberçek, şonuň üçin seredijä bakýan granlary çyzmak ýeterlik (Kesik 3D-niň `FlatScene`-i şeýle işleýär we WebGL suratyndan 1%-den az tapawutlanýar). Peýdasy: 937 kB 3D faýly ýüklenmeýär, WebGL-siz hem işleýär, sahypa derrew açylýar.
- Aýna şekili (det < 0): öňdäki granlar içki tarapyny görkezýär we Kesik 3D-däki kesigiň reňkinde (gyzyl) boýalýar. det = 0: ýasy surat ýarym-dury çyzylýar.
- i, j, k oklarynyň we matrisanyň sütünleriniň reňki birmeňzeş (kontrast ≥ 5,1 : 1).
- Telefonda surat we süýşüriji ýokarda berkidilýär (sözbaşy aşak gidýär), matrisa aşagynda ýazylýar: san ýazylanda kub görünip durýar.
- Kesik 3D-niň häzirki testleriniň hemmesi geçmeli.

## 11. Barlag

- Belli jogaplar: det(E) = 1; det(diag(2, 3, 4)) = 24; iki sütüni deň matrisada det = 0; iki setiri çalşyrylanda alamat üýtgeýär.
- Tötänleýin barlag: kubuň täze göwrümi = |det(A)|.
- Ekran: 360, 720, 1280 px; üç dil; açyk we garaňky tertip.
- 2–3 talyp düşündirişsiz synap görýär.

## 12. Işiň tertibi

Her ädim bir issue we bir PR, her ädimden soň görüp bolýan netije.

1. Menýu we `#kesik` / `#matrisa` salgylary (Kesik 3D üýtgemeýär)
2. Matrisa hasaplamasy we testleri
3. Sahna: oklar, kub, matrisa ýazmak, geçiş
4. Ýumuşlar: çaklamak, görkezmek, düşündiriş
5. Taýýar mysallar we "Täze ýumuş"
6. Ýumuş kagyzy
7. Telefon, klawiatura we dil barlagy

## 13. Açyk soraglar

- **Hosting:** saýt Türkmenistanda VPN-siz açylmaýar (GitHub Pages-iň salgylary ýapyk, 2026-12-18 barlandy). Matrisa 3D-ä hem şol täsir edýär. Bu ädimleri saklamaýar, ýöne talyplara ýetmezden öň çözülmeli.

## Çeşmeler

1. Gutlyýew G. Ýokary matematika (köplükler nazaryýeti, çyzykly algebra, wektor algebrasy, analitik geometriýa). TDU we AI, 2008, 155 sah.: <https://kitaphana.net/book/10>
2. Kömekow B. Çyzykly algebra we geometriýa. TDU, 2010: <https://kitaphana.net/book/13>
3. White R., Gunstone R. Probing Understanding. Falmer Press, 1992. Gysga beýany: <https://arbs.nzcer.org.nz/node/7187>
4. Predict, Explain, Observe, Explain (TU Delft): <https://interactivetextbooks.tudelft.nl/showthephysics/Pedagogy/PoE.html>
5. LinVis: <https://github.com/guoquan/LinVis>; MatVis: <https://github.com/shadanan/matvis>
6. Volume scaling 3D (kesgitleýji göwrüm hökmünde): <https://dmccreary.github.io/linear-algebra/sims/volume-scaling-3d>
7. linalg.dev: <https://www.github.com/cristianpjensen/linalg.dev>
8. W3C, Understanding SC 2.4.11 Focus Not Obscured (Minimum): <https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html>
9. WebKit bug 193825 (onluk klawiaturada minus ýok): <https://bugs.webkit.org/show_bug.cgi?id=193825>
10. UK Parliament design system, Text input: <https://designsystem.parliament.uk/forms/text-input/>
