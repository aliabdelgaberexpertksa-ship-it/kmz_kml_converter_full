// KMZ -> KML
async function convert() {
  const file = document.getElementById('fileInput').files[0];
  const status = document.getElementById('status');
  if (!file) { status.innerText = "اختر ملف KMZ أو KML"; return; }

  if (file.name.endsWith('.kmz')) {
    status.innerText = "جاري التحويل من KMZ إلى KML...";
    const data = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(data);
    const kmlFile = zip.file(/.kml$/i)[0];
    const kmlContent = await kmlFile.async('text');
    download('output.kml', kmlContent);
    status.innerText = "تم استخراج ملف KML";
  } else if (file.name.endsWith('.kml')) {
    const text = await file.text();
    download('output.kml', text);
    status.innerText = "تم تجهيز ملف KML";
  } else {
    status.innerText = "صيغة الملف غير مدعومة";
  }
}

// KML -> CSV
async function convertKmlToCsv() {
  const file = document.getElementById('kmlToCsvInput').files[0];
  const status = document.getElementById('status2');
  if (!file) { status.innerText = "اختر ملف KML"; return; }

  const text = await file.text();
  const parser = new DOMParser();
  const xml = parser.parseFromString(text, "application/xml");
  const placemarks = xml.getElementsByTagName("Placemark");

  let csv = "Name,Longitude,Latitude\n";
  for (let i = 0; i < placemarks.length; i++) {
    const name = placemarks[i].getElementsByTagName("name")[0]?.textContent || "NoName";
    const coords = placemarks[i].getElementsByTagName("coordinates")[0]?.textContent.trim() || "";
    const [lon, lat] = coords.split(",");
    csv += `${name},${lon},${lat}\n`;
  }

  download("output.csv", csv);
  status.innerText = "تم تحويل KML إلى CSV";
}

// CSV -> KML
async function convertCsvToKml() {
  const file = document.getElementById('csvToKmlInput').files[0];
  const status = document.getElementById('status3');
  if (!file) { status.innerText = "اختر ملف CSV"; return; }

  const text = await file.text();
  const lines = text.trim().split("\n");

  let kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document>`;

  for (let i = 1; i < lines.length; i++) {
    const [name, lon, lat] = lines[i].split(",");
    kml += `
    <Placemark>
      <name>${name}</name>
      <Point><coordinates>${lon},${lat},0</coordinates></Point>
    </Placemark>`;
  }

  kml += "\n</Document></kml>";
  download("output.kml", kml);
  status.innerText = "تم تحويل CSV إلى KML";
}

// أداة تحميل ملف
function download(filename, content) {
  const blob = new Blob([content], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}
