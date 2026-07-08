"use client";

import { useState, useEffect } from "react";
import InvoiceEditor from "@/components/InvoiceEditor";
import InvoicePreview, { InvoiceData } from "@/components/InvoicePreview";

export default function Home() {
  const initialData: InvoiceData = {
    shopName: "ASIM TELECOM",
    shopSubtitle: "Trusted Mobile Store",
    shopAddress: "Gopalganj, Aliya, Murshidabad",
    shopPhone: "8145092630",
    gstin: "19XXXXXXXXXXXXX",
    proprietor: "Asim Khan",
    invoiceNo: "",
    invoiceDate: "",
    customerName: "",
    customerMobile: "",
    customerAddress: "",
    items: [
      {
        id: "item-initial",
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
  };

  const [invoiceData, setInvoiceData] = useState<InvoiceData>(initialData);
  const [view, setView] = useState<"editor" | "preview">("editor");

  useEffect(() => {
    setInvoiceData((prev) => ({
      ...prev,
      invoiceNo: prev.invoiceNo || `AT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      invoiceDate: prev.invoiceDate || new Date().toISOString().split("T")[0],
    }));
  }, []);

  return (
    <main className={`dashboard-container show-${view}`}>
      {/* Sidebar Editor (Hidden during printing) */}
      <InvoiceEditor 
        data={invoiceData} 
        onChange={setInvoiceData} 
        onPreview={() => setView("preview")}
      />

      {/* Main Sheet Preview (Preserved and scaled during printing) */}
      <InvoicePreview 
        data={invoiceData} 
        onBackToEditor={() => setView("editor")}
      />
    </main>
  );
}
