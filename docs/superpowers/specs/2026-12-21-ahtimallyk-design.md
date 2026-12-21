# Ähtimallyk 3D: dizaýn

Senesi: 2026-12-21. Ýagdaýy: **tassyklandy** (2026-12-21), nusga görkezilenden soň.

## 1. Näme we näme üçin

Ähtimallyk Math 3D-niň bäşinji guraly (eýesiniň tertibi: Kesik, Matrisa, Funksiýa, yzygiderlikler, ähtimallyk, AI tutor).

**Kim üçin:** ýokary okuw jaýynyň talyplary, öňki üç gural ýaly. Üç türkmen okuw kitaby hem ýokary okuw jaýlary üçin [1], [2], [3].

**Esasy pikir: ähli mümkin netijeler bir 3D jisim bolýar.** Üç oýnalýan kubjagaz oklananda 6 · 6 · 6 = 216 netije bar. Her netije (a; b; c) giňişlikde bir kiçi kub. Bular bilelikde 6 × 6 × 6 kub bolýar: elementar wakalaryň giňişligi Ω [2, sah. 17]. Waka şol kubuň reňklenen bölegi, ähtimallyk bolsa reňklenen kublaryň paýy: P(A) = m/n [1, sah. 24].

- "Jemi 10": a + b + c = 10 tekizligiň kesigi. Bu Kesik 3D bilen göni baglanyşyk.
- "Hiç bolmanda bir 6": kubuň üç grany.
- "Üçüsi deň": kubuň diagonaly.

*Näme üçin bolýar?* Talyp m we n sanlaryny ýatlaman, sanap görýär. Bir surat ähli wakalara ýaraýar.
*Näme üçin bolanok?* Diňe deňmümkinçilikli netijeler üçin dogry. 3-den köp kubjagaz giňişlige sygmaýar. Kitap hem klassyky kesgitlemäniň çäklidigini belleýär [1, sah. 24].

## 2. Iki kesgitleme bir ekranda

1. **Klassyky:** P(A) = m/n [1, sah. 24]. 3D kub.
2. **Statistiki:** otnositel ýygylyk W(A) = m/n, m wakanyň ýüze çykan synaglarynyň sany, n ähli synaglar [1, sah. 24]. Synag köpeldigiçe W bir sana ymtylýar, şol sana ähtimallyk diýilýär [2, sah. 12]. "Okla" düwmesi 1, 10, 100, 1000 gezek (iň köp 10 000) oklaýar, W çyzygy P çyzygyna ýakynlaşýar.

Bu suratda W-niň çyzygy Yzygiderlikdäki ýaly görünýär. Tapawudy: ýakynlaşmak hökman däl-de, örän ähtimal. Şonuň üçin gural "n₀" görkezmeýär we "hökman girýär" diýmeýär.

## 3. Ekran

Beýleki gurallaryň tertibi: çepde surat (aýlanýar), sagda panel, telefonda surat ýokarda.

- **Surat:** netijeleriň kuby. Wakanyň netijeleri uly we reňkli, galanlary kiçijik, içi görünýär.
- **Erkin tertip:** zat (kubjagaz ýa-da teňňe), sany (1, 2, 3), waka (jemi = s; hiç bolmanda bir 6; hemmesi deň; hemmesi jübüt). Teňňede (taraplary san we şekil [2, sah. 10]): k gezek san düşmegi; hiç bolmanda bir san; hemmesinde deň tarap.
- **Netije:** m, n, P(A) = m/n, onluk görnüşi.
- **Tejribe:** oklamak düwmeleri, W(A) we grafigi.

## 4. Ýumuşlar

1. **Haýsysy ähtimal?** Üç kubjagaz: jemi 9 ýa-da 10? Jogap 25/216 we 27/216.
2. **m näçe?** Reňklenmedik kubda wakanyň netijelerini sanamak.
3. **P(A) näçä deň?** Dört wariant. Ýaýran ýalňyşlar: tertibi hasaba almazlyk, 1/6 + 1/6 + 1/6 goşmak.
4. **Hiç bolmanda bir 6:** garşylykly wakanyň üsti bilen. Iki kubjagaz: 1 − 25/36 = 11/36. Üç: 1 − 125/216 = 91/216.

Ilki çaklama, soň 3D, soň sebäbi, soň tejribe. Gural 1-nji soragyň 9/10 görnüşi bilen açylýar; soň her gezek başga görnüş gelýär. Diňe iki we üç kubjagaz ýa-da teňňe soralýar; m sanalýan ýumuşlarda 27-den köp däl.

## 4a. Ýumuş kagyzy

216 kiçi kuby kagyzda boýap bolmaýar. Şonuň üçin kub gatlara bölünýär: her c üçin bir 6 × 6 tablisa, her öýjük bir netije. Talyp wakany galam bilen boýap m-i sanaýar, P(A)-ny tapýar we toparda 100 gezek oklap W(A) bilen deňeşdirýär. Iki jem deňeşdirilýän ýumuşda biri boýalýar, beýlekisi tegeleklenýär.

*Näme üçin bolýar?* Galam bilen edip bolýar, gatlar ekrandaky kub bilen birmeňzeş belgilenen.
*Näme üçin bolanok?* Wakanyň giňişlikdäki şekili (meselem, tekiz kesik) gatlarda göni görünmeýär: ony ekranda görkezmeli.

## 5. 1-nji wersiýada ýok

Geometrik ähtimallyk (tegelege nokat oklamak, kitapda 0,09 mysaly [1, sah. 26]), Bernulliniň formulasy, tötän ululyklar, normal paýlanyş, statistika. Geometrik ähtimallyk 2-nji wersiýanyň ilkinji namzady.

## 6. Tehniki kararlar

- Hasap takyk: netijeler sanalyp çykylýar (iň köp 216), P bitin sanlaryň gatnaşygy.
- Tejribe üçin `Math.random`. Synagda tohumly generator.
- Surat SVG: 216 kub, hersinden iň köp 3 gran. Täze kitaphana gerek däl.
- Domain: `outcomes`, `event`, `probability`, `frequency`. Beýleki gatlaklar öňki ýaly.

## 7. Işiň tertibi

1. Menýu, salgy `#ahtimallyk`, domain hasaplamalary, 3D kub, kubjagazyň sany we wakalar.
2. Teňňeler we tejribe (oklamak).
3. Ýumuşlar.
4. Ýumuş kagyzy.
5. Telefon, klawiatura we dil barlagy.

Bäş ädimiň hemmesi 2026-12-21-de tamamlandy.

## 8. Adalgalar (kitaplardan)

waka, tötän waka, hökmany waka, mümkin däl waka, garşylykly waka, elementar wakalaryň giňişligi, deňmümkinçilikli, ähtimallyk, otnositel ýygylyk, synag, oýnalýan kubjagaz, teňňe.

## 9. Subutnama we anyk däl zatlar

- Kompýuterde oklamak talybyň ýalňyş çaklamasyny üýtgedip biler, ýöne köpüsinde ýalňyş düşünje galýar: ICOTS 1990 <https://www.stat.auckland.ac.nz/~iase/publications/18/BOOK1/A9-8.pdf>. Şonuň üçin tejribeden soň sebäbi hökman ýazylýar.
- 6 × 6 × 6 kub görnüşiniň öwredişe täsiri: **anyk däl**, talyplarda barlamaly.

## Çeşmeler

[1] Kömekow B., Annaorazow O., Geldiýew H., Öwezow A. *Ähtimallyklar nazaryýeti we matematiki statistika.* Aşgabat, TDU, 2010. <https://kitaphana.net/book/1211> (sahypalar kitabyň belgisi boýunça).
[2] Annaýew T. *Ähtimallyklar teoriýasy we matematiki statistika.* Türkmen döwlet neşirýat gullugy, 2013. <https://kitaphana.net/book/2223>
[3] Pirjanow B., Alçekow A. *Ähtimallyklar teoriýasy we matematiki statistika.* TPI, 2010. <https://kitaphana.net/book/1218>
