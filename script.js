/* ============================================================
   Die Keplerschen Gesetze – Simulationen
   Aufbau:
     1. Helferfunktionen
     2. Kepler-Gleichung (numerisch)
     3. Animations-Schleife
     4. Simulation 1: Ellipsengesetz
     5. Simulation 2: Flächensatz
     6. Simulation 3: Harmonisches Gesetz
     7. Team-Logo beim Scrollen
   ============================================================ */

"use strict";


/* ------------------------------------------------------------
   1. Helferfunktionen
   ------------------------------------------------------------ */

// Kurzschreibweise fuer document.querySelector
function $(selector, root) {
    root = root || document;
    return root.querySelector(selector);
}

// Zahl mit deutschem Dezimalkomma formatieren
function fmt(value, digits) {
    digits = (digits === undefined) ? 2 : digits;
    return value.toFixed(digits).replace(".", ",");
}

// Laufende Animations-ID, damit Neustarts die alte Schleife stoppen
var rafId = 0;

// SVG-Attribut bequem setzen
function setAttrs(el, attrs) {
    for (var key in attrs) {
        el.setAttribute(key, attrs[key]);
    }
}

// Element ein- oder ausblenden
function setVisible(el, visible) {
    el.style.display = visible ? "" : "none";
}

// Ist eine Checkbox aktiviert?
function isChecked(id) {
    var box = document.getElementById(id);
    return box ? box.checked : false;
}


/* ------------------------------------------------------------
   2. Kepler-Gleichung
      Loeset  E - e*sin(E) = M  nach E (Newton-Verfahren)
      M = mittlere Anomalie, E = exzentrische Anomalie
   ------------------------------------------------------------ */
function solveKepler(M, e) {
    var E = M + e * Math.sin(M);
    for (var i = 0; i < 8; i++) {
        E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    return E;
}


/* ------------------------------------------------------------
   3. Animations-Schleife
      Steuert Start, Pause, Einzelschritt und Tempo einer
      Simulation. Ruft pro Bild zwei Funktionen auf:
        advance(dt) - bewegt die Simulation um dt Sekunden
        draw()      - zeichnet den aktuellen Zustand neu
   ------------------------------------------------------------ */
function runAnimation(prefix, advance, draw) {

    var playing = true;
    var speed   = 1;
    var last    = 0;

    var btnPlay = document.getElementById(prefix + "-pp");

    // Play-/Pause-Symbol austauschen
    function showSymbol() {
        btnPlay.innerHTML = playing ? "&#10074;&#10074;" : "&#9654;";
    }

    btnPlay.addEventListener("click", function () {
        playing = !playing;
        showSymbol();
    });

    document.getElementById(prefix + "-st").addEventListener("click", function () {
        playing = false;
        showSymbol();
        advance(0.6);
    });

    document.getElementById(prefix + "-rs").addEventListener("click", function () {
        advance(0, true);
    });

    // Ein Bild berechnen und zeichnen
    function frame(timestamp) {
        var dt = Math.min((timestamp - last) / 1000, 0.05) || 0;
        last = timestamp;
        if (playing) {
            advance(dt * speed);
        }
        draw();
        rafId = requestAnimationFrame(frame);
    }

    showSymbol();
    rafId = requestAnimationFrame(frame);
}


/* ------------------------------------------------------------
   4. Simulation 1: Erstes Gesetz (Ellipsenbahn)
      Elemente der Legende:
        Sonne ............ gelber Kreis   (Brennpunkt F1)
        Planet ........... dunkler Kreis
        Bahnellipse ...... orange Linie
        Halbachse a ...... orange Linie
        Halbachse b ...... gruene Linie
        Exzentrizitaet c . rote Linie
        Achsenkreuz ...... graue gestrichelte Linien
        Brennpunkt F2 .... grauer Punkt
        Geschwindigkeit .. roter Pfeil
   ------------------------------------------------------------ */
(function initLaw1() {

    var A = 150;          // grosse Halbachse in SVG-Einheiten
    var CX = 215;         // Mittelpunkt x
    var CY = 170;         // Mittelpunkt y
    var M = 0;            // mittlere Anomalie (Fortschritt auf der Bahn)

    function draw() {

        var e = parseFloat(document.getElementById("s1-e").value);
        var b = A * Math.sqrt(1 - e * e);   // kleine Halbachse
        var c = A * e;                      // Abstand Mitte-Brennpunkt
        var sunX = CX + c;                  // Sonne in F1

        var E = solveKepler(M, e);
        var px = CX + A * Math.cos(E);
        var py = CY + b * Math.sin(E);

        // Werte im Schieberegler anzeigen
        document.getElementById("s1-ev").textContent = fmt(e);

        // Bahnellipse
        setAttrs(document.getElementById("s1-or"), { cx: CX, cy: CY, rx: A, ry: b });

        // Sonne und Planet
        setAttrs(document.getElementById("s1-sn"), { cx: sunX, cy: CY });
        setAttrs(document.getElementById("s1-pl"), { cx: px, cy: py });

        // Achsenkreuz (grau, gestrichelt)
        setAttrs(document.getElementById("s1-ax1"), { x1: CX - A, y1: CY, x2: CX + A, y2: CY });
        setAttrs(document.getElementById("s1-ax2"), { x1: CX, y1: CY - b, x2: CX, y2: CY + b });

        // Halbachsen a und b
        setAttrs(document.getElementById("s1-h1"), { x1: CX, y1: CY, x2: CX - A, y2: CY });
        setAttrs(document.getElementById("s1-h2"), { x1: CX, y1: CY, x2: CX, y2: CY - b });
        setAttrs(document.getElementById("s1-ta"), { x: CX - A / 2, y: CY + 24 });
        setAttrs(document.getElementById("s1-tb"), { x: CX + 10, y: CY - b / 2 });

        // Exzentrizitaet c
        setAttrs(document.getElementById("s1-ec"), { x1: CX, y1: CY, x2: sunX, y2: CY });
        setAttrs(document.getElementById("s1-te"), { x: CX + c / 2, y: CY + 24 });

        // Brennpunkt F2 und Abstandslinien
        setAttrs(document.getElementById("s1-f2"), { cx: CX - c, cy: CY });
        setAttrs(document.getElementById("s1-tf"), { x: CX - c, y: CY + 28 });
        setAttrs(document.getElementById("s1-t1"), { x: sunX, y: CY + 32 });
        setAttrs(document.getElementById("s1-r1"), { x1: sunX, y1: CY, x2: px, y2: py });
        setAttrs(document.getElementById("s1-r2"), { x1: CX - c, y1: CY, x2: px, y2: py });

        // Geschwindigkeitspfeil
        var vx = -A * Math.sin(E);
        var vy =  b * Math.cos(E);
        var vLen = Math.hypot(vx, vy) || 1;
        var r = 1 - e * Math.cos(E);
        var v = Math.sqrt(2 / r - 1);       // normierte Bahngeschwindigkeit
        var arrow = Math.min(32 * v, 110);
        setAttrs(document.getElementById("s1-vl"), {
            x1: px, y1: py,
            x2: px + vx / vLen * arrow,
            y2: py + vy / vLen * arrow
        });

        // Perihel- und Aphel-Beschriftung
        setAttrs(document.getElementById("s1-tp"), { x: CX + A + 8, y: CY - 12 });
        setAttrs(document.getElementById("s1-tq"), { x: CX - A - 8, y: CY - 12 });

        // Sichtbarkeit der Schalter-Elemente
        setVisible(document.getElementById("s1-fo"), isChecked("s1-cf"));
        setVisible(document.getElementById("s1-ax"), isChecked("s1-ca"));
        setVisible(document.getElementById("s1-ha"), isChecked("s1-ch"));
        setVisible(document.getElementById("s1-ex"), isChecked("s1-cx"));
        setVisible(document.getElementById("s1-vl"), isChecked("s1-cv"));

        // Rechenausgabe: r1 + r2 = 2a
        var r1 = Math.hypot(px - sunX, py - CY) / A;
        var r2 = Math.hypot(px - (CX - c), py - CY) / A;
        document.getElementById("s1-ro").innerHTML =
            "r&#8321; + r&#8322; = " + fmt(r1) + "&#183;a + " +
            fmt(r2) + "&#183;a = <b>2a</b><br>" +
            "e = c/a = " + fmt(e);
    }

    function advance(dt, reset) {
        M = reset ? 0 : M + dt * 0.7;
    }

    runAnimation("s1", advance, draw);
})();


/* ------------------------------------------------------------
   5. Simulation 2: Zweites Gesetz (Flaechensatz)
      Elemente der Legende:
        Sonne ............ gelber Kreis
        Planet ........... dunkler Kreis
        Bahnellipse ...... gruene Linie
        aktive Flaeche ... orange Fuellung (aktueller Zeitabschnitt)
        uebrige Flaechen . helle Fuellung (weiss-transparent)
        Geschwindigkeit .. roter Pfeil
   ------------------------------------------------------------ */
(function initLaw2() {

    var A = 150;
    var CX = 215;
    var CY = 170;
    var M = 0;
    var lastE = -1;       // merkt sich die letzte Exzentrizitaet

    // Acht Flächen auf einmal zeichnen (nur wenn e sich aendert)
    function buildSectors(e) {
        var b = A * Math.sqrt(1 - e * e);
        var sunX = CX + A * e;
        var html = "";
        for (var k = 0; k < 8; k++) {
            var points = sunX + "," + CY;
            for (var i = 0; i <= 10; i++) {
                var q = solveKepler((k + i / 10) * Math.PI / 4, e);
                points += " " +
                    (CX + A * Math.cos(q)).toFixed(1) + "," +
                    (CY + b * Math.sin(q)).toFixed(1);
            }
            html += '<polygon points="' + points + '" stroke="var(--sf)" stroke-width="2"/>';
        }
        document.getElementById("s2-sc").innerHTML = html;
    }

    function draw() {

        var e = parseFloat(document.getElementById("s2-e").value);
        var b = A * Math.sqrt(1 - e * e);
        var sunX = CX + A * e;

        var E = solveKepler(M, e);
        var px = CX + A * Math.cos(E);
        var py = CY + b * Math.sin(E);

        document.getElementById("s2-ev").textContent = fmt(e);

        // Flaechen neu aufbauen, wenn sich e geaendert hat
        if (e !== lastE) {
            lastE = e;
            buildSectors(e);
        }

        // Bahn, Sonne, Planet
        setAttrs(document.getElementById("s2-or"), { cx: CX, cy: CY, rx: A, ry: b });
        setAttrs(document.getElementById("s2-sn"), { cx: sunX, cy: CY });
        setAttrs(document.getElementById("s2-pl"), { cx: px, cy: py });

        // Geschwindigkeitspfeil
        var vx = -A * Math.sin(E);
        var vy =  b * Math.cos(E);
        var vLen = Math.hypot(vx, vy) || 1;
        var r = 1 - e * Math.cos(E);
        var v = Math.sqrt(2 / r - 1);
        var arrow = Math.min(32 * v, 110);
        setAttrs(document.getElementById("s2-vl"), {
            x1: px, y1: py,
            x2: px + vx / vLen * arrow,
            y2: py + vy / vLen * arrow
        });

        // Beschriftungen
        setAttrs(document.getElementById("s2-tp"), { x: CX + A + 8, y: CY - 12 });
        setAttrs(document.getElementById("s2-tq"), { x: CX - A - 8, y: CY - 12 });

        // Aktuellen Zeitabschnitt hervorheben
        var twoPi = 6.2832;
        var sector = Math.floor(((M % twoPi) + twoPi) % twoPi / (Math.PI / 4));
        var polys = document.querySelectorAll("#s2-sc polygon");
        for (var i = 0; i < polys.length; i++) {
            var active = (i === sector);
            polys[i].setAttribute("fill", active ? "var(--a1)" : "var(--a2)");
            polys[i].setAttribute("fill-opacity", active ? "0.8" : (i % 2 ? "0.15" : "0.3"));
        }

        // Geschwindigkeitsbalken
        var vMax = Math.sqrt(2 / (1 - e) - 1);
        document.getElementById("s2-vb").style.width = (v / vMax * 100) + "%";

        // Sichtbarkeit und Ausgabe
        setVisible(document.getElementById("s2-sc"), isChecked("s2-cs"));
        setVisible(document.getElementById("s2-vl"), isChecked("s2-cv"));

        var label = v > 1.15 ? "schnell" : (v < 0.85 ? "langsam" : "mittel");
        document.getElementById("s2-ro").innerHTML =
            "Zeitabschnitt <b>" + (sector + 1) + "</b> von 8<br>" +
            "Tempo: <b>" + label + "</b>";
    }

    function advance(dt, reset) {
        M = reset ? 0 : M + dt * 0.7;
    }

    runAnimation("s2", advance, draw);
})();


/* ------------------------------------------------------------
   6. Simulation 3: Drittes Gesetz (Harmonisches Gesetz)
      Elemente der Legende:
        Sonne ............ gelber Kreis
        Erdbahn .......... gruener Kreis
        Erde ............. kleiner gruener Punkt
        Bahn Planet B .... violetter Kreis
        Planet B ......... grosser violetter Punkt
   ------------------------------------------------------------ */
(function initLaw3() {

    var SCALE = 30;       // 1 AE = 30 SVG-Einheiten
    var CX = 220;
    var CY = 190;
    var t = 0;            // vergangene Jahre
    var nameB = "Planet B";

    function draw() {

        var a = parseFloat(document.getElementById("s3-a").value);
        var T = Math.pow(a, 1.5);           // Umlaufzeit aus T^2 = a^3
        var angleB = t * 6.2832 / T;
        var angleE = t * 6.2832;

        var earthX = CX + SCALE * Math.cos(angleE);
        var earthY = CY + SCALE * Math.sin(angleE);
        var bX = CX + a * SCALE * Math.cos(angleB);
        var bY = CY + a * SCALE * Math.sin(angleB);

        document.getElementById("s3-av").textContent = fmt(a) + " AE";

        setAttrs(document.getElementById("s3-ob"), { cx: CX, cy: CY, r: a * SCALE });
        setAttrs(document.getElementById("s3-pe"), { cx: earthX, cy: earthY });
        setAttrs(document.getElementById("s3-pb"), { cx: bX, cy: bY });
        setAttrs(document.getElementById("s3-le"), { x: earthX, y: earthY - 14 });
        setAttrs(document.getElementById("s3-lb"), { x: bX, y: bY - 16 });
        document.getElementById("s3-lb").textContent = nameB;

        document.getElementById("s3-ro").innerHTML =
            "Erde: a = 1 AE, T = 1 Jahr<br>" +
            nameB + ": a = " + fmt(a) + " AE, T = <b>" + fmt(T) + " Jahre</b><br>" +
            "T&#178; = " + fmt(T * T) + " = a&#179; = " + fmt(a * a * a) + "<br>" +
            "Umlaeufe: Erde " + fmt(t, 1) + " &#183; " + nameB + " " + fmt(t / T);
    }

    function advance(dt, reset) {
        t = reset ? 0 : t + dt / 3;
    }

    // Schnellauswahl der Planeten
    var chips = document.querySelectorAll("#sim3 [data-a]");
    for (var i = 0; i < chips.length; i++) {
        chips[i].addEventListener("click", function () {
            document.getElementById("s3-a").value = this.getAttribute("data-a");
            nameB = this.textContent;
        });
    }

    // Manuelle Regler-Bewegung setzt den Namen zurueck
    document.getElementById("s3-a").addEventListener("input", function () {
        nameB = "Planet B";
    });

    runAnimation("s3", advance, draw);
})();


/* ------------------------------------------------------------
   7. Team-Logo beim Scrollen
      Beim Scrollen gleitet das Logo herein, bleibt kurz
      stehen und verschwindet wieder am Seitenrand.
   ------------------------------------------------------------ */
(function initLogo() {

    var ANZEIGE = 2000;     // so lange ist das Logo zu sehen (ms)
    var PAUSE   = 6000;     // fruehestens danach erscheint es erneut (ms)

    var logo   = document.getElementById("team-logo");
    var footer = document.querySelector(".site-footer");
    var gesperrtBis = 0;

    window.addEventListener("scroll", function () {

        // Unten steht das Logo schon im Footer: nicht doppelt zeigen
        if (footer.getBoundingClientRect().top < window.innerHeight) {
            logo.classList.remove("sichtbar");
            return;
        }

        if (Date.now() < gesperrtBis) {
            return;
        }
        gesperrtBis = Date.now() + ANZEIGE + PAUSE;

        logo.classList.add("sichtbar");
        setTimeout(function () {
            logo.classList.remove("sichtbar");
        }, ANZEIGE);

    }, { passive: true });
})();
