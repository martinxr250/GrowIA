// The browser build is imported via its deep path to avoid pulling in jsPDF's
// Node build (which bundles fflate's Worker code that Turbopack cannot resolve).
// Re-export the real jsPDF types so this import is fully typed.
declare module "jspdf/dist/jspdf.es.min.js" {
  export * from "jspdf"
}
