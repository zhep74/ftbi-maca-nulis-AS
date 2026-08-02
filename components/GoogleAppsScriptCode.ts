export const googleAppsScriptCode = `/**
 * =========================================================================
 * GOOGLE APPS SCRIPT DATABASE - APLIKASI JURI PENILAIAN FTBI SD 2026
 * =========================================================================
 * 
 * Petunjuk Penggunaan:
 * 1. Buka Google Spreadsheet baru.
 * 2. Klik menu 'Ekstensi' > 'Apps Script'.
 * 3. Hapus semua kode bawaan di editor, lalu salin dan tempel (paste) seluruh kode ini.
 * 4. Klik ikon Simpan (Save).
 * 5. Klik tombol 'Terapkan' (Deploy) > 'Terapkan Baru' (New Deployment).
 * 6. Pilih jenis penerapan: 'Aplikasi Web' (Web App).
 * 7. Konfigurasi:
 *    - Deskripsi: Aplikasi Juri FTBI 2026
 *    - Jalankan sebagai: 'Saya' (Your Google Account)
 *    - Yang memiliki akses: 'Siapa saja' (Anyone)
 * 8. Klik 'Terapkan' (Deploy), berikan izin akses (Authorize) jika diminta.
 * 9. Salin URL Aplikasi Web yang dihasilkan (Web App URL).
 * 10. Tempel (paste) URL tersebut di menu Pengaturan Aplikasi Juri FTBI Anda.
 */

function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  var origin = "";
  try {
    // Tambahkan header CORS
    var headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    
    // Tangani permintaan OPTIONS pre-flight
    if (e && e.parameter && e.parameter.method === "OPTIONS") {
      return ContentService.createTextOutput(JSON.stringify({status: "ok"}))
                           .setMimeType(ContentService.MimeType.JSON)
                           .setHeaders(headers);
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    initDatabase(ss);

    var action = e && e.parameter ? e.parameter.action : "";
    var method = e && e.postData ? "POST" : "GET";

    if (method === "POST" || action === "sync") {
      var postDataStr = e && e.postData ? e.postData.contents : "";
      if (postDataStr) {
        var payload = JSON.parse(postDataStr);
        
        // Simpan data juri
        if (payload.juri) {
          saveToSheet(ss, "Juri", payload.juri, ["id", "nama", "nip", "instansi", "hp", "username", "password"]);
        }
        // Simpan data peserta
        if (payload.peserta) {
          saveToSheet(ss, "Peserta", payload.peserta, ["id", "nomor", "nama", "gender", "sekolah", "kecamatan", "cabangLomba", "pendamping"]);
        }
        // Simpan data penilaian
        if (payload.penilaian) {
          saveToSheet(ss, "Penilaian", payload.penilaian, ["id", "pesertaId", "juriId", "juriNama", "maca1", "maca2", "maca3", "tulis1", "tulis2", "tulis3", "vokal", "penghayatan", "penampilan", "nilaiMaca", "nilaiTulis", "nilaiTotal", "catatan", "updatedAt"]);
        }
        // Simpan data pengaturan
        if (payload.pengaturan) {
          savePengaturan(ss, payload.pengaturan);
        }
        // Simpan data login / silsilah pengguna jika ada
        if (payload.logins) {
          saveToSheet(ss, "Login", payload.logins, ["id", "username", "password", "peran", "nama"]);
        }

        return ContentService.createTextOutput(JSON.stringify({
          status: "success",
          message: "Sinkronisasi berhasil disimpan ke Google Sheets!"
        })).setMimeType(ContentService.MimeType.JSON).setHeaders(headers);
      }
    }

    // Default: Ambil (GET) semua data dari Spreadsheet
    var data = {
      juri: readFromSheet(ss, "Juri"),
      peserta: readFromSheet(ss, "Peserta"),
      penilaian: readFromSheet(ss, "Penilaian"),
      pengaturan: readPengaturan(ss),
      logins: readFromSheet(ss, "Login")
    };

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      data: data
    })).setMimeType(ContentService.MimeType.JSON).setHeaders(headers);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON).setHeaders({
      "Access-Control-Allow-Origin": "*"
    });
  }
}

// Menginisialisasi tabel-tabel database jika belum ada
function initDatabase(ss) {
  var sheets = {
    "Login": [["id", "username", "password", "peran", "nama"], ["admin", "admin", "admin123", "Admin", "Administrator Kantor"]],
    "Juri": [["id", "nama", "nip", "instansi", "hp", "username", "password"]],
    "Peserta": [["id", "nomor", "nama", "gender", "sekolah", "kecamatan", "cabangLomba", "pendamping"]],
    "Penilaian": [["id", "pesertaId", "juriId", "juriNama", "maca1", "maca2", "maca3", "tulis1", "tulis2", "tulis3", "vokal", "penghayatan", "penampilan", "nilaiMaca", "nilaiTulis", "nilaiTotal", "catatan", "updatedAt"]],
    "Pengaturan": [["Kunci", "Nilai"], ["namaAcara", "Festival Tunas Bahasa Ibu (FTBI) SD 2026"], ["kecamatan", "Ciparay"], ["kabupaten", "Bandung"], ["tanggal", "2026-08-15"], ["tempat", "SDN Ciparay 1"], ["ketuaPanitia", "H. Dadang Hermawan, S.Pd."], ["nipPanitia", "197110121995031002"], ["ketuaJuri", "Drs. Cecep Supriadi, M.Pd."], ["nipJuri", "197508122002121003"], ["modePenilaian", "maca_nulis"]]
  };

  for (var name in sheets) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      var rows = sheets[name];
      for (var i = 0; i < rows.length; i++) {
        sheet.appendRow(rows[i]);
      }
    }
  }
}

// Membaca semua data dari sheet tertentu
function readFromSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) return [];
  
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  
  var headers = values[0];
  var list = [];
  
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var item = {};
    var hasData = false;
    for (var c = 0; c < headers.length; c++) {
      var val = row[c];
      if (val !== undefined && val !== "") hasData = true;
      item[headers[c]] = val;
    }
    if (hasData) {
      list.push(item);
    }
  }
  return list;
}

// Menyimpan data array ke sheet tertentu (Overwrite model demi kemudahan sync)
function saveToSheet(ss, name, dataArray, fields) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  
  sheet.clearContents();
  sheet.appendRow(fields);
  
  if (!dataArray || dataArray.length === 0) return;
  
  var rows = [];
  for (var i = 0; i < dataArray.length; i++) {
    var item = dataArray[i];
    var row = [];
    for (var j = 0; j < fields.length; j++) {
      var field = fields[j];
      var val = item[field] !== undefined ? item[field] : "";
      row.push(val);
    }
    rows.push(row);
  }
  
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, fields.length).setValues(rows);
  }
}

// Membaca pengaturan khusus key-value
function readPengaturan(ss) {
  var sheet = ss.getSheetByName(Pengaturan);
  var config = {};
  if (!sheet) return config;
  
  var values = sheet.getDataRange().getValues();
  for (var r = 1; r < values.length; r++) {
    var key = values[r][0];
    var val = values[r][1];
    if (key) config[key] = val;
  }
  return config;
}

// Menyimpan pengaturan key-value
function savePengaturan(ss, config) {
  var sheet = ss.getSheetByName("Pengaturan");
  if (!sheet) {
    sheet = ss.insertSheet("Pengaturan");
    sheet.appendRow(["Kunci", "Nilai"]);
  }
  
  sheet.clearContents();
  sheet.appendRow(["Kunci", "Nilai"]);
  
  var rows = [];
  for (var key in config) {
    rows.push([key, config[key]]);
  }
  
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, 2).setValues(rows);
  }
}
`;
