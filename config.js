// ---------------------------------------------------------------------------
// Shared database connection.
//
// Leave apiUrl empty  -> the page works offline, each browser keeps its own copy.
// Paste the Apps Script Web app URL here -> everyone reads and writes the same
// Google Sheet, live, with no file uploads. Setup steps are in the README.
//
// It must look like:
//   https://script.google.com/macros/s/AKfycb..../exec
// ---------------------------------------------------------------------------
window.ISELabConfig = {
  apiUrl: ""
};
