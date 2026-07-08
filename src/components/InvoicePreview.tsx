import React from "react";
import { convertNumberToWords } from "@/utils/numberToWords";

export interface MobileDetails {
  modelName: string;
  imei1: string;
  imei2: string;
  color: string;
  storage: string;
  otherDetails: string;
}

export interface InvoiceItem {
  id: string;
  type: "mobile" | "general";
  description: string;
  mobileDetails?: MobileDetails;
  qty: number;
  rate: number;
}

export interface InvoiceData {
  shopName: string;
  shopSubtitle: string;
  shopAddress: string;
  shopPhone: string;
  gstin: string;
  proprietor: string;
  invoiceNo: string;
  invoiceDate: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  items: InvoiceItem[];
  discount: number;
  cgstPercent: number;
  sgstPercent: number;
  terms: string[];
  customerSignature: string;
  shopOwnerSignature: string;
}

interface InvoicePreviewProps {
  data: InvoiceData;
  onBackToEditor?: () => void;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ data, onBackToEditor }) => {
  // Helper to format values as currency symbols
  const formatCurrency = (val: number) => {
    if (isNaN(val) || val === 0) return "";
    return val.toFixed(2);
  };

  // Calculations
  const subTotal = data.items.reduce((sum, item) => sum + (item.qty * item.rate), 0);
  const taxableAmount = Math.max(0, subTotal - data.discount);
  const cgstAmount = taxableAmount * (data.cgstPercent / 100);
  const sgstAmount = taxableAmount * (data.sgstPercent / 100);
  const grandTotal = taxableAmount + cgstAmount + sgstAmount;

  // Generate Amount in Words
  const amountInWords = convertNumberToWords(grandTotal);

  // Pad items to ensure at least 5 rows in the table
  const minRows = 5;
  const paddedItems = [...data.items];
  while (paddedItems.length < minRows) {
    paddedItems.push({
      id: `pad-${paddedItems.length}`,
      type: "general",
      description: "",
      qty: 0,
      rate: 0,
    });
  }

  // Render descriptive fields for mobile items
  const renderDescription = (item: InvoiceItem) => {
    if (item.type === "mobile" && item.mobileDetails) {
      const details = item.mobileDetails;
      return (
        <div className="details-sub-grid">
          <div className="details-sub-row">
            <span className="label">Model Name</span>
            <span className="separator">:</span>
            <span className="line-dots">{details.modelName || ""}</span>
          </div>
          <div className="details-sub-row">
            <span className="label">IMEI 1</span>
            <span className="separator">:</span>
            <span className="line-dots">{details.imei1 || ""}</span>
          </div>
          <div className="details-sub-row">
            <span className="label">IMEI 2</span>
            <span className="separator">:</span>
            <span className="line-dots">{details.imei2 || ""}</span>
          </div>
          <div className="details-sub-row">
            <span className="label">Color</span>
            <span className="separator">:</span>
            <span className="line-dots">{details.color || ""}</span>
          </div>
          <div className="details-sub-row">
            <span className="label">Storage</span>
            <span className="separator">:</span>
            <span className="line-dots">{details.storage || ""}</span>
          </div>
          <div className="details-sub-row">
            <span className="label">Other Details</span>
            <span className="separator">:</span>
            <span className="line-dots">{details.otherDetails || ""}</span>
          </div>
        </div>
      );
    }
    return <span style={{ fontWeight: 600 }}>{item.description}</span>;
  };

  return (
    <div className="preview-viewport">
      {onBackToEditor && (
        <div className="mobile-back-bar no-print">
          <button className="btn-back" onClick={onBackToEditor}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: "6px" }}>
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Editor
          </button>
        </div>
      )}
      <div className="paper-wrapper">
        <div className="paper-sheet" id="invoice-sheet">
        {/* Double Border Frame: Inner Container wrapping all content */}
        <div className="paper-inner">
          <div>
            {/* HEADER SECTION */}
            <div className="invoice-top-container">
              <div className="brand-section">
                <div className="brand-header">
                  {/* Custom Logo SVG */}
                  <div className="brand-logo-wrapper">
                    <svg
                      className="brand-logo-svg"
                      viewBox="0 0 100 100"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Outer sweeping curved arrow */}
                      <path
                        d="M20,60 C15,40 25,20 45,15 C60,12 80,20 85,38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M20,60 C25,75 40,85 60,82 C78,79 88,60 85,38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M17,55 L20,65 L27,58"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Smartphone silhouette */}
                      <rect
                        x="35"
                        y="25"
                        width="30"
                        height="50"
                        rx="5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5.5"
                      />
                      {/* Screen inner details */}
                      <circle cx="50" cy="70" r="2" fill="currentColor" />
                      <line
                        x1="45"
                        y1="29"
                        x2="55"
                        y2="29"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      {/* Bar chart inside phone */}
                      <rect x="41" y="52" width="4" height="12" fill="currentColor" />
                      <rect x="48" y="44" width="4" height="20" fill="currentColor" />
                      <rect x="55" y="36" width="4" height="28" fill="currentColor" />
                      {/* Ascending Trend Line */}
                      <path
                        d="M39,56 L47,46 L54,38 L60,35"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M57,35 L60,35 L60,38"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  
                  {/* Styled Shop Names split exactly like the reference image */}
                  <div className="brand-titles">
                    {data.shopName === "ASIM TELECOM" ? (
                      <>
                        <span className="brand-name-first">ASIM</span>
                        <span className="brand-name-second">TELECOM</span>
                      </>
                    ) : (
                      <span className="brand-name">{data.shopName}</span>
                    )}
                    <span className="brand-subtitle">{data.shopSubtitle}</span>
                  </div>
                </div>

                {/* Shop contacts */}
                <div className="shop-contacts">
                  <div className="contact-row">
                    <span className="contact-icon">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                      </svg>
                    </span>
                    <span>{data.shopAddress}</span>
                  </div>
                  <div className="contact-row">
                    <span className="contact-icon">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                      </svg>
                    </span>
                    <span>{data.shopPhone}</span>
                  </div>
                </div>
              </div>

              {/* INVOICE DETAILS BANNER & META TABLE */}
              <div className="invoice-badge-container">
                <div className="invoice-badge">Invoice</div>
                <table className="invoice-meta-table">
                  <tbody>
                    <tr>
                      <td>Invoice No.</td>
                      <td>:</td>
                      <td>
                        <span className="line-dots">{data.invoiceNo || ""}</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Invoice Date</td>
                      <td>:</td>
                      <td>
                        <span className="line-dots">{data.invoiceDate || ""}</span>
                      </td>
                    </tr>
                    <tr>
                      <td>GSTIN</td>
                      <td>:</td>
                      <td>
                        <span style={{ fontWeight: 800 }}>{data.gstin}</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Prop.</td>
                      <td>:</td>
                      <td>
                        <span>{data.proprietor}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* CUSTOMER DETAILS CONTAINER */}
            <div className="customer-details-block">
              <div className="customer-details-badge">Customer Details</div>
              <table className="customer-table">
                <tbody>
                  <tr>
                    <td style={{ width: "110px" }}>
                      <label>Customer Name</label>
                    </td>
                    <td style={{ width: "15px", textAlign: "center" }}>:</td>
                    <td style={{ width: "320px" }}>
                      <span className="line-dots">{data.customerName || ""}</span>
                    </td>
                    <td style={{ width: "70px", paddingLeft: "10px" }}>
                      <label>Mobile No.</label>
                    </td>
                    <td style={{ width: "15px", textAlign: "center" }}>:</td>
                    <td>
                      <span className="line-dots">{data.customerMobile || ""}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <label>Address</label>
                    </td>
                    <td style={{ textAlign: "center" }}>:</td>
                    <td colSpan={4}>
                      <span className="line-dots">
                        {data.customerAddress ? data.customerAddress.split("\n")[0] : ""}
                      </span>
                    </td>
                  </tr>
                  {(!data.customerAddress || data.customerAddress.split("\n").length <= 1) && (
                    <tr>
                      <td></td>
                      <td></td>
                      <td colSpan={4}>
                        <span className="line-dots"></span>
                      </td>
                    </tr>
                  )}
                  {data.customerAddress && data.customerAddress.split("\n").length > 1 && (
                    <tr>
                      <td></td>
                      <td></td>
                      <td colSpan={4}>
                        <span className="line-dots">
                          {data.customerAddress.split("\n").slice(1).join(", ")}
                        </span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PRODUCTS TABLE */}
            <div className="items-table-container">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>SL. NO.</th>
                    <th>DESCRIPTION</th>
                    <th>QTY.</th>
                    <th>RATE (₹)</th>
                    <th>TOTAL (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {paddedItems.map((item, index) => {
                    const hasContent = item.qty > 0 && item.rate > 0;
                    const itemTotal = item.qty * item.rate;

                    return (
                      <tr key={item.id}>
                        <td className="center" style={{ fontWeight: 600 }}>
                          {index + 1}.
                        </td>
                        <td>
                          {/* Render mobile sub-table template on the first row if empty */}
                          {item.type === "mobile" || (index === 0 && !hasContent && data.items.length === 0) ? (
                            renderDescription(
                              item.type === "mobile"
                                ? item
                                : {
                                    id: "row1-template",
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
                                  }
                            )
                          ) : (
                            <span>{item.description}</span>
                          )}
                        </td>
                        <td className="center" style={{ fontWeight: 600 }}>
                          {hasContent ? item.qty : index === 0 && !hasContent && data.items.length === 0 ? "1" : ""}
                        </td>
                        <td className="right">
                          {hasContent ? formatCurrency(item.rate) : ""}
                        </td>
                        <td className="right" style={{ fontWeight: 600 }}>
                          {hasContent ? formatCurrency(itemTotal) : ""}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* INVOICE BOTTOM GRID */}
            <div className="invoice-bottom-grid">
              {/* Left Box: Amount in words and Terms */}
              <div>
                <div className="amount-words-card">
                  <div className="amount-words-badge">Amount in words</div>
                  <div className="amount-words-text">
                    <span>₹ </span>
                    <span style={{ textDecoration: "underline dotted" }}>
                      {subTotal > 0 ? amountInWords : "..........................................................................................."}
                    </span>
                  </div>
                </div>

                <div className="terms-section">
                  <span className="terms-title">Terms & Conditions:</span>
                  <ul className="terms-list">
                    {data.terms.map((term, i) => (
                      <li key={i}>{term}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Box: Calculations */}
              <div>
                <table className="financials-table">
                  <tbody>
                    <tr>
                      <td>Sub Total</td>
                      <td>:</td>
                      <td>{formatCurrency(subTotal)}</td>
                    </tr>
                    <tr>
                      <td>Discount</td>
                      <td>:</td>
                      <td>{data.discount > 0 ? formatCurrency(data.discount) : ""}</td>
                    </tr>
                    <tr>
                      <td>CGST ({data.cgstPercent}%)</td>
                      <td>:</td>
                      <td>{cgstAmount > 0 ? formatCurrency(cgstAmount) : ""}</td>
                    </tr>
                    <tr>
                      <td>SGST ({data.sgstPercent}%)</td>
                      <td>:</td>
                      <td>{sgstAmount > 0 ? formatCurrency(sgstAmount) : ""}</td>
                    </tr>
                    <tr className="grand-total">
                      <td>GRAND TOTAL</td>
                      <td>:</td>
                      <td>₹ {formatCurrency(grandTotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cursive Thank You Message with nice SVG wave swirls */}
            <div className="thank-you-msg">
              <svg width="40" height="8" viewBox="0 0 100 20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M0,10 Q25,0 50,10 T100,10" />
              </svg>
              <span>Thank you for your business!</span>
              <svg width="40" height="8" viewBox="0 0 100 20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M0,10 Q25,10 50,10 T100,10" style={{ transform: "scaleY(-1)", transformOrigin: "center" }} />
              </svg>
            </div>

            {/* SIGNATURES SECTION */}
            <div className="signatures-section">
              <div className="sig-block" style={{ position: "relative" }}>
                {data.customerSignature && (
                  <img
                    src={data.customerSignature}
                    alt="Customer Signature"
                    style={{
                      position: "absolute",
                      bottom: "15px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      maxHeight: "45px",
                      maxWidth: "140px",
                      pointerEvents: "none",
                    }}
                  />
                )}
                <div className="sig-line"></div>
                <span className="sig-title">Customer Signature</span>
              </div>
              <div className="sig-block" style={{ position: "relative" }}>
                {data.shopOwnerSignature && (
                  <img
                    src={data.shopOwnerSignature}
                    alt="Shop Owner Signature"
                    style={{
                      position: "absolute",
                      bottom: "15px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      maxHeight: "45px",
                      maxWidth: "140px",
                      pointerEvents: "none",
                    }}
                  />
                )}
                <div className="sig-line"></div>
                <span className="sig-title">Shop Owner Signature</span>
              </div>
            </div>
          </div>

          {/* EDGE-TO-EDGE FOOTER (nested within the inner frame boundary) */}
          <div className="footer-banner">
            <div className="footer-item">
              <svg className="footer-icon-svg" viewBox="0 0 24 24">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" />
              </svg>
              <span>100% ORIGINAL PRODUCTS</span>
            </div>
            <span style={{ opacity: 0.5 }}>|</span>
            <div className="footer-item">
              <svg className="footer-icon-svg" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z" />
              </svg>
              <span>BEST PRICE</span>
            </div>
            <span style={{ opacity: 0.5 }}>|</span>
            <div className="footer-item">
              <svg className="footer-icon-svg" viewBox="0 0 24 24">
                <path d="M12 2c-4.97 0-9 4.03-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h-4v8h3c1.66 0 3-1.34 3-3v-7c0-4.97-4.03-9-9-9z" />
              </svg>
              <span>GOOD SERVICE</span>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
export default InvoicePreview;
