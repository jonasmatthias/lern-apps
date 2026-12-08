/* Flächenprüfung der Erdkunde-App: liegt ein Tipp auf einem Kontinent oder in einem Ozean?
   Die Umrisse stehen in flaechen.json (erzeugt mit scripts/erdkunde-flaechen.mjs).
   window.Flaechen.laden() liefert ein Promise, window.Flaechen.enthaelt(name, lat, lon) prüft einen Tipp. */
(function () {
  'use strict';
  var daten = null;
  var geladen = null;

  // Strahlenverfahren für einen Ring aus [Länge, Breite]-Paaren
  function imRing(ring, lat, lon) {
    var innen = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) innen = !innen;
    }
    return innen;
  }

  // Der Punkt darf um 360° verschoben werden: Ozeane reichen über die Datumsgrenze.
  function inRingen(ringe, lat, lon) {
    for (var v = -1; v <= 1; v++) {
      for (var r = 0; r < ringe.length; r++) {
        if (imRing(ringe[r], lat, lon + 360 * v)) return true;
      }
    }
    return false;
  }

  function istLand(d, lat, lon) {
    return d.laender.some(function (l) { return inRingen(l.ringe, lat, lon); });
  }

  function enthaelt(d, name, lat, lon) {
    if (Object.prototype.hasOwnProperty.call(d.meere, name)) {
      // Ozean: Wasser im Ozeanbereich, Land ist ausgenommen
      return inRingen(d.meere[name], lat, lon) && !istLand(d, lat, lon);
    }
    // Kontinent: Land eines Staates, der zu diesem Kontinent zählt
    return d.laender.some(function (l) {
      return l.kontinente.indexOf(name) >= 0 && inRingen(l.ringe, lat, lon);
    });
  }

  window.Flaechen = {
    laden: function () {
      if (!geladen) {
        geladen = fetch('flaechen.json')
          .then(function (antwort) {
            if (!antwort.ok) throw new Error('flaechen.json: HTTP ' + antwort.status);
            return antwort.json();
          })
          .then(function (json) { daten = json; return true; });
      }
      return geladen;
    },
    enthaelt: function (name, lat, lon) {
      return daten ? enthaelt(daten, name, lat, lon) : false;
    },
    // Ländergrenzen (Ringe) aller Staaten eines Kontinents, zum Einzeichnen. Leer, wenn nichts bekannt ist.
    kontinent: function (name) {
      if (!daten || Object.prototype.hasOwnProperty.call(daten.meere, name)) return [];
      var ringe = [];
      daten.laender.forEach(function (l) {
        if (l.kontinente.indexOf(name) >= 0) ringe = ringe.concat(l.ringe);
      });
      return ringe;
    },
    istMeer: function (name) {
      return !!daten && Object.prototype.hasOwnProperty.call(daten.meere, name);
    }
  };
})();
