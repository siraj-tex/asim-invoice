import React, { useState, useEffect } from "react";
import { InvoiceData, InvoiceItem, MobileDetails } from "./InvoicePreview";
import { SignaturePad } from "./SignaturePad";

interface InvoiceEditorProps {
  data: InvoiceData;
  onChange: (newData: InvoiceData) => void;
  onPreview?: () => void;
}

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ data, onChange, onPreview }) => {
  const [history, setHistory] = useState<InvoiceData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Load invoice history on mount
  useEffect(() => {
    const saved = localStorage.getItem("asim_telecom_invoices");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing invoice history", e);
      }
    }
  }, []);

  // Update a single field in InvoiceData
  const updateField = (key: keyof InvoiceData, value: any) => {
    onChange({
      ...data,
      [key]: value,
    });
  };

  // Update a single item in the items array
  const updateItem = (index: number, updatedItem: Partial<InvoiceItem>) => {
    const updatedItems = [...data.items];
    updatedItems[index] = {
      ...updatedItems[index],
      ...updatedItem,
    };
    updateField("items", updatedItems);
  };

  // Update mobile details for an item
  const updateMobileDetails = (index: number, updatedDetails: Partial<MobileDetails>) => {
    const item = data.items[index];
    const updatedItems = [...data.items];
    updatedItems[index] = {
      ...item,
      mobileDetails: {
        ...(item.mobileDetails || {
          modelName: "",
          imei1: "",
          imei2: "",
          color: "",
          storage: "",
          otherDetails: "",
        }),
        ...updatedDetails,
      },
    };
    updateField("items", updatedItems);
  };

  // Add a new item
  const addItem = (type: "mobile" | "general") => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      description: type === "general" ? "" : "",
      qty: 1,
      rate: 0,
      mobileDetails: type === "mobile" ? {
        modelName: "",
        imei1: "",
        imei2: "",
        color: "",
        storage: "",
        otherDetails: "",
      } : undefined,
    };
    updateField("items", [...data.items, newItem]);
  };

  // Remove an item
  const removeItem = (index: number) => {
    const updatedItems = data.items.filter((_, i) => i !== index);
    updateField("items", updatedItems);
  };

  // Save current invoice quietly to history in the background
  const saveInvoiceQuietly = () => {
    if (!data.invoiceNo) return;
    
    let updatedHistory = [...history];
    const existingIndex = history.findIndex((inv) => inv.invoiceNo === data.invoiceNo);
    
    if (existingIndex >= 0) {
      updatedHistory[existingIndex] = data;
    } else {
      updatedHistory = [data, ...updatedHistory];
    }
    
    setHistory(updatedHistory);
    localStorage.setItem("asim_telecom_invoices", JSON.stringify(updatedHistory));
  };

  // Download high-resolution PDF directly from browser
  const downloadPDF = () => {
    if (!data.invoiceNo) {
      alert("Please enter an Invoice Number before downloading.");
      return;
    }

    // Auto-save invoice to history quietly
    saveInvoiceQuietly();

    const element = document.getElementById("invoice-sheet");
    if (!element) {
      alert("Invoice elements not found.");
      return;
    }

    const runDownload = () => {
      // Add styling class to body to force desktop layout for canvas capture
      document.body.classList.add("generating-pdf");

      setTimeout(() => {
        // @ts-ignore
        const html2pdf = window.html2pdf;
        const opt = {
          margin:       0,
          filename:     `Invoice_${data.invoiceNo}.pdf`,
          image:        { type: "jpeg", quality: 1.0 },
          html2canvas:  { scale: 3, useCORS: true, logging: false, letterRendering: true },
          jsPDF:        { unit: "mm", format: "a4", orientation: "portrait" }
        };
        
        html2pdf()
          .from(element)
          .set(opt)
          .save()
          .then(() => {
            document.body.classList.remove("generating-pdf");
          })
          .catch((err: any) => {
            console.error("PDF generation failed:", err);
            document.body.classList.remove("generating-pdf");
          });
      }, 250);
    };

    // @ts-ignore
    if (window.html2pdf) {
      runDownload();
    } else {
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
      script.onload = runDownload;
      document.body.appendChild(script);
    }
  };

  // Load a saved invoice
  const loadInvoice = (savedInvoice: InvoiceData) => {
    onChange(savedInvoice);
  };

  // Delete a saved invoice
  const deleteInvoice = (invoiceNo: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete invoice ${invoiceNo}?`)) {
      const updatedHistory = history.filter((inv) => inv.invoiceNo !== invoiceNo);
      setHistory(updatedHistory);
      localStorage.setItem("asim_telecom_invoices", JSON.stringify(updatedHistory));
    }
  };

  // Filter history based on search query
  const filteredHistory = history.filter((inv) => {
    const query = searchQuery.toLowerCase();
    return (
      inv.invoiceNo.toLowerCase().includes(query) ||
      inv.customerName.toLowerCase().includes(query) ||
      inv.customerMobile.toLowerCase().includes(query)
    );
  });

  // Reset form to defaults
  const resetForm = () => {
    if (confirm("Reset current editor fields? All unsaved edits will be lost.")) {
      onChange({
        shopName: "ASIM TELECOM",
        shopSubtitle: "Trusted Mobile Store",
        shopAddress: "Gopalganj, Aliya, Murshidabad",
        shopPhone: "8145092630",
        gstin: "19XXXXXXXXXXXXX",
        proprietor: "Asim Khan",
        invoiceNo: `AT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        invoiceDate: new Date().toISOString().split("T")[0],
        customerName: "",
        customerMobile: "",
        customerAddress: "",
        items: [
          {
            id: `item-initial`,
            type: "mobile",
            description: "",
            qty: 1,
            rate: 0,
            mobileDetails: {
              modelName: "",
              imei1: "",
              imei2: "",
              color: "",
              storage: "",
              otherDetails: "",
            },
          },
        ],
        discount: 0,
        cgstPercent: 9,
        sgstPercent: 9,
        terms: [
          "Goods once sold will not be taken back.",
          "Warranty as per company rules.",
          "Please keep this invoice safe for future reference.",
        ],
        customerSignature: "",
        shopOwnerSignature: "",
      });
    }
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="editor-sidebar no-print">
      <div className="editor-header">
        <h1>
          {/* Custom SVG logo representing a mobile shop builder */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="5" y="2" width="14" height="20" rx="3" />
            <circle cx="12" cy="18" r="1" fill="currentColor" />
            <path d="M9 6h6" strokeLinecap="round" />
            <path d="M12 9v4" strokeLinecap="round" />
            <path d="M10 11h4" strokeLinecap="round" />
          </svg>
          Invoice Workspace
        </h1>
        <p>Edit invoice details and print A4 bills</p>
      </div>

      <div className="editor-content">
        {/* SHOP SETTINGS */}
        <div className="form-section">
          <span className="section-title">Shop Details</span>
          <div className="form-row">
            <div className="form-group">
              <label>Shop Name</label>
              <input
                type="text"
                value={data.shopName}
                onChange={(e) => updateField("shopName", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Subtitle</label>
              <input
                type="text"
                value={data.shopSubtitle}
                onChange={(e) => updateField("shopSubtitle", e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              value={data.shopAddress}
              onChange={(e) => updateField("shopAddress", e.target.value)}
            />
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                value={data.shopPhone}
                onChange={(e) => updateField("shopPhone", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>GSTIN</label>
              <input
                type="text"
                value={data.gstin}
                onChange={(e) => updateField("gstin", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Proprietor</label>
              <input
                type="text"
                value={data.proprietor}
                onChange={(e) => updateField("proprietor", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* INVOICE DETAILS */}
        <div className="form-section">
          <span className="section-title">Invoice Meta</span>
          <div className="form-row">
            <div className="form-group">
              <label>Invoice Number</label>
              <input
                type="text"
                value={data.invoiceNo}
                onChange={(e) => updateField("invoiceNo", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={data.invoiceDate}
                onChange={(e) => updateField("invoiceDate", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* CUSTOMER DETAILS */}
        <div className="form-section">
          <span className="section-title">Customer Details</span>
          <div className="form-row">
            <div className="form-group">
              <label>Customer Name</label>
              <input
                type="text"
                placeholder="Enter customer name"
                value={data.customerName}
                onChange={(e) => updateField("customerName", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Mobile Number</label>
              <input
                type="text"
                placeholder="10-digit number"
                value={data.customerMobile}
                onChange={(e) => updateField("customerMobile", e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea
              rows={2}
              placeholder="Customer address (press Enter for multiple lines)"
              value={data.customerAddress}
              onChange={(e) => updateField("customerAddress", e.target.value)}
              style={{ resize: "none" }}
            />
          </div>
        </div>

        {/* ITEMS LIST */}
        <div className="form-section">
          <span className="section-title">
            Items List ({data.items.length})
          </span>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {data.items.map((item, idx) => (
              <div key={item.id} className="editor-item-card">
                <div className="item-card-header">
                  <span>Item #{idx + 1} ({item.type === "mobile" ? "Mobile" : "Standard"})</span>
                  <button className="btn-remove" onClick={() => removeItem(idx)}>
                    Remove
                  </button>
                </div>

                {item.type === "mobile" && item.mobileDetails ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Model Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Vivo Y200 5G"
                          value={item.mobileDetails.modelName}
                          onChange={(e) => updateMobileDetails(idx, { modelName: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Color</label>
                        <input
                          type="text"
                          placeholder="e.g. Jungle Green"
                          value={item.mobileDetails.color}
                          onChange={(e) => updateMobileDetails(idx, { color: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>IMEI 1</label>
                        <input
                          type="text"
                          placeholder="15-digit IMEI"
                          value={item.mobileDetails.imei1}
                          onChange={(e) => updateMobileDetails(idx, { imei1: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>IMEI 2</label>
                        <input
                          type="text"
                          placeholder="15-digit IMEI"
                          value={item.mobileDetails.imei2}
                          onChange={(e) => updateMobileDetails(idx, { imei2: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Storage</label>
                        <input
                          type="text"
                          placeholder="e.g. 8GB/256GB"
                          value={item.mobileDetails.storage}
                          onChange={(e) => updateMobileDetails(idx, { storage: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Other Details</label>
                        <input
                          type="text"
                          placeholder="e.g. Charger, USB Cable"
                          value={item.mobileDetails.otherDetails}
                          onChange={(e) => updateMobileDetails(idx, { otherDetails: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="form-group">
                    <label>Description</label>
                    <input
                      type="text"
                      placeholder="e.g. Tempered Glass / Charger / Service"
                      value={item.description}
                      onChange={(e) => updateItem(idx, { description: e.target.value })}
                    />
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label>Quantity</label>
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) => updateItem(idx, { qty: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Rate (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={item.rate || ""}
                      onChange={(e) => updateItem(idx, { rate: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="form-row" style={{ marginTop: "10px" }}>
            <button className="btn-secondary" onClick={() => addItem("mobile")}>
              + Add Mobile
            </button>
            <button className="btn-secondary" onClick={() => addItem("general")}>
              + Add Product
            </button>
          </div>
        </div>

        {/* FINANCIAL CALCULATIONS AND EXTRA DETAILS */}
        <div className="form-section">
          <span className="section-title">Discounts & Taxes</span>
          <div className="form-row-3">
            <div className="form-group">
              <label>Discount (₹)</label>
              <input
                type="number"
                min={0}
                value={data.discount || ""}
                onChange={(e) => updateField("discount", parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="form-group">
              <label>CGST (%)</label>
              <input
                type="number"
                min={0}
                value={data.cgstPercent}
                onChange={(e) => updateField("cgstPercent", parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="form-group">
              <label>SGST (%)</label>
              <input
                type="number"
                min={0}
                value={data.sgstPercent}
                onChange={(e) => updateField("sgstPercent", parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        {/* DIGITAL SIGNATURES */}
        <div className="form-section">
          <span className="section-title">Digital Signatures</span>
          <SignaturePad
            label="Customer Signature"
            value={data.customerSignature || ""}
            onChange={(val) => updateField("customerSignature", val)}
          />
          <SignaturePad
            label="Shop Owner Signature"
            value={data.shopOwnerSignature || ""}
            onChange={(val) => updateField("shopOwnerSignature", val)}
          />
        </div>

        {/* HISTORY MANAGER */}
        <div className="form-section">
          <span className="section-title">Saved Invoices History</span>
          <div className="form-group" style={{ marginBottom: "8px" }}>
            <input
              type="text"
              placeholder="Search saved bills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ fontSize: "0.8rem", padding: "8px" }}
            />
          </div>

          {filteredHistory.length === 0 ? (
            <p style={{ fontSize: "0.8rem", color: "var(--text-editor-muted)", textAlign: "center", padding: "10px" }}>
              {history.length === 0 ? "No saved invoices found." : "No matches found."}
            </p>
          ) : (
            <div className="history-list">
              {filteredHistory.map((inv) => (
                <div
                  key={inv.invoiceNo}
                  className="history-item"
                  style={{ cursor: "pointer" }}
                  onClick={() => loadInvoice(inv)}
                >
                  <div className="history-info">
                    <span style={{ fontWeight: 600, color: "var(--text-editor-main)" }}>
                      {inv.invoiceNo}
                    </span>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-editor-muted)" }}>
                      {inv.customerName || "Walk-in Customer"} ({inv.invoiceDate})
                    </span>
                  </div>
                  <div className="history-actions">
                    <button
                      className="btn-icon load"
                      title="Reload Invoice"
                      onClick={() => loadInvoice(inv)}
                    >
                      {/* Load icon */}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M1 4v6h6" />
                        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                      </svg>
                    </button>
                    <button
                      className="btn-icon delete"
                      title="Delete"
                      onClick={(e) => deleteInvoice(inv.invoiceNo, e)}
                    >
                      {/* Delete icon */}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M3 6h18" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FOOTER ACTIONS BAR */}
      <div className="editor-actions">
        <button className="btn-secondary" style={{ flex: "0 0 45px", padding: 0 }} onClick={resetForm} title="Reset Form">
          {/* Refresh/Reset Icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ margin: "auto" }}>
            <path d="M23 4v6h-6" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
        </button>
        <button className="btn-primary" onClick={downloadPDF}>
          {/* Download Icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download PDF
        </button>
        <button className="btn-success button-print" onClick={triggerPrint}>
          {/* Print Icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print Invoice
        </button>
        <button className="btn-success button-preview" onClick={onPreview}>
          {/* Eye/Preview Icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Preview
        </button>
      </div>
    </div>
  );
};
export default InvoiceEditor;
