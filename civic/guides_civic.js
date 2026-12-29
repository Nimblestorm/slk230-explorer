/* 2007 Civic Hybrid guides. Online links only: no factory manual is saved for this car (Honda sells it through helminc.com,
   publication 61SNC01), so there are no page references. Rules match "id name" of each part. */
(function () {
  'use strict';
  function L(title, url, note) { return { title: title, url: url, note: note || '' }; }
  var owner = L('2007 Civic Hybrid owner\'s manual', 'https://www.manualsdir.com/manuals/678863/honda-2007-civic-hybrid-owners-manual.html', 'Fluids, service schedule, fuses.');
  var rules = [
    [/oil|coolant|reservoir|cvt|transmission|fuse|battery12|12 volt|wheel and tire|spare|washer|booster|brake fluid/, [owner]],
    [/spark|coil/, [L('Spark plug replacement, eighth generation Civic sedan (AUTODOC PDF)', 'https://club.autodoc.co.uk/pdf-manuals/club/honda/civic-viii-saloon-fd-fa/spark-plug/pdf/EN-how-to-change-spark-plugs-on-honda-civic-viii-saloon-fd-fa-replacement-guide.pdf', 'Written for the non-hybrid: the 1.3 has eight plugs.'),
      L('Spark plug replacement video, 2005-2011 Civic (1A Auto)', 'https://www.1aauto.com/how-to-replace-spark-plugs-05-11-honda-civic/video/45138')]],
    [/drum|rear brake/, [L('Civic rear brake guide (iFixit)', 'https://ts.ifixit.com/Guide/2006+2007+2008+2009+2010+2011+Honda+Civic+Rear+Brake+Pads+Replacement/88691', 'Covers rear discs; the 2007 hybrid has drums, so use it only for general steps.')]],
    [/ima|hybrid|inverter|dc-dc|ipu|high voltage/, [L('2007 Civic Hybrid service bulletins (CarComplaints)', 'https://www.carcomplaints.com/Honda/Civic_Hybrid/2007/tsbs/')]],
    [/airbag|seat|steering wheel/, [L('Check your VIN for open recalls (NHTSA)', 'https://www.nhtsa.gov/recalls')]]
  ];
  var G = window.SLK_GUIDES = {};
  window.PARTS.forEach(function (p) {
    var text = (p.id + ' ' + p.name).toLowerCase().replace(/_/g, ' '), links = [];
    rules.forEach(function (r) { if (r[0].test(text)) links = links.concat(r[1]); });
    if (links.length) G[p.id] = { links: links };
  });
})();
