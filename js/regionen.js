/* Anlaufstellen für Gründerinnen und Gründer. Stand 22.12.2026.
 * Quellen: IHK-Liste der IHK-Organisation (ihk.de/blueprint/servlet/serviceport/ihk-list/all),
 * Verzeichnis der Handwerkskammern (handwerkskammer.de). Förderbanken, Portale und Netzwerke:
 * deren eigene Websites. Eintrag je Kammer: [Name, Sitz, Website]. */
(function (global) {
  'use strict';

  var REGIONEN = {
    stand: '22.12.2026',
    laender: [
    {
      id: "bw", name: "Baden-Württemberg",
      ihk: [
        ["IHK Südlicher Oberrhein", "Freiburg", "https://www.ihk.de/freiburg/"],
        ["IHK Ostwürttemberg", "Heidenheim", "https://www.ihk.de/ostwuerttemberg"],
        ["IHK Heilbronn-Franken", "Heilbronn", "https://www.ihk.de/heilbronn-franken"],
        ["IHK Karlsruhe", "Karlsruhe", "https://www.ihk.de/karlsruhe"],
        ["IHK Hochrhein-Bodensee", "Konstanz", "https://www.ihk.de/konstanz"],
        ["IHK Rhein-Neckar", "Mannheim", "https://www.ihk.de/rhein-neckar"],
        ["IHK Nordschwarzwald", "Pforzheim", "https://www.ihk.de/nordschwarzwald"],
        ["IHK Reutlingen", "Reutlingen", "https://www.reutlingen.ihk.de"],
        ["IHK Region Stuttgart", "Stuttgart", "https://www.ihk.de/stuttgart/"],
        ["IHK Ulm", "Ulm", "https://www.ihk.de/ulm"],
        ["IHK Schwarzwald-Baar-Heuberg", "Villingen-Schwenningen", "https://www.ihk.de/sbh"],
        ["IHK Bodensee-Oberschwaben", "Weingarten", "https://www.ihk.de/bodensee-oberschwaben"]
      ],
      hwk: [
        ["Handwerkskammer Freiburg", "Freiburg", "https://www.hwk-freiburg.de/"],
        ["Handwerkskammer Heilbronn-Franken", "Heilbronn", "https://www.hwk-heilbronn.de/"],
        ["Handwerkskammer Karlsruhe", "Karlsruhe", "https://www.hwk-karlsruhe.de/"],
        ["Handwerkskammer Konstanz", "Konstanz", "https://www.hwk-konstanz.de/"],
        ["Handwerkskammer Mannheim Rhein-Neckar-Odenwald", "Mannheim", "https://www.hwk-mannheim.de/"],
        ["Handwerkskammer Reutlingen", "Reutlingen", "https://www.hwk-reutlingen.de/"],
        ["Handwerkskammer Region Stuttgart", "Stuttgart", "https://www.hwk-stuttgart.de/"],
        ["Handwerkskammer Ulm", "Ulm", "https://www.hwk-ulm.de/"]
      ],
      foerderbank: ["L-Bank", "https://www.l-bank.de/"],
      portal: ["Start-up BW", "https://www.startupbw.de/"]
    },
    {
      id: "by", name: "Bayern",
      ihk: [
        ["IHK Aschaffenburg", "Aschaffenburg", "https://www.ihk.de/aschaffenburg/"],
        ["IHK Schwaben", "Augsburg", "https://www.ihk.de/schwaben"],
        ["IHK für Oberfranken Bayreuth", "Bayreuth", "https://www.ihk.de/bayreuth"],
        ["IHK zu Coburg", "Coburg", "https://www.ihk.de/coburg"],
        ["IHK für München und Oberbayern", "München", "https://www.muenchen.ihk.de"],
        ["IHK Nürnberg für Mittelfranken", "Nürnberg", "https://www.ihk-nuernberg.de"],
        ["IHK für Niederbayern in Passau", "Passau", "https://www.ihk.de/niederbayern"],
        ["IHK Regensburg für Oberpfalz / Kelheim", "Regensburg", "https://www.ihk.de/regensburg"],
        ["IHK Würzburg-Schweinfurt", "Würzburg", "https://www.wuerzburg.ihk.de"]
      ],
      hwk: [
        ["Handwerkskammer für Schwaben", "Augsburg", "https://www.hwk-schwaben.de/"],
        ["Handwerkskammer für Oberfranken", "Bayreuth", "https://www.hwk-oberfranken.de/"],
        ["Handwerkskammer für München und Oberbayern", "München", "https://www.hwk-muenchen.de/"],
        ["Handwerkskammer für Mittelfranken", "Nürnberg", "https://www.hwk-mittelfranken.de/"],
        ["Handwerkskammer Niederbayern-Oberpfalz", "Passau und Regensburg", "https://www.hwkno.de/"],
        ["Handwerkskammer für Unterfranken", "Würzburg", "https://www.hwk-ufr.de/"]
      ],
      foerderbank: ["LfA Förderbank Bayern", "https://www.lfa.de/"],
      portal: ["Gründerland Bayern", "https://www.gruenderland.bayern/"]
    },
    {
      id: "be", name: "Berlin",
      ihk: [
        ["IHK zu Berlin", "Berlin", "https://www.ihk.de/berlin"]
      ],
      hwk: [
        ["Handwerkskammer Berlin", "Berlin", "https://www.hwk-berlin.de/"]
      ],
      foerderbank: ["Investitionsbank Berlin (IBB)", "https://www.ibb.de/"]
    },
    {
      id: "bb", name: "Brandenburg",
      ihk: [
        ["IHK Cottbus", "Cottbus", "https://www.ihk.de/cottbus/"],
        ["IHK Ostbrandenburg", "Frankfurt (Oder)", "https://www.ihk.de/ostbrandenburg"],
        ["IHK Potsdam", "Potsdam", "https://www.ihk.de/potsdam/"]
      ],
      hwk: [
        ["Handwerkskammer Cottbus", "Cottbus", "https://www.hwk-cottbus.de/"],
        ["Handwerkskammer Frankfurt (Oder) - Region Ostbrandenburg", "Frankfurt (Oder)", "https://www.hwk-ff.de/"],
        ["Handwerkskammer Potsdam", "Potsdam", "https://www.hwk-potsdam.de/"]
      ],
      foerderbank: ["Investitionsbank des Landes Brandenburg (ILB)", "https://www.ilb.de/"]
    },
    {
      id: "hb", name: "Bremen",
      ihk: [
        ["Handelskammer Bremen - IHK für Bremen und Bremerhaven", "Bremen", "https://www.ihk.de/bremen-bremerhaven"]
      ],
      hwk: [
        ["Handwerkskammer Bremen", "Bremen", "https://www.hwk-bremen.de/"]
      ],
      foerderbank: ["BAB – Förderbank für Bremen und Bremerhaven", "https://www.bab-bremen.de/"]
    },
    {
      id: "hh", name: "Hamburg",
      ihk: [
        ["Handelskammer Hamburg", "Hamburg", "https://www.handelskammer-hamburg.de"]
      ],
      hwk: [
        ["Handwerkskammer Hamburg", "Hamburg", "https://www.hwk-hamburg.de/"]
      ],
      foerderbank: ["IFB Hamburg", "https://www.ifbhh.de/"]
    },
    {
      id: "he", name: "Hessen",
      ihk: [
        ["IHK Darmstadt Rhein Main Neckar", "Darmstadt", "https://www.ihk.de/darmstadt"],
        ["IHK Lahn-Dill", "Dillenburg", "https://www.ihk.de/lahn-dill"],
        ["IHK Frankfurt am Main", "Frankfurt am Main", "https://www.frankfurt-main.ihk.de"],
        ["IHK Fulda", "Fulda", "https://www.ihk.de/fulda"],
        ["IHK Gießen-Friedberg", "Gießen", "https://www.ihk.de/giessen-friedberg"],
        ["IHK Hanau-Gelnhausen-Schlüchtern", "Hanau", "https://www.ihk.de/hanau/"],
        ["IHK Kassel-Marburg", "Kassel", "https://www.ihk.de/kassel-marburg"],
        ["IHK Limburg", "Limburg", "https://www.ihk.de/limburg"],
        ["IHK Offenbach am Main", "Offenbach am Main", "https://www.offenbach.ihk.de"],
        ["IHK Wiesbaden", "Wiesbaden", "https://www.ihk.de/wiesbaden"]
      ],
      hwk: [
        ["Handwerkskammer Frankfurt-Rhein-Main", "Frankfurt am Main", "https://www.hwk-rhein-main.de/"],
        ["Handwerkskammer Kassel", "Kassel", "https://www.hwk-kassel.de/"],
        ["Handwerkskammer Wiesbaden", "Wiesbaden", "https://www.hwk-wiesbaden.de/"]
      ],
      foerderbank: ["WIBank Hessen", "https://www.wibank.de/"]
    },
    {
      id: "mv", name: "Mecklenburg-Vorpommern",
      ihk: [
        ["IHK Neubrandenburg für das östliche Mecklenburg-Vorpommern", "Neubrandenburg", "https://www.neubrandenburg.ihk.de"],
        ["IHK zu Rostock", "Rostock", "https://www.ihk.de/rostock/"],
        ["IHK zu Schwerin", "Schwerin", "https://www.ihk.de/schwerin/"]
      ],
      hwk: [
        ["Handwerkskammer Ostmecklenburg-Vorpommern", "Neubrandenburg und Rostock", "https://www.hwk-omv.de/"],
        ["Handwerkskammer Schwerin", "Schwerin", "https://www.hwk-schwerin.de/"]
      ],
      foerderbank: ["Landesförderinstitut M-V", "https://www.lfi-mv.de/"]
    },
    {
      id: "ni", name: "Niedersachsen",
      ihk: [
        ["IHK Braunschweig", "Braunschweig", "https://www.ihk.de/braunschweig"],
        ["IHK für Ostfriesland und Papenburg", "Emden", "https://www.ihk.de/emden"],
        ["IHK Hannover", "Hannover", "https://www.ihk.de/hannover"],
        ["IHK Lüneburg-Wolfsburg", "Lüneburg", "https://www.ihk.de/ihklw"],
        ["Oldenburgische IHK", "Oldenburg", "https://www.ihk.de/oldenburg"],
        ["IHK Osnabrück - Emsland - Grafschaft Bentheim", "Osnabrück", "https://www.ihk.de/osnabrueck"],
        ["IHK Elbe-Weser", "Stade", "https://www.ihk.de/elbeweser/"]
      ],
      hwk: [
        ["Handwerkskammer für Ostfriesland", "Aurich", "https://www.hwk-aurich.de/"],
        ["Handwerkskammer Braunschweig-Lüneburg-Stade", "Braunschweig und Lüneburg", "https://www.hwk-bls.de/"],
        ["Handwerkskammer Hannover", "Hannover", "https://www.hwk-hannover.de/"],
        ["Handwerkskammer Hildesheim-Südniedersachsen", "Hildesheim", "https://www.hwk-hildesheim.de/"],
        ["Handwerkskammer Oldenburg", "Oldenburg", "https://www.hwk-oldenburg.de/"],
        ["Handwerkskammer Osnabrück-Emsland-Grafschaft Bentheim", "Osnabrück", "https://www.hwk-osnabrueck.de/"]
      ],
      foerderbank: ["NBank", "https://www.nbank.de/"]
    },
    {
      id: "nw", name: "Nordrhein-Westfalen",
      ihk: [
        ["IHK Aachen", "Aachen", "https://www.ihk.de/aachen/"],
        ["IHK Arnsberg, Hellweg-Sauerland", "Arnsberg", "https://www.ihk-arnsberg.de"],
        ["IHK Ostwestfalen zu Bielefeld", "Bielefeld", "https://www.ostwestfalen.ihk.de"],
        ["IHK Mittleres Ruhrgebiet", "Bochum", "https://www.ihk.de/bochum"],
        ["IHK Bonn/Rhein-Sieg", "Bonn", "https://www.ihk-bonn.de"],
        ["IHK Lippe zu Detmold", "Detmold", "https://www.ihk.de/lippe-detmold"],
        ["IHK zu Dortmund", "Dortmund", "https://www.ihk.de/dortmund"],
        ["Niederrheinische IHK Duisburg - Wesel - Kleve zu Duisburg", "Duisburg", "https://www.ihk.de/niederrhein"],
        ["IHK zu Düsseldorf", "Düsseldorf", "https://www.ihk.de/duesseldorf"],
        ["IHK für Essen, Mülheim an der Ruhr, Oberhausen zu Essen", "Essen", "https://www.ihk.de/meo"],
        ["Südwestfälische IHK zu Hagen", "Hagen", "https://www.ihk.de/hagen"],
        ["IHK Mittlerer Niederrhein", "Krefeld", "https://www.ihk-krefeld.de"],
        ["IHK zu Köln", "Köln", "https://www.ihk.de/koeln"],
        ["IHK Nord Westfalen", "Münster", "https://www.ihk.de/nordwestfalen"],
        ["IHK Siegen", "Siegen", "https://www.ihk-siegen.de"],
        ["Bergische IHK Wuppertal-Solingen-Remscheid", "Wuppertal", "https://www.ihk.de/bergische"]
      ],
      hwk: [
        ["Handwerkskammer Aachen", "Aachen", "https://www.hwk-aachen.de/"],
        ["Handwerkskammer Südwestfalen", "Arnsberg", "https://www.hwk-swf.de/"],
        ["Handwerkskammer Ostwestfalen-Lippe zu Bielefeld", "Bielefeld", "https://www.handwerk-owl.de/"],
        ["Handwerkskammer Dortmund", "Dortmund", "https://www.hwk-do.de/"],
        ["Handwerkskammer Düsseldorf", "Düsseldorf", "https://www.hwk-duesseldorf.de/"],
        ["Handwerkskammer zu Köln", "Köln", "https://www.hwk-koeln.de/"],
        ["Handwerkskammer Münster", "Münster", "https://www.hwk-muenster.de/"]
      ],
      foerderbank: ["NRW.BANK", "https://www.nrwbank.de/"],
      portal: ["STARTERCENTER NRW", "https://www.startercenter.nrw/"]
    },
    {
      id: "rp", name: "Rheinland-Pfalz",
      ihk: [
        ["IHK Koblenz", "Koblenz", "https://www.ihk.de/koblenz"],
        ["IHK für die Pfalz", "Ludwigshafen", "https://www.ihk.de/pfalz"],
        ["IHK für Rheinhessen", "Mainz", "https://www.ihk.de/rheinhessen"],
        ["IHK Trier", "Trier", "https://www.ihk-trier.de"]
      ],
      hwk: [
        ["Handwerkskammer der Pfalz", "Kaiserslautern", "https://www.hwk-pfalz.de/"],
        ["Handwerkskammer Koblenz", "Koblenz", "https://www.hwk-koblenz.de/"],
        ["Handwerkskammer Rheinhessen", "Mainz", "https://hwk.de/"],
        ["Handwerkskammer Trier", "Trier", "https://www.hwk-trier.de/"]
      ],
      foerderbank: ["ISB Rheinland-Pfalz", "https://isb.rlp.de/"]
    },
    {
      id: "sl", name: "Saarland",
      ihk: [
        ["IHK des Saarlandes", "Saarbrücken", "https://www.saarland.ihk.de"]
      ],
      hwk: [
        ["Handwerkskammer des Saarlandes", "Saarbrücken", "https://www.hwk-saarland.de/"]
      ],
      foerderbank: ["SIKB Saarland", "https://www.sikb.de/"]
    },
    {
      id: "sn", name: "Sachsen",
      ihk: [
        ["IHK Chemnitz", "Chemnitz", "https://www.ihk.de/chemnitz"],
        ["IHK Dresden", "Dresden", "https://www.ihk.de/dresden"],
        ["IHK zu Leipzig", "Leipzig", "https://www.leipzig.ihk.de"]
      ],
      hwk: [
        ["Handwerkskammer Chemnitz", "Chemnitz", "https://www.hwk-chemnitz.de/"],
        ["Handwerkskammer Dresden", "Dresden", "https://www.hwk-dresden.de/"],
        ["Handwerkskammer zu Leipzig", "Leipzig", "https://www.hwk-leipzig.de/"]
      ],
      foerderbank: ["Sächsische Aufbaubank (SAB)", "https://www.sab.sachsen.de/"],
      portal: ["futureSAX", "https://www.futuresax.de/"]
    },
    {
      id: "st", name: "Sachsen-Anhalt",
      ihk: [
        ["IHK Halle-Dessau", "Halle", "https://www.ihk.de/halle"],
        ["IHK Magdeburg", "Magdeburg", "https://www.ihk.de/magdeburg"]
      ],
      hwk: [
        ["Handwerkskammer Halle (Saale)", "Halle", "https://www.hwkhalle.de/"],
        ["Handwerkskammer Magdeburg", "Magdeburg", "https://www.hwk-magdeburg.de/"]
      ],
      foerderbank: ["Investitionsbank Sachsen-Anhalt", "https://www.ib-sachsen-anhalt.de/"]
    },
    {
      id: "sh", name: "Schleswig-Holstein",
      ihk: [
        ["IHK zu Flensburg", "Flensburg", "https://www.ihk.de/schleswig-holstein"],
        ["IHK zu Kiel", "Kiel", "https://www.ihk.de/schleswig-holstein"],
        ["IHK zu Lübeck", "Lübeck", "https://www.ihk.de/schleswig-holstein"]
      ],
      hwk: [
        ["Handwerkskammer Flensburg", "Flensburg", "https://www.hwk-flensburg.de/"],
        ["Handwerkskammer Lübeck", "Lübeck", "https://www.hwk-luebeck.de/"]
      ],
      foerderbank: ["IB.SH", "https://www.ib-sh.de/"]
    },
    {
      id: "th", name: "Thüringen",
      ihk: [
        ["IHK Erfurt", "Erfurt", "https://www.ihk.de/erfurt"],
        ["IHK Ostthüringen zu Gera", "Gera", "https://www.ihk.de/gera"],
        ["IHK Südthüringen", "Suhl", "https://www.suhl.ihk.de"]
      ],
      hwk: [
        ["Handwerkskammer Erfurt", "Erfurt", "https://www.hwk-erfurt.de/"],
        ["Handwerkskammer für Ostthüringen", "Gera", "https://www.hwk-gera.de/"],
        ["Handwerkskammer Südthüringen", "Suhl", "https://www.hwk-suedthueringen.de/"]
      ],
      foerderbank: ["Thüringer Aufbaubank", "https://www.aufbaubank.de/"]
    }
    ],
    // [Name, Website, wofür]
    bund: [
      ['Existenzgründungsportal des Bundes', 'https://www.existenzgruendungsportal.de/', 'Grundlagen, Checklisten und Beratungssuche'],
      ['Gründerplattform', 'https://gruenderplattform.de/', 'Geschäftsidee und Businessplan online ausarbeiten'],
      ['Förderdatenbank des Bundes', 'https://www.foerderdatenbank.de/', 'Förderprogramme nach Region und Vorhaben'],
      ['Wirtschaftsjunioren Deutschland', 'https://wjd.de/', 'Netzwerk junger Unternehmer und Führungskräfte'],
      ['VGSD', 'https://www.vgsd.de/', 'Verband der Gründer und Selbstständigen'],
      ['Verband deutscher Unternehmerinnen', 'https://www.vdu.de/', 'Netzwerk für Unternehmerinnen'],
      ['Bundesverband der Freien Berufe', 'https://www.freie-berufe.de/', 'Vertretung der freien Berufe']
    ],
    ausland: [
      { id: 'at', name: 'Österreich', stellen: [['WKO Gründerservice', 'https://www.gruenderservice.at/', 'Beratung der Wirtschaftskammern zur Gründung']] },
      { id: 'ch', name: 'Schweiz', stellen: [['KMU-Portal des SECO', 'https://www.kmu.admin.ch/', 'Informationen des Bundes zur Firmengründung']] }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = REGIONEN;
  else global.Regionen = REGIONEN;
})(typeof window !== 'undefined' ? window : this);
