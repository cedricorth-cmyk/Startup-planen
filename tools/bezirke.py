# -*- coding: utf-8 -*-
"""Welche Kammer für welchen Kreis zuständig ist, je Eintrag mit amtlicher Quelle.

IHK[Name wie in js/regionen.js] = (Quelle, "Kreis; Kreis; ...")
Kreisnamen wie im Gemeindeverzeichnis; "s:" = kreisfreie Stadt/Stadtkreis, "l:" = Landkreis.
"g:<8 Ziffern>=<Name>" = einzelne Gemeinde (amtlicher Gemeindeschlüssel), falls ein Kreis geteilt ist.
Der Name wird beim Erzeugen gegen die Gemeindedaten geprüft.
"""
ABGERUFEN = '22.12.2026'
IHK = {}
HWK = {}

# Baden-Württemberg: IHKVO vom 14.12.1971 (Stand 1999). Regionalverband Franken und Neckar-Alb
# sind dort als Ganzes genannt und hier in ihre Kreise aufgelöst.
BW = 'https://ihk.de/blueprint/servlet/resource/blob/4722420/6f3c626532cdba3940b41f7e6a1e91e8/verordnung-der-landesregierung-zur-neuordnung-der-bezirke-der-industrie-und-handelskammern-ihkvo-stand-8-maerz-1999-data.pdf'
for name, kreise in [
    ('IHK Rhein-Neckar', 's:Mannheim; s:Heidelberg; Neckar-Odenwald-Kreis; Rhein-Neckar-Kreis'),
    ('IHK Ostwürttemberg', 'l:Heidenheim; Ostalbkreis'),
    ('IHK Region Stuttgart', 's:Stuttgart; Böblingen; Esslingen; Göppingen; Ludwigsburg; Rems-Murr-Kreis'),
    ('IHK Karlsruhe', 's:Karlsruhe; s:Baden-Baden; l:Karlsruhe; Rastatt'),
    ('IHK Nordschwarzwald', 's:Pforzheim; Calw; Enzkreis; Freudenstadt'),
    ('IHK Südlicher Oberrhein', 's:Freiburg im Breisgau; Breisgau-Hochschwarzwald; Emmendingen; Ortenaukreis'),
    ('IHK Schwarzwald-Baar-Heuberg', 'Rottweil; Schwarzwald-Baar-Kreis; Tuttlingen'),
    ('IHK Bodensee-Oberschwaben', 'Bodenseekreis; Ravensburg; Sigmaringen'),
    ('IHK Hochrhein-Bodensee', 'Konstanz; Lörrach; Waldshut'),
    ('IHK Ulm', 's:Ulm; Alb-Donau-Kreis; Biberach'),
    ('IHK Heilbronn-Franken', 's:Heilbronn; l:Heilbronn; Hohenlohekreis; Schwäbisch Hall; Main-Tauber-Kreis'),
    ('IHK Reutlingen', 'l:Reutlingen; Tübingen; Zollernalbkreis'),
]:
    IHK[name] = (BW, kreise)

# Bayern: BezVIHK vom 15.12.1972 (zuletzt geändert 28.11.2012). Regierungsbezirk = "r:<3 Ziffern>".
BY = 'https://www.gesetze-bayern.de/Content/Pdf/BayBezVIHK?all=True'
for name, kreise in [
    ('IHK für München und Oberbayern', 'r:091'),
    ('IHK für Niederbayern in Passau', 'r:092; -l:Kelheim'),
    ('IHK Regensburg für Oberpfalz / Kelheim', 'r:093; l:Kelheim'),
    ('IHK für Oberfranken Bayreuth', 'r:094; -s:Coburg; -l:Coburg'),
    ('IHK zu Coburg', 's:Coburg; l:Coburg'),
    ('IHK Nürnberg für Mittelfranken', 'r:095'),
    ('IHK Würzburg-Schweinfurt', 'r:096; -s:Aschaffenburg; -l:Aschaffenburg; -Miltenberg'),
    ('IHK Aschaffenburg', 's:Aschaffenburg; l:Aschaffenburg; Miltenberg'),
    ('IHK Schwaben', 'r:097'),
]:
    IHK[name] = (BY, kreise)

# Handwerkskammern Baden-Württemberg: HwKBezNOV BW vom 28.11.1973 (Wiedergabe bei lexaris.de).
# Dortiger "Odenwaldkreis" = Neckar-Odenwald-Kreis, "Tauberkreis" = Main-Tauber-Kreis.
BWH = 'https://lexaris.de/book/version/documentflat/head/1126225'
for name, kreise in [
    ('Handwerkskammer Freiburg', 's:Freiburg im Breisgau; Breisgau-Hochschwarzwald; Emmendingen; Lörrach; Ortenaukreis'),
    ('Handwerkskammer Heilbronn-Franken', 's:Heilbronn; l:Heilbronn; Hohenlohekreis; Schwäbisch Hall; Main-Tauber-Kreis'),
    ('Handwerkskammer Karlsruhe', 's:Baden-Baden; s:Karlsruhe; s:Pforzheim; Calw; Enzkreis; l:Karlsruhe; Rastatt'),
    ('Handwerkskammer Konstanz', 'Konstanz; Rottweil; Schwarzwald-Baar-Kreis; Tuttlingen; Waldshut'),
    ('Handwerkskammer Mannheim Rhein-Neckar-Odenwald', 's:Heidelberg; s:Mannheim; Neckar-Odenwald-Kreis; Rhein-Neckar-Kreis'),
    ('Handwerkskammer Reutlingen', 'Freudenstadt; l:Reutlingen; Sigmaringen; Tübingen; Zollernalbkreis'),
    ('Handwerkskammer Region Stuttgart', 's:Stuttgart; Böblingen; Esslingen; Göppingen; Ludwigsburg; Rems-Murr-Kreis'),
    ('Handwerkskammer Ulm', 's:Ulm; Alb-Donau-Kreis; Biberach; Bodenseekreis; l:Heidenheim; Ostalbkreis; Ravensburg'),
]:
    HWK[name] = (BWH, kreise)

# Handwerkskammern Bayern: BayHaKaAbV vom 31.05.1977 (geändert 25.11.2003).
BYH = 'https://www.gesetze-bayern.de/Content/Pdf/BayHaKaAbV?all=True'
for name, kreise in [
    ('Handwerkskammer für München und Oberbayern', 'r:091'),
    ('Handwerkskammer Niederbayern-Oberpfalz', 'r:092; r:093'),
    ('Handwerkskammer für Oberfranken', 'r:094'),
    ('Handwerkskammer für Mittelfranken', 'r:095'),
    ('Handwerkskammer für Unterfranken', 'r:096'),
    ('Handwerkskammer für Schwaben', 'r:097'),
]:
    HWK[name] = (BYH, kreise)

# Nordrhein-Westfalen: Verordnung über die Industrie- und Handelskammern vom 05.03.2015.
NWI = 'https://recht.nrw.de/system/files/pdf/state-law-and-regulations/2015/03/13/33e357/2015-01-01-verordnung-ueber-die-industrie-und-hand.pdf'
for name, kreise in [
    ('IHK Aachen', 'Städteregion Aachen; Düren; Euskirchen; Heinsberg'),
    ('IHK Arnsberg, Hellweg-Sauerland', 'Hochsauerlandkreis; Soest'),
    ('IHK Ostwestfalen zu Bielefeld', 's:Bielefeld; Gütersloh; Herford; Höxter; Minden-Lübbecke; Paderborn'),
    ('IHK Mittleres Ruhrgebiet', 's:Bochum; s:Herne; g:05954016=Hattingen; g:05954036=Witten'),
    ('IHK Bonn/Rhein-Sieg', 's:Bonn; Rhein-Sieg-Kreis'),
    ('IHK Lippe zu Detmold', 'Lippe'),
    ('IHK zu Dortmund', 's:Dortmund; s:Hamm; Unna'),
    ('IHK zu Düsseldorf', 's:Düsseldorf; Mettmann'),
    ('Niederrheinische IHK Duisburg - Wesel - Kleve zu Duisburg', 's:Duisburg; Kleve; Wesel'),
    ('IHK für Essen, Mülheim an der Ruhr, Oberhausen zu Essen', 's:Essen; s:Mülheim an der Ruhr; s:Oberhausen'),
    ('Südwestfälische IHK zu Hagen', 's:Hagen; Märkischer Kreis; Ennepe-Ruhr-Kreis; -g:05954016=Hattingen; -g:05954036=Witten'),
    ('IHK zu Köln', 's:Köln; s:Leverkusen; Rhein-Erft-Kreis; Rheinisch-Bergischer Kreis; Oberbergischer Kreis'),
    ('IHK Mittlerer Niederrhein', 's:Krefeld; s:Mönchengladbach; Rhein-Kreis Neuss; Viersen'),
    ('IHK Nord Westfalen', 's:Bottrop; s:Gelsenkirchen; s:Münster; Borken; Coesfeld; Recklinghausen; Steinfurt; Warendorf'),
    ('IHK Siegen', 'Olpe; Siegen-Wittgenstein'),
    ('Bergische IHK Wuppertal-Solingen-Remscheid', 's:Remscheid; s:Solingen; s:Wuppertal'),
]:
    IHK[name] = (NWI, kreise)

# Handwerkskammern Nordrhein-Westfalen: HwkV vom 17.11.2009 (Fassung ab 11.10.2014).
NWH = 'https://recht.nrw.de/system/files/pdf/state-law-and-regulations/2009/11/27/85818d/2014-10-11-verordnung-ueber-die-bezirke-der-handwe.pdf'
for name, kreise in [
    ('Handwerkskammer Aachen', 'Städteregion Aachen; Düren; Euskirchen; Heinsberg'),
    ('Handwerkskammer Südwestfalen', 'Olpe; Siegen-Wittgenstein; Hochsauerlandkreis; Märkischer Kreis'),
    ('Handwerkskammer Ostwestfalen-Lippe zu Bielefeld', 's:Bielefeld; Gütersloh; Herford; Höxter; Lippe; Minden-Lübbecke; Paderborn'),
    ('Handwerkskammer Dortmund', 's:Bochum; s:Dortmund; s:Hagen; s:Hamm; s:Herne; Soest; Unna; Ennepe-Ruhr-Kreis'),
    ('Handwerkskammer Düsseldorf', 's:Düsseldorf; s:Duisburg; s:Essen; s:Krefeld; s:Mönchengladbach; s:Mülheim an der Ruhr; s:Oberhausen; s:Remscheid; s:Solingen; s:Wuppertal; Kleve; Mettmann; Viersen; Wesel; Rhein-Kreis Neuss'),
    ('Handwerkskammer zu Köln', 's:Bonn; s:Köln; s:Leverkusen; Oberbergischer Kreis; Rheinisch-Bergischer Kreis; Rhein-Erft-Kreis; Rhein-Sieg-Kreis'),
    ('Handwerkskammer Münster', 's:Bottrop; s:Gelsenkirchen; s:Münster; Borken; Coesfeld; Recklinghausen; Steinfurt; Warendorf'),
]:
    HWK[name] = (NWH, kreise)

# Länder mit nur je einer IHK und Handwerkskammer: der Bezirk ist das ganze Land ("land:<2 Ziffern>").

def satzung(ziel, name, url, gebiet):
    ziel[name] = (url, gebiet)

satzung(IHK, 'Handelskammer Bremen - IHK für Bremen und Bremerhaven', 'https://www.ihk.de/bremen-bremerhaven/ueber-uns/zahlen-fakten-hk/satzung-der-handelskammer-4441058', 'land:04')
satzung(IHK, 'IHK zu Berlin', 'https://www.ihk.de/blueprint/servlet/resource/blob/6002058/e2f95da18a0c29b48ec1b55b12b8927f/2022-10-28-satzung-data.pdf', 'land:11')
satzung(IHK, 'IHK Halle-Dessau', 'https://ihk.de/blueprint/servlet/resource/blob/627572/0996b2fada37cccb90b0fc0a81764e1f/ihk-satzung-data.pdf',
        's:Halle (Saale); s:Dessau-Roßlau; Anhalt-Bitterfeld; Salzlandkreis; Wittenberg; Burgenlandkreis; Mansfeld-Südharz; Saalekreis')
satzung(IHK, 'IHK Ostthüringen zu Gera', 'https://www.ihk.de/gera/servicemarken/ihre-ihk/rechtsgrundlagen/satzung-neu-647902',
        's:Gera; s:Jena; Altenburger Land; Greiz; Saale-Holzland-Kreis; Saale-Orla-Kreis; Saalfeld-Rudolstadt')
satzung(IHK, 'IHK zu Kiel', 'https://www.ihk.de/blueprint/servlet/resource/blob/1361242/524471e1e684929b18cfca2af0e54b76/ihk-satzung11-05-data.pdf',
        's:Kiel; s:Neumünster; Plön; Rendsburg-Eckernförde; Pinneberg; Steinburg')
satzung(IHK, 'IHK zu Schwerin', 'https://www.ihk.de/schwerin/produktmarken/ihre-ihk/rechtliche-grundlagen/ihk-satzung-6735144',
        's:Schwerin; Nordwestmecklenburg; Ludwigslust-Parchim')
satzung(IHK, 'IHK zu Rostock', 'https://www.ihk.de/rostock/servicemarken/ueber-uns/ihk-arbeit-grundlagen/satzung-ihk-7195788',
        's:Rostock; l:Rostock; Vorpommern-Rügen')
satzung(IHK, 'IHK Potsdam', 'https://www.ihk.de/potsdam/servicemarken/ueber-uns/satzung-der-ihk-neu-2327432',
        'Oberhavel; Ostprignitz-Ruppin; Havelland; Potsdam-Mittelmark; Prignitz; Teltow-Fläming; s:Potsdam; s:Brandenburg an der Havel')
satzung(IHK, 'IHK Cottbus', 'https://www.ihk.de/cottbus/ueber-uns/rechtsgrundlagen-ihk-transparent/satzung-der-ihk-cottbus-6165248',
        'Dahme-Spreewald; Elbe-Elster; Oberspreewald-Lausitz; Spree-Neiße; s:Cottbus')
satzung(IHK, 'IHK Ostbrandenburg', 'https://www.ihk.de/ostbrandenburg/zielgruppeneinstieg-gruender/ueber-uns/satzung-der-ihk-ostbrandenburg-5037664',
        'Barnim; Oder-Spree; Märkisch-Oderland; Uckermark; s:Frankfurt (Oder)')

satzung(HWK, 'Handwerkskammer Südthüringen', 'https://www.hwk-suedthueringen.de/wp-content/uploads/2026/01/Satzung_2026_01.pdf',
        'Schmalkalden-Meiningen; Hildburghausen; Sonneberg; Wartburgkreis; s:Suhl')

# Sachsen
SNI = 'https://www.revosax.sachsen.de/vorschrift/3793-VO-Errichtung-und-Neuabgrenzung-IHK-Bezirke'
SNH = 'https://recht.sachsen.de/vorschrift_gesamt/14072/47177.pdf'
for i, h, kreise in [
    ('IHK Chemnitz', 'Handwerkskammer Chemnitz', 's:Chemnitz; Erzgebirgskreis; Mittelsachsen; Vogtlandkreis; Zwickau'),
    ('IHK Dresden', 'Handwerkskammer Dresden', 's:Dresden; Bautzen; Görlitz; Meißen; Sächsische Schweiz-Osterzgebirge'),
    ('IHK zu Leipzig', 'Handwerkskammer zu Leipzig', 's:Leipzig; l:Leipzig; Nordsachsen'),
]:
    IHK[i] = (SNI, kreise)
    HWK[h] = (SNH, kreise)

# Handwerkskammern Brandenburg
BBH = 'https://bravors.brandenburg.de/de/verwaltungsvorschriften-216026'
HWK['Handwerkskammer Cottbus'] = (BBH, 'Dahme-Spreewald; Elbe-Elster; Oberspreewald-Lausitz; Spree-Neiße; s:Cottbus')
HWK['Handwerkskammer Frankfurt (Oder) - Region Ostbrandenburg'] = (BBH, 'Barnim; Oder-Spree; Märkisch-Oderland; Uckermark; s:Frankfurt (Oder)')
HWK['Handwerkskammer Potsdam'] = (BBH, 'Oberhavel; Ostprignitz-Ruppin; Havelland; Potsdam-Mittelmark; Prignitz; Teltow-Fläming; s:Potsdam; s:Brandenburg an der Havel')

# Magdeburg: Wahlordnung vom 04.12.2025 (zählt das ganze Gebiet auf). Schleswig-Holstein:
# IHKGSH-Zuständigkeitsverordnung vom 24.06.2021. Thüringen: Verordnung vom 30.06.1994.
satzung(IHK, 'IHK Magdeburg', 'https://www.ihk.de/blueprint/servlet/resource/blob/5136064/428dab09308a07bfed6c59a54404569a/wahlordnung-data.pdf',
        's:Magdeburg; Altmarkkreis Salzwedel; Börde; Harz; Jerichower Land; Salzlandkreis; Stendal')

satzung(IHK, 'IHK zu Lübeck', 'https://lexaris.de/book/version/documentflat/head/1281734',
        's:Lübeck; Herzogtum Lauenburg; Ostholstein; Segeberg; Stormarn')
satzung(IHK, 'IHK zu Flensburg', 'https://lexaris.de/book/version/documentflat/head/1281734',
        's:Flensburg; Schleswig-Flensburg; Nordfriesland; Dithmarschen')
satzung(IHK, 'IHK Neubrandenburg für das östliche Mecklenburg-Vorpommern', 'https://www.neubrandenburg.ihk.de/fileadmin/user_upload/1_unverlinkt/Satzung_2022.pdf',
        'Mecklenburgische Seenplatte; Vorpommern-Greifswald')
satzung(IHK, 'IHK Erfurt', 'https://lexaris.de/book/version/documentflat/head/1321858',
        's:Erfurt; s:Weimar; Eichsfeld; Gotha; Kyffhäuserkreis; Nordhausen; Sömmerda; Unstrut-Hainich-Kreis; Wartburgkreis; Weimarer Land')
satzung(IHK, 'IHK Südthüringen', 'https://lexaris.de/book/version/documentflat/head/1321858',
        'Hildburghausen; Ilm-Kreis; Schmalkalden-Meiningen; Sonneberg; s:Suhl')
satzung(IHK, 'IHK Darmstadt Rhein Main Neckar', 'https://www.ihk.de/darmstadt/servicemarken/ueber-uns/rechtsgrundlagen-/rechtsgrundlagen/z-satzung-2545292',
        's:Darmstadt; Bergstraße; Darmstadt-Dieburg; Groß-Gerau; Odenwaldkreis')

# Handwerkskammern Thüringen (Verordnung vom 20.12.1994)
THH = 'https://lexaris.de/book/version/documentflat/head/1321856'
HWK['Handwerkskammer Erfurt'] = (THH, 'Eichsfeld; Nordhausen; Gotha; Sömmerda; Weimarer Land; Unstrut-Hainich-Kreis; Kyffhäuserkreis; Ilm-Kreis; s:Erfurt; s:Weimar')
satzung(HWK, 'Handwerkskammer für Ostthüringen', 'https://www.hwk-gera.de/downloads/satzung-der-handwerkskammer-fuer-ostthueringen-5,54.pdf',
        's:Gera; s:Jena; Altenburger Land; Greiz; Saalfeld-Rudolstadt; Saale-Orla-Kreis; Saale-Holzland-Kreis')

# Stadtstaaten und Saarland
satzung(IHK, 'Handelskammer Hamburg', 'https://lexaris.de/book/version/documentflat/head/1336391', 'land:02')
satzung(HWK, 'Handwerkskammer Hamburg', 'https://www.hwk-hamburg.de/downloads/satzung-der-handwerkskammer-hamburg-vom-12-06-2023-93,891.pdf', 'land:02')
satzung(HWK, 'Handwerkskammer Bremen', 'https://www.lexaris.de/book/version/documentflat/head/5803524', 'land:04')
satzung(HWK, 'Handwerkskammer Berlin', 'https://www.hwk-berlin.de/downloads/satzung-der-handwerkskammer-berlin-stand-november-2023-91,836.pdf', 'land:11')
satzung(IHK, 'IHK des Saarlandes', 'https://www.saarland.ihk.de/api/media/file/5240_full.pdf', 'land:10')
satzung(HWK, 'Handwerkskammer des Saarlandes', 'https://www.hwk-saarland.de/wp-content/uploads/Satzung-HWK-Aenderung-%C2%A7%C2%A7-41-43-Stand-Dezember-2025-2.pdf', 'land:10')

# Hessen
satzung(IHK, 'IHK Lahn-Dill', 'https://www.ihk.de/lahn-dill/ueber-uns/ihk-rechtsgrundlagen/ihk-gesetz-satzung-geschaeftsordnung/satzung-der-ihk-lahn-dill-5407982',
        'Lahn-Dill-Kreis; g:06531018=Wettenberg; g:06531002=Biebertal; g:06534004=Biedenkopf; g:06534010=Gladenbach; '
        'g:06534002=Angelburg; g:06534005=Breidenbach; g:06534007=Dautphetal; g:06534003=Bad Endbach; g:06534019=Steffenberg')
satzung(IHK, 'IHK Kassel-Marburg', 'https://www.ihk.de/blueprint/servlet/resource/blob/4396092/bb79abc14a73ea4a9f5f75956cdafb27/satzung2018-05-02-geaendert-2019-04-09-data.pdf',
        's:Kassel; Hersfeld-Rotenburg; l:Kassel; Schwalm-Eder-Kreis; Waldeck-Frankenberg; Werra-Meißner-Kreis; Marburg-Biedenkopf; '
        '-g:06534004=Biedenkopf; -g:06534010=Gladenbach; -g:06534002=Angelburg; -g:06534005=Breidenbach; '
        '-g:06534007=Dautphetal; -g:06534003=Bad Endbach; -g:06534019=Steffenberg')
# Gießen, Offenbach, Hanau: Verordnung über die Bezirke der IHK vom 24.11.1981.
satzung(IHK, 'IHK Gießen-Friedberg', 'https://lexaris.de/book/version/documentflat/head/1328151',
        'Wetteraukreis; Vogelsbergkreis; l:Gießen; -g:06531018=Wettenberg; -g:06531002=Biebertal')
satzung(IHK, 'IHK Offenbach am Main', 'https://lexaris.de/book/version/documentflat/head/1328151',
        's:Offenbach am Main; l:Offenbach')
satzung(IHK, 'IHK Frankfurt am Main', 'https://www.frankfurt-main.ihk.de/blueprint/servlet/resource/blob/5665138/7339a7c565e5696308cb8b032f2190c7/satzung-2022-data.pdf',
        's:Frankfurt am Main; Hochtaunuskreis; Main-Taunus-Kreis; -g:06436006=Hochheim')
satzung(IHK, 'IHK Wiesbaden', 'https://www.ihk.de/blueprint/servlet/resource/blob/1251528/0ae7e84defa0ce4dbd52c832a6617a00/ihk-satzung-data.pdf',
        's:Wiesbaden; Rheingau-Taunus-Kreis; g:06436006=Hochheim')
satzung(IHK, 'IHK Limburg', 'https://www.ihk.de/blueprint/servlet/resource/blob/2295738/2b20453c74d42683e61410f4867109cf/satzung-der-ihk-limburg-data.pdf', 'Limburg-Weilburg')
satzung(IHK, 'IHK Fulda', 'https://www.ihk.de/blueprint/servlet/resource/blob/2503012/99c3c724ee8e58961239ffbca7f4ad0d/satzung-data.pdf', 'l:Fulda')
# Hanau ist seit 01.01.2026 kreisfrei (GVBl. Hessen 2025 Nr. 16); dasselbe Gesetz ergänzt die
# Stadt in der IHK-Bezirksverordnung (§ 5) und bei der Handwerkskammer Wiesbaden.
satzung(IHK, 'IHK Hanau-Gelnhausen-Schlüchtern', 'https://starweb.hessen.de/cache/GVBL/2025/00016.pdf', 'Main-Kinzig-Kreis; s:Hanau')
satzung(HWK, 'Handwerkskammer Wiesbaden', 'https://www.hwk-wiesbaden.de/viewDocument?onr=44&id=960',
        's:Wiesbaden; l:Gießen; Lahn-Dill-Kreis; Limburg-Weilburg; Main-Kinzig-Kreis; s:Hanau; Rheingau-Taunus-Kreis; Vogelsbergkreis; Wetteraukreis')
satzung(HWK, 'Handwerkskammer Kassel', 'https://www.hwk-kassel.de/fileadmin/downloads/6._Ueber_uns/6.1_Info_HWK/Satzung_HWK_KS_2026.pdf',
        's:Kassel; l:Fulda; Hersfeld-Rotenburg; l:Kassel; Marburg-Biedenkopf; Schwalm-Eder-Kreis; Waldeck-Frankenberg; Werra-Meißner-Kreis')
satzung(HWK, 'Handwerkskammer Frankfurt-Rhein-Main', 'https://www.hwk-rhein-main.de/Webseiten-Assets/hwk-dokumente/Satzung-HWK-2024.pdf',
        'Bergstraße; Darmstadt-Dieburg; Groß-Gerau; Hochtaunuskreis; Main-Taunus-Kreis; Odenwaldkreis; l:Offenbach; s:Darmstadt; s:Frankfurt am Main; s:Offenbach am Main')

# Niedersachsen
satzung(IHK, 'IHK Hannover', 'https://www.ihk.de/blueprint/servlet/resource/blob/5275462/0af3099108c928182f2e7bb1626c9f11/satzung-der-ihk-hannover-data.pdf',
        'Region Hannover; Diepholz; Göttingen; Hameln-Pyrmont; Hildesheim; Holzminden; Nienburg (Weser); Northeim; Schaumburg')
satzung(IHK, 'IHK Lüneburg-Wolfsburg', 'https://www.ihk.de/blueprint/servlet/resource/blob/854162/39ac77a245603bbaaa41e82db14ac2a6/satzung-der-ihk-lueneburg-wolfsburg-data.pdf',
        's:Wolfsburg; Celle; Gifhorn; Harburg; Lüchow-Dannenberg; l:Lüneburg; Heidekreis; Uelzen')
satzung(IHK, 'Oldenburgische IHK', 'https://www.ihk.de/oldenburg/service/ueber-uns/ihk-rechtsgrundlagen/ihk-satzung-5152590',
        's:Delmenhorst; s:Oldenburg; s:Wilhelmshaven; Ammerland; Cloppenburg; Friesland; l:Oldenburg; Vechta; Wesermarsch')
satzung(IHK, 'IHK Elbe-Weser', 'https://www.ihk.de/blueprint/servlet/resource/blob/5638532/2f7c5eac7433e336108e188c5e3bdd57/satzung-2022-data.pdf',
        'Cuxhaven; Osterholz; Rotenburg (Wümme); Stade; Verden')
satzung(IHK, 'IHK für Ostfriesland und Papenburg', 'https://www.ihk.de/emden/servicemarken/ueber-uns/rechtliche-grundlagen/rechtsgrundlagen/ihk-satzung-6733548',
        's:Emden; Aurich; Leer; Wittmund; g:03454041=Papenburg')
satzung(IHK, 'IHK Osnabrück - Emsland - Grafschaft Bentheim', 'https://www.ihk.de/blueprint/servlet/resource/blob/2582232/b67278848251b58e3714eab86bb54833/satzung-2015-06-data.pdf',
        's:Osnabrück; l:Osnabrück; Emsland; -g:03454041=Papenburg; Grafschaft Bentheim')
satzung(IHK, 'IHK Braunschweig', 'https://www.ihk.de/blueprint/servlet/resource/blob/4908914/525d39a1fb12fdf66a6319be667d12ce/satzung-der-industrie-und-handelskammer-braunschweig-data.pdf',
        's:Braunschweig; s:Salzgitter; Goslar; Helmstedt; Peine; Wolfenbüttel')
satzung(HWK, 'Handwerkskammer für Ostfriesland', 'https://www.hwk-aurich.de/_Resources/Persistent/d/b/1/b/db1b2fa7c48e1e673d5adb11755491a610d51ec5/Satzung%20vom%2011.01.2024.pdf',
        'Aurich; Leer; Wittmund; s:Emden')
satzung(HWK, 'Handwerkskammer Braunschweig-Lüneburg-Stade', 'https://www.hwk-bls.de/downloads/satzung-der-handwerkskammer-braunschweig-lueneburg-stade-alt-22,1111.pdf',
        'Celle; Cuxhaven; Gifhorn; Goslar; Harburg; Helmstedt; Lüchow-Dannenberg; l:Lüneburg; Osterholz; Peine; Rotenburg (Wümme); Heidekreis; Stade; Uelzen; Verden; Wolfenbüttel; s:Braunschweig; s:Salzgitter; s:Wolfsburg')
satzung(HWK, 'Handwerkskammer Hannover', 'https://www.hwk-hannover.de/downloads/satzung-der-handwerkskammer-hannover-stand-2023-23,4202.pdf',
        'Diepholz; Hameln-Pyrmont; Nienburg (Weser); Schaumburg; Region Hannover')
satzung(HWK, 'Handwerkskammer Oldenburg', 'https://www.hwk-oldenburg.de/_Resources/Persistent/1/1/5/4/1154452f33f4122fbae5643c5ffe198cdb2931d1/Satzung%20der%20Handwerkskammer%20Oldenburg.pdf',
        's:Oldenburg; s:Wilhelmshaven; s:Delmenhorst; l:Oldenburg; Ammerland; Friesland; Wesermarsch; Vechta; Cloppenburg')
satzung(HWK, 'Handwerkskammer Osnabrück-Emsland-Grafschaft Bentheim', 'https://www.hwk-osnabrueck.de/wp-content/uploads/Satzung-2020.pdf',
        'l:Osnabrück; Emsland; Grafschaft Bentheim; s:Osnabrück')
satzung(HWK, 'Handwerkskammer Hildesheim-Südniedersachsen', 'https://www.hwk-hildesheim.de/downloads/satzung-stand-juni-2024-24,2571.pdf',
        'Göttingen; Hildesheim; Holzminden; Northeim')

# Rheinland-Pfalz
satzung(IHK, 'IHK Koblenz', 'https://www.ihk.de/blueprint/servlet/resource/blob/1484122/0768a38653c1e26624107ca41b1f1966/satzung-data.pdf',
        'Ahrweiler; Altenkirchen (Westerwald); Bad Kreuznach; Birkenfeld; Cochem-Zell; Mayen-Koblenz; Neuwied; Rhein-Hunsrück-Kreis; Rhein-Lahn-Kreis; Westerwaldkreis; s:Koblenz')
satzung(IHK, 'IHK für die Pfalz', 'https://www.ihk.de/blueprint/servlet/resource/blob/1277472/2acf0fe98260dd33cf0734788a2cdf11/satzung-der-ihk-pfalz-data.pdf',
        'Bad Dürkheim; Donnersbergkreis; Germersheim; l:Kaiserslautern; Kusel; Rhein-Pfalz-Kreis; Südliche Weinstraße; Südwestpfalz; '
        's:Frankenthal; s:Kaiserslautern; s:Landau; s:Ludwigshafen; s:Neustadt an der Weinstraße; s:Pirmasens; s:Speyer; s:Zweibrücken')
satzung(IHK, 'IHK für Rheinhessen', 'https://www.ihk.de/blueprint/servlet/resource/blob/1448766/a9582fe3831638d5873f2ff3e5cc485a/satzung-data.pdf',
        'Alzey-Worms; Mainz-Bingen; s:Mainz; s:Worms')
satzung(IHK, 'IHK Trier', 'https://www.ihk-trier.de/ihk-trier/Integrale?MODULE=Frontend.Media&ACTION=ViewMediaObject&Media.PK=18841&Media.Object.ObjectType=full',
        'Bernkastel-Wittlich; Eifelkreis Bitburg-Prüm; Vulkaneifel; Trier-Saarburg; s:Trier')
satzung(HWK, 'Handwerkskammer Koblenz', 'https://www.hwk-koblenz.de/downloads/satzung-52,1599.pdf',
        's:Koblenz; Ahrweiler; Altenkirchen (Westerwald); Bad Kreuznach; Birkenfeld; Cochem-Zell; Mayen-Koblenz; Neuwied; Rhein-Hunsrück-Kreis; Rhein-Lahn-Kreis; Westerwaldkreis')
satzung(HWK, 'Handwerkskammer der Pfalz', 'https://www.hwk-pfalz.de/downloads/satzung-der-handwerkskammer-der-pfalz-51,58.pdf',
        'Bad Dürkheim; Donnersbergkreis; Germersheim; l:Kaiserslautern; Kusel; Südliche Weinstraße; Rhein-Pfalz-Kreis; Südwestpfalz; '
        's:Frankenthal; s:Kaiserslautern; s:Landau; s:Ludwigshafen; s:Neustadt an der Weinstraße; s:Pirmasens; s:Speyer; s:Zweibrücken')
satzung(HWK, 'Handwerkskammer Trier', 'https://www.hwk-trier.de/downloads/satzung-der-handwerkskammer-trier-54,254.pdf',
        'Trier-Saarburg; Eifelkreis Bitburg-Prüm; Bernkastel-Wittlich; Vulkaneifel; s:Trier')
satzung(HWK, 'Handwerkskammer Rheinhessen', 'https://www.hwk.de/wp-content/uploads/20241204-Satzung-der-Handwerkskammer-Rheinhessen.pdf', 'Alzey-Worms; Mainz-Bingen; s:Mainz; s:Worms')

# Sachsen-Anhalt
satzung(HWK, 'Handwerkskammer Halle (Saale)', 'https://www.hwkhalle.de/wp-content/uploads/Satzung.pdf',
        's:Dessau-Roßlau; s:Halle (Saale); Anhalt-Bitterfeld; Burgenlandkreis; Mansfeld-Südharz; Saalekreis; Salzlandkreis; Wittenberg')
satzung(HWK, 'Handwerkskammer Magdeburg', 'https://www.hwk-magdeburg.de/downloads/satzung-hwk-magdeburg-30-06-2022-16,5492.pdf',
        's:Magdeburg; Altmarkkreis Salzwedel; Börde; Harz; Jerichower Land; Salzlandkreis; Stendal')

# Mecklenburg-Vorpommern (der Landkreis Rostock ist zwischen beiden Kammern geteilt)
satzung(HWK, 'Handwerkskammer Schwerin', 'https://www.hwk-schwerin.de/downloads/hauptsatzung-der-handwerkskammer-schwerin-19,4.pdf',
        's:Schwerin; Ludwigslust-Parchim; Nordwestmecklenburg; l:Rostock')
satzung(HWK, 'Handwerkskammer Ostmecklenburg-Vorpommern', 'https://www.hwk-omv.de/downloads/satzung-der-hwk-omv-18,409.pdf',
        'Mecklenburgische Seenplatte; Vorpommern-Greifswald; Vorpommern-Rügen; l:Rostock; s:Rostock')

# Schleswig-Holstein
satzung(HWK, 'Handwerkskammer Flensburg', 'https://www.hwk-flensburg.de/_Resources/Persistent/1/8/6/7/1867b62662f3d7887d58983db2db4b97b633cd94/Homepage.pdf',
        's:Flensburg; Schleswig-Flensburg; Rendsburg-Eckernförde; Nordfriesland; Dithmarschen')
satzung(HWK, 'Handwerkskammer Lübeck', 'https://www.hwk-luebeck.de/_Resources/Persistent/3/6/4/9/36498ee5945d283014ced7b8f19eec6e6f0db6c7/SATZUNG_HwK-HL_Stand_Mai_2024.pdf',
        's:Lübeck; s:Kiel; s:Neumünster; Herzogtum Lauenburg; Ostholstein; Pinneberg; Plön; Segeberg; Steinburg; Stormarn')
