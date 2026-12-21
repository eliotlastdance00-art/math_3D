# Yzygiderlik: dizaýn

Senesi: 2026-12-19. Ýagdaýy: eýesi başlamagy tabşyrdy ("hawa, yzygiderliklere başla", 2026-12-19). Dizaýn kararlary meniňki (eýesiniň tabşyrygy: frontend kararlaryny çeşmeler bilen özüm berýärin).

## 1. Näme we näme üçin

Yzygiderlik Math 3D-niň dördünji guraly (eýesiniň tertibi: Kesik, Matrisa, Funksiýa, yzygiderlikler, ähtimallyk, AI tutor). Talyp yzygiderligiň agzalaryny grafikde görýär we predeliň kesgitlemesini ε etrap bilen barlaýar.

**Kim üçin:** ýokary okuw jaýynyň talyplary, Matrisa we Funksiýa ýaly. "Yzygiderligiň predeli" "Ýokary matematika" dersiniň matematiki analiz bölüminiň başy [1, § 2.1].

**Esasy pikir kitapdan:** a san {xₙ} yzygiderligiň predeli, eger her bir ε > 0 üçin şeýle n₀ belgi tapylyp, n > n₀ bolanda |xₙ − a| < ε bolsa [1, sah. 185, 1-nji kesgitleme]. Kitap muny geometrik düşündirýär: a nokadyň islendik ε etrabynyň daşynda yzygiderligiň diňe tükenikli sany agzasy galýar [1, sah. 186]. Gural şu suraty janlandyrýar: ε kiçeldigiçe zolak daralýar, n₀ ulalýar, ýöne zolagyň daşynda hemişe tükenikli sany nokat galýar.

**Näme üçin 3D däl:**
- *Näme üçin bolýar?* Kitapdaky kesgitleme we onuň geometrik manysy san okunda (aralyk) we (n; xₙ) grafiginde düşündirilýär. Üçünji ölçeg täze zat öwretmeýär, diňe suraty kynlaşdyrýar.
- *Näme üçin bolanok?* Saýtyň ady "Math 3D", beýleki üç gural 3D. Bu gural tapawutly görner.
- Karar: 2D grafik. Galp 3D goşmak öwredişe peýda bermeýär. Giňişlikdäki yzygiderlik we ε şar (3D) kitapdaky § 2.1-de ýok, şonuň üçin 1-nji wersiýa girenok.

## 2. Maksatlar

- Talyp xₙ agzalaryny (n; xₙ) nokatlar hökmünde we san okundaky proýeksiýalary hökmünde görýär.
- Predel a we ε saýlanýar: (a − ε; a + ε) zolak çyzylýar, zolagyň daşyndaky agzalar bellenýär, n₀ görkezilýär.
- Ýygnanýan we dargaýan yzygiderlikleri, çäkli we monoton yzygiderlikleri tapawutlandyrýar [1, sah. 186–188].
- Ilki çaklaýar, soň görýär (Predict, Observe, Explain), beýleki gurallar ýaly.
- Taýýar mysallar (kitapdan) we öz formulasy (n üýtgeýänli).
- Mugallym üçin ýumuş kagyzy: çap we PNG.
- Türkmen, rus, iňlis dilleri.

**Maksat däl (1-nji wersiýa):** hatarlar, funksiýanyň predeli, Koşi kriteriýasy, ýokarky/aşaky predeller, giňişlikdäki yzygiderlikler, progressiýalaryň jemi.

**Bolmaly däl:**
- Öz formulasynyň predeli "takyk" diýlip görkezilmeli däl. Kompýuter tükenikli sany agzany barlaýar, şonuň üçin öz formulasynda predeli talyp özi saýlaýar. Gural diňe barlanan agzalar barada aýdýar: "n ≤ 1000 barlandy".
- Kesgitlenmedik agza (mysal üçin 1/(n − 3) üçin n = 3) ýalňyş nokat bolup çyzylmaly däl.
- Beýleki gurallar bozulmaly däl.

## 3. Ekran

Beýleki gurallaryň tertibi: çepde surat, sagda dolandyryş; telefonda surat ýokarda saklanýar.

- **Surat:** grafik. Kese ok n (1…N, N = 40), dik ok xₙ. Agzalar tegelek nokatlar. Dik okuň ýanynda san oky zolagy: her agzanyň proýeksiýasy kiçi çyzyk (kitapdaky geometrik many). y = a gorizontal çyzyk, (a − ε; a + ε) reňkli zolak. Zolagyň daşyndaky nokatlar başga reňkde. n₀-da dik kesik çyzyk.
- **Sagda:**
  - Tertip: Ýumuş / Erkin.
  - Erkin: taýýar mysallar, "xₙ =" formula meýdany, predel a (taýýar mysalda kitapdaky baha, öz formulasynda talyp girizýär), ε saýlawy (1; 0,5; 0,1; 0,05; 0,01: kitapdaky 0,1 we 0,01 mysallary [1, sah. 186]).
  - Okalýan netije: "n > n₀ = 10 bolanda ähli agzalar a-nyň ε etrabynda. Etrabyň daşynda 10 agza bar." Ýa-da "n ≤ 1000 aralygynda zolakdan çykýan agzalar gutarmaýar: a predel däl ýa-da ε üçin n₀ 1000-den uly."
  - Häsiýetler: çäkli, monoton (taýýar mysallar üçin kitapdaky netije; öz formulasy üçin "barlanan agzalarda").

**Taýýar mysallar** [1, sah. 185–189, kitabyň suratyndan barlandy]: 1 + 1/n (1-nji mysal, predel 1), 1/n, (−1)ⁿ/n², cos πn, 1 + (−1)ⁿ (bölümiň başyndaky dört mysal), (5n² − 2n + 3)/(6n² + 7n − 9) (2-nji mysal, predel 5/6), (1 + 1/n)ⁿ (predel e), n² (aşakdan çäkli, ýokardan çäkli däl).

## 4. Ýumuşlar

Dört görnüşli sorag, her gezek başga görnüş (Matrisa we Funksiýa ýaly):
1. **Ýygnanýarmy?** ýygnanýan / dargaýan. Maşgalalar: p(n)/q(n) (derejeleri boýunça), qⁿ, (−1)ⁿ/n, (−1)ⁿ, cos nπ.
2. **Predeli näçä deň?** Derejeleri deň p(n)/q(n): baş koeffisiýentleriň gatnaşygy [1, sah. 187, 2-nji mysal]; a + k/n: a. Wariantlar: dogry jogap we ýaýran ýalňyşlar (iň kiçi agzalaryň gatnaşygy, 0, 1, ∞ däl san).
3. **ε üçin n₀ näçe?** xₙ = a + k/n, ε = 0,1 ýa-da 0,01: iň kiçi n₀ = ⌊|k|/ε⌋ (kitapdaky 1-nji mysal: k = 1, ε = 0,1 → n₀ = 10).
4. **Monotonmy?** artýan / kemelýän / monoton däl [1, sah. 188].

Jogapdan öň diňe ilkinji 5 agza çyzylýar: doly grafik jogaby açyp goýardy. Jogapdan soň galan agzalar, zolak we n₀ görkezilýär, düşündiriş ýazylýar.

## 5. Tehniki kararlar

- Formula okaýjy (Funksiýa üçin ýazylan, `eval` ýok) üýtgeýänleriň sanawyny kabul eder: Funksiýada x, y; Yzygiderlikde n.
- Hasaplama domain gatlakda: agzalar, n₀ (tükenikli aralykda), monotonlyk we çäklilik barlagy. Ýumuş generatory application gatlakda, jogaplar takyk (bitin we rasional sanlar).
- Surat SVG, `savePicture` bilen kagyza geçýär (diňe rect, polygon, line, circle, text).

## 6. Adalgalar

Kitapdan [1, § 2.1]: yzygiderlik, agza, umumy agza, predel, ε etrap, belgi (nomer) n₀, ýygnanýan, dargaýan, ýokardan (aşakdan) çäkli, çäkli, kemelmeýän, artmaýan, artýan, kemelýän, monoton.

## 7. Işiň tertibi

1. Menýu, salgy `#yzygiderlik`, formula okaýjyda n, domain hasaplamalary.
2. Surat: grafik, san oky, ε zolak, n₀; Erkin tertip.
3. Ýumuşlar.
4. Ýumuş kagyzy.
5. Telefon, klawiatura, dil barlagy.

Her ädimden soň: lokal synaglar, skrinşot, main-e commit, push, CI barlagy.

## Çeşmeler

[1] Gurbanmämmedow N., Aşyrow O., Aşyrow A., Geldiýew B. *Ýokary matematika I.* Ýokary okuw mekdepleri üçin okuw gollanmasy. Aşgabat, 2010. <https://kitaphana.net/book/1207>. § 2.1 "Yzygiderligiň predeli", kitapdaky sah. 185–189.
